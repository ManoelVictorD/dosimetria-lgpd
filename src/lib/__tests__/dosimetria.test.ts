/**
 * dosimetria.test.ts — testes do motor de cálculo.
 *
 * Valores conferidos à mão a partir do Apêndice I da Res. CD/ANPD nº 4/2023:
 * alíquotas leve 0,08–0,15% / média 0,13–0,5% / grave 0,45–1,5%; fórmula
 * Vmulta = Vbase × (1 + agravantes − atenuantes); teto LGPD = 2% do
 * faturamento ou R$ 50 mi; minuta CP 02/2026: ECA/MCI 0,5–9%, teto 10% ou
 * R$ 50 mi, soma por lei (art. 4º-A).
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMETERS, validateParameterSet } from '../parameters';
import {
  baseRateFor,
  computeFineForLaw,
  likelySanction,
  simulate,
  totalAgravantes,
  totalAtenuantes,
  type SimulationInput,
} from '../dosimetria';

const BASE: SimulationInput = {
  revenueCents: 120_000_000, // R$ 1.200.000,00
  gravity: 'media',
  damageDegree: 1,
  titularesAfetados: 5000,
  dadosSensiveis: false,
  cessacao: 'nao-cessou',
  boasPraticas: false,
  medidas: 'nenhuma',
  cooperacao: false,
  reincidenciaGenerica: 0,
  reincidenciaEspecifica: 0,
  orientacaoDescumprida: 0,
  corretivaDescumprida: 0,
  applyCp02: false,
  laws: ['lgpd'],
  sameFactsAndGrounds: false,
};

describe('baseRateFor', () => {
  it('grau 0 usa a alíquota mínima; grau 3, a máxima', () => {
    expect(baseRateFor('leve', 0, DEFAULT_PARAMETERS, 'lgpd')).toBeCloseTo(0.0008, 10);
    expect(baseRateFor('leve', 3, DEFAULT_PARAMETERS, 'lgpd')).toBeCloseTo(0.0015, 10);
    expect(baseRateFor('grave', 3, DEFAULT_PARAMETERS, 'lgpd')).toBeCloseTo(0.015, 10);
  });

  it('grau 1 interpola a um terço da faixa (média: 0,13% + 0,37%/3)', () => {
    // 0,0013 + (0,005 − 0,0013) / 3 = 0,0025333…
    expect(baseRateFor('media', 1, DEFAULT_PARAMETERS, 'lgpd')).toBeCloseTo(0.0025333333, 8);
  });
});

describe('computeFineForLaw — regra vigente (LGPD)', () => {
  it('média, grau 1, sem fatores: R$ 1.200.000 × 0,2533…% = R$ 3.040,00', () => {
    const fine = computeFineForLaw(BASE, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.baseCents).toBe(304_000);
    expect(fine.valueCents).toBe(304_000);
    expect(fine.factor).toBe(1);
    expect(fine.capped).toBe(false);
  });

  it('grave, grau 3: R$ 1.200.000 × 1,5% = R$ 18.000,00', () => {
    const fine = computeFineForLaw({ ...BASE, gravity: 'grave', damageDegree: 3 }, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.baseCents).toBe(1_800_000);
    expect(fine.valueCents).toBe(1_800_000);
  });

  it('leve, grau 0: R$ 1.200.000 × 0,08% = R$ 960,00', () => {
    const fine = computeFineForLaw({ ...BASE, gravity: 'leve', damageDegree: 0 }, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.valueCents).toBe(96_000);
  });

  it('cessação antes do preparatório corta 75% do valor-base', () => {
    const fine = computeFineForLaw(
      { ...BASE, gravity: 'grave', damageDegree: 3, cessacao: 'antes-preparatorio' },
      DEFAULT_PARAMETERS,
      'lgpd',
    );
    expect(fine.atenuantesPct).toBeCloseTo(0.75, 10);
    expect(fine.valueCents).toBe(450_000); // R$ 4.500,00
  });

  it('agravantes somam: reincidência específica 2× (+20%) + genérica 1× (+5%)', () => {
    const input = { ...BASE, reincidenciaEspecifica: 2, reincidenciaGenerica: 1 };
    expect(totalAgravantes(input, DEFAULT_PARAMETERS)).toBeCloseTo(0.25, 10);
    const fine = computeFineForLaw(input, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.valueCents).toBe(Math.round(304_000 * 1.25));
  });

  it('agravante respeita o teto por fator: 10 casos de reincidência genérica = +20% (não +50%)', () => {
    expect(totalAgravantes({ ...BASE, reincidenciaGenerica: 10 }, DEFAULT_PARAMETERS)).toBeCloseTo(0.2, 10);
  });

  it('todas as atenuantes juntas não passam de 75% de redução (piso do fator 0,25)', () => {
    const input: SimulationInput = {
      ...BASE,
      gravity: 'grave',
      damageDegree: 3,
      cessacao: 'antes-preparatorio',
      boasPraticas: true,
      medidas: 'antes',
      cooperacao: true,
    };
    expect(totalAtenuantes(input, DEFAULT_PARAMETERS)).toBeCloseTo(1.2, 10);
    const fine = computeFineForLaw(input, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.factor).toBe(0.25);
    expect(fine.valueCents).toBe(450_000); // R$ 4.500,00 = 25% de R$ 18.000
  });

  it('o teto corta: faturamento de R$ 10 bi, grave, grau 3 → R$ 50 milhões', () => {
    const fine = computeFineForLaw(
      { ...BASE, revenueCents: 1_000_000_000_000, gravity: 'grave', damageDegree: 3 },
      DEFAULT_PARAMETERS,
      'lgpd',
    );
    expect(fine.capCents).toBe(5_000_000_000);
    expect(fine.capped).toBe(true);
    expect(fine.valueCents).toBe(5_000_000_000);
  });

  it('faixa estimada contém o valor estimado', () => {
    const fine = computeFineForLaw(BASE, DEFAULT_PARAMETERS, 'lgpd');
    expect(fine.minCents).toBeLessThanOrEqual(fine.valueCents);
    expect(fine.valueCents).toBeLessThanOrEqual(fine.maxCents);
  });
});

describe('likelySanction', () => {
  it('leve/média sem reincidência específica → advertência possível', () => {
    expect(likelySanction(BASE)).toBe('advertencia-possivel');
    expect(likelySanction({ ...BASE, gravity: 'leve' })).toBe('advertencia-possivel');
  });

  it('grave ou com reincidência específica → multa simples', () => {
    expect(likelySanction({ ...BASE, gravity: 'grave' })).toBe('multa-simples');
    expect(likelySanction({ ...BASE, reincidenciaEspecifica: 1 })).toBe('multa-simples');
  });
});

describe('simulate — minuta CP 02/2026', () => {
  const cp02Input: SimulationInput = {
    ...BASE,
    gravity: 'grave',
    damageDegree: 3,
    applyCp02: true,
    laws: ['lgpd', 'eca-digital'],
  };

  it('soma uma multa por lei: LGPD R$ 18.000 + ECA Digital R$ 108.000 = R$ 126.000', () => {
    const result = simulate(cp02Input, DEFAULT_PARAMETERS);
    expect(result.summedAcrossLaws).toBe(true);
    expect(result.laws).toHaveLength(2);
    expect(result.laws.find((l) => l.law === 'lgpd')?.valueCents).toBe(1_800_000);
    expect(result.laws.find((l) => l.law === 'eca-digital')?.valueCents).toBe(10_800_000);
    expect(result.totalCents).toBe(12_600_000);
  });

  it('identidade de fatos e fundamentos → multa única, a de maior valor (ECA Digital)', () => {
    const result = simulate({ ...cp02Input, sameFactsAndGrounds: true }, DEFAULT_PARAMETERS);
    expect(result.singleLawApplied).toBe(true);
    expect(result.singleLaw).toBe('eca-digital');
    expect(result.laws).toHaveLength(1);
    expect(result.totalCents).toBe(10_800_000);
  });

  it('sem a minuta, só a LGPD conta mesmo com outras leis marcadas', () => {
    const result = simulate({ ...cp02Input, applyCp02: false }, DEFAULT_PARAMETERS);
    expect(result.laws).toHaveLength(1);
    expect(result.totalCents).toBe(1_800_000);
  });

  it('teto do ECA Digital: 10% do faturamento ou R$ 50 mi — o menor', () => {
    const fine = computeFineForLaw(
      { ...BASE, revenueCents: 1_000_000_000_000, gravity: 'grave', damageDegree: 3 },
      DEFAULT_PARAMETERS,
      'eca-digital',
    );
    expect(fine.capCents).toBe(5_000_000_000); // 10% de R$ 10 bi = R$ 1 bi > R$ 50 mi
    expect(fine.valueCents).toBe(5_000_000_000);
  });
});

describe('simulate — plano de redução', () => {
  it('sem atenuantes, o plano tem 4 ações e a maior economia é cessar a infração', () => {
    const result = simulate(BASE, DEFAULT_PARAMETERS);
    expect(result.reductionPlan).toHaveLength(4);
    expect(result.reductionPlan[0].id).toBe('cessar');
    expect(result.reductionPlan[0].savingCents).toBeGreaterThan(0);
    // Ordenado por economia decrescente.
    const savings = result.reductionPlan.map((a) => a.savingCents);
    expect([...savings].sort((a, b) => b - a)).toEqual(savings);
  });

  it('com todas as atenuantes, o plano fica vazio', () => {
    const result = simulate(
      {
        ...BASE,
        cessacao: 'antes-preparatorio',
        boasPraticas: true,
        medidas: 'antes',
        cooperacao: true,
      },
      DEFAULT_PARAMETERS,
    );
    expect(result.reductionPlan).toHaveLength(0);
  });
});

describe('validateParameterSet', () => {
  it('o padrão é válido', () => {
    expect(validateParameterSet(DEFAULT_PARAMETERS)).toEqual([]);
  });

  it('alíquota mínima maior que a máxima é problema', () => {
    const bad = structuredClone(DEFAULT_PARAMETERS);
    bad.laws.lgpd.rates.leve.min = 0.002;
    expect(validateParameterSet(bad).length).toBeGreaterThan(0);
  });

  it('lei ausente, fator fora de [0, 1] e versão ausente são problemas', () => {
    expect(validateParameterSet(null)).toEqual(['o conjunto de parâmetros não é um objeto']);
    const bad = structuredClone(DEFAULT_PARAMETERS) as unknown as Record<string, unknown>;
    delete bad.version;
    const badFactors = structuredClone(DEFAULT_PARAMETERS);
    badFactors.factors.boasPraticas = 1.5;
    expect(validateParameterSet(bad).length).toBeGreaterThan(0);
    expect(validateParameterSet(badFactors).length).toBeGreaterThan(0);
  });
});
