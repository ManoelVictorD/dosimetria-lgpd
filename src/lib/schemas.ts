/**
 * schemas.ts — validação de TODA entrada do usuário com Zod (baseline A9).
 *
 * Nenhum valor digitado chega ao motor de cálculo sem passar por aqui:
 * tipo, formato, faixa e lista de valores permitidos. Entrada inválida é
 * rejeitada com mensagem em pt-BR — nunca quebra o app, nunca vira NaN
 * no cálculo (baseline A10).
 */
import { z } from 'zod';
import type { SimulationInput } from './dosimetria';

/** Faturamento em centavos: de R$ 0,01 até R$ 999.999.999.999,99. */
export const revenueCentsSchema = z
  .number({ error: 'informe o faturamento' })
  .int('o faturamento precisa ser um valor inteiro em centavos')
  .min(1, 'o faturamento precisa ser maior que zero')
  .max(99_999_999_999_999, 'faturamento acima do limite suportado (R$ 999.999.999.999,99)');

/** Contagem de casos (reincidência, medidas descumpridas): 0 a 20. */
export const caseCountSchema = z
  .number({ error: 'informe um número' })
  .int('use um número inteiro')
  .min(0, 'não pode ser negativo')
  .max(20, 'no máximo 20 casos por item');

export const simulationInputSchema = z
  .object({
    revenueCents: revenueCentsSchema,
    gravity: z.enum(['leve', 'media', 'grave'], { error: 'escolha a gravidade da infração' }),
    damageDegree: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)], {
      error: 'o grau do dano vai de 0 a 3',
    }),
    titularesAfetados: z
      .number()
      .int('use um número inteiro')
      .min(0, 'não pode ser negativo')
      .max(1_000_000_000, 'número de titulares acima do limite suportado')
      .nullable(),
    dadosSensiveis: z.boolean(),
    cessacao: z.enum(['antes-preparatorio', 'apos-preparatorio', 'apos-sancionador', 'nao-cessou']),
    boasPraticas: z.boolean(),
    medidas: z.enum(['antes', 'apos', 'nenhuma']),
    cooperacao: z.boolean(),
    reincidenciaGenerica: caseCountSchema,
    reincidenciaEspecifica: caseCountSchema,
    orientacaoDescumprida: caseCountSchema,
    corretivaDescumprida: caseCountSchema,
    applyCp02: z.boolean(),
    laws: z
      .array(z.enum(['lgpd', 'eca-digital', 'marco-civil']))
      .min(1, 'escolha ao menos uma lei')
      .refine((laws) => laws.includes('lgpd'), {
        message: 'a LGPD sempre faz parte da simulação',
      }),
    sameFactsAndGrounds: z.boolean(),
  })
  .refine((input) => !input.applyCp02 || input.laws.length >= 1, {
    message: 'com a minuta CP 02/2026, escolha as leis que a conduta viola',
  }) satisfies z.ZodType<SimulationInput>;

/** Entrada padrão do simulador (primeira abertura). */
export const DEFAULT_SIMULATION_INPUT: SimulationInput = {
  revenueCents: 1_200_000_00, // R$ 1.200.000,00 — PME típica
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
