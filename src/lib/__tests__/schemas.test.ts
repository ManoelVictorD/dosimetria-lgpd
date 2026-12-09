import { describe, expect, it } from 'vitest';
import { DEFAULT_SIMULATION_INPUT, simulationInputSchema } from '../schemas';

describe('simulationInputSchema', () => {
  it('aceita a entrada padrão', () => {
    expect(simulationInputSchema.safeParse(DEFAULT_SIMULATION_INPUT).success).toBe(true);
  });

  it('rejeita faturamento zero, negativo e acima do limite', () => {
    for (const revenueCents of [0, -100, 100_000_000_000_000]) {
      const parsed = simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, revenueCents });
      expect(parsed.success, `faturamento ${revenueCents} deveria ser rejeitado`).toBe(false);
    }
  });

  it('rejeita grau do dano fora de 0–3 e gravidade inválida', () => {
    expect(simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, damageDegree: 4 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, gravity: 'gravissima' }).success).toBe(false);
  });

  it('rejeita contagem de casos negativa ou acima de 20', () => {
    expect(simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, reincidenciaGenerica: -1 }).success).toBe(false);
    expect(simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, corretivaDescumprida: 21 }).success).toBe(false);
  });

  it('rejeita simulação sem a LGPD nas leis', () => {
    const parsed = simulationInputSchema.safeParse({
      ...DEFAULT_SIMULATION_INPUT,
      applyCp02: true,
      laws: ['eca-digital'],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejeita lista de leis vazia', () => {
    expect(simulationInputSchema.safeParse({ ...DEFAULT_SIMULATION_INPUT, laws: [] }).success).toBe(false);
  });
});
