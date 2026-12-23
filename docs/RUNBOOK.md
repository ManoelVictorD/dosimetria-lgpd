# Runbook de operação: Dosimetria LGPD

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Simulador local da faixa de multa da ANPD pela Resolução CD/ANPD nº 4/2023, com a minuta da Consulta Pública nº 02/2026 como opção, plano de redução, parâmetros versionados e cenários salvos no aparelho. PWA instalável e offline, sem conta e sem enviar dado para servidor, conforme o README.

## Subida local

- Requer Node 24.24.0 ou mais novo. `npm ci` e `npm run dev` abrem o
  desenvolvimento em `http://localhost:5173`.
- Verificação: `npm test`, `npm run lint`, `npm run typecheck`,
  `npm run build` (gera o PWA em `dist/`) e `npm run console-check`.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy Pages),
  que roda `npm run build` e publica a pasta `dist` em
  https://manoelvictord.github.io/dosimetria-lgpd/ .
- Release sai por tag no padrão `v*.*.*`, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado e abre
  issue automática em falha; o orçamento de erro mensal é de 1% das
  verificações de uptime, conforme `docs/SLO.md`.
- Antes de publicar: suíte verde, console silencioso e o exemplo
  verificado à mão do README conferido na tela (faturamento de
  R$ 1.200.000,00, infração média, grau do dano 1, multa estimada de
  R$ 3.040,00), com a régua da multa legível sem depender só de cor.

## Incidente

- Valor de multa errado induz decisão jurídica e financeira: reproduza com o exemplo do README, corrija o cálculo ou o parâmetro versionado com teste, e nunca ajuste número em silêncio; simulação educativa não vira consultoria nem previsão do valor aplicado.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- Cenários salvos e versões de parâmetros no IndexedDB do aparelho não são tocados por rollback, conforme `docs/ROLLBACK.md`: restaura-se só o site publicado.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
