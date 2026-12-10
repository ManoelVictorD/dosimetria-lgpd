// fuzz-simulation.ts — fuzzing do simulador de dosimetria (A46, baseline v2.9).
//
// Entrada NÃO CONFIÁVEL: qualquer valor JSON — o que o usuário digita,
// importa ou cola chega aqui via `simulationInputSchema.safeParse`.
// A propriedade prova que:
//  - `safeParse` nunca lança exceção, para QUALQUER valor JSON;
//  - quando a entrada é válida, `simulate` devolve uma simulação íntegra
//    (totais inteiros, finitos e não negativos, dentro da faixa estimada,
//    sem ultrapassar o teto legal de cada lei).
// Erros de validação documentados: os do próprio schema Zod (mensagens em
// pt-BR, devolvidos como `parsed.success === false`); qualquer outra
// exceção — inclusive dentro de `simulate` — falha o teste.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { simulate } from '../src/lib/dosimetria';
import { DEFAULT_PARAMETERS } from '../src/lib/parameters';
import { simulationInputSchema } from '../src/lib/schemas';

const RUNS = Number(
  (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env?.['FUZZ_RUNS'] ?? 1000,
);

describe('fuzzing da simulação (A46)', () => {
  it('safeParse nunca lança e simulate é íntegro para entrada válida', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (raw) => {
        const parsed = simulationInputSchema.safeParse(raw);
        if (!parsed.success) return;
        const result = simulate(parsed.data, DEFAULT_PARAMETERS);
        expect(Number.isInteger(result.totalCents)).toBe(true);
        expect(result.totalCents).toBeGreaterThanOrEqual(0);
        expect(result.totalCents).toBeGreaterThanOrEqual(result.totalMinCents);
        expect(result.totalCents).toBeLessThanOrEqual(result.totalMaxCents);
        expect(result.laws.length).toBeGreaterThanOrEqual(1);
        expect(result.totalCents).toBe(
          result.laws.reduce((sum, law) => sum + law.valueCents, 0),
        );
        for (const law of result.laws) {
          expect(Number.isInteger(law.valueCents)).toBe(true);
          expect(law.valueCents).toBeGreaterThanOrEqual(0);
          expect(law.valueCents).toBeLessThanOrEqual(law.capCents);
          expect(law.minCents).toBeLessThanOrEqual(law.valueCents);
          expect(law.valueCents).toBeLessThanOrEqual(law.maxCents);
        }
        for (const action of result.reductionPlan) {
          expect(action.savingCents).toBeGreaterThanOrEqual(0);
        }
      }),
      { numRuns: RUNS },
    );
  });
});
