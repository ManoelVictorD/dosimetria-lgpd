/**
 * App.tsx — concha do app: cabeçalho, abas e rodapé.
 *
 * Abas: Simulador · Cenários salvos · Parâmetros · Aprenda. Os parâmetros
 * ativos vivem aqui (carregados do IndexedDB na abertura, com o padrão
 * como fallback) e descem para o simulador e para a tela de parâmetros.
 */
import { useEffect, useState } from 'react';
import { DEFAULT_PARAMETERS, type ParameterSet } from './lib/parameters';
import { ensureDefaultParameters, type SavedSimulation } from './db/db';
import { Simulador } from './pages/Simulador';
import { Historico } from './pages/Historico';
import { Parametros } from './pages/Parametros';
import { Aprenda } from './pages/Aprenda';

type Tab = 'simulador' | 'historico' | 'parametros' | 'aprenda';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'simulador', label: 'Simulador' },
  { id: 'historico', label: 'Cenários salvos' },
  { id: 'parametros', label: 'Parâmetros' },
  { id: 'aprenda', label: 'Aprenda' },
];

export default function App() {
  useEffect(() => { document.getElementById('carregando-inicial')?.remove(); }, []);
  const [tab, setTab] = useState<Tab>('simulador');
  const [params, setParams] = useState<ParameterSet>(DEFAULT_PARAMETERS);
  const [loadRequest, setLoadRequest] = useState<SavedSimulation | null>(null);

  useEffect(() => {
    let cancelled = false;
    void ensureDefaultParameters()
      .then((active) => {
        if (!cancelled) setParams(active);
      })
      .catch(() => {
        // IndexedDB indisponível (modo privado, por exemplo): o app segue
        // com os parâmetros padrão em memória — nada quebra (baseline A10).
        if (!cancelled) setParams(DEFAULT_PARAMETERS);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLoad(sim: SavedSimulation) {
    setLoadRequest(sim);
    setTab('simulador');
  }

  return (
    <div className="paper-texture min-h-screen">
      <header className="border-b-4 border-double border-wine-800 bg-wine-950 text-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-wine-200">
            Autoridade Nacional de Proteção de Dados · LGPD
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Dosimetria LGPD
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-wine-200 sm:text-base">
            Quanto a ANPD pode multar a sua empresa — pela regra que vale hoje e pela minuta que pode
            valer amanhã. Simulação educativa, local e gratuita: nenhum dado sai do seu aparelho.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-wine-800 px-3 py-1">Res. CD/ANPD nº 4/2023</span>
            <span className="rounded-full bg-wine-800 px-3 py-1">Minuta CP 02/2026</span>
            <span className="rounded-full bg-wine-800 px-3 py-1">100% offline</span>
            <span className="rounded-full bg-wine-800 px-3 py-1">Parâmetros v{params.version}</span>
          </div>
        </div>
        <nav className="border-t border-wine-800/60" aria-label="Seções do app">
          <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 sm:px-6" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap px-4 py-3 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-wine-300 ${
                  tab === t.id
                    ? 'border-b-2 border-wine-200 text-white'
                    : 'text-wine-200 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        {tab === 'simulador' ? (
          <Simulador
            key={loadRequest?.id ?? 'novo'}
            params={params}
            initialInput={loadRequest?.input}
          />
        ) : null}
        {tab === 'historico' ? <Historico onLoad={handleLoad} /> : null}
        {tab === 'parametros' ? <Parametros params={params} onParamsChanged={setParams} /> : null}
        {tab === 'aprenda' ? <Aprenda /> : null}
      </main>

      <footer className="border-t border-wine-200 py-6">
        <div className="mx-auto max-w-5xl px-4 text-center text-xs leading-relaxed text-ink-faint sm:px-6">
          <p>
            <strong className="text-wine-900">Dosimetria LGPD</strong> — simulador educativo da multa
            administrativa da ANPD. Não é consultoria jurídica, não é previsão do valor que será
            aplicado e não substitui contador ou advogado.
          </p>
          <p className="mt-1">
            Regra vigente: Resolução CD/ANPD nº 4/2023 · Minuta: Consulta Pública ANPD nº 02/2026
            (encerrada em 30/11/2026) · Código aberto (MIT) · Seus dados ficam no seu aparelho.
          </p>
        </div>
      </footer>
    </div>
  );
}
