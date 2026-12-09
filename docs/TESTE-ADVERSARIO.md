# Teste Adversário — Dosimetria LGPD (baseline A21)

> Antes de cada release, um teste adversário tenta QUEBRAR o sistema.
> Vetores tentados, resultado de cada um e correções. Os vetores
> automatizados vivem em `src/lib/__tests__/adversarial.test.ts` (rodam em
> todo `npm test`); o fuzzing sistemático das funções puras vive em
> `src/lib/__tests__/property.test.ts` (fast-check).
>
> Superfície de ataque deste app (PWA 100% local, sem servidor, sem SQL,
> sem login): o vetor é o **dado digitado no questionário** que vira número
> de multa, o **conjunto de parâmetros importado/editado** e o **cálculo**
> (alíquota, fator, teto, soma por lei). Não há autenticação para burlar,
> nem banco remoto para injetar, nem upload para atravessar — ver
> THREAT-MODEL.md §4.

## Vetores automatizados (todos bloqueados ou tratados)

| # | Vetor | Resultado |
| - | ----- | --------- |
| 1 | Faturamento R$ 0,01 (mínimo) | Calcula em centavos, sem zero artificial nem NaN |
| 2 | Faturamento máximo do schema (R$ 999.999.999.999,99) | Calcula; o teto absoluto de R$ 50 mi corta o valor |
| 3 | Faturamento `NaN` / `Infinity` | Rejeitado pelo schema (Zod) |
| 4 | Grau do dano 99 (fora de 0–3) | Rejeitado pelo schema; o motor trava defensivamente em 3 |
| 5 | Contagem de casos 1,5 (não inteira) | Rejeitada pelo schema |
| 6 | Contagem de casos 21 (acima do teto) | Rejeitada pelo schema |
| 7 | Contagem de casos −1 | Rejeitada pelo schema |
| 8 | Leis duplicadas (`['lgpd','lgpd','lgpd']`) | Deduplicadas — a LGPD soma uma só vez |
| 9 | Todas as atenuantes juntas (120% de redução) | Fator travado no piso 0,25 — multa nunca negativa |
| 10 | Todos os agravantes no máximo (20 casos de cada) | Tetos por fator respeitados; valor final travado no teto legal |
| 11 | Simulação sem a LGPD nas leis | Rejeitada pelo schema |
| 12 | Lista de leis vazia | Rejeitada pelo schema |
| 13 | Faturamento `1.2.3,45` (milhar malformado) | Rejeitado pelo parse — não vira R$ 123,45 |
| 14 | Faturamento `10,999` (3 casas decimais) | Rejeitado pelo parse |
| 15 | Faturamento `-0,01` | Rejeitado pelo parse |
| 16 | Nome do cenário com `<script>alert(1)</script>` | Aceito como **dado** — o React escapa na tela; nunca executa |
| 17 | Nome do cenário com `<img src=x onerror=alert(1)>` | Sai como **texto**; nenhum `<img>` real é criado |
| 18 | Parâmetros com alíquota mínima maior que a máxima | Recusados por `validateParameterSet` (lista de problemas) |
| 19 | Parâmetros com fator fora de [0, 1] | Recusados por `validateParameterSet` |
| 20 | Parâmetros sem versão ou sem data de vigência | Recusados por `validateParameterSet` |
| 21 | Caso válido de controle (R$ 1,2 mi, média, grau 1) | Aceito — R$ 3.040,00; a validação não rejeita o legítimo |

## Fuzzing sistemático (fast-check, A21)

`src/lib/__tests__/property.test.ts` — 3 propriedades, 200/200/100 casos
gerados por propriedade (500 casos por `npm test`), com redução automática
ao menor contraexemplo quando uma propriedade falha:

| Propriedade | O que prova |
| ----------- | ----------- |
| Multa dentro do teto, não negativa, finita e dentro da faixa | para **qualquer** entrada válida, o valor fica entre o piso e o teto da faixa e abaixo do teto legal |
| Monotonicidade no faturamento | dobrar o faturamento nunca diminui a multa |
| Mais atenuantes nunca aumenta a multa | aplicar todas as atenuantes não aumenta o total |

## Vetores verificados fora dos testes (manual, nesta release)

| # | Vetor | Resultado |
| - | ----- | --------- |
| 22 | `dangerouslySetInnerHTML` / `innerHTML` / `eval(` no código | Nenhuma ocorrência em `src/` |
| 23 | URL `http://` fora de localhost em código, config ou docs | Nenhuma ocorrência |
| 24 | `fetch(` para domínio externo em `src/` | Nenhuma ocorrência — o app não faz rede |
| 25 | Service worker cacheando dado de usuário | Precache só de shell e assets públicos versionados; nenhum `runtimeCaching`; dado vive no IndexedDB e nunca passa pelo worker |
| 26 | CSP via `<meta>` no HTML servido | Presente no HTML (`default-src 'self'`, sem `unsafe-inline`/`unsafe-eval`); `frame-ancestors` **não** está na meta (A39 — a diretiva só vale por header e gerava mensagem no console; a proteção contra framing é o frame-buster em `src/main.tsx`) |
| 27 | Dependência comprometida conhecida (verme ChainDrop/Shai-Hulud, A36) | Lockfile limpo: sem as versões comprometidas listadas; `npm audit --audit-level=high`: 0 vulnerabilidades |
| 28 | Console do navegador (A39) | **Totalmente silencioso** — leitura real do console com Playwright headless (chromium_headless_shell): 0 mensagens de qualquer nível, 0 page errors, 0 requisições falhadas (verificado em 09/12/2026) |

## Vetores NÃO tentados nesta release (limitação registrada)

- Teste de carga / DoS: o app é 100% local, sem servidor — não há endpoint
  para sobrecarregar; o teto de valores no schema é a defesa contra número
  gigante no cálculo.
- Bypass de autenticação / escalação de privilégio: não há autenticação nem
  multiusuário — não há o que burlar (THREAT-MODEL §5, A01/A07 N/A).
- Roubo de dado por acesso físico ao aparelho: fora do modelo de ameaça
  (THREAT-MODEL §7) — o app não promete proteger dado de quem tem o
  aparelho desbloqueado.

## Conclusão

Nenhum vetor burlado. O sistema nega por padrão (fail-closed) em todos os
vetores de validação, trava o fator no piso, aplica o teto legal, escapa
todo dado na renderização e não faz nenhuma requisição externa.
