# ADR 0001 — Registro de decisões de arquitetura

Status: aceito (2026-12-18, elevação ESP-02).

## Contexto
Simulador de dosimetria de multas da ANPD (LGPD): faixa estimada pela regra vigente (Res. CD/ANPD nº 4/2023) e pela minuta da CP 02/2026, com o que fazer para reduzir. Tudo local e offline, em pt-BR. PWA. evolui com auditorias recorrentes de especialistas
(ESP-01–21). Decisão relevante sem registro vira retrabalho e regressão.

## Decisão
Toda decisão estrutural (fronteira de módulo, dependência, formato de
dado, controle de segurança, superfície pública) ganha um ADR numerado
nesta pasta, com contexto, decisão, alternativas e consequência.
Núcleo de regra de negócio fica puro e testável; borda (UI, rede, disco)
depende do núcleo, nunca o contrário (fitness conferida nos testes).

## Consequência
Histórico auditável; revisão de arquitetura compara código × ADR.
