-- Link da bula oficial em cada produto do estoque (pedido do usuário em 2026-12-04).
--
-- 1) Cria a coluna "bula_url" (opcional). Só soma ao que existe: nenhum outro campo muda.
-- 2) Preenche o link dos produtos cuja bula foi conferida uma a uma na lista oficial da
--    ADAPAR (Agrotóxicos no Paraná): o nome no topo do PDF e o número de registro no
--    MAPA batem com o cadastro nacional (Agrofit), e não existe outra versão com o mesmo
--    nome à venda no Paraná. Vale para todas as fazendas (o produto é casado pelo nome).
--
-- Produtos com mais de uma versão possível (ex: ROUNDUP, DECIS, MALATHION, NATIVO),
-- com nome escrito diferente do registro (ex: ELEITO, POKER) ou sem bula (adubos,
-- foliares, adjuvantes) ficam SEM link de propósito: sem link, a tela não mostra o
-- botão "Bula". O link pode ser preenchido ou trocado depois em Estoque → Editar.
ALTER TABLE "produtos" ADD COLUMN "bula_url" TEXT;

-- ALTACOR → bula "ALTACOR" (registro MAPA 8909)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-09/altacor.pdf'
WHERE UPPER(TRIM("nome")) = 'ALTACOR' AND "bula_url" IS NULL;

-- BION → bula "BION 500 WG" (registro MAPA 5801)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-09/bion_500_wg.pdf'
WHERE UPPER(TRIM("nome")) = 'BION' AND "bula_url" IS NULL;

-- CERA TRAP → bula "CERA TRAP" (registro MAPA 7426)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-11/ceratrapbula.pdf'
WHERE UPPER(TRIM("nome")) = 'CERA TRAP' AND "bula_url" IS NULL;

-- CERCOBIN → bula "CERCOBIN 875 WG" (registro MAPA 9318)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-06/cercobin_875_wg.pdf'
WHERE UPPER(TRIM("nome")) = 'CERCOBIN' AND "bula_url" IS NULL;

-- CERIMONIA → bula "CERIMONIA" (registro MAPA 45719)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-01/cerimonia.pdf'
WHERE UPPER(TRIM("nome")) IN ('CERIMONIA', 'CERIMÔNIA') AND "bula_url" IS NULL;

-- CITOBLOOM → bula "CITOBLOOM 2.4" (registro MAPA 35522)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2025-10/citobloom_2.4.pdf'
WHERE UPPER(TRIM("nome")) = 'CITOBLOOM' AND "bula_url" IS NULL;

-- CLOPANTO → bula "CLOPANTO" (registro MAPA 24320)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2021-08/clopanto.pdf'
WHERE UPPER(TRIM("nome")) = 'CLOPANTO' AND "bula_url" IS NULL;

-- COBRE ATAR → bula "COBRE ATAR BR" (registro MAPA 1788703)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-06/cobreatarbr.pdf'
WHERE UPPER(TRIM("nome")) = 'COBRE ATAR' AND "bula_url" IS NULL;

-- COMET → bula "COMET" (registro MAPA 8801)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/comet.pdf'
WHERE UPPER(TRIM("nome")) = 'COMET' AND "bula_url" IS NULL;

-- CORAZA → bula "CORAZA" (registro MAPA 15022)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-10/coraza.pdf'
WHERE UPPER(TRIM("nome")) = 'CORAZA' AND "bula_url" IS NULL;

-- DAZIN → bula "DAZIN 480 EC" (registro MAPA 8199)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-08/dazin_480_ec.pdf'
WHERE UPPER(TRIM("nome")) = 'DAZIN' AND "bula_url" IS NULL;

-- DELAN → bula "DELAN" (registro MAPA 1818604)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/delan.pdf'
WHERE UPPER(TRIM("nome")) = 'DELAN' AND "bula_url" IS NULL;

-- DELEGATE → bula "DELEGATE" (registro MAPA 14414) — é granulado (WG), mesmo estando cadastrado em L no estoque
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2025-11/delegate.pdf'
WHERE UPPER(TRIM("nome")) = 'DELEGATE' AND "bula_url" IS NULL;

-- DIMEXION → bula "DIMEXION" (registro MAPA 1808701)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-06/dimexion.pdf'
WHERE UPPER(TRIM("nome")) = 'DIMEXION' AND "bula_url" IS NULL;

-- DORMEX → bula "DORMEX" (registro MAPA 1095)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/dormex.pdf'
WHERE UPPER(TRIM("nome")) = 'DORMEX' AND "bula_url" IS NULL;

-- ENVIDOR → bula "ENVIDOR" (registro MAPA 703)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-12/envidor.pdf'
WHERE UPPER(TRIM("nome")) = 'ENVIDOR' AND "bula_url" IS NULL;

-- ETHREL 720 → bula "ETHREL 720" (registro MAPA 3292)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-03/ethrel_720.pdf'
WHERE UPPER(TRIM("nome")) = 'ETHREL 720' AND "bula_url" IS NULL;

-- FEGATEX → bula "FEGATEX" (registro MAPA 3001)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2021-07/fegatex.pdf'
WHERE UPPER(TRIM("nome")) = 'FEGATEX' AND "bula_url" IS NULL;

-- FINALE → bula "FINALE" (registro MAPA 691)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/finale.pdf'
WHERE UPPER(TRIM("nome")) = 'FINALE' AND "bula_url" IS NULL;

-- IMIDAN → bula "IMIDAN 500 WP" (registro MAPA 2128503)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-09/imidan_500_wp.pdf'
WHERE UPPER(TRIM("nome")) = 'IMIDAN' AND "bula_url" IS NULL;

-- K-OTHRINE → bula "K-OTHRINE 2 P" (registro MAPA 1497)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-12/k-othrine_2p.pdf'
WHERE UPPER(TRIM("nome")) = 'K-OTHRINE' AND "bula_url" IS NULL;

-- KANTOR → bula "KANTOR 1000 EC" (registro MAPA 2521)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2025-09/kantor1000ec.pdf'
WHERE UPPER(TRIM("nome")) = 'KANTOR' AND "bula_url" IS NULL;

-- KLORPAN → bula "KLORPAN 480 EC" (registro MAPA 7899)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-08/klorpan-480ec.pdf'
WHERE UPPER(TRIM("nome")) = 'KLORPAN' AND "bula_url" IS NULL;

-- MANFIL → bula "MANFIL 800 WP" (registro MAPA 6313)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-08/manfil_800_wp_6313.pdf'
WHERE UPPER(TRIM("nome")) = 'MANFIL' AND "bula_url" IS NULL;

-- MESSIDOR → bula "MESSIDOR" (registro MAPA 124)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-06/messidor.pdf'
WHERE UPPER(TRIM("nome")) = 'MESSIDOR' AND "bula_url" IS NULL;

-- MYTHOS → bula "MYTHOS" (registro MAPA 9398)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2021-07/mythos.pdf'
WHERE UPPER(TRIM("nome")) = 'MYTHOS' AND "bula_url" IS NULL;

-- ORIGAN → bula "ORIGAN 500 SC" (registro MAPA 25918)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/origan-500-sc.pdf'
WHERE UPPER(TRIM("nome")) = 'ORIGAN' AND "bula_url" IS NULL;

-- ORKESTRA → bula "ORKESTRA SC" (registro MAPA 8813)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-07/orkestra_sc.pdf'
WHERE UPPER(TRIM("nome")) = 'ORKESTRA' AND "bula_url" IS NULL;

-- PROVADO → bula "PROVADO 200 SC" (registro MAPA 6301)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2025-09/provado_200_sc.pdf'
WHERE UPPER(TRIM("nome")) = 'PROVADO' AND "bula_url" IS NULL;

-- REGLONE → bula "REGLONE" (registro MAPA 1768502)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-03/diquat_s_nortox.pdf'
WHERE UPPER(TRIM("nome")) = 'REGLONE' AND "bula_url" IS NULL;

-- SEVIN 480 → bula "SEVIN 480 SC" (registro MAPA 918603)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2024-01/sevin_480_sc.pdf'
WHERE UPPER(TRIM("nome")) = 'SEVIN 480' AND "bula_url" IS NULL;

-- SUMITHION → bula "SUMITHION 500 EC" (registro MAPA 518309)
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2023-10/sumithion_500_ec.pdf'
WHERE UPPER(TRIM("nome")) = 'SUMITHION' AND "bula_url" IS NULL;

-- VIVIFUL → bula "VIVIFUL SC" (registro MAPA 30817) — só o produto em litros; o VIVIFUL em Kg é outra formulação, sem bula na ADAPAR
UPDATE "produtos" SET "bula_url" = 'https://www.adapar.pr.gov.br/sites/adapar/files/documento/2026-08/viviful_sc.pdf'
WHERE UPPER(TRIM("nome")) = 'VIVIFUL' AND LOWER(TRIM("unidade")) = 'l' AND "bula_url" IS NULL;
