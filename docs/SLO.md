# SLO e recuperação — Dosimetria LGPD

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.
## Orçamento de erro do simulador (ESP-10, 2026-12-26)

O serviço é a estimativa defensável: alíquota trocada, teto ignorado ou
minuta apresentada como vigente induzem decisão jurídica errada e
consomem orçamento como queda da página. SLO: 99,5% em janela móvel de
30 dias sobre disponibilidade do Pages e suíte do motor verde,
orçamento de 0,5%. O mantenedor apura a cada versão de parâmetros e
registra o consumo junto da versão publicada.

Estourado o orçamento, param as mudanças de parâmetro e de apresentação:
nenhuma alíquota nova, nenhum fator novo e nenhum redesenho do resultado
até a janela se recuperar. Só passam correção urgente nomeada (número
errado, teto não aplicado, vigência trocada) e correção de segurança.
A retomada é decidida pelo mantenedor com a apuração escrita aqui.
