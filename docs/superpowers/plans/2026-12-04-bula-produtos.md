# Link da bula nos produtos do estoque — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cada produto do estoque com bula confirmada mostra um botão "Bula" que abre o PDF oficial; o link fica gravado no produto e é editável.

**Architecture:** Coluna opcional `bula_url` em `produtos`. Uma função pura valida/normaliza o endereço; as Server Actions de produto gravam o campo; a lista de Estoque mostra o botão só quando há link. A migração que cria a coluna também preenche os links confirmados, casando por nome.

**Tech Stack:** Next.js 16 (App Router, Server Actions), Prisma 7 + PostgreSQL, Tailwind, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-bula-produtos-design.md`

## Global Constraints

- Migração manual e aditiva. Nenhum outro campo de `produtos` é alterado.
- Só `http://` ou `https://` é aceito como link. Vazio apaga o link.
- Sem link, sem botão.
- Texto do campo: "Link da bula". Texto do botão: "Bula".
- Link abre em nova aba com `rel="noopener noreferrer"`.
- A migração só preenche onde `bula_url IS NULL`.
- Ler `node_modules/next/dist/docs/` antes de usar API do Next que não esteja já em uso no arquivo (regra do `AGENTS.md`).

## Review Focus

1. Link colado sem `https://` (ex.: `www.adapar.pr.gov.br/...`) → é aceito, salvo com `https://` na frente. (Task 1)
2. Endereço `javascript:` ou `data:` → recusado; nunca vira `href`. (Task 1)
3. Campo esvaziado ao editar → link apagado (`null`), botão some. (Task 1 + Task 2)
4. Tocar em "Bula" não pode abrir a tela de editar; tocar no resto da linha continua abrindo. (Task 3, conferido no preview)
5. Mesmo nome com unidades diferentes (VIVIFUL Kg × L) → só a linha da unidade certa recebe link. (Task 2, conferido por consulta ao banco)

---

### Task 1: Validar o endereço da bula

**Files:**
- Create: `src/lib/produto-bula.ts`
- Test: `src/lib/produto-bula.test.ts`

**Interfaces:**
- Produces: `normalizarBulaUrl(valor: string): { ok: true; url: string | null } | { ok: false }`

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { normalizarBulaUrl } from "./produto-bula";

describe("normalizarBulaUrl", () => {
  it("vazio ou só espaço vira sem link", () => {
    expect(normalizarBulaUrl("")).toEqual({ ok: true, url: null });
    expect(normalizarBulaUrl("   ")).toEqual({ ok: true, url: null });
  });
  it("mantém endereço http/https, tirando espaço das pontas", () => {
    const u = "https://www.adapar.pr.gov.br/sites/adapar/arquivos_restritos/files/documento/2026-07/delan.pdf";
    expect(normalizarBulaUrl(`  ${u} `)).toEqual({ ok: true, url: u });
    expect(normalizarBulaUrl("http://exemplo.com.br/bula.pdf")).toEqual({ ok: true, url: "http://exemplo.com.br/bula.pdf" });
  });
  it("completa com https:// quando falta", () => {
    expect(normalizarBulaUrl("www.adapar.pr.gov.br/x/delan.pdf")).toEqual({
      ok: true,
      url: "https://www.adapar.pr.gov.br/x/delan.pdf",
    });
  });
  it("recusa o que não é endereço de site", () => {
    expect(normalizarBulaUrl("javascript:alert(1)")).toEqual({ ok: false });
    expect(normalizarBulaUrl("data:text/html,oi")).toEqual({ ok: false });
    expect(normalizarBulaUrl("ftp://exemplo.com/bula.pdf")).toEqual({ ok: false });
    expect(normalizarBulaUrl("delan")).toEqual({ ok: false });
    expect(normalizarBulaUrl("bula do delan")).toEqual({ ok: false });
    expect(normalizarBulaUrl(`https://exemplo.com/${"a".repeat(2100)}`)).toEqual({ ok: false });
  });
});
```

- [ ] **Step 2:** Run `npx vitest run src/lib/produto-bula.test.ts` — Expected: FAIL (módulo não existe).
- [ ] **Step 3:** Implement `normalizarBulaUrl` in `src/lib/produto-bula.ts`. Regras: sem `:` no começo tipo esquema → prefixa `https://`; valida com `new URL`; protocolo só `http:`/`https:`; host precisa ter ponto; sem espaço no meio; máximo 2000 caracteres. Devolve o texto digitado (com o prefixo), não o `href` reescrito.
- [ ] **Step 4:** Run the same command — Expected: PASS.
- [ ] **Step 5:** Commit `feat: validar link da bula do produto`.

### Task 2: Gravar o link no produto (banco, ações, formulário)

**Files:**
- Modify: `prisma/schema.prisma` (model `Produto`)
- Create: `prisma/migrations/20261204120000_produto_bula_url/migration.sql`
- Modify: `src/actions/estoque.ts` (`parseProdutoForm`, `criarProduto`, `atualizarProduto`)
- Modify: `src/components/estoque/produto-form.tsx`
- Modify: `src/app/(app)/estoque/produtos/[id]/editar/page.tsx`

**Interfaces:**
- Consumes: `normalizarBulaUrl` (Task 1).
- Produces: campo Prisma `Produto.bulaUrl: string | null` (coluna `bula_url`); campo de formulário `name="bulaUrl"`; `ProdutoFormValues.bulaUrl: string`.

- [ ] **Step 1:** Schema: `bulaUrl String? @map("bula_url")` logo após `observacoes`.
- [ ] **Step 2:** Migração: `ALTER TABLE "produtos" ADD COLUMN "bula_url" TEXT;` seguida de um `UPDATE` por produto confirmado, no formato

```sql
UPDATE "produtos" SET "bula_url" = '<url>' WHERE "nome" = '<NOME>' AND "bula_url" IS NULL;
```

  com `AND LOWER("unidade") = 'l'` (ou `'kg'`) nos nomes que existem em duas unidades. A lista vem da pesquisa (tabela no fim deste plano).
- [ ] **Step 3:** `npx prisma generate && npx prisma migrate deploy` no banco local. Conferir: `select nome, unidade, bula_url from produtos order by nome;` mostra link em COMET, DELAN e DORMEX e vazio no produto de teste.
- [ ] **Step 4:** Ações: `parseProdutoForm` devolve `bula: ReturnType<typeof normalizarBulaUrl>` separado dos dados; `criarProduto`/`atualizarProduto` devolvem `"Link da bula inválido. Cole o endereço completo da bula, começando com https://"` quando `!bula.ok`, e gravam `bulaUrl: bula.url`.
- [ ] **Step 5:** Formulário: campo `bulaUrl` (`type="text"`, `inputMode="url"`, `autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`, placeholder `https://`), entre "Máximo de aplicações por ciclo" e "Observações", com a ajuda "Opcional. Com o link, aparece o botão Bula na lista do estoque." A página de editar passa `bulaUrl: produto.bulaUrl ?? ""`.
- [ ] **Step 6:** `npx tsc --noEmit && npm run lint && npm test` — Expected: sem erros.
- [ ] **Step 7:** Commit `feat: campo link da bula no produto`.

### Task 3: Botão "Bula" na lista de Estoque + novidade

**Files:**
- Modify: `src/app/(app)/estoque/page.tsx`
- Modify: `src/lib/changelog.ts`

**Interfaces:**
- Consumes: `Produto.bulaUrl`.

- [ ] **Step 1:** Na lista, a linha deixa de ser um `<Link>` único: vira um `<div>` com o `<Link>` de editar (nome, avisos, quantidade, selo Inativo) ocupando o espaço e, quando `produto.bulaUrl`, um `<a href target="_blank" rel="noopener noreferrer">Bula</a>` irmão, à direita. Âncoras nunca aninhadas. Área de toque do botão ≥ 40px de altura. `aria-label={`Abrir a bula de ${produto.nome}`}`.
- [ ] **Step 2:** Changelog: nova primeira entrada `{ versao: "1.3", data: "2026-12-04", descricao: "Botão Bula no estoque abre a bula oficial do produto" }`.
- [ ] **Step 3:** Preview (celular 375px e desktop): botão aparece só nos produtos com link; tocar em "Bula" abre o PDF em nova aba; tocar no nome abre editar; salvar link inválido mostra o erro; esvaziar o campo tira o botão.
- [ ] **Step 4:** `npx tsc --noEmit && npm run lint && npm test && npx next build --webpack` — Expected: sem erros.
- [ ] **Step 5:** Commit `feat: botão Bula na lista de estoque`.

---

## Lista de links confirmados

Preenchida ao fim da pesquisa, direto na migração (Task 2, Step 2). Critério de certeza: ver a spec.
