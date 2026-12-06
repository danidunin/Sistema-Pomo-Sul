# Atalho da previsão do SIMEPAR no quadro do radar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O quadro do radar na tela inicial ganha um atalho pequeno para a previsão do SIMEPAR da Lapa (chuva em mm, dia a dia).

**Architecture:** Só apresentação: `PainelRadar` vira um `<section>` com dois links (atalho da previsão e imagem do radar). Nenhuma lógica nova, nenhuma busca nova.

**Tech Stack:** Next.js 16 (Server Component), Tailwind 4, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-06-previsao-no-radar-design.md`

## Global Constraints

- Previsão: `https://www.simepar.br/simepar/forecast_by_counties/4113205`. Radar: `https://www.simepar.br/simepar/radar_msc`. Os dois em outra aba (`target="_blank"`, `rel="noopener noreferrer"`).
- Mesmo quadro escuro (`#1c2321`), mesma paleta; nenhuma dependência nova.
- Entrada de 2026-12-06 no `CHANGELOG` ganha uma frase; versão continua 1.4 (CLAUDE.md §17).
- Nenhum dado pessoal em commit ou documento (repositório público).

## Review Focus

1. Link dentro de link (o quadro inteiro era um `<a>`): proibido em HTML. → o quadro vira `<section>`.
2. Celular de 360 px: o texto do atalho não pode quebrar a seta para fora. → conferência visual.
3. Radar fora do ar: o atalho da previsão continua aparecendo. → conferência visual.

---

### Task 1: Atalho no quadro do radar

**Files:**
- Modify: `src/components/clima/painel-radar.tsx`
- Modify: `src/lib/changelog.ts`

- [ ] **Step 1:** `PainelRadar` vira `<section aria-label="Radar de chuva e previsão do SIMEPAR">`; título igual; entre o título e a imagem, um `<a>` com ícone `CloudRain`, "Previsão da Lapa no SIMEPAR", "Chuva em mm e temperatura, dia a dia" e `ChevronRight`; a imagem fica dentro do seu próprio `<a>` para a página do radar.
- [ ] **Step 2:** Frase do dia 06/12: "Atalho para a previsão do SIMEPAR da Lapa no quadro do radar".
- [ ] **Step 3: Verify** `npx tsc --noEmit`, `npx eslint` nos arquivos tocados, `npx vitest run`, `npx next build --webpack`.
- [ ] **Step 4: Verify no navegador** (porta 3006) em 360, 375, 430 px e computador: atalho dentro do quadro, sem quebrar; os dois links com o endereço certo e `target="_blank"`.
- [ ] **Step 5: Commit.**
