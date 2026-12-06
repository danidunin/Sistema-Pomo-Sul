# Pop-up de atualização ao entrar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ao entrar no sistema nos 3 dias depois de uma atualização, a pessoa vê um pop-up com o que mudou e clica "OK, entendi"; depois do OK ele não volta até a próxima novidade.

**Architecture:** A regra (aparece ou não, texto, identificador da atualização) é uma função pura em `src/lib/changelog.ts`, testada sem relógio. O layout das telas internas (Server Component) calcula o aviso e passa para um componente de cliente, que só confere no `localStorage` se aquela atualização já teve OK e abre um `<dialog>` nativo.

**Tech Stack:** Next.js 16 (App Router), React 19, Tailwind 4, Vitest 4 (só `src/**/*.test.ts`).

**Spec:** `docs/superpowers/specs/2026-12-06-aviso-popup-design.md`

## Global Constraints

- Janela do pop-up: 3 dias, dia da atualização = dia 0 (dia 3 aparece; dia 4 não).
- No máximo 6 linhas, só de entradas dos últimos 3 dias.
- Botão único com o texto exato "OK, entendi".
- O OK é guardado no navegador (`localStorage`), nunca no banco. Nenhuma migração.
- Aparece em qualquer tela interna (layout `src/app/(app)/layout.tsx`), não na tela de login.
- A faixa verde (`NovidadesBar`) não muda de comportamento.
- Sem animação. Textos em português. Nenhum dado pessoal em commit ou documento.

## Review Focus

1. Novidade acrescentada no mesmo dia, depois que a pessoa já deu OK: o pop-up volta. → teste na Task 1 (o `id` muda).
2. Navegador que não deixa usar `localStorage` (modo anônimo): o pop-up abre e fecha normalmente, sem erro. → código defensivo + conferência na Task 2.
3. Celular (375px) com 6 linhas longas: tudo legível, botão alcançável, nada cortado. → conferência visual na Task 2.
4. Dia 3 aparece e dia 4 não; lista vazia não quebra. → testes na Task 1.
5. Pessoa que entra por outra tela (ex.: `/estoque`), não pela inicial: o pop-up aparece. → conferência na Task 2.

---

### Task 1: Regra do pop-up em `changelog.ts`

**Files:**
- Modify: `src/lib/changelog.ts`
- Test: `src/lib/changelog.test.ts`

**Interfaces:**
- Produces:
  - `export type AvisoPopup = { id: string; versao: string; titulo: string; linhas: { chave: string; texto: string }[] }`
  - `export function avisoPopup(entradas?: EntradaChangelog[], hojeEpoch?: number): AvisoPopup | null` — `null` quando não há entrada ou a última atualização tem mais de 3 dias. `titulo` usa as mesmas frases do destaque da faixa. `id` identifica a atualização e muda com versão nova, data nova ou quantidade de frases da entrada mais recente.

- [ ] **Step 1: Write the failing tests** (mesmas `ENTRADAS` do arquivo):
  - hoje = 06/12 → `titulo: "Sistema atualizado hoje (06/12)"`, `versao: "1.4"`, 3 linhas (2 de 06/12 + 1 de 04/12).
  - hoje = 09/12 (dia 3) → não nulo, `"Sistema atualizado em 06/12 (há 3 dias)"`, linhas só de 06/12.
  - hoje = 10/12 (dia 4) → `null`. Lista vazia → `null`.
  - `id` igual para a mesma lista em dias diferentes; diferente quando a entrada mais recente ganha uma frase; diferente quando entra uma versão nova.
  - mais de 6 frases → 6 linhas.
- [ ] **Step 2: Run** `npx vitest run src/lib/changelog.test.ts` — Expected: FAIL (`avisoPopup` não existe).
- [ ] **Step 3: Implement** `avisoPopup`, reaproveitando de `resumoNovidades` a conta de dias, o título e a montagem das linhas (sem duplicar).
- [ ] **Step 4: Run** `npx vitest run` — Expected: PASS em tudo.
- [ ] **Step 5: Commit.**

### Task 2: Componente do pop-up e ligação no layout

**Files:**
- Create: `src/components/ui/aviso-atualizacao.tsx` (`"use client"`)
- Modify: `src/app/(app)/layout.tsx`
- Modify: `src/lib/changelog.ts` (frase do dia 2026-12-06)

**Interfaces:**
- Consumes: `avisoPopup()` e `AvisoPopup` da Task 1.
- Produces: `export function AvisoAtualizacao({ aviso }: { aviso: AvisoPopup | null })`.

- [ ] **Step 1:** `AvisoAtualizacao`: `<dialog>` nativo aberto com `showModal()` num efeito, só se `localStorage["pomosul:aviso-atualizacao-ok"] !== aviso.id`. Grava o `id` no clique do botão (no envio do formulário, na hora) e também ao fechar (cobre o Esc) — na conferência, o evento de fechar chegou até 1 s depois do clique. Leitura e gravação protegidas com `try/catch`. Sem `aviso` não desenha nada. Selo "Novo", versão, título, lista com marcador e botão "OK, entendi" (`Button` tamanho `lg`).
- [ ] **Step 2:** `layout.tsx` desenha `<AvisoAtualizacao aviso={avisoPopup()} />` junto do conteúdo.
- [ ] **Step 3:** Na entrada de 2026-12-06, a frase do aviso passa a ser "Aviso de atualização ao entrar no sistema e na tela inicial" (versão continua 1.4).
- [ ] **Step 4: Verify** `npx tsc --noEmit`, `npx eslint` nos arquivos tocados, `npx vitest run`, `npx next build --webpack` — tudo limpo.
- [ ] **Step 5: Verify no navegador** (preview porta 3006), em largura de computador e em 375px: pop-up aparece ao entrar pela tela inicial e por `/estoque`; "OK, entendi" fecha; recarregar não reabre; apagando a chave do `localStorage` reabre; Esc fecha e vale como OK; sem erro no console; a faixa verde continua na tela inicial.
- [ ] **Step 6: Commit.**
