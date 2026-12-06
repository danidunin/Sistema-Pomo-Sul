# Chuva prevista (mm) junto com o radar — desenho curto

## O pedido

"Juntar a previsão do tempo bem juntinho com o radar, talvez até no mesmo
quadrado. Pequeno, que não polua a tela." Depois: a quantidade de chuva
prevista em milímetros, de preferência do SIMEPAR. Por fim: "precisa ser algo
que eu não quero clicar, já aparece na tela. Os próximos 5 dias. Milímetros
esperados."

## O que se descobriu

- A tela do SIMEPAR para a Lapa (`/simepar/forecast_by_counties/4113205`) traz
  15 dias com chuva acumulada em mm. Mas o site responde 403 com verificação de
  robô para qualquer leitura feita por servidor, manda `X-Frame-Options: DENY`
  e não tem API pública. Contornar a verificação de robô está fora de questão;
  números do SIMEPAR no quadro só com acesso oficial dado por eles.
- O INMET não informa mm.
- O MET Norway (api.met.no) informa chuva em mm por hora, ~9 dias, de graça e
  liberado para uso por empresas, com a fonte citada (CC BY 4.0). Em
  2026-12-06, para a Lapa, deu 0 / 2,5 / 3,8 / 12,9 / 4,6 mm contra
  0,0 / 3,0 / 3,4 / 13,4 / 6,2 mm do SIMEPAR.
- O Open-Meteo também dá mm, mas o plano grátis é só para uso não comercial.

## Abordagens

1. **Números do MET Norway no quadro (escolhida).** Sem clique, cinco dias,
   mm. Citação "MET Norway" no próprio quadro.
2. **Atalho para a tela do SIMEPAR.** Recusado: ele não quer clicar.
3. **Números do SIMEPAR.** Depende de acesso oficial. Se vier, troca-se só a
   busca em `src/lib/chuva-prevista.ts`.

## Como fica

- `src/lib/chuva-prevista.ts`: soma a chuva por dia no calendário do Brasil.
  Horas de hora em hora e blocos de 6 horas (divididos por hora entre os dias);
  hora já contada não conta de novo; só dias cobertos inteiros, menos hoje (o
  que falta do dia); no máximo 5 dias; uma casa decimal. Renova a cada 30 min,
  espera no máximo 6 s, lista vazia em qualquer falha.
- O MET pede identificação no User-Agent; vai um nome genérico de aplicação,
  sem dados pessoais.
- `PainelRadar`: no topo do quadro escuro, "Chuva prevista · Lapa, PR" e
  "MET Norway"; uma linha com Hoje, Amanhã e os três dias seguintes, cada um
  com o número e "mm" embaixo (azul quando há chuva, cinza quando é 0); depois
  o título e a imagem do radar do SIMEPAR, como antes. Sem previsão, o quadro
  fica só com o radar.
- Frase do dia 06/12 no changelog: "Chuva prevista em mm para os próximos
  dias, junto com o radar" (versão continua 1.4).

## Fora do escopo

Chance de chuva, temperatura, vento; previsão por propriedade (as duas ficam
na Lapa).
