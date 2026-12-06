# Previsão do SIMEPAR junto com o radar — desenho curto

## O pedido

"Juntar a previsão do tempo bem juntinho com o radar, talvez até no mesmo
quadrado. Pequeno, que não polua a tela." Depois: "tem que ser a previsão do
SIMEPAR e a quantidade de chuva prevista para os próximos dias" — a tela de
previsão por município do SIMEPAR (Lapa).

## O que se descobriu

- A tela do SIMEPAR para a Lapa (`/simepar/forecast_by_counties/4113205`) traz
  15 dias, cada um com chuva acumulada em mm, chance de chuva, máxima e mínima.
  Os números vêm dentro da própria página; não há endereço de dados separado.
- O site responde 403 com verificação de robô para qualquer leitura feita por
  servidor, e manda `X-Frame-Options: DENY` (não pode ser embutido em outra
  página). Não há API pública do SIMEPAR.
- Contornar a verificação de robô está fora de questão.
- O INMET (primeira tentativa) não informa mm, e o pedido é SIMEPAR.

## Abordagens

1. **Atalho no quadro do radar (escolhida por ora).** Uma linha pequena dentro
   do quadro escuro, entre o título e a imagem, que abre a tela do SIMEPAR da
   Lapa. É do SIMEPAR, com os mm, e cabe sem poluir.
2. **Números do SIMEPAR dentro do quadro.** Depende de acesso oficial do
   SIMEPAR aos dados (pedido pelo formulário de solicitação de serviços do site
   deles). Fica para quando houver esse acesso.
3. **Outra fonte com mm (INMET não tem; Open-Meteo tem).** Descartada: o pedido
   é SIMEPAR.

## Como fica

- `PainelRadar` deixa de ser um link único e vira um `<section>` com: título
  "Radar de chuva · SIMEPAR" / "Paraná"; o atalho "Previsão da Lapa no SIMEPAR —
  Chuva em mm e temperatura, dia a dia"; a imagem do radar, que continua
  abrindo a página do radar do SIMEPAR.
- Os dois links abrem em outra aba.
- Frase do dia 06/12 no changelog: "Atalho para a previsão do SIMEPAR da Lapa no
  quadro do radar" (versão continua 1.4).

## Fora do escopo

Ler números do SIMEPAR enquanto não houver acesso oficial; previsão por
propriedade (as duas ficam na Lapa).
