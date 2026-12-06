# Pop-up de atualização ao entrar no sistema — desenho curto

Data: 2026-12-06. Mudança pequena. Complementa
`2026-12-06-aviso-atualizacao-design.md` (a faixa verde da tela inicial).

## O que o usuário pediu

Depois de ver a faixa verde no ar: "O que acha de um aviso pop up disso. E é preciso
dar um ok por 3 dias? Depois volta ao normal?"

Isso muda de propósito dois pontos do desenho anterior, que deixava "janela por cima da
tela" e "aviso que a pessoa fecha" fora do escopo. Quem pediu a mudança foi o usuário.

## Objetivo

Garantir que quem entra no sistema logo depois de uma atualização veja o aviso — a
faixa da tela inicial pode passar despercebida, e nem todos entram pela tela inicial.

## Fora do escopo

- Guardar no banco quem já viu (ver "Decisões minhas").
- Pop-up para outros assuntos (avisos gerais, alertas de praga etc.).
- Mudar a faixa verde da tela inicial.

## O que seria um erro mesmo funcionando

- Pedir OK toda vez que a pessoa entra: cansa e ela passa a clicar sem ler.
- Aparecer para sempre para quem nunca clica.
- Atrapalhar o uso no campo: botão pequeno, texto cortado, janela que não fecha.

## Abordagens consideradas

1. **Pop-up uma vez por atualização, com limite de 3 dias (escolhida).** Aparece ao
   entrar, em qualquer tela. A pessoa clica "OK, entendi" e ele não volta até a próxima
   novidade. Passados 3 dias da atualização, some mesmo para quem não clicou.
2. Pop-up toda vez que entra, durante 3 dias. Foi a leitura literal do pedido; não
   recomendei porque vira ruído. O usuário aceitou a versão 1.
3. Só reforçar a faixa (mais cor, piscar). Não garante que a pessoa veja e não cobre
   quem entra por outra tela.

## Como fica (proposto em 2026-12-06 e aceito pelo usuário com "Publica")

```
┌───────────────────────────────────────┐
│ [NOVO]                          v1.4  │
│ Sistema atualizado hoje (06/12)       │
│                                       │
│  • Bulas conferidas com os nomes...   │
│  • Mais 5 produtos com botão Bula     │
│                                       │
│        [   OK, entendi   ]            │
└───────────────────────────────────────┘
```

- Aparece ao entrar no sistema, em qualquer tela (não só na inicial).
- Lista o que mudou nos últimos 3 dias (no máximo 6 linhas).
- Um botão: "OK, entendi". Depois do OK não aparece mais para essa atualização.
- Volta a aparecer quando houver novidade nova (versão nova ou frase nova no dia).
- Depois de 3 dias da atualização não aparece mais para ninguém.
- "Volta ao normal": a faixa verde da tela inicial continua pelos 7 dias dela.

## Decisões minhas (não combinadas em detalhe)

- **O OK fica guardado no aparelho** (navegador), não no banco. Quem usa celular e
  computador vê uma vez em cada um. Motivo: não mexe no banco, e se um login for usado
  por mais de uma pessoa, cada aparelho ainda mostra o aviso uma vez.
- 3 dias contados como na faixa: o dia da atualização é o dia 0; no dia 3 ainda
  aparece, no dia 4 não.
- Fechar com a tecla Esc vale como OK.
- Se o navegador não deixar guardar (modo anônimo), o aviso aparece a cada entrada.
- Sem animação.

## Deixado para quem implementa

- Como identificar "esta atualização" para saber se o OK guardado ainda vale.
- Tamanhos e espaçamentos exatos; precisa funcionar bem em 375px.
