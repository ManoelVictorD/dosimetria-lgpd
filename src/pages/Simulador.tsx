/**
 * Simulador.tsx — o questionário e o resultado da simulação.
 *
 * Fluxo: o usuário descreve o caso (faturamento, gravidade, grau do dano,
 * atenuantes e agravantes) → o motor (`dosimetria.ts`) calcula a faixa
 * pela regra vigente e, se pedido, pela minuta da CP 02/2026 → a tela
 * mostra a régua da multa, o detalhamento por lei e o plano de redução.
 * Tudo é validado com Zod antes de calcular (baseline A9) e nada sai do
 * navegador (Dexie local).
 */
import { useMemo, useState } from 'react';
import type { SimulationInput } from '../lib/dosimetria';
import { simulate } from '../lib/dosimetria';
import { formatBRL, parseBRLToCents } from '../lib/money';
import {
  DAMAGE_DEGREE_LABELS,
  GRAVITY_DESCRIPTIONS,
  GRAVITY_LABELS,
  type Gravity,
  type ParameterSet,
} from '../lib/parameters';
import { DEFAULT_SIMULATION_INPUT, simulationInputSchema } from '../lib/schemas';
import { saveSimulation } from '../db/db';
import { FineGauge } from '../components/FineGauge';
import { Card, Field, GhostButton, PrimaryButton, SectionTitle, WarningBanner, inputClassName, selectClassName } from '../components/ui';

const GRAVITIES: Gravity[] = ['leve', 'media', 'grave'];

function Counter({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
      <div>
        <span className="block text-sm font-semibold text-wine-900">{label}</span>
        {hint ? <span className="block text-xs text-ink-faint">{hint}</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`diminuir ${label}`}
          onClick={() => onChange(Math.max(0, value - 1))}
          className="h-8 w-8 rounded-md border border-wine-300 text-lg font-bold text-wine-800 hover:bg-wine-50 focus:outline-none focus:ring-2 focus:ring-wine-200"
        >
          −
        </button>
        <output className="w-8 text-center text-base font-bold text-ink" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          aria-label={`aumentar ${label}`}
          onClick={() => onChange(Math.min(20, value + 1))}
          className="h-8 w-8 rounded-md border border-wine-300 text-lg font-bold text-wine-800 hover:bg-wine-50 focus:outline-none focus:ring-2 focus:ring-wine-200"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function Simulador({ params, initialInput }: { params: ParameterSet; initialInput?: SimulationInput }) {
  const [revenueText, setRevenueText] = useState(
    initialInput ? (initialInput.revenueCents / 100).toFixed(2).replace('.', ',') : '1.200.000,00',
  );
  const [input, setInput] = useState<SimulationInput>(initialInput ?? DEFAULT_SIMULATION_INPUT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ReturnType<typeof simulate> | null>(null);
  const [saveName, setSaveName] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  const revenueCents = useMemo(() => parseBRLToCents(revenueText), [revenueText]);

  function update(patch: Partial<SimulationInput>) {
    setInput((prev) => ({ ...prev, ...patch }));
    setResult(null);
    setSaveMessage('');
  }

  function handleSimulate() {
    const nextErrors: Record<string, string> = {};
    if (revenueCents === null) {
      nextErrors.revenue = 'informe um faturamento válido em reais (ex.: 1.200.000,00)';
    }
    const parsed = simulationInputSchema.safeParse({
      ...input,
      revenueCents: revenueCents ?? -1,
    });
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'geral');
        nextErrors[key] = issue.message;
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !parsed.success) return;
    setResult(simulate(parsed.data, params));
  }

  async function handleSave() {
    if (!result) return;
    try {
      await saveSimulation(saveName || `Simulação ${new Date().toLocaleDateString('pt-BR')}`, input, result);
      setSaveMessage('Simulação salva em "Cenários salvos".');
      setSaveName('');
    } catch {
      setSaveMessage('Não foi possível salvar — o armazenamento local pode estar indisponível.');
    }
  }

  const laws = input.laws;

  return (
    <div className="space-y-6">
      <WarningBanner>
        Simulação educativa, não é consultoria jurídica nem previsão do valor que a ANPD vai aplicar — a
        autoridade decide caso a caso, com contraditório e ampla defesa. Confirme com seu contador e seu
        advogado antes de qualquer decisão. Os números seguem a Resolução CD/ANPD nº 4/2023 e, quando
        marcada, a minuta da CP 02/2026 (ainda sem vigor).
      </WarningBanner>

      <Card>
        <SectionTitle index="01" title="O caso">
          Descreva a situação da empresa. Só o faturamento é obrigatório — o resto tem valor padrão que
          você ajusta ao caso.
        </SectionTitle>

        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Faturamento anual no Brasil (último exercício, sem tributos)"
            hint="É a base do cálculo da multa. Use o faturamento da pessoa jurídica, do grupo ou do conglomerado, conforme o caso."
            error={errors.revenue ?? errors.revenueCents}
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-faint" aria-hidden="true">
                R$
              </span>
              <input
                className={`${inputClassName} pl-10`}
                inputMode="decimal"
                value={revenueText}
                onChange={(e) => {
                  setRevenueText(e.target.value);
                  setResult(null);
                }}
                placeholder="1.200.000,00"
                aria-label="Faturamento anual em reais"
              />
            </div>
          </Field>

          <Field
            label="Titulares afetados (opcional)"
            hint="Não entra na fórmula — ajuda a classificar a gravidade (larga escala pesa para 'grave')."
            error={errors.titularesAfetados}
          >
            <input
              className={inputClassName}
              inputMode="numeric"
              type="number"
              min={0}
              value={input.titularesAfetados ?? ''}
              onChange={(e) => {
                const v = e.target.value === '' ? null : Number(e.target.value);
                update({ titularesAfetados: Number.isFinite(v) ? (v as number) : null });
              }}
              placeholder="ex.: 5000"
            />
          </Field>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-wine-900">Classificação da infração (art. 8º da Res. nº 4/2023)</legend>
          <div className="mt-2 grid gap-3 md:grid-cols-3" role="radiogroup" aria-label="Gravidade da infração">
            {GRAVITIES.map((g) => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={input.gravity === g}
                onClick={() => update({ gravity: g })}
                className={`rounded-xl border-2 p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-wine-300 ${
                  input.gravity === g
                    ? 'border-wine-800 bg-wine-50 shadow-sm'
                    : 'border-wine-200 bg-white hover:border-wine-300'
                }`}
              >
                <span className="font-display text-lg font-bold text-wine-900">{GRAVITY_LABELS[g]}</span>
                <span className="mt-1 block text-xs leading-relaxed text-ink-soft">{GRAVITY_DESCRIPTIONS[g]}</span>
                <span className="mt-2 block text-xs font-bold text-wine-700">
                  Alíquota LGPD: {(params.laws.lgpd.rates[g].min * 100).toFixed(2).replace('.', ',')}% a{' '}
                  {(params.laws.lgpd.rates[g].max * 100).toFixed(2).replace('.', ',')}% do faturamento
                </span>
              </button>
            ))}
          </div>
          {errors.gravity ? (
            <p role="alert" className="mt-1 text-xs font-semibold text-wine-700">
              {errors.gravity}
            </p>
          ) : null}
        </fieldset>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Grau do dano" hint="Quanto maior o dano, mais perto do topo da faixa fica a alíquota-base.">
            <select
              className={selectClassName}
              value={input.damageDegree}
              onChange={(e) => update({ damageDegree: Number(e.target.value) as 0 | 1 | 2 | 3 })}
            >
              {[0, 1, 2, 3].map((d) => (
                <option key={d} value={d}>
                  {DAMAGE_DEGREE_LABELS[d]}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Dados sensíveis ou de criança, adolescente ou idoso?" hint="Esse elemento pesa para classificar a infração como grave.">
            <div className="flex items-center gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
              <input
                id="dados-sensiveis"
                type="checkbox"
                checked={input.dadosSensiveis}
                onChange={(e) => update({ dadosSensiveis: e.target.checked })}
                className="h-5 w-5 accent-wine-800"
              />
              <label htmlFor="dados-sensiveis" className="text-sm font-semibold text-wine-900">
                Sim — há dado sensível, de criança/adolescente ou de idoso
              </label>
            </div>
          </Field>
        </div>
      </Card>

      <Card>
        <SectionTitle index="02" title="O que pesa a favor (atenuantes)">
          Atenuantes reduzem o valor-base — a soma delas pode cortar a multa em até 75% ou mais, conforme o
          momento em que cada medida é tomada.
        </SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          <Field
            label="Cessação da infração"
            hint="Quanto antes cessar, maior a redução: 75% antes do procedimento preparatório, 50% até o sancionador, 30% até a decisão."
          >
            <select
              className={selectClassName}
              value={input.cessacao}
              onChange={(e) => update({ cessacao: e.target.value as SimulationInput['cessacao'] })}
            >
              <option value="nao-cessou">Ainda não cessou</option>
              <option value="antes-preparatorio">Cessou antes de qualquer procedimento (−75%)</option>
              <option value="apos-preparatorio">Cessou após o preparatório, até o sancionador (−50%)</option>
              <option value="apos-sancionador">Cessou após o sancionador, até a decisão (−30%)</option>
            </select>
          </Field>
          <Field
            label="Medidas para mitigar ou reverter os efeitos"
            hint="20% se adotadas antes de qualquer procedimento; 10% se depois do preparatório."
          >
            <select
              className={selectClassName}
              value={input.medidas}
              onChange={(e) => update({ medidas: e.target.value as SimulationInput['medidas'] })}
            >
              <option value="nenhuma">Nenhuma medida adotada</option>
              <option value="antes">Adotadas antes de qualquer procedimento (−20%)</option>
              <option value="apos">Adotadas após o preparatório (−10%)</option>
            </select>
          </Field>
          <div className="flex items-center gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
            <input
              id="boas-praticas"
              type="checkbox"
              checked={input.boasPraticas}
              onChange={(e) => update({ boasPraticas: e.target.checked })}
              className="h-5 w-5 accent-wine-800"
            />
            <label htmlFor="boas-praticas" className="text-sm font-semibold text-wine-900">
              Política de boas práticas e governança (−20%)
            </label>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
            <input
              id="cooperacao"
              type="checkbox"
              checked={input.cooperacao}
              onChange={(e) => update({ cooperacao: e.target.checked })}
              className="h-5 w-5 accent-wine-800"
            />
            <label htmlFor="cooperacao" className="text-sm font-semibold text-wine-900">
              Cooperação com a ANPD e boa-fé (−5%)
            </label>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle index="03" title="O que pesa contra (agravantes)">
          Cada caso soma um percentual ao valor-base, até o teto de cada fator. Reincidência conta os
          últimos 5 anos.
        </SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          <Counter
            label="Reincidência genérica"
            hint="+5% por caso, até 20%"
            value={input.reincidenciaGenerica}
            onChange={(v) => update({ reincidenciaGenerica: v })}
          />
          <Counter
            label="Reincidência específica"
            hint="+10% por caso, até 40% — e tira a advertência"
            value={input.reincidenciaEspecifica}
            onChange={(v) => update({ reincidenciaEspecifica: v })}
          />
          <Counter
            label="Medidas de orientação descumpridas"
            hint="+20% por caso, até 80%"
            value={input.orientacaoDescumprida}
            onChange={(v) => update({ orientacaoDescumprida: v })}
          />
          <Counter
            label="Medidas corretivas descumpridas"
            hint="+30% por caso, até 90%"
            value={input.corretivaDescumprida}
            onChange={(v) => update({ corretivaDescumprida: v })}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle index="04" title="Minuta CP 02/2026 — uma conduta, várias leis">
          A minuta em consulta propõe somar uma multa por lei quando a mesma conduta viola mais de uma
          norma (LGPD, ECA Digital e Marco Civil). Hoje ela não vale — marque para ver o que mudaria se o
          texto final for publicado como está.
        </SectionTitle>
        <div className="flex items-center gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
          <input
            id="cp02"
            type="checkbox"
            checked={input.applyCp02}
            onChange={(e) =>
              update({
                applyCp02: e.target.checked,
                laws: e.target.checked ? ['lgpd'] : ['lgpd'],
                sameFactsAndGrounds: false,
              })
            }
            className="h-5 w-5 accent-wine-800"
          />
          <label htmlFor="cp02" className="text-sm font-semibold text-wine-900">
            Aplicar a minuta da CP 02/2026 (projeção — ainda não vigente)
          </label>
        </div>
        {input.applyCp02 ? (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-ink-soft">A mesma conduta viola também:</p>
            <div className="flex flex-wrap gap-3">
              {(['eca-digital', 'marco-civil'] as const).map((law) => (
                <label key={law} className="flex items-center gap-2 rounded-lg border border-wine-200 bg-white px-3 py-2 text-sm font-semibold text-wine-900">
                  <input
                    type="checkbox"
                    checked={laws.includes(law)}
                    onChange={(e) =>
                      update({
                        laws: e.target.checked
                          ? [...laws, law]
                          : laws.filter((l) => l !== law),
                      })
                    }
                    className="h-5 w-5 accent-wine-800"
                  />
                  {law === 'eca-digital' ? 'ECA Digital (crianças e adolescentes)' : 'Marco Civil da Internet'}
                </label>
              ))}
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-wine-200 bg-white px-3 py-2">
              <input
                id="mesmos-fatos"
                type="checkbox"
                checked={input.sameFactsAndGrounds}
                onChange={(e) => update({ sameFactsAndGrounds: e.target.checked })}
                className="h-5 w-5 accent-wine-800"
              />
              <label htmlFor="mesmos-fatos" className="text-sm text-ink-soft">
                <strong className="text-wine-900">Mesmos fatos e mesmo fundamento</strong> — as normas
                protegem o mesmo bem e os fatos de uma infração bastam para caracterizar a outra (art.
                4º-A, §1º da minuta: vira infração única, com a pena da norma especial ou a mais grave).
              </label>
            </div>
          </div>
        ) : null}
        <div className="mt-5">
          <PrimaryButton onClick={handleSimulate}>Calcular a faixa da multa</PrimaryButton>
        </div>
        {Object.keys(errors).length > 0 ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-wine-700">
            Revise os campos marcados antes de calcular.
          </p>
        ) : null}
      </Card>

      {result ? (
        <div id="laudo-simulacao">
          <Card className="border-2 border-wine-800">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-wine-900">Laudo da simulação</h2>
              <span className="rounded-full bg-wine-100 px-3 py-1 text-xs font-bold text-wine-800">
                Parâmetros v{result.parametersVersion} · {input.applyCp02 ? 'regra vigente + minuta CP 02/2026' : 'regra vigente (Res. nº 4/2023)'}
              </span>
            </div>
            <div className="rule-double mt-3" aria-hidden="true" />

            <div className="mt-5">
              <FineGauge
                minCents={result.totalMinCents}
                valueCents={result.totalCents}
                maxCents={result.totalMaxCents}
                capCents={Math.min(...result.laws.map((l) => l.capCents))}
              />
            </div>

            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-wine-50 p-4">
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">Piso da faixa</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-wine-900">{formatBRL(result.totalMinCents)}</dd>
              </div>
              <div className="rounded-xl bg-wine-800 p-4 text-white">
                <dt className="text-xs font-bold uppercase tracking-wide text-wine-200">Valor estimado</dt>
                <dd className="mt-1 font-display text-2xl font-bold">{formatBRL(result.totalCents)}</dd>
              </div>
              <div className="rounded-xl bg-wine-50 p-4">
                <dt className="text-xs font-bold uppercase tracking-wide text-ink-faint">Teto da faixa</dt>
                <dd className="mt-1 font-display text-2xl font-bold text-wine-900">{formatBRL(result.totalMaxCents)}</dd>
              </div>
            </dl>

            {result.summedAcrossLaws ? (
              <p className="mt-4 rounded-lg bg-gold-100 px-3 py-2 text-sm text-wine-950">
                <strong>Minuta CP 02/2026 aplicada:</strong> a mesma conduta viola mais de uma lei — as
                multas foram somadas (art. 4º-A da minuta). Sem a minuta, só a LGPD contaria.
              </p>
            ) : null}
            {result.singleLawApplied ? (
              <p className="mt-4 rounded-lg bg-gold-100 px-3 py-2 text-sm text-wine-950">
                <strong>Infração única (art. 4º-A, §1º):</strong> identidade de sujeito, fatos e
                fundamentos — aplicou-se uma só multa, a de maior valor (
                {result.singleLaw === 'eca-digital'
                  ? 'ECA Digital'
                  : result.singleLaw === 'marco-civil'
                    ? 'Marco Civil'
                    : 'LGPD'}
                ).
              </p>
            ) : null}

            <div className="mt-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-ink-faint">Detalhamento por lei</h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-wine-800 text-wine-900">
                      <th className="py-2 pr-2 font-bold">Lei</th>
                      <th className="py-2 pr-2 font-bold">Alíquota-base</th>
                      <th className="py-2 pr-2 font-bold">Valor-base</th>
                      <th className="py-2 pr-2 font-bold">Fator</th>
                      <th className="py-2 pr-2 font-bold">Multa</th>
                      <th className="py-2 font-bold">Teto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.laws.map((b) => (
                      <tr key={b.law} className="border-b border-wine-100">
                        <td className="py-2 pr-2 font-semibold text-wine-900">
                          {b.lawName}
                          {b.isDraft ? ' (minuta)' : ''}
                          {b.capped ? ' — teto aplicado' : ''}
                        </td>
                        <td className="py-2 pr-2">{(b.baseRate * 100).toFixed(3).replace('.', ',')}%</td>
                        <td className="py-2 pr-2">{formatBRL(b.baseCents)}</td>
                        <td className="py-2 pr-2">
                          × {b.factor.toFixed(2).replace('.', ',')} ({b.agravantesPct > 0 ? `+${Math.round(b.agravantesPct * 100)}%` : '0%'}
                          {b.atenuantesPct > 0 ? ` −${Math.round(b.atenuantesPct * 100)}%` : ''})
                        </td>
                        <td className="py-2 pr-2 font-bold text-wine-900">{formatBRL(b.valueCents)}</td>
                        <td className="py-2">{formatBRL(b.capCents)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-ink-faint">
                Fórmula: Vmulta = Vbase × (1 + agravantes − atenuantes), travada no teto legal. A faixa
                (piso–teto) usa a alíquota mínima com o máximo de atenuantes e a alíquota máxima com o
                máximo de agravantes.
              </p>
            </div>

            <div className="mt-5 rounded-xl border border-wine-200 bg-wine-50 p-4">
              <h3 className="font-display text-lg font-bold text-wine-900">Sanção mais provável</h3>
              {result.sanction === 'advertencia-possivel' ? (
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  <strong className="text-wine-900">Advertência é possível.</strong> Infração leve ou
                  média, sem reincidência específica: o regulamento prevê advertência quando não há
                  reincidência específica ou quando bastam medidas corretivas. A ANPD pode, ainda assim,
                  aplicar multa — a decisão é caso a caso.
                </p>
              ) : (
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  <strong className="text-wine-900">Multa simples.</strong> Infração grave ou com
                  reincidência específica: o regulamento prevê multa simples (além de sanções não
                  pecuniárias, como publicização, bloqueio ou eliminação dos dados).
                </p>
              )}
            </div>

            <div className="mt-5">
              <h3 className="font-display text-lg font-bold text-wine-900">O que fazer agora para reduzir</h3>
              {result.reductionPlan.length === 0 ? (
                <p className="mt-1 text-sm text-ink-soft">
                  Todas as atenuantes do regulamento já estão aplicadas nesta simulação — o valor estimado
                  já é o menor que o modelo permite para este caso. O próximo passo é documentar cada
                  medida (atas, prints, políticas) para comprovar na fiscalização.
                </p>
              ) : (
                <ol className="mt-2 space-y-3">
                  {result.reductionPlan.map((action, i) => (
                    <li key={action.id} className="flex gap-3 rounded-xl border border-wine-200 bg-white p-4">
                      <span className="font-display text-xl font-bold text-wine-300" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="font-bold text-wine-900">
                          {action.title}{' '}
                          <span className="text-sm font-semibold text-wine-700">
                            — economiza cerca de {formatBRL(action.savingCents)} (de{' '}
                            {formatBRL(result.totalCents)} para {formatBRL(action.newTotalCents)})
                          </span>
                        </p>
                        <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{action.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                Lembrete: na minuta da CP 02/2026, o ônus de comprovar as atenuantes passa a ser do
                infrator — guarde as evidências. E o incidente tem que ser comunicado à ANPD em 3 dias
                úteis (art. 48 da LGPD): não comunicar é a infração mais recorrente da autoridade.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-wine-200 pt-4">
              <input
                className={`${inputClassName} max-w-[280px]`}
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="Nome do cenário (ex.: vazamento do CRM)"
                aria-label="Nome do cenário para salvar"
              />
              <PrimaryButton onClick={handleSave}>Salvar cenário</PrimaryButton>
              <GhostButton onClick={() => window.print()}>Imprimir laudo</GhostButton>
              {saveMessage ? <span className="text-sm font-semibold text-wine-700">{saveMessage}</span> : null}
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
