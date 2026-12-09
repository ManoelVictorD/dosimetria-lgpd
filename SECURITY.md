# Política de segurança

## Reportar uma vulnerabilidade

**Não abra uma issue pública** para reportar uma vulnerabilidade de segurança.

Reporte de forma privada em [GitHub Security Advisories](https://github.com/ManoelVictorD/dosimetria-lgpd/security/advisories/new)
("Report a vulnerability"). Descreva o problema, os passos para reproduzir e,
se possível, o impacto.

## O que acontece depois

1. Confirmamos o recebimento em até 5 dias úteis.
2. Investigamos, corrigimos e publicamos a correção com crédito a quem reportou
   (se desejar).
3. Divulgamos a correção no CHANGELOG e, quando aplicável, em um advisory do
   GitHub.

## Escopo

Este projeto é um PWA 100% local: não há servidor, conta, nem dado pessoal
trafegando. O escopo de segurança cobre o código do app, suas dependências e
o pipeline de CI (incluindo o deploy no GitHub Pages). O modelo de ameaça
completo está em [`THREAT-MODEL.md`](THREAT-MODEL.md).

## Boas práticas para quem usa o app

- Os dados ficam no navegador do aparelho (IndexedDB): faturamento digitado,
  cenários salvos e parâmetros. Limpar os dados do navegador apaga tudo — antes
  de trocar de aparelho, exporte os parâmetros em JSON e imprima os laudos que
  importam.
- O app nunca pede senha, Pix ou dado de pagamento: qualquer tela que peça isso
  não é a Dosimetria LGPD.
- Os valores são estimativas educativas: confira o laudo antes de qualquer
  decisão e confirme com seu contador e seu advogado.
