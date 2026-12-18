# Dosimetria LGPD

[![CI](https://github.com/ManoelVictorD/dosimetria-lgpd/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/dosimetria-lgpd/actions/workflows/ci.yml)
[![Pages](https://github.com/ManoelVictorD/dosimetria-lgpd/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/dosimetria-lgpd/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-wine.svg)](LICENSE)

**Quanto a ANPD pode multar a sua empresa — antes de ela bater à porta.**

> Use no ar: **https://manoelvictord.github.io/dosimetria-lgpd/** · também instalável como app (PWA) no celular.

## A dor

O dono de PME ou o DPO não sabe responder à pergunta mais básica do risco regulatório: **"quanto a ANPD pode me multar?"** A multa é abstrata até chegar — e quando chega, já é tarde para adequar. A ByteDance levou **R$ 153,7 milhões** (despacho decisório nº 27/2026). A ANPD abriu **19 processos sancionadores só em junho de 2026** e recebeu **971 avisos de incidente em 2026** (contra 395 em 2025). E a minuta da **Consulta Pública nº 02/2026** propõe somar as multas quando a mesma conduta viola mais de uma lei (LGPD, ECA Digital, Marco Civil) — quem só conhece a regra de 2023 vai subestimar o risco.

O **Dosimetria LGPD** resolve isso em 3 passos: descreva o caso (faturamento, gravidade, grau do dano, atenuantes e agravantes) → veja a **faixa estimada da multa** pela regra vigente e, se quiser, pela minuta → receba **o que fazer agora para reduzir** (cada ação com o desconto estimado). Tudo local, offline, em pt-BR, sem conta e sem pagar nada.

## O que a v1 faz

- **Simulador de faixa de multa** — questionário (faturamento, gravidade leve/média/grave, grau do dano 0–3, atenuantes e agravantes) → faixa estimada (piso, valor estimado, teto) com a régua da multa, o detalhamento por lei (alíquota-base, valor-base, fator, teto) e a sanção mais provável (advertência × multa simples).
- **Regra vigente + minuta CP 02/2026** — a simulação usa a Resolução CD/ANPD nº 4/2023 por padrão. Marcando a minuta, o app soma uma multa por lei violada (art. 4º-A) e aplica a exceção da infração única quando há identidade de sujeito, fatos e fundamentos.
- **Plano de redução** — cada atenuante ainda não tomada vira uma ação ordenada pelo maior desconto (ex.: cessar a infração antes de qualquer procedimento corta 75% do valor-base), com o valor estimado se a ação for tomada.
- **Parâmetros versionados e editáveis** — alíquotas, faixas, tetos e fatores são **dados**, não código: a tela "Parâmetros" mostra a versão ativa, permite editar e salvar como versão nova (a anterior fica guardada), exportar/importar JSON e restaurar o padrão. Quando a ANPD publicar o texto final da revisão, basta criar a versão nova.
- **Cenários salvos** — salve cada simulação com nome (uma por incidente ou unidade) e carregue de volta no simulador. Cada cenário guarda a foto do resultado com a versão dos parâmetros usada.
- **Aprenda** — como a ANPD calcula a multa (4 etapas), as 9 sanções do art. 52, o que muda na minuta e os casos reais, com fonte em cada número.
- **PWA instalável e offline-first** — instale na tela inicial e use sem internet. Todos os dados ficam no aparelho (IndexedDB); nada é enviado para servidor nenhum.

## Exemplo verificado à mão

PME com faturamento de **R$ 1.200.000,00**, infração **média**, grau do dano **1**, sem atenuantes nem agravantes:

| Passo | Cálculo | Valor |
| --- | --- | --- |
| Alíquota-base | média, grau 1: 0,13% + (0,5% − 0,13%) / 3 = 0,2533…% | — |
| Valor-base | R$ 1.200.000,00 × 0,2533…% | R$ 3.040,00 |
| Fator | 1 + 0% − 0% | × 1,00 |
| **Multa estimada** | | **R$ 3.040,00** |
| Faixa estimada | piso (alíquota mínima + atenuantes máximas) a teto (alíquota máxima + agravantes máximos) | R$ 390,00 a R$ 19.800,00 |
| Teto legal | menor entre 2% do faturamento (R$ 24.000,00) e R$ 50.000.000,00 | R$ 24.000,00 |

Sanção mais provável: **advertência é possível** (infração média, sem reincidência específica). Se a
empresa cessar a infração antes de qualquer procedimento, a multa estimada cai para **R$ 760,00**
(−75%). Esse exemplo é o dado dos testes automatizados
(`src/lib/__tests__/dosimetria.test.ts`).

## Como rodar em 5 minutos

```bash
git clone https://github.com/ManoelVictorD/dosimetria-lgpd.git
cd dosimetria-lgpd
npm ci
npm run dev      # abre em http://localhost:5173
```

Outros comandos:

```bash
npm test         # testes (Vitest + Testing Library + fast-check)
npm run lint     # ESLint
npm run typecheck
npm run build    # typecheck + build de produção (gera o PWA em dist/)
npm run console-check  # leitura real do console no Chromium headless (A39)
```

Requisitos: Node ≥ 24.24.0 (release de segurança de 09/dez/2026 — baseline A32).

## Stack

- **React 19 + Vite 6 + TypeScript** (strict) — interface.
- **Tailwind CSS 4** — design system próprio (bordô #6B1D3A, rosa #E7B7C5, papel #FBF3F5, texto #2B0A14; Playfair Display + Public Sans).
- **Dexie (IndexedDB)** — cenários salvos e versões de parâmetros, tudo local.
- **Zod** — validação de toda entrada antes do cálculo.
- **Vitest + Testing Library + fast-check** — testes unitários, de componente, adversários e de propriedade.
- **vite-plugin-pwa** — PWA instalável e offline (o service worker só cacheia shell e assets públicos).
- **GitHub Pages** — deploy automático.

## Regras de cálculo (as que protegem a decisão)

- **Fórmula oficial** (Apêndice I da Res. CD/ANPD nº 4/2023): `Vmulta = Vbase × (1 + agravantes − atenuantes)`, com `Vbase = faturamento × alíquota-base`. Alíquotas: leve 0,08–0,15%; média 0,13–0,5%; grave 0,45–1,5%.
- **Dentro da faixa, o grau do dano decide**: grau 0 → alíquota mínima, grau 3 → máxima, interpolação linear entre eles. É a regra transparente do app (o regulamento fixa a faixa e manda pesar o dano) — editável nos parâmetros.
- **Atenuantes diminuem o total em até 75%**: o fator nunca fica abaixo de 0,25 — sem esse piso, a soma das atenuantes (120%) produziria multa negativa.
- **O teto sempre corta**: multa LGPD ≤ menor entre 2% do faturamento e R$ 50 milhões por infração; ECA Digital e Marco Civil (minuta) ≤ menor entre 10% e R$ 50 milhões.
- **Dinheiro em centavos inteiros, sempre**: nenhum cálculo usa `number` com casas decimais em reais.
- **Minuta ≠ regra vigente**: os valores do ECA Digital e do Marco Civil só aparecem quando o usuário marca a CP 02/2026, e vêm rotulados como minuta em toda a tela.

## Limites honestos

- **Simulação educativa, não consultoria jurídica.** A ANPD decide caso a caso, com contraditório e ampla defesa; o valor real pode ficar fora da faixa. **Confirme com seu contador e seu advogado.**
- **A minuta pode mudar.** A CP 02/2026 foi encerrada em 30/11/2026 e o texto final ainda não foi publicado — os valores projetados seguem a minuta como publicada, não o texto final.
- **O que a v1 NÃO modela**: multa diária (o valor depende do prazo fixado pela ANPD); cálculo alternativo pelo número de usuários quando o faturamento não é comprovado (previsto na minuta); sanções não pecuniárias em detalhe (publicização, bloqueio, suspensão — listadas, não quantificadas); grupo econômico com faturamento somado por ramo (o usuário informa o faturamento que entende aplicável).
- **Sem advogado no app**: o app não diz se a conduta é infração — quem classifica a gravidade é o usuário (com a ajuda das descrições do art. 8º).

## Segurança

- **Nada sai do aparelho**: sem servidor, sem conta, sem envio de dado. O faturamento digitado nunca deixa o navegador.
- **Sem segredos no código** (Gitleaks bloqueante no CI), **sem dependência HIGH/CRITICAL** (`npm audit --audit-level=high` bloqueante), **SAST bloqueante** (Semgrep + CodeQL `security-extended` com SARIF), **Actions fixadas por SHA** com `actions.lock` verificado, **Dependabot** (alerts + security updates), **secret scanning + push protection**.
- **CSP restrita via `<meta>`** (sem `unsafe-inline`/`unsafe-eval`; `frame-ancestors` nunca vai para a meta — a proteção contra framing é o frame-buster em `src/main.tsx`), **console totalmente silencioso** (verificado por leitura real com Playwright headless).
- Modelo de ameaça completo em [`THREAT-MODEL.md`](THREAT-MODEL.md); teste adversário em [`docs/TESTE-ADVERSARIO.md`](docs/TESTE-ADVERSARIO.md); resposta a incidente em [`docs/INCIDENT-RESPONSE.md`](docs/INCIDENT-RESPONSE.md); arquitetura em [`docs/architecture.md`](docs/architecture.md). Reporte de vulnerabilidade: ver [`SECURITY.md`](SECURITY.md).
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/tags/terms/lozrk5f60mrihsdcvmi7xdp4h/payments.js — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Fontes

Todo número do app tem fonte (ver também a aba "Aprenda"):

- **Resolução CD/ANPD nº 4, de 24/02/2023** (DOU 27/02/2023) — Regulamento de Dosimetria e Aplicação de Sanções Administrativas, Apêndice I: alíquotas por gravidade, fatores atenuantes/agravantes, fórmula e metodologia em 4 etapas.
- **Lei nº 13.709/2018 (LGPD), art. 52, II** — multa simples de até 2% do faturamento, teto de R$ 50 milhões por infração; art. 48 — comunicação de incidente em 3 dias úteis.
- **Consulta Pública ANPD nº 02/2026** — minuta da revisão (Brasil Participativo; aberta em 15/10/2026, contribuições até 30/11/2026, audiência em 29/10/2026): art. 4º-A (soma por lei), régua do ECA Digital e do Marco Civil (0,5% a 9%; teto de 10% ou R$ 50 milhões).
- **Lei nº 15.211/2025 (ECA Digital)** e **Lei nº 12.965/2014 (Marco Civil da Internet)** — as outras duas leis da minuta.
- **Lei nº 15.352/2026** — ANPD transformada em autarquia (agência reguladora).
- **Casos e fiscalização**: ByteDance/TikTok R$ 153,7 milhões (despacho decisório nº 27/2026, 27/11/2026); Telekall R$ 14,4 mil (jul/2023); 19 processos sancionadores em jun/2026; 971 avisos de incidente em 2026 contra 395 em 2025 (dados da ANPD, balanço de novembro de 2026).
- Leituras de apoio: TOTVS, "Dosimetria e aplicação de sanções da LGPD"; ConJur (05/03/2023); Mayer Brown (mar/2023); Transmitter (28/11/2026); Leonardi Advogados (dez/2026).

## Próximos passos / Roadmap (v2)

- Cálculo alternativo pelo número de usuários (minuta) quando o faturamento não for comprovado.
- Multa diária: simulador com prazo e valor por dia.
- Exportação do laudo em PDF (hoje: impressão do navegador).
- Importação de parâmetros em JSON (hoje: exportação + edição em tela).
- Atualização dos parâmetros para o texto final da revisão da dosimetria, quando publicado.

## Licença

MIT — ver [`LICENSE`](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
