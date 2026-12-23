# Produto - Dosimetria LGPD

Simulador de dosimetria de multas da ANPD (LGPD): faixa estimada pela regra vigente (Res. CD/ANPD nº 4/2023) e pela minuta da CP 02/2026, com o que fazer para reduzir. Tudo local e offline, em pt-BR. PWA.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST)

- **Resultado:** dono de PME ou DPO enxerga a faixa estimada da multa da
  ANPD antes de qualquer processo e sai com as ações que mais reduzem o
  valor, em ordem de desconto.
- **North Star (registrada nesta passada, sem telemetria afirmada):**
  simulações concluídas que terminam em pelo menos uma ação de redução
  escolhida pelo usuário. É definição registrada a partir da métrica de
  sucesso acima; nenhum valor é afirmado sem medição correspondente.
- **Oportunidades (dor real):**
  1. Multa abstrata não move orçamento de adequação; valor em reais move.
  2. Quem só conhece a regra de 2023 subestima o risco da minuta que
     soma multas por lei violada.
  3. Atenuante tomada tarde vale menos que a mesma atenuante tomada cedo,
     e isso raramente é quantificado.
  4. Consultoria cara é a única porta hoje para estimar exposição.
- **Soluções comparadas:**
  | Solução | Decisão | Motivo |
  |---|---|---|
  | Simulador de faixa com régua, piso, estimado e teto | Adotada | Torna o risco concreto sem prometer valor exato |
  | Plano de redução ordenado pelo maior desconto | Adotada | Converte medo em fila de ações com retorno estimado |
  | Parecer jurídico automático sobre o caso | Descartada | Estimativa não é parecer; prometer isso cria risco legal |
  | Conta com histórico de simulações da empresa na nuvem | Adiada | Dado de exposição regulatória não precisa sair do aparelho |
- **Teste de suposição:** hipótese de que ver a faixa em reais e o
  desconto de cada atenuante faz o decisor priorizar a ação de maior
  retorno. Limiar declarado como hipótese antes de medir: pelo menos 6
  em cada 10 participantes de teste moderado escolhem como primeira ação
  a de maior desconto estimado e sabem dizer por quê.

## Classificação de Kano

Origem: hipótese fundamentada no uso documentado neste repositório, sem
amostra de usuários. Nenhum coeficiente é afirmado; coeficiente só entra
com o par de perguntas funcional e disfuncional aplicado a amostra real.
Regra: funcionalidade Obrigatória incompleta reprova o lançamento.

| Funcionalidade | Classe | Justificativa |
|---|---|---|
| Faixa estimada com piso, valor estimado e teto | Obrigatória | Sem faixa, o produto não responde quanto a ANPD pode multar |
| Regra vigente da Resolução CD/ANPD nº 4/2023 como padrão | Obrigatória | Simular por regra errada subestima ou infla o risco |
| Tudo local e offline, sem conta | Obrigatória | Exposição regulatória da empresa não pode vazar para servidor |
| Minuta da CP 02/2026 com soma por lei e exceção da infração única | Unidimensional | Quanto mais fiel à minuta, melhor a leitura de risco futuro |
| Plano de redução com desconto estimado por ação | Unidimensional | Ordenar pelo maior desconto aumenta o valor de cada simulação |
| Parâmetros versionados e editáveis com histórico | Atrativa | Quando a regra mudar, atualizar sem esperar nova versão surpreende o DPO |
| Cenários salvos com a foto dos parâmetros usados | Atrativa | Comparar incidente por incidente com a régua da época é ganho inesperado |
| Seção Aprenda com as 9 sanções do art. 52 | Indiferente | Educa, mas quem simula quer primeiro o número |
| Exportar e importar parâmetros em JSON | Indiferente | Útil para o especialista, invisível no uso comum |
| Envio da simulação para consultoria parceira | Reversa | Transformar estimativa em captação comercial destrói a confiança na faixa |
