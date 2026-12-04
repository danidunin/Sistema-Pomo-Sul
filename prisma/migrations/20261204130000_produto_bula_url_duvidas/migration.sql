-- Link da bula para 7 produtos que tinham ficado sem botão por dúvida no nome.
--
-- Na primeira leva (20261204120000_produto_bula_url) estes nomes ficaram de fora porque
-- existia mais de uma versão com o mesmo nome, ou o nome do estoque era escrito diferente
-- do registro. Em 2026-12-04 o usuário respondeu, produto por produto, qual é o que está
-- no estoque. Cada bula foi conferida na lista oficial da ADAPAR: o PDF abre e o número
-- de registro no MAPA bate com o cadastro nacional (Agrofit).
--
-- Só soma ao que existe: preenche "bula_url" onde está vazio e não mexe em mais nada.
-- Todos os 7 são produtos líquidos; por isso o link só entra no produto cadastrado em
-- litros. Se existir um produto de mesmo nome em Kg, ele continua sem botão.
--
-- Seguem sem link, esperando resposta: ACTARA, DECIS, FORMICIDA MIREX, GLIFOSATO ALAMOS,
-- MALATHION, MODDUS, PRISMA, RIMON, ROUNDUP, WAKE UP, XEQUE MATE.

-- ABSOLUTO → bula "ABSOLUTO FIX" (registro MAPA 28517) — o usuário confirmou que é o Fix, não o 500 SC
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-08/absoluto_fix.pdf'
WHERE UPPER(TRIM("nome")) = 'ABSOLUTO' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- CAPTAN → bula "CAPTAN SC" (registro MAPA 1908305) — o usuário confirmou que é o líquido
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2020-10/captan_sc_191020_0.pdf'
WHERE UPPER(TRIM("nome")) = 'CAPTAN' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- ELEITO → bula "ELEITTO" (registro MAPA 9417) — no registro o nome tem dois T; o usuário confirmou que é esse
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2023-12/eleitto.pdf'
WHERE UPPER(TRIM("nome")) = 'ELEITO' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- GAMONIUN → bula "GAMONIUM" (registro MAPA 38519) — no registro o nome termina com M; o usuário confirmou que é esse
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-08/gamonium.pdf'
WHERE UPPER(TRIM("nome")) = 'GAMONIUN' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- GLUFUSINATO → bula "FINALE" (registro MAPA 691) — o usuário informou que a marca no galão é Finale (mesma bula do produto FINALE)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/finale.pdf'
WHERE UPPER(TRIM("nome")) = 'GLUFUSINATO' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- NATIVO → bula "NATIVO" (registro MAPA 205) — o usuário confirmou que é o Nativo, não o Nativo Plus
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-10/nativo.pdf'
WHERE UPPER(TRIM("nome")) = 'NATIVO' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;

-- POKER → bula "POQUER" (registro MAPA 8510) — no registro o nome é Poquer (herbicida cletodim); o usuário confirmou que é esse
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2021-04/poquer.pdf'
WHERE UPPER(TRIM("nome")) = 'POKER' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;
