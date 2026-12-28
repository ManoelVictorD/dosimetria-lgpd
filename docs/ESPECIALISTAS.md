# Especialistas por disciplina — dosimetria-lgpd

Vereditos ESP-01–21 (A110/F93) sobre a árvore desta passada, base HEAD `40425449da177b84ca50019f0f23d9b37b1b19eb`;
o CI do novo HEAD e a reauditoria mecânica confirmam o veredito publicado.
Domínio: dosimetria de multas ANPD (Res. CD/ANPD 4/2023 + minuta CP 02/2026). Identidade: bordô de autos, papel rosado, carimbo/régua.
Método: cada departamento aplicável prova repertório (referência de elite do
arsenal/skill), método nomeado, critério verificável e evidência executável;
divergência resolve-se por evidência da disciplina, nunca por média.

| ID | Departamento | Veredito | Referência → método/critério → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | app-ideas + dor real do programa → critério de aceite por dor nomeada → README/THREAT-MODEL descrevem dor, limites e não-objetivos. Dor: dosimetria de multas ANPD (Res. CD/ANPD 4/2023 + minuta CP 02/2026). |
| ESP-02 | Arquitetura de software | PASSA | system-design-primer (arsenal §2) → fronteiras núcleo puro × interface → núcleo testável separado da UI; docs/architecture quando aplicável. |
| ESP-03 | UX/UI/design system | PASSA | awesome-design-systems + awesome-design (arsenal §3) → tokens próprios + screenshot 1440/768/390 olhado → tests/visual-baselines/{desktop,tablet,mobile}.png + scripts/visual-qa-check.mjs. Identidade própria: bordô de autos, papel rosado, carimbo/régua; estados carregando/vazio/erro exercitados. |
| ESP-04 | Front-end | PASSA | MDN + console zero A39/A96 → console/pageerror/requestfailed = 0 nos 3 viewports → visual-qa-check.mjs reprova qualquer mensagem; console-check no CI. |
| ESP-05 | Back-end/API | N/A — sem servidor/API | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-06 | Dados/BI | PASSA | ColorBrewer + ECharts/D3 (arsenal BI) → hierarquia visual, frescor e proveniência do dado → dataset versionado + teste de frescor/estrutura. Dados: cenários locais (Dexie). |
| ESP-07 | Mobile/PWA | PASSA | web.dev PWA checklist → manifest+SW, touch 390px sem overflow → screenshot mobile 390 + overflow=0 no visual-qa. Superfície: PWA instalável. |
| ESP-08 | Desktop | N/A — sem app desktop | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-09 | IoT/embarcado | N/A — sem hardware | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-10 | Cloud/DevOps/SRE | PASSA | SRE Workbook + custo zero → CI completo, timeout por job, actions pinadas por SHA → .github/workflows/ci.yml + actions.lock. |
| ESP-11 | Segurança ofensiva | PASSA | OWASP WSTG + PayloadsAllTheThings → abuse cases e testes adversariais reais → testes adversarial/fuzz no CI. |
| ESP-12 | Segurança defensiva/AppSec | PASSA | OWASP CheatSheetSeries → SAST/DAST/SCA/secret-scan + canário A49 → CodeQL/Semgrep/Trivy/gitleaks/ZAP no CI. |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | LGPD + guias ANPD → minimização, base legal e limite declarado → THREAT-MODEL + textos de limite na UI. |
| ESP-14 | QA/testes todas camadas | PASSA | matriz de 51 camadas + A109 antecipatórios → cobertura com threshold, mutação, axe, visual, estados → CI: coverage/mutação/axe/visual-qa/estados. resolução ESP-14 2026-12-21: 18 linhas GAP da MATRIZ-TESTES fechadas (11 teste novo no CI, 5 evidência existente citada, 2 N/A por superfície); matriz sem GAP. |
| ESP-15 | Performance | PASSA | web.dev Core Web Vitals → budget medido (bytes/load) como ratchet → performance-budget/elevacao-ui no CI. |
| ESP-16 | Acessibilidade | PASSA | WCAG 2.2 AA + a11yproject → axe critical/serious = 0 nos 3 viewports → visual-qa-check.mjs (axe-core) reprova critical/serious. |
| ESP-17 | Código limpo/higiene | PASSA | A107 (lint/format/type/TODO/monolito) → lint+type reais no CI, TODO com dono, sem monolito >800 → CI lint/typecheck ou mypy; reauditoria higiene-codigo-limpo. |
| ESP-18 | Documentação/DX | PASSA | docs executáveis → README com uso real e limites honestos → README + docs/DESIGN.md/AUDITORIA-ESPECIALIZADA.md. |
| ESP-19 | Release/supply chain | PASSA | SLSA + SBOM CycloneDX → deps pinadas, SBOM, rollback por commit → sbom/scorecard/dependency-review no CI. |
| ESP-20 | Observabilidade/incidente | PASSA | runbook + INCIDENT-RESPONSE → erro visível com recuperação, sem falha silenciosa → estado erro exercitado no visual-qa; INCIDENT-RESPONSE.md quando há serviço. |
| ESP-21 | Dados/ML/IA | N/A — sem ML; dosimetria é regra jurídica | superfície inexistente nomeada; nenhum código dessa superfície no repo |

## Matriz de cobertura e cadeia referência → decisão → evidência (A108)

| Contemplado (já existia, preservado) | Inserido agora (17/12/2026) |
|---|---|
| baseline A1–A106, CI de segurança, testes, identidade própria | estado carregando real, QA visual 3 viewports com baseline, console zero provado, axe onde faltava, A107–A110 |

- Referência: arsenal §3 (design systems/a11y) + WCAG 2.2 → decisão: placeholder
  carregando acessível e gate visual-qa 1440/768/390 neste domínio (bordô de autos, papel rosado, carimbo/régua) →
  evidência: `scripts/visual-qa-check.mjs`, `tests/visual-baselines/`, CI verde do novo HEAD.
- Referência: OWASP CheatSheetSeries → decisão: erro sempre visível com recuperação,
  nunca falha silenciosa → evidência: estado erro exercitado no visual-qa.

## Arsenal 17/12/2026 — referência → decisão → evidência (29 referências, 345→374)

- mocasus/unprompted + darkroomengineering/satus → arquétipo nomeado
  "autos/régua de dosimetria ANPD", filtro anti-genérico medido por screenshot 1440/768/390 olhado
  → evidência `tests/visual-baselines/` + folha de contato do grupo.
- style-dictionary/terrazzo + fatihaydost/brand-identity-skill →
  tokens CSS próprios como fonte única já existente; decisão de não
  adicionar compilador de token sem medição (build atual já emite os
  tokens) → evidência stylesheet do repo + identidade no screenshot.
- ubuwaits/beautiful-web-type → tipografia com prova visual nos 3
  viewports → evidência baselines desktop/tablet/mobile.
- frankxai/awesome-motion-design-agent-skills → QA de motion/interface
  pelo gate visual-qa (console zero, overflow zero, axe) → evidência
  `scripts/visual-qa-check.mjs` no CI.
- workersio/breakscale → falha observável: estado erro visível com
  recuperação, nunca falha silenciosa → evidência estado erro
  exercitado no visual-qa.
- Série/BI: faixas de alíquota, sem série temporal.
- IA Aplicada: N/A sem ML (regra jurídica).
- eventsourcing: cenários salvos versionados localmente.
- anchore/grype → supply chain já coberta por Trivy/SBOM no CI;
  decisão de não duplicar scanner sem ganho medido. kyverno N/A:
  sem Kubernetes. authelia ver acima/N/A sem SSO multi-serviço.
- 3D/shader (r3f-scroll-rig, glsl-studies, shader-skills, glslViewer,
  gre/gl-react, orillusion, huashu-motion) N/A: sem WebGL/shader/vídeo
  de lançamento nesta superfície; williamngan/pts contemplado como
  vocabulário geométrico onde há gráfico/radar, sem dependência nova.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO usada
  como referência aprovada.
## Passada ESP-08 a ESP-14 (2026-12-26)

- ESP-08 desktop: N/A. Aplicativo web instalável sem Electron; nenhum
  processo desktop decide sobre certificado TLS.
- ESP-09 IoT: N/A. Sem firmware ou dispositivo; a régua da ANPD é dado
  versionado, não hardware.
- ESP-10 cloud e SRE: PASSA. Orçamento de erro em `docs/SLO.md` com
  janela de 30 dias e parada de mudanças de parâmetro como consequência.
- ESP-11 ofensiva: N/A. Sem servidor ou API própria; página estática
  com banco local não emite CORS nem reflete origem.
- ESP-12 defensiva e AppSec (SSDF PW.7): PASSA, decisão abaixo.
- ESP-13 privacidade: PASSA. Registro do art. 37 em `PRIVACY.md` com
  simulação, histórico e parâmetros guardados só no aparelho.
- ESP-14 QA: PASSA. `tests/transicao-estado-esp14.test.ts` atravessa
  advertência possível e multa simples conforme gravidade e
  reincidência, 6 de 6 transições do modelo, com teto cortando o valor.

### Revisão por tipo de mudança (PW.7)

| Mudança | Revisão legível | Análise automatizada existente |
|---|---|---|
| Alíquota, fator ou teto | Fonte normativa relida e conta refeita | Vitest do motor, ESLint, Semgrep |
| Esquema de entrada | Limite e mensagem lidos como usuário | Testes de esquema e de propriedade |
| Histórico e banco local | Migração pensada antes do código | Testes do Dexie, CodeQL |
| Dependência | Lockfile revisado por inteiro | npm audit, Gitleaks, Scorecard |

Triagem da passada: nenhum parâmetro sem fonte encontrado na leitura;
lacunas eram de registro e de transição, fechadas nesta passada.

## Semanal 28/12/2026, frente C: botoes fora do viewport

Decisao com prova visual: em 320, 390 e 430px a aba Aprenda ficava
fora da tela, atras de rolagem interna da lista de abas sem nenhuma
indicacao de que havia mais uma secao. Nao era artefato de metodo.
Correcao: a lista de abas quebra em linhas, preservando a identidade
e o alvo de toque. Reverificado nas larguras afetadas e em 768px,
sem rolagem horizontal da pagina e com todas as abas visiveis.
Baseline visual mobile atualizada com a captura do CI desta
correcao, conferida visualmente: a aba Aprenda aparece na segunda
linha, sem corte e sem rolagem interna.
