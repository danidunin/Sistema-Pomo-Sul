# Aviso de atualização mais visível na tela inicial — desenho curto

Data: 2026-12-06. Mudança pequena.

## O que o usuário pediu

"Eu quero que o aviso de atualização apareça de uma forma um pouco mais indicativa,
mais chamativa, mas não muito. As pessoas que entram precisam entender que foi
atualizado."

## Como é hoje

No topo da tela inicial existe uma faixa (`NovidadesBar`) com a versão, a data da
última atualização e o resumo do que mudou nos últimos 7 dias. Tudo em cinza claro e
letra de 11px, com as frases cortadas quando não cabem. Quase ninguém nota.

## Objetivo

Quem entra no sistema nos dias seguintes a uma atualização percebe, sem procurar, que
o sistema foi atualizado e o que mudou.

## Fora do escopo

- Aviso que a pessoa fecha, ou controle de "já vi" por usuário.
- Aviso em outras telas, janela por cima da tela, e-mail ou notificação.
- Mudar o que entra no registro de novidades (`CHANGELOG`) ou a regra de versão.

## O que seria um erro mesmo funcionando

- Chamar atenção demais: cor forte, animação, janela que bloqueia a tela.
- Ficar em destaque para sempre: com o tempo ninguém mais enxerga.
- Empurrar o resto da tela inicial para baixo no celular mais que o necessário.

## Abordagens consideradas

1. **Faixa em destaque só enquanto a atualização é recente (escolhida).** Nos 7 dias
   depois de uma atualização, a faixa vira um aviso verde claro com selo "Novo" e letra
   de tamanho normal. Depois volta a ser a linha cinza de hoje. Simples, vale para
   todos, não guarda nada por usuário.
2. Destaque até a pessoa fechar o aviso. É mais preciso por pessoa, mas precisa de
   botão e de guardar quem já viu; o usuário pediu algo discreto e simples.
3. Selo "Novo" no menu ou janela ao entrar. O selo sozinho não explica o que mudou; a
   janela é chamativa demais para o pedido ("mas não muito").

## Como fica (aprovado pelo usuário em 2026-12-06)

Com atualização nos últimos 7 dias:

```
┌─────────────────────────────────────────────────┐
│ [NOVO]  Sistema atualizado hoje (06/12) · v1.4  │
│  • Bulas conferidas com os nomes novos          │
│  • Mais 5 produtos com botão Bula               │
└─────────────────────────────────────────────────┘
```

Sem atualização nos últimos 7 dias: a linha cinza discreta, como hoje
(`v1.4 · Última atualização em 06/12 (12 dias)`).

- Mesmo lugar: topo da tela inicial, acima da foto.
- Vale para todos os usuários, no computador e no celular.
- No destaque as frases quebram linha em vez de serem cortadas.

## Decisões minhas (não combinadas em detalhe)

- Janela de 7 dias: a mesma que o resumo já usa hoje.
- Cores do próprio sistema: fundo `green-50`, borda `green-200`, selo `green-700`.
- Título: "Sistema atualizado hoje (dd/mm)" no dia; depois "Sistema atualizado em
  dd/mm (há N dias)".
- A entrada de 06/12 do registro passa a ter uma frase por tema (vira uma linha cada),
  incluindo esta mudança. A versão continua 1.4 (regra: uma entrada por dia).
- Sem animação e sem botão de fechar.

## Deixado para quem implementa

- Onde fica a regra "está em destaque?" e o texto do título, de forma que dê para
  testar sem depender do relógio.
- Tamanhos e espaçamentos exatos.
