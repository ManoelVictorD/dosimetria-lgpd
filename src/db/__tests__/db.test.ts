import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DEFAULT_PARAMETERS } from '../../lib/parameters';
import { simulate, type SimulationInput } from '../../lib/dosimetria';
import {
  activateParameterSet,
  db,
  ensureDefaultParameters,
  listParameterSets,
  saveSimulation,
} from '../db';

const INPUT: SimulationInput = {
  revenueCents: 120_000_000,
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

describe('db (Dexie, local)', () => {
  it('garante os parâmetros padrão e os devolve como ativos', async () => {
    const params = await ensureDefaultParameters();
    expect(params.version).toBe(DEFAULT_PARAMETERS.version);
    const again = await ensureDefaultParameters();
    expect(again.version).toBe(DEFAULT_PARAMETERS.version);
    // Sem duplicar a versão padrão.
    expect(await db.parameterSets.where('version').equals(DEFAULT_PARAMETERS.version).count()).toBe(1);
  });

  it('salva a simulação com foto do resultado e a lista', async () => {
    const result = simulate(INPUT, DEFAULT_PARAMETERS);
    const id = await saveSimulation('Vazamento do CRM', INPUT, result);
    const saved = await db.simulations.get(id);
    expect(saved?.name).toBe('Vazamento do CRM');
    expect(saved?.result.totalCents).toBe(304_000);
    expect(saved?.parametersVersion).toBe('1.0.0');
    expect(saved?.input.revenueCents).toBe(120_000_000);
  });

  it('ativar outra versão desativa a anterior (só uma ativa)', async () => {
    await ensureDefaultParameters();
    const id = await db.parameterSets.add({
      version: '9.9.9',
      effectiveFrom: '2026-12-09',
      source: 'teste',
      notes: 'teste',
      data: { ...DEFAULT_PARAMETERS, version: '9.9.9' },
      active: false,
      createdAt: Date.now(),
    });
    await activateParameterSet(id as number);
    const versions = await listParameterSets();
    expect(versions.filter((v) => v.active)).toHaveLength(1);
    expect(versions.find((v) => v.active)?.version).toBe('9.9.9');
  });
});
