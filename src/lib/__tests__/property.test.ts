/**
 * property.test.ts — testes de propriedade do motor (fast-check).
 *
 * Invariantes que valem para QUALQUER entrada válida:
 * - a multa nunca passa do teto legal da lei;
 * - a multa nunca é negativa nem NaN;
 * - o valor estimado fica dentro da faixa estimada;
 * - dobrar o faturamento nunca diminui a multa (monotonicidade).
 */
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMETERS } from '../parameters';
import { computeFineForLaw, simulate, type SimulationInput } from '../dosimetria';

const inputArbitrary = fc.record({
  revenueCents: fc.integer({ min: 1, max: 1_000_000_000_000 }),
  gravity: fc.constantFrom('leve', 'media', 'grave'),
  damageDegree: fc.integer({ min: 0, max: 3 }),
  titularesAfetados: fc.option(fc.integer({ min: 0, max: 1_000_000 }), { nil: null }),
  dadosSensiveis: fc.boolean(),
  cessacao: fc.constantFrom('antes-preparatorio', 'apos-preparatorio', 'apos-sancionador', 'nao-cessou'),
  boasPraticas: fc.boolean(),
  medidas: fc.constantFrom('antes', 'apos', 'nenhuma'),
  cooperacao: fc.boolean(),
  reincidenciaGenerica: fc.integer({ min: 0, max: 20 }),
  reincidenciaEspecifica: fc.integer({ min: 0, max: 20 }),
  orientacaoDescumprida: fc.integer({ min: 0, max: 20 }),
  corretivaDescumprida: fc.integer({ min: 0, max: 20 }),
  applyCp02: fc.boolean(),
  laws: fc.shuffledSubarray(['lgpd', 'eca-digital', 'marco-civil'] as const, { minLength: 1 }),
  sameFactsAndGrounds: fc.boolean(),
}) as fc.Arbitrary<SimulationInput>;

describe('propriedades do motor', () => {
  it('multa dentro do teto, não negativa, finita e dentro da faixa', () => {
    fc.assert(
      fc.property(inputArbitrary, (input) => {
        const result = simulate(input, DEFAULT_PARAMETERS);
        expect(Number.isFinite(result.totalCents)).toBe(true);
        expect(result.totalCents).toBeGreaterThanOrEqual(0);
        expect(result.totalCents).toBeGreaterThanOrEqual(result.totalMinCents);
        expect(result.totalCents).toBeLessThanOrEqual(result.totalMaxCents);
        for (const law of result.laws) {
          expect(law.valueCents).toBeLessThanOrEqual(law.capCents);
          expect(law.valueCents).toBeGreaterThanOrEqual(0);
          expect(law.minCents).toBeLessThanOrEqual(law.valueCents);
          expect(law.valueCents).toBeLessThanOrEqual(law.maxCents);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('monotonicidade no faturamento: dobrar o faturamento nunca diminui a multa', () => {
    fc.assert(
      fc.property(inputArbitrary, (input) => {
        const a = computeFineForLaw(input, DEFAULT_PARAMETERS, 'lgpd');
        const b = computeFineForLaw(
          { ...input, revenueCents: Math.min(input.revenueCents * 2, 99_999_999_999_999) },
          DEFAULT_PARAMETERS,
          'lgpd',
        );
        expect(b.valueCents).toBeGreaterThanOrEqual(a.valueCents);
      }),
      { numRuns: 200 },
    );
  });

  it('mais atenuantes nunca aumenta a multa (mesmo caso, mais atenuantes)', () => {
    fc.assert(
      fc.property(inputArbitrary, (input) => {
        const base = simulate(input, DEFAULT_PARAMETERS);
        const comTudo = simulate(
          {
            ...input,
            cessacao: 'antes-preparatorio',
            boasPraticas: true,
            medidas: 'antes',
            cooperacao: true,
          },
          DEFAULT_PARAMETERS,
        );
        expect(comTudo.totalCents).toBeLessThanOrEqual(base.totalCents);
      }),
      { numRuns: 100 },
    );
  });
});
