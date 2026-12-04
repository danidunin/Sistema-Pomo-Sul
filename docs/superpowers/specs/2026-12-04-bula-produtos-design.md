# Link da bula nos produtos do estoque — desenho curto

Data: 2026-12-04. Mudança pequena.

## O que o usuário pediu

Olhar o nome de cada produto do estoque e deixar um link para a bula do produto.

Regras ditas por ele:

- Tentar achar a bula de todos.
- Produto sem bula, ou com bula que eu não achei: **não** ganha botão.
- Só ganha botão o produto cuja bula eu tenha **certeza** de que é a correta.
- Preferir a bula do site da ADAPAR (o mais confiável).

## Objetivo

Na tela de Estoque, cada produto com bula conhecida mostra um botão "Bula" que abre o
PDF em outra aba. O link fica gravado no produto e pode ser trocado na tela de editar.

## Fora do escopo

- Botão em outras telas (estoque consolidado, tratamentos, exportações).
- Busca automática de bula ao cadastrar produto novo.
- Qualquer leitura do conteúdo da bula (dose, carência etc.).

## O que seria um erro mesmo funcionando

- Botão apontando para a bula de outro produto ou de outra versão do mesmo nome
  (ex.: ABSOLUTO em litros apontando para a bula do Absoluto em grânulos).
- Botão que não abre nada.

## Abordagens consideradas

1. **Link gravado em cada produto (escolhida).** Campo novo `bulaUrl` no produto,
   preenchido uma vez pela pesquisa e editável na tela. Preciso e corrigível por ele
   mesmo — importante porque a ADAPAR troca o endereço quando atualiza uma bula.
2. Botão de busca automática (Google/Agrofit pelo nome). Funciona para todos sem
   cadastro, mas cai numa página de resultados, não na bula, e mostra botão até para
   adubo. Contraria a regra "só com certeza".
3. Tabela fixa no código (nome → link), sem mexer no banco. Mais simples de publicar,
   mas ele não consegue corrigir um link sem pedir uma alteração no sistema.

## Como fica

- **Banco:** coluna nova `bula_url` (texto, opcional) em `produtos`. Migração manual e
  aditiva. A mesma migração preenche o link dos produtos com bula confirmada, casando
  pelo nome (e pela unidade quando o nome sozinho não basta), só onde `bula_url` está
  vazio. Vale para as duas fazendas. Nenhum outro campo é alterado.
- **Tela de Estoque:** botão "Bula" na linha do produto, ao lado da quantidade, abrindo
  em nova aba. Sem link, sem botão. O resto da linha continua levando para editar.
- **Tela de editar/novo produto:** campo "Link da bula" (opcional). Aceita só endereço
  `http://` ou `https://`; vazio apaga o link.

```
DELAN            82,5 Kg   [Bula ↗]
UREIA         3.301,6 Kg
```

## Critério de "certeza" para preencher um link (decisão minha, a pedido dele)

Um produto só recebe link quando **todas** valem:

1. A bula está na lista oficial da ADAPAR e o PDF abre.
2. O nome no topo da bula é o do produto.
3. Só existe uma versão com aquele nome, na ADAPAR e no cadastro nacional (Agrofit).
4. O tipo bate com a unidade do estoque (líquido ↔ L, pó/grânulo ↔ Kg) — exceção
   anotada caso a caso quando o nome é único no país.

Nome com mais de uma versão (ex.: ROUNDUP, DECIS, MALATHION) ou escrito diferente do
registro (ex.: ELEITO × ELEITTO) fica **sem botão** e vai para uma lista de dúvidas
que o usuário responde depois.

## Decisões minhas (não combinadas em detalhe)

- Nome do campo e do botão: "Link da bula" e "Bula".
- Link abre em nova aba, com `rel="noopener noreferrer"`.
- Entrada no registro de novidades da tela inicial (regra do CLAUDE.md).
- A lista de links entra na migração, como foi feito na padronização de nomes.

## Deixado para quem implementa

- Layout exato do botão na linha (precisa funcionar bem no celular).
- Onde fica a função que valida o endereço e seus testes.
