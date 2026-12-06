# Aviso de atualização mais visível — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nos 7 dias depois de uma atualização, a faixa do topo da tela inicial vira um aviso verde claro com selo "Novo"; depois volta a ser a linha cinza discreta.

**Architecture:** A regra ("está em destaque?", título, linhas) vira uma função pura em `src/lib/changelog.ts`, que recebe a lista de entradas e o dia de hoje — assim dá para testar sem depender do relógio. O componente `NovidadesBar` só desenha o que a função devolve, em dois visuais.

**Tech Stack:** Next.js 16 (Server Component), React 19, Tailwind, Vitest 4 (só `src/**/*.test.ts`, sem teste de componente).

**Spec:** `docs/superpowers/specs/2026-12-06-aviso-atualizacao-design.md`

## Global Constraints

- Janela de destaque: 7 dias, contando o dia da atualização como dia 0 (dia 7 ainda em destaque; dia 8 não).
- Cores do próprio sistema: fundo `green-50`, borda `green-200`, selo `green-700`.
- Sem animação, sem botão de fechar, sem guardar nada por usuário.
- Mesmo lugar: topo da tela inicial (`src/app/(app)/page.tsx` não muda).
- Uma entrada por dia no `CHANGELOG`; a versão continua 1.4 em 2026-12-06 (CLAUDE.md §17).
- Textos da tela em português; nenhum dado pessoal em commit ou documento (repositório público).

## Review Focus

1. Atualização feita há exatamente 7 dias ainda aparece em destaque; há 8 dias, não. → teste na Task 1.
2. À noite no Brasil (depois das 21h, quando em UTC já é o dia seguinte) o aviso ainda diz "hoje" no dia da atualização. → teste na Task 1 (`diaDeHojeEpoch`).
3. Semana com muitas novidades: no máximo 6 linhas. → teste na Task 1.
4. `CHANGELOG` vazio não quebra a tela inicial. → teste na Task 1.
5. Frase longa no celular (375px) quebra linha dentro da faixa, sem cortar nem estourar a largura. → conferência visual na Task 2.

---

### Task 1: Regra do aviso em `changelog.ts`

**Files:**
- Modify: `src/lib/changelog.ts`
- Test: `src/lib/changelog.test.ts` (novo)

**Interfaces:**
- Produces:
  - `export type ResumoNovidades = { versao: string; emDestaque: boolean; titulo: string; linhas: { chave: string; texto: string }[] }`
  - `export function diaDeHojeEpoch(agora?: Date): number` — meia-noite UTC do dia de calendário em `America/Sao_Paulo`.
  - `export function resumoNovidades(entradas?: EntradaChangelog[], hojeEpoch?: number): ResumoNovidades` — padrões: `CHANGELOG` e `diaDeHojeEpoch()`.
  - `VERSAO_ATUAL` continua exportada.

- [ ] **Step 1: Write the failing tests** em `src/lib/changelog.test.ts`, com entradas de exemplo (`1.4` em `2026-12-06` com 2 frases em array; `1.3` em `2026-12-04` com 1 frase; `1.2` em `2026-11-11`):
  - `diaDeHojeEpoch(new Date("2026-12-07T01:30:00Z"))` → `Date.UTC(2026, 11, 6)` (22h30 de 06/12 no Brasil); `new Date("2026-12-07T04:00:00Z")` → `Date.UTC(2026, 11, 7)`.
  - hoje = 06/12 → `emDestaque: true`, `titulo: "Sistema atualizado hoje (06/12)"`, `versao: "1.4"`, 3 linhas (as 2 de 06/12 e a de 04/12, nessa ordem), chaves únicas.
  - hoje = 07/12 → `"Sistema atualizado em 06/12 (há 1 dia)"`; hoje = 13/12 → `emDestaque: true`, `"... (há 7 dias)"`, linhas só de 06/12.
  - hoje = 14/12 → `emDestaque: false`, `titulo: "Última atualização em 06/12 (8 dias)"`, `linhas: []`.
  - 8 frases na mesma semana → 6 linhas.
  - lista vazia → `{ versao: "", emDestaque: false, titulo: "", linhas: [] }`.
- [ ] **Step 2: Run** `npx vitest run src/lib/changelog.test.ts` — Expected: FAIL (`resumoNovidades` não existe).
- [ ] **Step 3: Implement** `diaDeHojeEpoch` e `resumoNovidades`; remover de `changelog.ts` as funções que ficarem sem uso (`diasSemAtualizacao`, `dataUltimaAtualizacaoFormatada`, `atualizacoesRecentes`).
- [ ] **Step 4: Run** `npx vitest run` — Expected: PASS em tudo.
- [ ] **Step 5: Commit.**

### Task 2: Os dois visuais da `NovidadesBar` e a entrada do dia

**Files:**
- Modify: `src/components/ui/novidades-bar.tsx`
- Modify: `src/lib/changelog.ts` (entrada de 2026-12-06)

**Interfaces:**
- Consumes: `resumoNovidades()` da Task 1.

- [ ] **Step 1:** `NovidadesBar` chama `resumoNovidades()`. Sem `titulo` → não desenha nada. `emDestaque` → `<section aria-label="Novidades do sistema">` com fundo `green-50`, borda `green-200`, selo "Novo" (`green-700`, texto branco), título em `text-sm font-medium`, versão ao lado, e as linhas como lista com marcador, `text-sm`, quebrando linha. Senão → a linha cinza de 11px de hoje (`v{versao} · {titulo}`), sem linhas.
- [ ] **Step 2:** Entrada de `2026-12-06` (versão 1.4) vira array: "Bulas conferidas com os nomes novos dos produtos", "Mais 5 produtos com botão Bula", "Aviso de atualização mais visível na tela inicial".
- [ ] **Step 3: Verify** `npx tsc --noEmit`, `npx eslint src/components/ui/novidades-bar.tsx src/lib/changelog.ts src/lib/changelog.test.ts`, `npx vitest run` — tudo limpo.
- [ ] **Step 4: Verify no navegador** (preview porta 3006): tela inicial em largura de computador e em 375px mostra a faixa verde com selo, título "Sistema atualizado hoje (06/12)" e as linhas inteiras; forçando um dia distante, aparece a linha cinza discreta.
- [ ] **Step 5: Commit.**
