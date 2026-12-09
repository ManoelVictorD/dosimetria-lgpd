/**
 * db.ts — persistência local com Dexie (IndexedDB).
 *
 * Tudo fica no aparelho do usuário: simulações salvas e versões de
 * parâmetros nunca saem do navegador. Não há servidor, conta nem envio de
 * dado (LGPD by design — o app simula multas de proteção de dados sem
 * coletar dado pessoal de ninguém).
 *
 * Uma simulação guarda uma FOTO das entradas e do resultado (com a versão
 * dos parâmetros usada): se os parâmetros mudarem depois, a simulação
 * antiga não muda — o número que o usuário viu fica preservado.
 */
import Dexie, { type EntityTable } from 'dexie';
import type { SimulationInput, SimulationResult } from '../lib/dosimetria';
import type { ParameterSet } from '../lib/parameters';
import { DEFAULT_PARAMETERS } from '../lib/parameters';

export interface SavedSimulation {
  id?: number;
  /** Nome dado pelo usuário (ex.: "Vazamento do CRM — março"). */
  name: string;
  input: SimulationInput;
  /** Resultado no momento em que foi salvo (foto). */
  result: SimulationResult;
  /** Versão dos parâmetros usada. */
  parametersVersion: string;
  createdAt: number;
}

export interface StoredParameterSet {
  id?: number;
  version: string;
  effectiveFrom: string;
  source: string;
  notes: string;
  data: ParameterSet;
  /** A versão ativa é a que o simulador usa. */
  active: boolean;
  createdAt: number;
}

class DosimetriaDb extends Dexie {
  simulations!: EntityTable<SavedSimulation, 'id'>;
  parameterSets!: EntityTable<StoredParameterSet, 'id'>;

  constructor() {
    super('dosimetria-lgpd');
    this.version(1).stores({
      simulations: '++id, createdAt',
      parameterSets: '++id, version, active',
    });
  }
}

export const db = new DosimetriaDb();

/** Garante que a versão padrão dos parâmetros existe e está ativa. */
export async function ensureDefaultParameters(): Promise<ParameterSet> {
  const active = await db.parameterSets.where('active').equals(1).first();
  if (active) return active.data;
  const existing = await db.parameterSets.where('version').equals(DEFAULT_PARAMETERS.version).first();
  if (existing) {
    await db.parameterSets.update(existing.id as number, { active: true });
    return existing.data;
  }
  await db.parameterSets.add({
    version: DEFAULT_PARAMETERS.version,
    effectiveFrom: DEFAULT_PARAMETERS.effectiveFrom,
    source: DEFAULT_PARAMETERS.source,
    notes: DEFAULT_PARAMETERS.notes,
    data: DEFAULT_PARAMETERS,
    active: true,
    createdAt: Date.now(),
  });
  return DEFAULT_PARAMETERS;
}

/** Lista as versões de parâmetros (a ativa primeiro). */
export async function listParameterSets(): Promise<StoredParameterSet[]> {
  const all = await db.parameterSets.toArray();
  return all.sort((a, b) => Number(b.active) - Number(a.active) || b.createdAt - a.createdAt);
}

/** Ativa uma versão de parâmetros (só uma ativa por vez). */
export async function activateParameterSet(id: number): Promise<void> {
  await db.transaction('rw', db.parameterSets, async () => {
    await db.parameterSets.toCollection().modify({ active: false });
    await db.parameterSets.update(id, { active: true });
  });
}

/** Salva uma simulação com foto do resultado. */
export async function saveSimulation(
  name: string,
  input: SimulationInput,
  result: SimulationResult,
): Promise<number> {
  const id = await db.simulations.add({
    name: name.trim() || 'Simulação sem nome',
    input,
    result,
    parametersVersion: result.parametersVersion,
    createdAt: Date.now(),
  });
  if (id === undefined) throw new Error('falha ao salvar a simulação no IndexedDB');
  return id;
}
