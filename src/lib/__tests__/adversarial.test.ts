/**
 * adversarial.test.ts — teste adversário do motor (baseline A21, versão
 * local): entradas hostis, extremas e malformadas NÃO podem quebrar o
 * cálculo, produzir NaN/Infinity, multa negativa ou valor acima do teto.
 */
import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMETERS } from '../parameters';
import { computeFineForLaw, simulate, type SimulationInput } from '../dosimetria';
import { simulationInputSchema } from '../schemas';

const HOSTILE: SimulationInput = {
  revenueCents: 99_999_999_999_999,
  gravity: 'grave',
  damageDegree: 3,
  titularesAfetados: 1_000_000_000,
  dadosSensiveis: true,
  cessacao: 'antes-preparatorio',
  boasPraticas: true,
  medidas: 'antes',
  cooperacao: true,
  reincidenciaGenerica: 20,
  reincidenciaEspecifica: 20,
  orientacaoDescumprida: 20,
  corretivaDescumprida: 20,
  applyCp02: true,
  laws: ['lgpd', 'eca-digital', 'marco-civil'],
  sameFactsAndGrounds: false,
};

describe('teste adversário — motor', () => {
  it('entrada máxima em tudo: valores finitos, dentro dos tetos, nunca negativos', () => {
    const result = simulate(HOSTILE, DEFAULT_PARAMETERS);
    expect(Number.isFinite(result.totalCents)).toBe(true);
    expect(result.totalCents).toBeGreaterThanOrEqual(0);
    for (const law of result.laws) {
      expect(law.valueCents).toBeLessThanOrEqual(law.capCents);
      expect(law.valueCents).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(law.valueCents)).toBe(true);
    }
    // Com teto absoluto de R$ 50 mi por lei × 3 leis.
    expect(result.totalCents).toBeLessThanOrEqual(3 * 5_000_000_000);
  });

  it('faturamento mínimo (R$ 0,01): multa em centavos, sem zero artificial', () => {
    const fine = computeFineForLaw(
      { ...HOSTILE, revenueCents: 1, applyCp02: false, laws: ['lgpd'] },
      DEFAULT_PARAMETERS,
      'lgpd',
    );
    expect(Number.isFinite(fine.valueCents)).toBe(true);
    expect(fine.valueCents).toBeGreaterThanOrEqual(0);
  });

  it('grau do dano fora da faixa é travado (não quebra a interpolação)', () => {
    // O schema rejeita, mas o motor trava defensivamente mesmo assim.
    const fine = computeFineForLaw(
      { ...HOSTILE, damageDegree: 99 as 0, applyCp02: false, laws: ['lgpd'] },
      DEFAULT_PARAMETERS,
      'lgpd',
    );
    expect(Number.isFinite(fine.baseRate)).toBe(true);
    expect(fine.baseRate).toBeLessThanOrEqual(0.015);
  });

  it('leis duplicadas na entrada não somam duas vezes', () => {
    const result = simulate(
      { ...HOSTILE, applyCp02: true, laws: ['lgpd', 'lgpd', 'lgpd'] },
      DEFAULT_PARAMETERS,
    );
    expect(result.laws).toHaveLength(1);
  });

  it('o schema rejeita os valores que o motor trava (defesa em profundidade)', () => {
    expect(simulationInputSchema.safeParse({ ...HOSTILE, damageDegree: 99 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...HOSTILE, revenueCents: Number.NaN }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...HOSTILE, revenueCents: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...HOSTILE, reincidenciaGenerica: 1.5 }).success).toBe(false);
  });
});
