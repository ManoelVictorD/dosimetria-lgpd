/**
 * dosimetria.ts — motor de cálculo da simulação de multa da ANPD.
 *
 * FÓRMULA OFICIAL (Apêndice I da Resolução CD/ANPD nº 4/2023):
 *   Vmulta = Vbase × (1 + Agravantes − Atenuantes)
 *   Vbase  = faturamento (último exercício, sem tributos) × alíquota-base
 *   Teto   = menor entre (percentual do faturamento) e R$ 50.000.000,00
 *
 * REGRAS DO MODELO DO APP (transparentes, documentadas — não são números
 * da ANPD):
 * - Dentro da faixa de alíquota da gravidade, o grau do dano (0–3) define
 *   a posição por interpolação linear: grau 0 → alíquota mínima, grau 3 →
 *   alíquota máxima. O regulamento fixa a faixa e manda pesar o grau do
 *   dano; a interpolação é a regra do app, editável nos parâmetros.
 * - O fator (1 + agravantes − atenuantes) nunca fica abaixo de
 *   `minFactor` (padrão 0,25: as atenuantes diminuem o valor total em até
 *   75%, segundo o Apêndice I).
 * - A faixa estimada (mín–máx) usa a alíquota mínima com o máximo de
 *   atenuantes e a alíquota máxima com o máximo de agravantes — é a faixa
 *   do cenário, não uma promessa de valor.
 * - Minuta CP 02/2026 (art. 4º-A): com mais de uma lei violada, soma-se
 *   uma multa por lei. Se houver identidade de sujeito, fatos e
 *   fundamentos, aplica-se uma só multa — a de maior valor (a minuta manda
 *   aplicar a norma especial e, se não der para identificá-la, a mais
 *   grave; o app aplica a de maior valor e explica a escolha).
 *
 * TUDO EM CENTAVOS INTEIROS. Nenhum número aqui é inventado: alíquotas,
 * fatores e tetos vivem em `parameters.ts` (dados versionados, com fonte).
 */
import type {
  CessacaoMomento,
  Gravity,
  LawId,
  MedidasMomento,
  ParameterSet,
} from './parameters';

export interface SimulationInput {
  /** Faturamento no Brasil no último exercício, sem tributos, em centavos. */
  revenueCents: number;
  gravity: Gravity;
  /** Grau do dano, 0 a 3 (Apêndice I). */
  damageDegree: 0 | 1 | 2 | 3;
  /** Nº de titulares afetados (contexto — não entra na fórmula; ajuda a classificar a gravidade). */
  titularesAfetados: number | null;
  /** Dados sensíveis ou de criança/adolescente/idoso envolvidos (contexto — pesa na gravidade). */
  dadosSensiveis: boolean;
  cessacao: CessacaoMomento;
  boasPraticas: boolean;
  medidas: MedidasMomento;
  cooperacao: boolean;
  /** Nº de casos de reincidência genérica (últimos 5 anos). */
  reincidenciaGenerica: number;
  /** Nº de casos de reincidência específica (últimos 5 anos). */
  reincidenciaEspecifica: number;
  /** Nº de medidas de orientação descumpridas. */
  orientacaoDescumprida: number;
  /** Nº de medidas corretivas descumpridas. */
  corretivaDescumprida: number;
  /** Aplicar a minuta da CP 02/2026 (soma por lei). Sem ela, só a LGPD. */
  applyCp02: boolean;
  /** Leis que a mesma conduta viola (LGPD sempre incluída). */
  laws: LawId[];
  /** Identidade de sujeito, fatos e fundamentos (art. 4º-A, §1º da minuta). */
  sameFactsAndGrounds: boolean;
}

export interface FineBreakdown {
  law: LawId;
  lawName: string;
  /** Alíquota-base aplicada (fração do faturamento). */
  baseRate: number;
  /** Valor-base em centavos. */
  baseCents: number;
  /** Soma dos agravantes (fração). */
  agravantesPct: number;
  /** Soma das atenuantes (fração). */
  atenuantesPct: number;
  /** Fator aplicado (1 + agravantes − atenuantes), após o piso. */
  factor: number;
  /** Valor final em centavos (após o teto). */
  valueCents: number;
  /** Teto aplicado em centavos. */
  capCents: number;
  /** O teto cortou o valor? */
  capped: boolean;
  /** Menor valor da faixa estimada (alíquota mínima + atenuantes máximas). */
  minCents: number;
  /** Maior valor da faixa estimada (alíquota máxima + agravantes máximos). */
  maxCents: number;
  /** A lei é minuta (ainda não vigente)? */
  isDraft: boolean;
}

export interface ReductionAction {
  id: string;
  title: string;
  description: string;
  /** Quanto a ação tira do valor atual, em centavos (estimativa do modelo). */
  savingCents: number;
  /** Valor total estimado se a ação for tomada. */
  newTotalCents: number;
}

export interface SimulationResult {
  /** Uma linha por lei calculada (após a regra de identidade, se aplicada). */
  laws: FineBreakdown[];
  /** Valor total estimado em centavos. */
  totalCents: number;
  /** Piso da faixa estimada total. */
  totalMinCents: number;
  /** Teto da faixa estimada total. */
  totalMaxCents: number;
  /** Sanção mais provável segundo a Res. nº 4/2023. */
  sanction: 'advertencia-possivel' | 'multa-simples';
  /** A minuta somou multas de mais de uma lei? */
  summedAcrossLaws: boolean;
  /** Identidade de sujeito/fatos/fundamentos aplicada (multa única)? */
  singleLawApplied: boolean;
  /** Lei da multa única, quando houver. */
  singleLaw: LawId | null;
  /** O que fazer agora para reduzir — ordenado pelo maior desconto. */
  reductionPlan: ReductionAction[];
  /** Versão dos parâmetros usados no cálculo. */
  parametersVersion: string;
}

/** Alíquota-base por interpolação linear do grau do dano dentro da faixa. */
export function baseRateFor(gravity: Gravity, damageDegree: number, params: ParameterSet, law: LawId): number {
  const band = params.laws[law].rates[gravity];
  const t = Math.min(3, Math.max(0, damageDegree)) / 3;
  return band.min + (band.max - band.min) * t;
}

function cappedFactor(value: number, amount: number, max: number): number {
  return Math.min(amount * value, max);
}

/** Soma dos agravantes (fração) para um conjunto de entradas. */
export function totalAgravantes(input: SimulationInput, params: ParameterSet): number {
  const f = params.factors;
  return (
    cappedFactor(f.reincidenciaGenerica.perCase, input.reincidenciaGenerica, f.reincidenciaGenerica.max) +
    cappedFactor(f.reincidenciaEspecifica.perCase, input.reincidenciaEspecifica, f.reincidenciaEspecifica.max) +
    cappedFactor(
      f.medidaOrientacaoDescumprida.perCase,
      input.orientacaoDescumprida,
      f.medidaOrientacaoDescumprida.max,
    ) +
    cappedFactor(
      f.medidaCorretivaDescumprida.perCase,
      input.corretivaDescumprida,
      f.medidaCorretivaDescumprida.max,
    )
  );
}

/** Soma das atenuantes (fração) para um conjunto de entradas. */
export function totalAtenuantes(input: SimulationInput, params: ParameterSet): number {
  const f = params.factors;
  let total = 0;
  if (input.cessacao !== 'nao-cessou') total += f.cessacao[input.cessacao];
  if (input.boasPraticas) total += f.boasPraticas;
  if (input.medidas !== 'nenhuma') total += f.medidas[input.medidas];
  if (input.cooperacao) total += f.cooperacao;
  return total;
}

/** Teto da multa de uma lei: menor entre percentual do faturamento e valor absoluto. */
export function capForLaw(revenueCents: number, params: ParameterSet, law: LawId): number {
  const cap = params.laws[law].cap;
  return Math.min(Math.round(revenueCents * cap.pct), cap.absoluteCents);
}

/** Valor final de uma multa: base × fator, travado no teto. */
function applyFactorAndCap(baseCents: number, factor: number, capCents: number, minFactor: number): number {
  const clampedFactor = Math.max(factor, minFactor);
  return Math.min(Math.round(baseCents * clampedFactor), capCents);
}

/** Calcula a multa de UMA lei para as entradas dadas. */
export function computeFineForLaw(
  input: SimulationInput,
  params: ParameterSet,
  law: LawId,
): FineBreakdown {
  const lawParams = params.laws[law];
  const rate = baseRateFor(input.gravity, input.damageDegree, params, law);
  const baseCents = Math.round(input.revenueCents * rate);
  const agravantes = totalAgravantes(input, params);
  const atenuantes = totalAtenuantes(input, params);
  const factor = Math.max(1 + agravantes - atenuantes, params.minFactor);
  const capCents = capForLaw(input.revenueCents, params, law);
  const rawValue = Math.round(baseCents * factor);
  const valueCents = Math.min(rawValue, capCents);

  // Faixa estimada: piso = alíquota mínima + atenuantes máximas possíveis;
  // teto = alíquota máxima + agravantes máximos possíveis.
  const f = params.factors;
  const maxAtenuantes =
    f.cessacao['antes-preparatorio'] + f.boasPraticas + f.medidas.antes + f.cooperacao;
  const maxAgravantes =
    f.reincidenciaGenerica.max +
    f.reincidenciaEspecifica.max +
    f.medidaOrientacaoDescumprida.max +
    f.medidaCorretivaDescumprida.max;
  const minBase = Math.round(input.revenueCents * lawParams.rates[input.gravity].min);
  const maxBase = Math.round(input.revenueCents * lawParams.rates[input.gravity].max);
  const minCents = applyFactorAndCap(minBase, 1 - maxAtenuantes, capCents, params.minFactor);
  const maxCents = applyFactorAndCap(maxBase, 1 + maxAgravantes, capCents, params.minFactor);

  return {
    law,
    lawName: lawParams.name,
    baseRate: rate,
    baseCents,
    agravantesPct: agravantes,
    atenuantesPct: atenuantes,
    factor,
    valueCents,
    capCents,
    capped: rawValue > capCents,
    minCents,
    maxCents,
    isDraft: !lawParams.inForce,
  };
}

/**
 * Sanção mais provável (Res. CD/ANPD nº 4/2023): advertência cabe quando a
 * infração é leve ou média e não há reincidência específica; nos demais
 * casos, multa simples. É uma indicação — a ANPD decide caso a caso.
 */
export function likelySanction(input: SimulationInput): 'advertencia-possivel' | 'multa-simples' {
  if (input.gravity !== 'grave' && input.reincidenciaEspecifica === 0) {
    return 'advertencia-possivel';
  }
  return 'multa-simples';
}

function withOverrides(input: SimulationInput, overrides: Partial<SimulationInput>): SimulationInput {
  return { ...input, ...overrides };
}

/** Plano de redução: cada ação ainda não tomada, com o desconto estimado. */
function buildReductionPlan(input: SimulationInput, params: ParameterSet, currentTotal: number): ReductionAction[] {
  const candidates: Array<{
    id: string;
    title: string;
    description: string;
    overrides: Partial<SimulationInput>;
  }> = [];
  if (input.cessacao === 'nao-cessou') {
    candidates.push({
      id: 'cessar',
      title: 'Cessar a infração agora',
      description:
        'Parar o tratamento irregular antes de qualquer procedimento da ANPD é a maior atenuante do regulamento (até 75% de redução do valor-base).',
      overrides: { cessacao: 'antes-preparatorio' },
    });
  }
  if (!input.boasPraticas) {
    candidates.push({
      id: 'boas-praticas',
      title: 'Adotar política de boas práticas e governança',
      description:
        'Política de boas práticas e procedimentos internos de mitigação de danos implementados até a decisão de primeira instância (20% de redução).',
      overrides: { boasPraticas: true },
    });
  }
  if (input.medidas === 'nenhuma') {
    candidates.push({
      id: 'medidas',
      title: 'Adotar medidas para mitigar ou reverter os efeitos',
      description:
        'Medidas concretas que mitiguem ou revertam os efeitos da infração, adotadas antes de qualquer procedimento da ANPD (20% de redução).',
      overrides: { medidas: 'antes' },
    });
  }
  if (!input.cooperacao) {
    candidates.push({
      id: 'cooperar',
      title: 'Cooperar com a ANPD e agir de boa-fé',
      description:
        'Cooperação com a fiscalização e boa-fé demonstrada ao longo do processo (5% de redução).',
      overrides: { cooperacao: true },
    });
  }

  const actions: ReductionAction[] = candidates.map((c) => {
    const reduced = computeCore(withOverrides(input, c.overrides), params);
    const newTotal = reduced.totalCents;
    return {
      id: c.id,
      title: c.title,
      description: c.description,
      savingCents: Math.max(0, currentTotal - newTotal),
      newTotalCents: newTotal,
    };
  });
  // Maior desconto primeiro — o usuário vê o que mais pesa.
  return actions.sort((a, b) => b.savingCents - a.savingCents);
}

/** Núcleo do cálculo (sem plano de redução) — usado também pelo plano. */
function computeCore(
  input: SimulationInput,
  params: ParameterSet,
): Pick<
  SimulationResult,
  'laws' | 'totalCents' | 'totalMinCents' | 'totalMaxCents' | 'summedAcrossLaws' | 'singleLawApplied' | 'singleLaw'
> {
  const selectedLaws = input.applyCp02 ? input.laws : (['lgpd'] as LawId[]);
  const uniqueLaws = [...new Set(selectedLaws)];
  let breakdowns = uniqueLaws.map((law) => computeFineForLaw(input, params, law));

  let singleLawApplied = false;
  let singleLaw: LawId | null = null;
  if (input.applyCp02 && breakdowns.length > 1 && input.sameFactsAndGrounds) {
    // Art. 4º-A, §§ 1º–3º da minuta: identidade de sujeito, fatos e
    // fundamentos → infração única, com a penalidade da norma especial (ou a
    // mais grave). O app aplica a de maior valor e registra a escolha.
    breakdowns = breakdowns.reduce<FineBreakdown[]>((best, current) => {
      if (best.length === 0 || current.valueCents > best[0].valueCents) return [current];
      return best;
    }, []);
    singleLawApplied = true;
    singleLaw = breakdowns[0].law;
  }

  return {
    laws: breakdowns,
    totalCents: breakdowns.reduce((sum, b) => sum + b.valueCents, 0),
    totalMinCents: breakdowns.reduce((sum, b) => sum + b.minCents, 0),
    totalMaxCents: breakdowns.reduce((sum, b) => sum + b.maxCents, 0),
    summedAcrossLaws: input.applyCp02 && breakdowns.length > 1 && !singleLawApplied,
    singleLawApplied,
    singleLaw,
  };
}

/** Simulação completa: uma multa por lei, soma (minuta) ou multa única (identidade). */
export function simulate(input: SimulationInput, params: ParameterSet): SimulationResult {
  const core = computeCore(input, params);
  return {
    ...core,
    sanction: likelySanction(input),
    reductionPlan: buildReductionPlan(input, params, core.totalCents),
    parametersVersion: params.version,
  };
}
