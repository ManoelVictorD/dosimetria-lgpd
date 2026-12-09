/**
 * Parametros.tsx — alíquotas e fatores como dados versionados editáveis.
 *
 * O usuário vê a versão ativa, edita as alíquotas/faixas/tetos e salva como
 * uma NOVA versão (a anterior fica guardada — nada é sobrescrito). A versão
 * ativa é a que o simulador usa. Dá também para exportar/importar o conjunto
 * em JSON e restaurar o padrão. Tudo validado antes de ativar (baseline
 * A9/A10): conjunto inválido é recusado com a lista de problemas.
 */
import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { DEFAULT_PARAMETERS, validateParameterSet, type Gravity, type LawId, type ParameterSet } from '../lib/parameters';
import { activateParameterSet, db } from '../db/db';
import { formatBRL } from '../lib/money';
import { Card, GhostButton, PrimaryButton, SectionTitle, inputClassName } from '../components/ui';

const LAWS: Array<{ id: LawId; label: string }> = [
  { id: 'lgpd', label: 'LGPD' },
  { id: 'eca-digital', label: 'ECA Digital (minuta)' },
  { id: 'marco-civil', label: 'Marco Civil (minuta)' },
];
const GRAVITIES: Gravity[] = ['leve', 'media', 'grave'];

function pctField(value: number): string {
  return (value * 100).toFixed(3).replace('.', ',');
}

export function Parametros({ params, onParamsChanged }: { params: ParameterSet; onParamsChanged: (p: ParameterSet) => void }) {
  // Lista reativa de versões (useLiveQuery): qualquer mudança no IndexedDB
  // re-renderiza sozinha, sem efeito de carregamento.
  const stored = useLiveQuery(() => db.parameterSets.toArray(), [], []);
  const versions = useMemo(
    () =>
      (stored ?? [])
        .slice()
        .sort((a, b) => Number(b.active) - Number(a.active) || b.createdAt - a.createdAt),
    [stored],
  );
  const [draft, setDraft] = useState<ParameterSet>(params);
  const [prevParams, setPrevParams] = useState<ParameterSet>(params);
  const [message, setMessage] = useState('');
  const [problems, setProblems] = useState<string[]>([]);

  // Ajuste durante a renderização (padrão recomendado do React): quando os
  // parâmetros ativos mudam fora (ex.: outra versão ativada), o rascunho
  // acompanha — sem setState dentro de efeito.
  if (prevParams !== params) {
    setPrevParams(params);
    setDraft(params);
  }

  function setRate(law: LawId, gravity: Gravity, edge: 'min' | 'max', text: string) {
    const value = Number(text.replace(',', '.')) / 100;
    setDraft((prev) => ({
      ...prev,
      laws: {
        ...prev.laws,
        [law]: {
          ...prev.laws[law],
          rates: { ...prev.laws[law].rates, [gravity]: { ...prev.laws[law].rates[gravity], [edge]: value } },
        },
      },
    }));
  }

  function setCapPct(law: LawId, text: string) {
    const value = Number(text.replace(',', '.')) / 100;
    setDraft((prev) => ({
      ...prev,
      laws: { ...prev.laws, [law]: { ...prev.laws[law], cap: { ...prev.laws[law].cap, pct: value } } },
    }));
  }

  function setCapAbsolute(law: LawId, text: string) {
    const cents = Math.round(Number(text.replace(/\D/g, '')) * 100);
    setDraft((prev) => ({
      ...prev,
      laws: { ...prev.laws, [law]: { ...prev.laws[law], cap: { ...prev.laws[law].cap, absoluteCents: cents } } },
    }));
  }

  function bumpVersion(version: string): string {
    const parts = version.split('.').map((n) => Number(n));
    if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n))) return `${version}.1`;
    return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
  }

  async function saveNewVersion() {
    const next: ParameterSet = {
      ...draft,
      version: bumpVersion(draft.version),
      effectiveFrom: new Date().toISOString().slice(0, 10),
      source: `${draft.source} (editado pelo usuário em ${new Date().toLocaleDateString('pt-BR')})`,
      notes: `Versão editada a partir da v${draft.version}. Confira os valores antes de usar — alíquotas editadas mudam todas as simulações novas.`,
    };
    const found = validateParameterSet(next);
    setProblems(found);
    if (found.length > 0) {
      setMessage('A nova versão tem problemas — corrija antes de salvar.');
      return;
    }
    try {
      const id = await db.parameterSets.add({
        version: next.version,
        effectiveFrom: next.effectiveFrom,
        source: next.source,
        notes: next.notes,
        data: next,
        active: false,
        createdAt: Date.now(),
      });
      await activateParameterSet(id as number);
      onParamsChanged(next);
      setMessage(`Versão ${next.version} salva e ativada. As simulações antigas não mudam.`);
    } catch {
      setMessage('Não foi possível salvar a nova versão.');
    }
  }

  async function restoreDefault() {
    try {
      const id = await db.parameterSets.add({
        version: `${DEFAULT_PARAMETERS.version}-restaurado-${Date.now()}`,
        effectiveFrom: DEFAULT_PARAMETERS.effectiveFrom,
        source: DEFAULT_PARAMETERS.source,
        notes: 'Padrão restaurado pelo usuário.',
        data: { ...DEFAULT_PARAMETERS, version: DEFAULT_PARAMETERS.version },
        active: false,
        createdAt: Date.now(),
      });
      await activateParameterSet(id as number);
      onParamsChanged(DEFAULT_PARAMETERS);
      setMessage('Parâmetros padrão restaurados e ativados.');
    } catch {
      setMessage('Não foi possível restaurar o padrão.');
    }
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(params, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dosimetria-lgpd-parametros-v${params.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="01" title="Alíquotas, tetos e fatores — dados, não código">
          Estes números vêm da Resolução CD/ANPD nº 4/2023 (Apêndice I) e da minuta da CP 02/2026. Quando a
          ANPD publicar o texto final, edite aqui e salve como versão nova — o motor de cálculo não muda.
          A versão ativa é a v{params.version} (vigente desde {params.effectiveFrom}).
        </SectionTitle>
        <p className="text-xs leading-relaxed text-ink-faint">Fonte: {params.source}</p>

        {LAWS.map(({ id, label }) => (
          <div key={id} className="mt-5">
            <h3 className="font-display text-lg font-bold text-wine-900">{label}</h3>
            <p className="text-xs text-ink-faint">{params.laws[id].legalBase} — {params.laws[id].statusNote}</p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-wine-800 text-wine-900">
                    <th className="py-2 pr-2 font-bold">Gravidade</th>
                    <th className="py-2 pr-2 font-bold">Alíquota mínima (%)</th>
                    <th className="py-2 pr-2 font-bold">Alíquota máxima (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {GRAVITIES.map((g) => (
                    <tr key={g} className="border-b border-wine-100">
                      <td className="py-2 pr-2 font-semibold capitalize text-wine-900">{g}</td>
                      <td className="py-2 pr-2">
                        <input
                          className={`${inputClassName} w-28`}
                          inputMode="decimal"
                          value={pctField(draft.laws[id].rates[g].min)}
                          onChange={(e) => setRate(id, g, 'min', e.target.value)}
                          aria-label={`Alíquota mínima ${g} — ${label}`}
                        />
                      </td>
                      <td className="py-2 pr-2">
                        <input
                          className={`${inputClassName} w-28`}
                          inputMode="decimal"
                          value={pctField(draft.laws[id].rates[g].max)}
                          onChange={(e) => setRate(id, g, 'max', e.target.value)}
                          aria-label={`Alíquota máxima ${g} — ${label}`}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              <label className="text-sm font-semibold text-wine-900">
                Teto (% do faturamento){' '}
                <input
                  className={`${inputClassName} ml-1 w-24`}
                  inputMode="decimal"
                  value={pctField(draft.laws[id].cap.pct)}
                  onChange={(e) => setCapPct(id, e.target.value)}
                  aria-label={`Teto percentual — ${label}`}
                />
              </label>
              <label className="text-sm font-semibold text-wine-900">
                Teto absoluto (R$){' '}
                <input
                  className={`${inputClassName} ml-1 w-40`}
                  inputMode="numeric"
                  value={String(Math.round(draft.laws[id].cap.absoluteCents / 100))}
                  onChange={(e) => setCapAbsolute(id, e.target.value)}
                  aria-label={`Teto absoluto em reais — ${label}`}
                />{' '}
                <span className="text-xs font-normal text-ink-faint">(atual: {formatBRL(params.laws[id].cap.absoluteCents)})</span>
              </label>
            </div>
          </div>
        ))}

        <div className="mt-5 rounded-xl bg-wine-50 p-4 text-sm leading-relaxed text-ink-soft">
          <strong className="text-wine-900">Fatores de ajuste (iguais para as três leis):</strong> cessação
          75% / 50% / 30% conforme o momento; boas práticas 20%; medidas 20% / 10%; cooperação 5%;
          reincidência genérica +5% por caso (até 20%); específica +10% por caso (até 40%); medida de
          orientação descumprida +20% por caso (até 80%); medida corretiva descumprida +30% por caso (até
          90%). Os fatores não são editáveis nesta tela — eles seguem o Apêndice I; para alterá-los,
          exporte o JSON, edite e importe de volta (o arquivo passa pela mesma validação).
        </div>

        {problems.length > 0 ? (
          <div role="alert" className="mt-4 rounded-xl border border-wine-700 bg-wine-50 p-4 text-sm">
            <strong className="text-wine-900">Problemas na nova versão:</strong>
            <ul className="mt-1 list-disc pl-5 text-wine-700">
              {problems.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <PrimaryButton onClick={() => void saveNewVersion()}>Salvar como versão nova e ativar</PrimaryButton>
          <GhostButton onClick={() => void restoreDefault()}>Restaurar padrão</GhostButton>
          <GhostButton onClick={exportJson}>Exportar JSON</GhostButton>
        </div>
        {message ? <p className="mt-3 text-sm font-semibold text-wine-700">{message}</p> : null}
      </Card>

      <Card>
        <SectionTitle index="02" title="Versões guardadas">
          A ativa é a que o simulador usa. Ativar outra versão não apaga nenhuma simulação salva.
        </SectionTitle>
        {versions.length === 0 ? (
          <p className="text-sm text-ink-soft">Nenhuma versão guardada.</p>
        ) : (
          <ul className="space-y-2">
            {versions.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-wine-200 bg-white px-3 py-2 text-sm">
                <span>
                  <strong className="text-wine-900">v{v.version}</strong> · vigente desde {v.effectiveFrom}
                  {v.active ? ' · ativa' : ''}
                  <span className="block text-xs text-ink-faint">{v.notes}</span>
                </span>
                {!v.active ? (
                  <GhostButton
                    onClick={() => {
                      void (async () => {
                        await activateParameterSet(v.id as number);
                        onParamsChanged(v.data);
                                          setMessage(`Versão ${v.version} ativada.`);
                      })();
                    }}
                  >
                    Ativar
                  </GhostButton>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
