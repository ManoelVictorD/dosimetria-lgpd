/**
 * Aprenda.tsx — como a dosimetria funciona, em linguagem direta.
 *
 * Conteúdo educativo com fonte em cada número: a regra vigente, a minuta,
 * as sanções possíveis e os casos reais já julgados pela ANPD. Nenhum
 * número aqui existe sem fonte (ver README § Fontes).
 */
import { Card, SectionTitle } from '../components/ui';

const SOURCES: Array<{ label: string; url: string }> = [
  {
    label: 'Consulta Pública ANPD nº 02/2026 — minuta da revisão (Brasil Participativo)',
    url: 'https://brasilparticipativo.presidencia.gov.br/processes/regulamento-de-dosimetria/f/5854/',
  },
  {
    label: 'Transmitter (28/11/2026) — o que muda na consulta do novo cálculo',
    url: 'https://transmitter.com.br/multa-da-anpd-a-consulta-do-novo-calculo-vai-ate-30-11-e-uma-mesma-conduta-podera-somar-multas-de-leis-diferentes/',
  },
  {
    label: 'Leonardi Advogados — ANPD conclui a consulta pública sobre a revisão',
    url: 'https://www.leonardi.adv.br/insights/anpd-conclui-consulta-publica-sobre-a-revisao-do-regulamento-de-dosimetria-que-passara-a-abranger-o-eca-digital-e-o-marco-civil-da-internet/',
  },
  {
    label: 'TOTVS — Dosimetria e aplicação de sanções da LGPD (metodologia em 4 etapas)',
    url: 'https://www.totvs.com/blog/adequacao-a-legislacao/dosimetria/',
  },
  {
    label: 'ConJur (05/03/2023) — Aplicação de sanções por infração à LGPD',
    url: 'https://conjur.com.br/2023-mar-05/carolina-coelho-regulamento-aplicacao-sancoes-infracao-lgpd/',
  },
  {
    label: 'Mayer Brown (mar/2023) — Brazilian Data Protection Authority Penalties Can Now Be Applied',
    url: 'https://www.mayerbrown.com/en/pdf/insights/publications/2023/03/brazilian-data-protection-authority-penalties-can-now-be-applied?pdf-options=countrycode%3AUS',
  },
];

export function Aprenda() {
  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle index="01" title="Como a ANPD calcula a multa">
          Quatro passos, definidos no Apêndice I da Resolução CD/ANPD nº 4/2023. O simulador segue
          exatamente esta ordem.
        </SectionTitle>
        <ol className="space-y-4">
          {[
            {
              n: '1',
              title: 'Determinar a alíquota-base',
              text: 'A infração é classificada em leve, média ou grave (art. 8º). Cada classe tem uma faixa de alíquota sobre o faturamento: leve de 0,08% a 0,15%; média de 0,13% a 0,5%; grave de 0,45% a 1,5%. Dentro da faixa, pesa o grau do dano (0 a 3).',
            },
            {
              n: '2',
              title: 'Determinar o valor-base da multa',
              text: 'Valor-base = faturamento do último exercício (sem tributos) × alíquota-base. Se a infração atingir mais de um ramo da empresa, o faturamento do grupo pode entrar na conta.',
            },
            {
              n: '3',
              title: 'Determinar o valor da multa',
              text: 'Vmulta = Vbase × (1 + agravantes − atenuantes). Atenuantes: cessar a infração (30% a 75%), boas práticas (20%), medidas de mitigação (10% a 20%), cooperação e boa-fé (5%). Agravantes: reincidência genérica (+5% por caso, até 20%), específica (+10% por caso, até 40%), medida de orientação descumprida (+20% por caso, até 80%) e medida corretiva descumprida (+30% por caso, até 90%).',
            },
            {
              n: '4',
              title: 'Adequar aos limites mínimo e máximo',
              text: 'A multa simples da LGPD não passa de 2% do faturamento nem de R$ 50 milhões por infração (art. 52, II). O teto corta o valor — por maior que seja o cálculo, ele para no teto.',
            },
          ].map((step) => (
            <li key={step.n} className="flex gap-4">
              <span className="font-display text-3xl font-bold leading-none text-wine-300" aria-hidden="true">
                {step.n}
              </span>
              <div>
                <p className="font-display text-lg font-bold text-wine-900">{step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <Card>
        <SectionTitle index="02" title="As 9 sanções do art. 52 da LGPD">
          A multa é só uma delas — e nem sempre é a pior. Suspensão do banco de dados ou proibição da
          atividade pode custar mais que a multa.
        </SectionTitle>
        <ul className="grid gap-2 text-sm leading-relaxed text-ink-soft sm:grid-cols-2">
          {[
            'Advertência, com prazo para correção',
            'Multa simples — até 2% do faturamento, teto de R$ 50 milhões por infração',
            'Multa diária — observado o limite total de R$ 50 milhões',
            'Publicização da infração, depois de apurada e confirmada',
            'Bloqueio dos dados pessoais até a regularização',
            'Eliminação dos dados pessoais envolvidos na infração',
            'Suspensão parcial do banco de dados por até 6 meses (prorrogável)',
            'Suspensão da atividade de tratamento por até 6 meses (prorrogável)',
            'Proibição parcial ou total das atividades de tratamento',
          ].map((item) => (
            <li key={item} className="flex gap-2 rounded-lg border border-wine-100 bg-wine-50 px-3 py-2">
              <span className="font-bold text-wine-700" aria-hidden="true">§</span>
              {item}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle index="03" title="A minuta da CP 02/2026 — o que pode mudar">
          A consulta pública (aberta em 15/10/2026, contribuições até 30/11/2026, audiência em 29/10/2026)
          revisa o regulamento porque a ANPD virou agência reguladora (Lei nº 15.352/2026) e ganhou
          competência sobre o ECA Digital e o Marco Civil. Até o texto final ser publicado, nada disso
          vale — a simulação com a minuta é uma projeção.
        </SectionTitle>
        <ul className="space-y-3 text-sm leading-relaxed text-ink-soft">
          <li className="flex gap-2">
            <span className="font-bold text-wine-700" aria-hidden="true">§</span>
            <span>
              <strong className="text-wine-900">Uma conduta, várias multas (art. 4º-A).</strong> A mesma
              conduta que viola mais de uma lei gera uma multa por lei, somadas no fim. Exceção: identidade
              de sujeito, fatos e fundamentos — aí é infração única, com a pena da norma especial (ou a
              mais grave, se não der para identificar a especial).
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-wine-700" aria-hidden="true">§</span>
            <span>
              <strong className="text-wine-900">Régua própria para ECA Digital e Marco Civil.</strong>{' '}
              Alíquotas de 0,5% a 9% do faturamento e teto de 10% do faturamento ou R$ 50 milhões, o que
              for menor — bem acima da régua da LGPD (0,08% a 1,5%; teto de 2%).
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-wine-700" aria-hidden="true">§</span>
            <span>
              <strong className="text-wine-900">Quem comprova a atenuante é o infrator.</strong> A minuta
              atribui ao infrator o ônus de comprovar as atenuantes — guardar evidência (ata, política,
              registro de correção) deixa de ser boa prática e vira necessidade.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-wine-700" aria-hidden="true">§</span>
            <span>
              <strong className="text-wine-900">Cálculo pelo número de usuários.</strong> Quando o
              faturamento não for comprovado, a minuta prevê cálculo alternativo com base no número de
              usuários — o app ainda não modela esse cálculo (ver README § Limites).
            </span>
          </li>
        </ul>
      </Card>

      <Card>
        <SectionTitle index="04" title="Casos reais — a multa deixou de ser teoria">
          A ANPD virou autarquia em 2026 (Lei nº 15.352/2026), abriu 19 processos sancionadores só em
          junho de 2026 e já multou em dinheiro. Comunicar o incidente em 3 dias úteis (art. 48) é a
          obrigação que mais gera autuação — e a ANPD recebeu 971 avisos de incidente em 2026, contra 395
          em 2025.
        </SectionTitle>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-wine-200 bg-white p-4">
            <p className="font-display text-2xl font-bold text-wine-800">R$ 153,7 milhões</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              ByteDance / TikTok — despacho decisório nº 27/2026 (27/11/2026), por tratamento irregular de
              dados de crianças e adolescentes, com determinação de exclusão dos dados em 60 dias úteis.
            </p>
          </div>
          <div className="rounded-xl border border-wine-200 bg-white p-4">
            <p className="font-display text-2xl font-bold text-wine-800">R$ 14,4 mil</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Telekall — julho de 2023, a primeira multa em dinheiro da ANPD a uma empresa privada. Até
              novembro de 2026, só essas duas empresas privadas haviam sido multadas em dinheiro — mas 28
              dos 36 processos sancionadores abertos ainda estavam em análise.
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">
          Fontes: análise de mercado do programa (07–08/12/2026) com dados da ANPD; balanço de novembro
          de 2026. Ver README § Fontes.
        </p>
      </Card>

      <Card>
        <SectionTitle index="05" title="Fontes — de onde veio cada número">
          Todo número do app e desta página tem fonte. Se um número mudar (texto final da revisão, nova
          resolução), os parâmetros versionados são atualizados — o motor não muda.
        </SectionTitle>
        <ul className="space-y-2 text-sm">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-wine-700 underline decoration-wine-300 underline-offset-2 hover:text-wine-900"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
