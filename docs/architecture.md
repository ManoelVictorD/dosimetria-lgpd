# Arquitetura — Dosimetria LGPD

> PWA 100% local. Nenhum servidor, nenhuma conta, nenhuma rede. O diagrama
> é curto porque o sistema é curto — a complexidade vive no motor de cálculo
> e nos dados versionados, não na infra.

## Visão geral

```
┌─────────────────────────────────────────────────────────────┐
│  Navegador do usuário (GitHub Pages, HTTPS)                │
│                                                             │
│  index.html ── CSP restrita via <meta> (sem frame-ancestors)│
│  src/main.tsx ── frame-buster + monta o React               │
│  src/App.tsx ── abas: Simulador · Cenários · Parâmetros ·   │
│                  Aprenda                                    │
│                                                             │
│  ┌──────────────────┐   ┌──────────────────────────────┐   │
│  │ Simulador        │   │ dosimetria.ts (motor puro)   │   │
│  │  ├─ form (Zod)   │──▶│  baseRate → Vbase → fator →  │   │
│  │  ├─ FineGauge    │   │  teto → faixa → plano        │   │
│  │  └─ laudo/print  │   └──────────────┬───────────────┘   │
│  └──────────────────┘                  │                   │
│  ┌──────────────────┐   ┌──────────────▼───────────────┐   │
│  │ Parâmetros       │   │ parameters.ts (dados v1.0.0) │   │
│  │  (editar/versão) │   │  alíquotas · tetos · fatores  │   │
│  └──────────────────┘   └──────────────────────────────┘   │
│                                                             │
│  Dexie (IndexedDB) ── cenários salvos · versões de params  │
│  Service worker ── precache de shell + assets públicos     │
└─────────────────────────────────────────────────────────────┘
```

## Decisões

### 1. Alíquota é dado, não código

A dosimetria muda por resolução da ANPD — e a revisão da CP 02/2026 está
em curso. Por isso alíquotas, faixas, tetos e fatores vivem em
`src/lib/parameters.ts` como um `ParameterSet` versionado (`1.0.0`), com
fonte e data de vigência. O motor (`src/lib/dosimetria.ts`) só lê o
conjunto ativo. Quando a ANPD publicar o texto final, cria-se a versão
nova na tela "Parâmetros" — sem tocar no motor e sem novo deploy de
código. Cada simulação salva guarda a versão usada (foto), então o número
antigo não muda quando os parâmetros mudam.

### 2. Motor puro, testável sem React

`dosimetria.ts` é TypeScript puro: entrada → `SimulationResult`, sem
efeito colateral, sem DOM, sem IndexedDB. Isso permite os testes de
propriedade (fast-check): teto sempre respeitado, valor sempre dentro da
faixa, monotonicidade no faturamento. A fórmula oficial é
`Vmulta = Vbase × (1 + agravantes − atenuantes)` (Apêndice I da Res.
CD/ANPD nº 4/2023). Duas regras do modelo do app, documentadas no código
e no README:

- **Interpolação do grau do dano:** dentro da faixa da gravidade, grau 0
  → alíquota mínima, grau 3 → máxima, linear. O regulamento fixa a faixa
  e manda pesar o dano; a interpolação é a regra transparente do app.
- **Piso do fator em 0,25:** as atenuantes diminuem o total em até 75%
  (Apêndice I) — sem o piso, a soma (120%) daria multa negativa.

### 3. Dinheiro em centavos inteiros

Todo valor monetário circula como centavos inteiros (`number` inteiro) e
só vira texto na borda (`formatBRL`). Reaproveitado de `money.ts`
(padrão do programa). O parse do campo de faturamento (`parseBRLToCents`)
rejeita milhar malformado, 3 casas decimais e valor negativo.

### 4. Validação em duas camadas

- **Zod** (`src/lib/schemas.ts`) valida a entrada do formulário antes de
  qualquer cálculo — tipo, faixa, lista de valores permitidos.
- **Motor defensivo**: trava grau do dano, fator e teto mesmo se chamado
  com dado fora do schema (defesa em profundidade — o teste adversário
  cobre os dois lados).

### 5. Tudo local, por desenho (LGPD by design)

O app simula multas de proteção de dados — coletar dado do usuário para
isso seria contraditório. Não há `fetch` para domínio externo, analytics
ou telemetria. O faturamento digitado fica no IndexedDB do aparelho.
O service worker só cacheia shell e assets públicos versionados (A29).
O logout não existe porque não há login — e não há dado de outro usuário
para vazar.

### 6. CSP restrita sem `unsafe-inline`

A régua da multa (`FineGauge.tsx`) é SVG com atributos — as larguras
dinâmicas usam o atributo `width`, não `style` inline. Por isso a CSP
pode ser `style-src 'self'` sem `unsafe-inline`. `frame-ancestors` nunca
vai para a `<meta>` (só vale por header — A39); a proteção contra framing
é o frame-buster em `src/main.tsx`.

### 7. Testes

| Camada | Arquivo | O que cobre |
| ------ | ------- | ----------- |
| Motor (valores conferidos à mão) | `src/lib/__tests__/dosimetria.test.ts` | alíquotas, fórmula, tetos, soma por lei, infração única, plano de redução, validação de parâmetros |
| Schemas | `src/lib/__tests__/schemas.test.ts` | rejeição de entrada inválida |
| Adversário | `src/lib/__tests__/adversarial.test.ts` | extremos, NaN, duplicata de lei, fator travado |
| Propriedade | `src/lib/__tests__/property.test.ts` | teto, faixa, monotonicidade (fast-check) |
| Componente | `src/components/__tests__/Simulador.test.tsx` | cálculo na tela, plano, rejeição de faturamento inválido, minuta |
| Banco | `src/db/__tests__/db.test.ts` | parâmetros padrão, salvar cenário, ativação de versão |

### 8. CI / deploy

- **CI** (`.github/workflows/ci.yml`): lint + typecheck + testes + build;
  `npm audit --audit-level=high`; Gitleaks (histórico completo); Trivy fs;
  Semgrep (SARIF) + CodeQL `security-extended`; dependency-review em PRs;
  SBOM CycloneDX; verificação do `actions.lock`; zizmor; console-check
  (A39) com Playwright headless. Tudo bloqueante, Actions por SHA,
  permissões mínimas.
- **Pages** (`.github/workflows/pages.yml`): build + deploy do `dist/`.
- **Scorecard** (`.github/workflows/scorecard.yml`): OSSF Scorecard semanal.
- **Uptime** (`.github/workflows/uptime.yml`): check horário do site no ar,
  abre issue se cair.
- **Dependabot**: `dependabot.yml` (npm + github-actions, semanal).

## Estrutura de arquivos

```
dosimetria-lgpd/
├── .github/workflows/   ci.yml · pages.yml · scorecard.yml · uptime.yml
│   ├── actions.lock     travas de Actions (SHA + transitivas)
│   └── dependabot.yml
├── docs/                architecture.md · TESTE-ADVERSARIO.md · INCIDENT-RESPONSE.md
├── public/icons/        ícones do PWA (192/512/maskable)
├── scripts/             console-check.mjs (Playwright, A39)
├── src/
│   ├── lib/             parameters.ts · dosimetria.ts · schemas.ts · money.ts
│   ├── db/              db.ts (Dexie)
│   ├── components/      ui.tsx · FineGauge.tsx
│   ├── pages/           Simulador.tsx · Historico.tsx · Parametros.tsx · Aprenda.tsx
│   ├── App.tsx · main.tsx (frame-buster) · index.css
├── index.html           CSP via <meta> · manifest
├── LICENSE · README.md · SECURITY.md · THREAT-MODEL.md
└── package.json · vite.config.ts · vitest.config.ts
```
