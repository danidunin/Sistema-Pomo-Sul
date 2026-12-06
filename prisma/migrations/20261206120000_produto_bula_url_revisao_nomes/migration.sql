-- Revisão dos links de bula depois que o usuário recadastrou os produtos com o nome
-- exato do rótulo (concentração e formulação), em 2026-12-06.
--
-- Todos os produtos das duas fazendas foram conferidos de novo contra a lista oficial
-- da ADAPAR (igual à de 2026-12-04) e o cadastro nacional (Agrofit):
--
-- 1) TROCA (1): o produto que se chamava GLUFUSINATO passou a se chamar
--    "GLUFUSINATO CCAB 200 SL". O link apontava para a bula do Finale (resposta antiga
--    do usuário); com o nome do rótulo, a bula certa é a do "Glufosinato CCAB 200 SL".
-- 2) BULAS NOVAS (5): produtos que estavam sem link por dúvida de versão e agora têm
--    nome igual ao de uma única bula oficial.
--
-- Os demais links foram conferidos e continuam certos: nenhum outro é alterado.
-- Cada bula abaixo foi aberta e o número de registro no MAPA bate com o Agrofit.
--
-- Seguem sem link, porque o nome ainda serve para mais de uma bula: DECIS,
-- FORMICIDA MIREX, GLIFOSATO ALAMOS, MALATHION, MODDUS, ROUNDUP, WAKE UP.

-- GLUFUSINATO CCAB 200 SL → bula "GLUFOSINATO CCAB 200 SL" (registro MAPA 28720).
-- Troca só o link antigo do Finale (ou preenche se estiver vazio); um link colocado à
-- mão pelo usuário não é sobrescrito. Aceita também a grafia do registro (GLUFOSINATO).
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-11/glufosinato_200.pdf'
WHERE UPPER(TRIM("nome")) IN ('GLUFUSINATO CCAB 200 SL', 'GLUFOSINATO CCAB 200 SL')
  AND ("bula_url" IS NULL OR "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/finale.pdf');

-- ACTARA 250 WG → bula "ACTARA 250 WG" (registro MAPA 10098)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2025-03/actara_250_wg.pdf'
WHERE UPPER(TRIM("nome")) = 'ACTARA 250 WG' AND "bula_url" IS NULL;

-- POLO 500 SC → bula "POLO 500 SC" (registro MAPA 8204)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-02/polo_500_sc.pdf'
WHERE UPPER(TRIM("nome")) = 'POLO 500 SC' AND "bula_url" IS NULL;

-- PRISMA PLUS → bula "PRISMA PLUS" (registro MAPA 9917) — produto líquido (EC)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-10/prismaplus.pdf'
WHERE UPPER(TRIM("nome")) = 'PRISMA PLUS' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- RIMON SUPRA → bula "RIMON SUPRA" (registro MAPA 14511) — produto líquido (SC)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2022-11/rimonsupra.pdf'
WHERE UPPER(TRIM("nome")) = 'RIMON SUPRA' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- XEQUE MATE HT → bula "XEQUE MATE HT" (registro MAPA 422) — produto líquido (SL)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-05/xeque_mate_ht.pdf'
WHERE UPPER(TRIM("nome")) = 'XEQUE MATE HT' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;
