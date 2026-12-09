/**
 * parameters.ts — alíquotas, faixas, tetos e fatores da dosimetria como DADOS
 * versionados e editáveis, nunca fixos no código.
 *
 * REGRA DO PROJETO (e do programa de reforma tributária): alíquota é dado,
 * não código. Quando a ANPD publicar o texto final da revisão da dosimetria,
 * basta criar uma versão nova deste conjunto — o motor (`dosimetria.ts`) não
 * muda.
 *
 * FONTES (todas verificadas em 2026-12-09; ver README § Fontes):
 * - Regra vigente: Resolução CD/ANPD nº 4, de 24/02/2023 (publicada no DOU em
 *   27/02/2023) — Regulamento de Dosimetria e Aplicação de Sanções
 *   Administrativas, Apêndice I (metodologia de cálculo da multa simples).
 *   Alíquotas por gravidade, fatores atenuantes/agravantes e a fórmula
 *   Vmulta = Vbase × (1 + Agravantes − Atenuantes) vêm desse Apêndice I.
 * - Tetos: art. 52, II, da Lei nº 13.709/2018 (LGPD) — multa simples de até
 *   2% do faturamento da pessoa jurídica de direito privado, grupo ou
 *   conglomerado no Brasil no último exercício, excluídos os tributos,
 *   limitada a R$ 50.000.000,00 por infração.
 * - Minuta (AINDA NÃO VIGENTE): Consulta Pública ANPD nº 02/2026 — revisão
 *   do Regulamento de Dosimetria (aberta em 15/10/2026, contribuições até
 *   30/11/2026, audiência pública em 29/10/2026). Minuta cria o art. 4º-A
 *   (soma das multas por lei, salvo identidade de sujeito, fatos e
 *   fundamentos) e a régua própria do ECA Digital (Lei nº 15.211/2025) e do
 *   Marco Civil da Internet (Lei nº 12.965/2014): alíquotas de 0,5% a 9% do
 *   faturamento, teto de 10% do faturamento ou R$ 50 milhões, o que for
 *   menor. Até a publicação do texto final, vale a Resolução nº 4/2023.
 *
 * VALORES EM CENTAVOS INTEIROS (ver `money.ts`): nenhum cálculo em reais
 * usa `number` com casas decimais.
 */

export type Gravity = 'leve' | 'media' | 'grave';
export type LawId = 'lgpd' | 'eca-digital' | 'marco-civil';
export type CessacaoMomento = 'antes-preparatorio' | 'apos-preparatorio' | 'apos-sancionador' | 'nao-cessou';
export type MedidasMomento = 'antes' | 'apos' | 'nenhuma';

/** Uma faixa de alíquota: fração do faturamento (0,0008 = 0,08%). */
export interface RateBand {
  /** Alíquota mínima da faixa (fração do faturamento). */
  min: number;
  /** Alíquota máxima da faixa (fração do faturamento). */
  max: number;
}

/** Teto da multa de uma lei: o menor entre percentual do faturamento e valor absoluto. */
export interface FineCap {
  /** Percentual do faturamento (fração). */
  pct: number;
  /** Valor absoluto em centavos. */
  absoluteCents: number;
}

/** Parâmetros de uma lei dentro de uma versão do conjunto de dados. */
export interface LawParameters {
  id: LawId;
  /** Nome curto exibido na interface. */
  name: string;
  /** Nome completo / base legal. */
  legalBase: string;
  /** Alíquota por gravidade (fração do faturamento). */
  rates: Record<Gravity, RateBand>;
  /** Teto da multa. */
  cap: FineCap;
  /** A lei está vigente (false = minuta em consulta, ainda não vale). */
  inForce: boolean;
  /** Explicação curta do status, exibida na interface. */
  statusNote: string;
}

/** Fatores atenuantes e agravantes (Apêndice I da Res. CD/ANPD nº 4/2023). */
export interface AdjustmentFactors {
  /** Cessação da infração, por momento (fração de redução do valor-base). */
  cessacao: Record<Exclude<CessacaoMomento, 'nao-cessou'>, number>;
  /** Boas práticas / procedimentos internos de mitigação de danos. */
  boasPraticas: number;
  /** Medidas capazes de mitigar ou reverter os efeitos, por momento. */
  medidas: Record<Exclude<MedidasMomento, 'nenhuma'>, number>;
  /** Cooperação ou boa-fé do infrator. */
  cooperacao: number;
  /** Reincidência genérica: por caso, com teto. */
  reincidenciaGenerica: { perCase: number; max: number };
  /** Reincidência específica: por caso, com teto. */
  reincidenciaEspecifica: { perCase: number; max: number };
  /** Medida de orientação descumprida: por caso, com teto. */
  medidaOrientacaoDescumprida: { perCase: number; max: number };
  /** Medida corretiva descumprida: por caso, com teto. */
  medidaCorretivaDescumprida: { perCase: number; max: number };
}

/** Um conjunto versionado de parâmetros — a unidade que o usuário edita. */
export interface ParameterSet {
  /** Identificador da versão, ex.: "1.0.0". */
  version: string;
  /** Data de vigência dos dados (ISO). */
  effectiveFrom: string;
  /** De onde vieram os números desta versão. */
  source: string;
  /** Notas da versão (o que mudou em relação à anterior). */
  notes: string;
  /** Parâmetros por lei. */
  laws: Record<LawId, LawParameters>;
  /** Fatores de ajuste (iguais para as três leis na minuta — ver fonte). */
  factors: AdjustmentFactors;
  /**
   * Piso do fator multiplicador (1 + agravantes − atenuantes). O Apêndice I
   * diz que os fatores atenuantes podem diminuir o valor total da multa em
   * até 75% — logo o fator nunca fica abaixo de 0,25. Sem esse piso, a soma
   * das atenuantes (75% + 20% + 20% + 5% = 120%) produziria multa negativa,
   * o que o regulamento não prevê.
   */
  minFactor: number;
}

/** Versão padrão — os números da Res. CD/ANPD nº 4/2023 + minuta CP 02/2026. */
export const DEFAULT_PARAMETERS: ParameterSet = {
  version: '1.0.0',
  effectiveFrom: '2026-12-09',
  source:
    'Resolução CD/ANPD nº 4, de 24/02/2023 (Apêndice I) + art. 52, II, da Lei nº 13.709/2018 (LGPD) + minuta da Consulta Pública ANPD nº 02/2026 (art. 4º-A; régua do ECA Digital e do Marco Civil). Ver README § Fontes.',
  notes:
    'v1.0.0 — versão inicial: regra vigente (LGPD) + minuta CP 02/2026 marcada como não vigente. Alíquotas e fatores copiados do Apêndice I da Res. nº 4/2023 e da minuta publicada na plataforma Brasil Participativo.',
  laws: {
    lgpd: {
      id: 'lgpd',
      name: 'LGPD',
      legalBase: 'Lei nº 13.709/2018, art. 52, II; Res. CD/ANPD nº 4/2023',
      rates: {
        leve: { min: 0.0008, max: 0.0015 },
        media: { min: 0.0013, max: 0.005 },
        grave: { min: 0.0045, max: 0.015 },
      },
      cap: { pct: 0.02, absoluteCents: 5_000_000_000 },
      inForce: true,
      statusNote: 'Em vigor desde 27/02/2023.',
    },
    'eca-digital': {
      id: 'eca-digital',
      name: 'ECA Digital',
      legalBase: 'Lei nº 15.211/2025; minuta da CP ANPD nº 02/2026',
      rates: {
        leve: { min: 0.005, max: 0.02 },
        media: { min: 0.02, max: 0.05 },
        grave: { min: 0.05, max: 0.09 },
      },
      cap: { pct: 0.1, absoluteCents: 5_000_000_000 },
      inForce: false,
      statusNote:
        'MINUTA em consulta pública (CP ANPD nº 02/2026, encerrada em 30/11/2026). Ainda não vale — o valor aqui é uma projeção do que a minuta propõe.',
    },
    'marco-civil': {
      id: 'marco-civil',
      name: 'Marco Civil da Internet',
      legalBase: 'Lei nº 12.965/2014; minuta da CP ANPD nº 02/2026',
      rates: {
        leve: { min: 0.005, max: 0.02 },
        media: { min: 0.02, max: 0.05 },
        grave: { min: 0.05, max: 0.09 },
      },
      cap: { pct: 0.1, absoluteCents: 5_000_000_000 },
      inForce: false,
      statusNote:
        'MINUTA em consulta pública (CP ANPD nº 02/2026, encerrada em 30/11/2026). Ainda não vale — o valor aqui é uma projeção do que a minuta propõe.',
    },
  },
  factors: {
    cessacao: {
      'antes-preparatorio': 0.75,
      'apos-preparatorio': 0.5,
      'apos-sancionador': 0.3,
    },
    boasPraticas: 0.2,
    medidas: { antes: 0.2, apos: 0.1 },
    cooperacao: 0.05,
    reincidenciaGenerica: { perCase: 0.05, max: 0.2 },
    reincidenciaEspecifica: { perCase: 0.1, max: 0.4 },
    medidaOrientacaoDescumprida: { perCase: 0.2, max: 0.8 },
    medidaCorretivaDescumprida: { perCase: 0.3, max: 0.9 },
  },
  minFactor: 0.25,
};

/** Rótulos em pt-BR para a gravidade. */
export const GRAVITY_LABELS: Record<Gravity, string> = {
  leve: 'Leve',
  media: 'Média',
  grave: 'Grave',
};

/** Descrição curta de cada gravidade (art. 8º da Res. CD/ANPD nº 4/2023). */
export const GRAVITY_DESCRIPTIONS: Record<Gravity, string> = {
  leve: 'Não se enquadra como média nem grave (classificação por eliminação).',
  media:
    'Afeta significativamente interesses e direitos fundamentais dos titulares — impede ou limita o uso de um serviço ou o exercício de direitos, ou causa dano material ou moral (discriminação, fraude, uso indevido de identidade).',
  grave:
    'Obstrução à fiscalização, ou infração média somada a outro elemento: risco à vida, larga escala, efeito discriminatório, fora das hipóteses legais, dado sensível ou de criança/adolescente/idoso, ou vantagem econômica com a infração.',
};

/** Grau do dano (Apêndice I): 0 = sem dano ou insignificante; 3 = irreversível ou de difícil reversão, ou dano por má-fé. */
export const DAMAGE_DEGREE_LABELS: Record<number, string> = {
  0: 'Grau 0 — sem dano ou impacto insignificante',
  1: 'Grau 1 — impacto material ou moral a poucos titulares, reversível com facilidade',
  2: 'Grau 2 — impacto relevante a direitos difusos, coletivos ou individuais',
  3: 'Grau 3 — impacto irreversível ou de difícil reversão, ou dano por má-fé',
};

/**
 * Valida um conjunto de parâmetros carregado do IndexedDB (ou importado).
 * Retorna a lista de problemas; lista vazia = válido. Nunca confia em dado
 * armazenado: tudo que vem do disco é validado antes de virar parâmetro
 * ativo (baseline A9/A10 — dado inconsistente degrada com aviso, nunca
 * quebra o app).
 */
export function validateParameterSet(candidate: unknown): string[] {
  const problems: string[] = [];
  if (typeof candidate !== 'object' || candidate === null) {
    return ['o conjunto de parâmetros não é um objeto'];
  }
  const p = candidate as Record<string, unknown>;
  if (typeof p.version !== 'string' || p.version.trim() === '') {
    problems.push('version ausente ou inválida');
  }
  if (typeof p.effectiveFrom !== 'string' || Number.isNaN(Date.parse(p.effectiveFrom))) {
    problems.push('effectiveFrom ausente ou não é uma data válida');
  }
  const laws = p.laws as Record<string, unknown> | undefined;
  if (typeof laws !== 'object' || laws === null) {
    problems.push('laws ausente');
    return problems;
  }
  for (const lawId of ['lgpd', 'eca-digital', 'marco-civil'] as const) {
    const law = laws[lawId] as Record<string, unknown> | undefined;
    if (typeof law !== 'object' || law === null) {
      problems.push(`lei ${lawId} ausente`);
      continue;
    }
    const rates = law.rates as Record<string, unknown> | undefined;
    if (typeof rates !== 'object' || rates === null) {
      problems.push(`alíquotas da lei ${lawId} ausentes`);
      continue;
    }
    for (const g of ['leve', 'media', 'grave'] as const) {
      const band = rates[g] as Record<string, unknown> | undefined;
      if (typeof band !== 'object' || band === null) {
        problems.push(`faixa ${g} da lei ${lawId} ausente`);
        continue;
      }
      const min = band.min as unknown;
      const max = band.max as unknown;
      if (typeof min !== 'number' || !Number.isFinite(min) || min < 0 || min > 1) {
        problems.push(`alíquota mínima ${g} da lei ${lawId} fora de [0, 1]`);
      }
      if (typeof max !== 'number' || !Number.isFinite(max) || max < 0 || max > 1) {
        problems.push(`alíquota máxima ${g} da lei ${lawId} fora de [0, 1]`);
      }
      if (typeof min === 'number' && typeof max === 'number' && min > max) {
        problems.push(`alíquota mínima maior que a máxima em ${g} (${lawId})`);
      }
    }
    const cap = law.cap as Record<string, unknown> | undefined;
    if (typeof cap !== 'object' || cap === null) {
      problems.push(`teto da lei ${lawId} ausente`);
    } else {
      if (typeof cap.pct !== 'number' || !Number.isFinite(cap.pct) || cap.pct <= 0 || cap.pct > 1) {
        problems.push(`percentual do teto da lei ${lawId} fora de (0, 1]`);
      }
      if (
        typeof cap.absoluteCents !== 'number' ||
        !Number.isInteger(cap.absoluteCents) ||
        cap.absoluteCents <= 0
      ) {
        problems.push(`valor absoluto do teto da lei ${lawId} inválido`);
      }
    }
  }
  const factors = p.factors as Record<string, unknown> | undefined;
  if (typeof factors !== 'object' || factors === null) {
    problems.push('factors ausente');
    return problems;
  }
  const checkPct = (value: unknown, path: string): void => {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
      problems.push(`fator ${path} fora de [0, 1]`);
    }
  };
  const cessacao = factors.cessacao as Record<string, unknown> | undefined;
  if (typeof cessacao === 'object' && cessacao !== null) {
    checkPct(cessacao['antes-preparatorio'], 'cessacao.antes-preparatorio');
    checkPct(cessacao['apos-preparatorio'], 'cessacao.apos-preparatorio');
    checkPct(cessacao['apos-sancionador'], 'cessacao.apos-sancionador');
  } else {
    problems.push('fator cessacao ausente');
  }
  checkPct(factors.boasPraticas, 'boasPraticas');
  const medidas = factors.medidas as Record<string, unknown> | undefined;
  if (typeof medidas === 'object' && medidas !== null) {
    checkPct(medidas.antes, 'medidas.antes');
    checkPct(medidas.apos, 'medidas.apos');
  } else {
    problems.push('fator medidas ausente');
  }
  checkPct(factors.cooperacao, 'cooperacao');
  for (const key of [
    'reincidenciaGenerica',
    'reincidenciaEspecifica',
    'medidaOrientacaoDescumprida',
    'medidaCorretivaDescumprida',
  ] as const) {
    const f = factors[key] as Record<string, unknown> | undefined;
    if (typeof f !== 'object' || f === null) {
      problems.push(`fator ${key} ausente`);
      continue;
    }
    checkPct(f.perCase, `${key}.perCase`);
    checkPct(f.max, `${key}.max`);
  }
  if (typeof p.minFactor !== 'number' || !Number.isFinite(p.minFactor) || p.minFactor < 0 || p.minFactor > 1) {
    problems.push('minFactor fora de [0, 1]');
  }
  return problems;
}
