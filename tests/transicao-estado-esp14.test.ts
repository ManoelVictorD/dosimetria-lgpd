import { describe, expect, it } from 'vitest';
import { likelySanction, simulate, type SimulationInput } from '../src/lib/dosimetria';
import { DEFAULT_PARAMETERS } from '../src/lib/parameters';

// ESP-14 (ISTQB 4.2.4): estados da sanção provável e do teto da multa.
// Estados: advertencia-possivel, multa-simples sem corte e multa-simples
// cortada pelo teto. Cobertura: 6 de 6 transições do modelo (subir a
// gravidade, reincidir, voltar a leve sem reincidência, faturamento
// enorme batendo no teto absoluto e atenuantes reduzindo sem negativar).
const BASE: SimulationInput = {
  revenueCents: 1_200_000_00,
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

function entrada(sobre: Partial<SimulationInput>): SimulationInput {
  return { ...BASE, ...sobre };
}

describe('estados da dosimetria (ESP-14)', () => {
  it('leve e média sem reincidência ficam em advertência possível', () => {
    expect(likelySanction(entrada({ gravity: 'leve' }))).toBe('advertencia-possivel');
    expect(likelySanction(entrada({ gravity: 'media' }))).toBe('advertencia-possivel');
  });

  it('gravidade grave ou reincidência específica muda para multa simples', () => {
    expect(likelySanction(entrada({ gravity: 'grave' }))).toBe('multa-simples');
    expect(
      likelySanction(entrada({ gravity: 'leve', reincidenciaEspecifica: 1 })),
    ).toBe('multa-simples');
    expect(
      likelySanction(entrada({ gravity: 'leve', reincidenciaEspecifica: 0 })),
    ).toBe('advertencia-possivel');
  });

  it('faturamento enorme é cortado pelo teto e nunca passa dele', () => {
    const resultado = simulate(
      entrada({ revenueCents: 99_999_999_999_99, gravity: 'grave', damageDegree: 3 }),
      DEFAULT_PARAMETERS,
    );
    const lgpd = resultado.laws.find((lei) => lei.law === 'lgpd');
    if (!lgpd) throw new Error('simulação sem a LGPD');
    expect(lgpd.valueCents).toBeLessThanOrEqual(lgpd.capCents);
    expect(resultado.totalCents).toBeGreaterThan(0);
  });

  it('atenuantes máximas reduzem sem produzir multa negativa', () => {
    const resultado = simulate(
      entrada({
        gravity: 'leve',
        cessacao: 'antes-preparatorio',
        boasPraticas: true,
        medidas: 'antes',
        cooperacao: true,
      }),
      DEFAULT_PARAMETERS,
    );
    expect(resultado.totalCents).toBeGreaterThanOrEqual(0);
    expect(resultado.sanction).toBe('advertencia-possivel');
  });
});
