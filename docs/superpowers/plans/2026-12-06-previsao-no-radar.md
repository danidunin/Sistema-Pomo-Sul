# Chuva prevista pelo INMET no quadro do radar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O quadro do radar na tela inicial mostra, numa linha discreta, a chuva prevista pelo INMET para hoje e os próximos 4 dias (Lapa).

**Architecture:** A leitura da resposta do INMET é uma função pura em `src/lib/previsao-inmet.ts`, testada com exemplos. `PainelRadar` busca previsão e imagem do radar em paralelo; cada busca falha sozinha.

**Tech Stack:** Next.js 16 (Server Component, `fetch` com `next.revalidate`), Tailwind 4, lucide-react, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-06-previsao-no-radar-design.md`

## Global Constraints

- Fonte: `https://apiprevmet3.inmet.gov.br/previsao/4113205`, sem chave.
- No máximo 5 dias; renovação a cada 30 min; espera máxima de 6 s.
- Falha da previsão nunca quebra a tela inicial: o quadro mostra só o radar.
- Entrada de 2026-12-06 no `CHANGELOG` ganha uma frase; versão continua 1.4.

## Review Focus

1. Período sem texto e dia sem texto nenhum: ignorado / pulado. → teste.
2. Resposta guardada de ontem: "Hoje" cai no dia certo. → teste.
3. "isoladas" contém "sol"; "chuvisco" contém "chuv"; "pancadas de chuva" contém "chuva". → testes de `chuvaPorResumo` e `ceuPorResumo`.
4. Resposta fora do esperado: lista vazia. → teste.
5. Celular de 360 px: cinco colunas sem estourar. → conferência visual.

---

### Task 1: Leitura do INMET (`src/lib/previsao-inmet.ts`)

- Produces: `chuvaPorResumo`, `ceuPorResumo`, `textoDosPeriodos`, `resumirChuvaInmet(dados, hojeEpoch): DiaInmet[]`, `buscarChuvaInmet()`, `LOCAL_PREVISAO_INMET`, tipos `TipoChuva`, `Ceu`, `Periodo`, `DiaInmet`.
- [ ] Testes em `src/lib/previsao-inmet.test.ts`; ver falhar; implementar; ver passar.

### Task 2: Quadro

- [ ] `PainelRadar` com título único e a linha discreta acima do radar; frase no changelog.
- [ ] `npx tsc --noEmit`, `npx eslint`, `npx vitest run`, `npx next build --webpack`.
- [ ] Navegador em 360, 430 px e computador; INMET fora do ar (URL inválida só na conferência) mostra só o radar.
- [ ] Commit.
