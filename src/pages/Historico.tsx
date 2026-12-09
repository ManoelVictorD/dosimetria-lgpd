/**
 * Historico.tsx — cenários salvos (Dexie, local).
 *
 * Cada cenário guarda a foto das entradas e do resultado, com a versão dos
 * parâmetros usada — se os parâmetros mudarem, o cenário antigo não muda.
 * A lista é reativa (`useLiveQuery`): qualquer mudança no IndexedDB
 * re-renderiza sozinha, sem efeito de carregamento.
 */
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, type SavedSimulation } from '../db/db';
import { formatBRL } from '../lib/money';
import { GRAVITY_LABELS } from '../lib/parameters';
import { Card, GhostButton, PrimaryButton, SectionTitle } from '../components/ui';

export function Historico({ onLoad }: { onLoad: (sim: SavedSimulation) => void }) {
  const items = useLiveQuery(() => db.simulations.orderBy('createdAt').reverse().toArray(), [], []);
  const [error, setError] = useState('');

  async function remove(id: number) {
    try {
      await db.simulations.delete(id);
    } catch {
      setError('Não foi possível excluir o cenário.');
    }
  }

  async function clearAll() {
    try {
      await db.simulations.clear();
    } catch {
      setError('Não foi possível limpar os cenários.');
    }
  }

  const list = items ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="01" title="Cenários salvos">
          Cada cenário é uma foto: entradas, resultado e a versão dos parâmetros usada. Nada sai do seu
          aparelho.
        </SectionTitle>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-wine-700">
            {error}
          </p>
        ) : null}
        {list.length === 0 ? (
          <p className="text-sm text-ink-soft">
            Nenhum cenário salvo ainda. Faça uma simulação na aba “Simulador” e salve com um nome — por
            exemplo, um cenário por incidente ou por unidade da empresa.
          </p>
        ) : (
          <>
            <ul className="space-y-3">
              {list.map((item) => (
                <li key={item.id} className="rounded-xl border border-wine-200 bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-bold text-wine-900">{item.name}</p>
                      <p className="text-xs text-ink-faint">
                        {new Date(item.createdAt).toLocaleString('pt-BR')} · parâmetros v
                        {item.parametersVersion} · {GRAVITY_LABELS[item.input.gravity]} · grau do dano{' '}
                        {item.input.damageDegree}
                      </p>
                    </div>
                    <p className="font-display text-xl font-bold text-wine-800">
                      {formatBRL(item.result.totalCents)}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-ink-soft">
                    Faixa: {formatBRL(item.result.totalMinCents)} a {formatBRL(item.result.totalMaxCents)}
                    {item.result.summedAcrossLaws ? ' · soma de leis (minuta CP 02/2026)' : ''}
                    {item.result.singleLawApplied ? ' · infração única (art. 4º-A, §1º)' : ''}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <GhostButton onClick={() => onLoad(item)}>Carregar no simulador</GhostButton>
                    <GhostButton onClick={() => void remove(item.id as number)}>Excluir</GhostButton>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <PrimaryButton onClick={() => void clearAll()}>Limpar todos os cenários</PrimaryButton>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
