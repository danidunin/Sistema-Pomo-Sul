# Chuva prevista (mm) no quadro do radar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O quadro do radar na tela inicial mostra, sem clique, a chuva prevista em mm para hoje e os próximos 4 dias (Lapa).

**Architecture:** A soma por dia da resposta do MET Norway é uma função pura em `src/lib/chuva-prevista.ts`, testada com exemplos. `PainelRadar` busca chuva e imagem do radar em paralelo; cada busca falha sozinha.

**Tech Stack:** Next.js 16 (Server Component, `fetch` com `next.revalidate`), Tailwind 4, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-12-06-previsao-no-radar-design.md`

## Global Constraints

- Fonte: `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-25.77&lon=-49.716`, com `User-Agent` de aplicação (sem dados pessoais). Citar "MET Norway" no quadro.
- No máximo 5 dias; uma casa decimal, vírgula ("12,9"); renovação a cada 30 min; espera máxima de 6 s.
- Falha da previsão nunca quebra a tela inicial: o quadro mostra só o radar.
- `src/lib/chuva.ts` já existe (chuva registrada): o arquivo novo é `chuva-prevista.ts`.
- Entrada de 2026-12-06 no `CHANGELOG` ganha uma frase; versão continua 1.4.

## Review Focus

1. Bloco de 6 horas que passa da meia-noite (00Z = 21h em Brasília): dividido entre os dias. → teste.
2. Sobreposição entre horas e bloco de 6 horas: hora contada uma vez só. → teste.
3. Dia coberto pela metade no fim da previsão: fica de fora. → teste.
4. Resposta guardada de ontem: horas de ontem não entram. → teste.
5. Celular de 360 px: cinco colunas sem estourar. → conferência visual.

---

### Task 1: Soma da chuva por dia (`src/lib/chuva-prevista.ts`)

- Produces: `type DiaChuva = { data: string; rotulo: string; mm: number }`, `somarChuvaPorDia(dados: unknown, agoraMs: number): DiaChuva[]`, `formatarMm(mm: number): string`, `buscarChuvaPrevista(): Promise<DiaChuva[]>`, `FONTE_CHUVA`, `LOCAL_CHUVA`.
- [ ] Testes em `src/lib/chuva-prevista.test.ts` (os cinco itens 1–4 do Review Focus, máximo de 5 dias, valor estranho, respostas fora do esperado, `formatarMm`); rodar e ver falhar; implementar; rodar e ver passar.

### Task 2: Quadro

- [ ] `PainelRadar` com a linha de dias acima do radar; frase no changelog.
- [ ] `npx tsc --noEmit`, `npx eslint`, `npx vitest run`, `npx next build --webpack`.
- [ ] Navegador em 360, 430 px e computador; fonte fora do ar (URL inválida só na conferência) mostra só o radar.
- [ ] Commit.
