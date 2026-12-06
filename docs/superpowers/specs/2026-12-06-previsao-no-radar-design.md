# Chuva prevista pelo INMET junto com o radar — desenho curto

## O pedido

"Juntar a previsão do tempo bem juntinho com o radar, talvez até no mesmo
quadrado. Pequeno, que não polua a tela." Depois: chuva prevista, sem precisar
clicar, para os próximos 5 dias; de preferência de fonte oficial brasileira.
Escolha final: INMET, "um pouco menor, mais discreto".

## O que se descobriu

- SIMEPAR: a tela da Lapa (`/simepar/forecast_by_counties/4113205`) tem mm por
  dia, mas o site responde 403 com verificação de robô a qualquer leitura por
  servidor, manda `X-Frame-Options: DENY` e não tem API pública. Contornar a
  verificação de robô está fora de questão.
- INMET: a API de previsão (`apiprevmet3.inmet.gov.br/previsao/4113205`) é
  pública e sem chave, mas não tem chuva em mm. Os mm só existem em imagens
  (meteograma do modelo COSMO e mapas). O texto de cada dia ("Muitas nuvens com
  pancadas de chuva e trovoadas isoladas") diz se chove e de que tipo; hoje e
  amanhã vêm separados em manhã, tarde e noite.
- MET Norway dá mm (grátis, liberado para empresas, com citação). Foi montado e
  mostrado; ele preferiu o INMET.

## Abordagens

1. **Tipo de chuva do INMET (escolhida).** Por dia: Trovoada, Chuva, Pancadas,
   Garoa ou Sem chuva; em hoje e amanhã, em que parte do dia ("o dia todo",
   "tarde e noite", "à tarde"...).
2. **mm do MET Norway.** Pronta, recusada.
3. **Atalho para a tela do SIMEPAR.** Recusado: ele não quer clicar.

## Como fica

- `src/lib/previsao-inmet.ts`: lê a resposta do INMET; o dia fica com a chuva
  mais forte dos seus períodos (trovoada > chuva > pancadas > garoa); dias sem
  chuva levam o ícone do céu (sol, sol com nuvens, nublado). Rótulo pela data
  (Hoje, Amanhã, dia da semana), no máximo 5 dias, renova a cada 30 min, espera
  no máximo 6 s, lista vazia em qualquer falha.
- `PainelRadar`: um título só, "Previsão do tempo INMET · Radar SIMEPAR" / "Lapa, PR"; uma
  linha discreta de 5 colunas sem fundo (dia, ícone pequeno, palavra, período
  quando houver), com "Hoje" em negrito; depois a imagem do radar. Sem previsão,
  o título volta a "Radar de chuva · SIMEPAR" / "Paraná" e só o radar aparece.
- Frase do dia 06/12 no changelog: "Previsão do tempo do INMET para os próximos
  dias, junto com o radar" (versão continua 1.4).

## Fora do escopo

Chuva em mm (o INMET não fornece em número), temperatura, vento.
