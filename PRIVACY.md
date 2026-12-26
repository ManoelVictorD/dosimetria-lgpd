# Privacidade — Dosimetria LGPD

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Registro de tratamento (LGPD, ESP-13)
- Finalidade: executar a tarefa pedida pelo usuário neste produto.
- Base legal: execução de contrato/legítimo interesse conforme o uso;
  dado sensível só com base legal específica declarada na interface.
- Retenção: dado local expira/apaga pelo próprio usuário; sem cópia
  em servidor além do que o serviço configurado por ele exigir.
- Direitos: acesso, correção, exportação e eliminação pelo canal do
  SECURITY.md; encarregado/DPO responde por esse canal.
- IA Aplicada: quando houver modelo/IA, a interface declara uso,
  limites e revisão humana para decisão sobre pessoa.
## Registro das operações (art. 37, ESP-13, 2026-12-26)

Conferido em `src/lib/dosimetria.ts`, `src/lib/schemas.ts` e
`src/db/db.ts`: a simulação usa faturamento e circunstâncias da infração
digitados na página, sem nome de empresa, de titular ou de processo.

| Operação | Dados | Finalidade | Base legal | Compartilhamento | Retenção e medidas |
|---|---|---|---|---|---|
| Simular a multa | Faturamento, gravidade, grau do dano, contagem de titulares e fatores | Estimar a faixa da sanção | Tarefa pedida pela pessoa (art. 7º, V) | Nenhum envio; cálculo no navegador | Entrada validada por esquema antes do motor |
| Salvar simulações | Entradas e resultado das simulações salvas | Comparar cenários depois | Tarefa pedida pela pessoa (art. 7º, V) | Nenhum: IndexedDB do aparelho via Dexie | Até apagar no histórico ou limpar os dados do site |
| Guardar conjuntos de parâmetros | Alíquotas, fatores e versão editada | Recalcular com a régua escolhida | Tarefa pedida pela pessoa (art. 7º, V) | Nenhum | Versão ativa marcada no banco local |

Contagem de titulares é número agregado da simulação, não lista de
pessoas. Não há controlador recebendo dado neste produto.
