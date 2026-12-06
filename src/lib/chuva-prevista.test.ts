import { describe, expect, it } from "vitest";
import { formatarMm, somarChuvaPorDia } from "./chuva-prevista";

const H = 60 * 60 * 1000;

/** Uma entrada horária, no formato do MET Norway (só o que usamos e um pouco mais). */
const hora = (iso: string, mm: unknown) => ({
  time: iso,
  data: {
    instant: { details: { air_temperature: 20 } },
    next_1_hours: { summary: { symbol_code: "rain" }, details: { precipitation_amount: mm } },
  },
});

/** Uma entrada de 6 horas (o MET passa a mandar assim depois de uns 2 dias e meio). */
const seisHoras = (iso: string, mm: number) => ({
  time: iso,
  data: {
    instant: { details: { air_temperature: 20 } },
    next_6_hours: { summary: { symbol_code: "rain" }, details: { precipitation_amount: mm } },
  },
});

/** Entradas horárias seguidas a partir de `inicioIso`, todas com `mm`. */
function horas(inicioIso: string, quantidade: number, mm: number) {
  const inicio = new Date(inicioIso).getTime();
  return Array.from({ length: quantidade }, (_, i) => hora(new Date(inicio + i * H).toISOString(), mm));
}

const resposta = (timeseries: unknown[]) => ({ type: "Feature", properties: { timeseries } });

// 06/12/2026 (domingo), 19h em Brasília = 22h UTC.
const AGORA = Date.parse("2026-12-06T22:00:00Z");

describe("somarChuvaPorDia", () => {
  it("soma a chuva de cada dia pelo calendário do Brasil, com rótulo", () => {
    const dados = resposta([
      // Hoje: das 19h às 23h em Brasília (22Z a 02Z), 0,5 mm por hora.
      ...horas("2026-12-06T22:00:00Z", 5, 0.5),
      // Amanhã: o dia inteiro (03Z do dia 7 até 02Z do dia 8), 0,1 mm por hora.
      ...horas("2026-12-07T03:00:00Z", 24, 0.1),
    ]);
    expect(somarChuvaPorDia(dados, AGORA)).toEqual([
      { data: "2026-12-06", rotulo: "Hoje", mm: 2.5 },
      { data: "2026-12-07", rotulo: "Amanhã", mm: 2.4 },
    ]);
  });

  it("bloco de 6 horas que passa da meia-noite é dividido entre os dois dias", () => {
    const dados = resposta([
      ...horas("2026-12-06T22:00:00Z", 5, 0), // hoje, até 23h
      ...horas("2026-12-07T03:00:00Z", 21, 0), // amanhã, 0h às 20h
      // 21h de amanhã às 3h de terça: 3 horas em cada dia, 3 mm para cada um.
      seisHoras("2026-12-08T00:00:00Z", 6),
      // Resto de terça: 3h às 21h; depois 21h de terça às 3h de quarta.
      seisHoras("2026-12-08T06:00:00Z", 1.2),
      seisHoras("2026-12-08T12:00:00Z", 0),
      seisHoras("2026-12-08T18:00:00Z", 0),
      seisHoras("2026-12-09T00:00:00Z", 0), // quarta fica só com 3 horas: sai
    ]);
    expect(somarChuvaPorDia(dados, AGORA)).toEqual([
      { data: "2026-12-06", rotulo: "Hoje", mm: 0 },
      { data: "2026-12-07", rotulo: "Amanhã", mm: 3 },
      { data: "2026-12-08", rotulo: "Ter", mm: 4.2 },
    ]);
  });

  it("hora já contada por uma entrada horária não é contada de novo pelo bloco de 6 horas", () => {
    const dados = resposta([
      ...horas("2026-12-06T22:00:00Z", 5, 0),
      ...horas("2026-12-07T03:00:00Z", 24, 1), // amanhã inteiro, 24 mm
      // Começa uma hora antes do fim das horárias: só as 5 horas novas contam.
      seisHoras("2026-12-08T02:00:00Z", 6),
    ]);
    const dias = somarChuvaPorDia(dados, AGORA);
    expect(dias[1]).toEqual({ data: "2026-12-07", rotulo: "Amanhã", mm: 24 });
  });

  it("dia que a previsão não cobre inteiro fica de fora (menos hoje)", () => {
    const dados = resposta([
      ...horas("2026-12-06T22:00:00Z", 5, 0),
      ...horas("2026-12-07T03:00:00Z", 24, 0),
      ...horas("2026-12-08T03:00:00Z", 10, 2), // terça só até 9h
    ]);
    expect(somarChuvaPorDia(dados, AGORA).map((d) => d.rotulo)).toEqual(["Hoje", "Amanhã"]);
  });

  it("mostra no máximo 5 dias", () => {
    const dados = resposta([...horas("2026-12-06T22:00:00Z", 5, 0), ...horas("2026-12-07T03:00:00Z", 24 * 7, 0)]);
    expect(somarChuvaPorDia(dados, AGORA).map((d) => d.rotulo)).toEqual(["Hoje", "Amanhã", "Ter", "Qua", "Qui"]);
  });

  it("hora de ontem (resposta guardada) não entra", () => {
    const dados = resposta([
      ...horas("2026-12-06T00:00:00Z", 3, 9), // 21h às 23h de sábado
      ...horas("2026-12-06T22:00:00Z", 5, 0),
    ]);
    expect(somarChuvaPorDia(dados, AGORA)).toEqual([{ data: "2026-12-06", rotulo: "Hoje", mm: 0 }]);
  });

  it("valor de chuva estranho deixa a hora sem dado; o dia fica incompleto e sai", () => {
    const dados = resposta([
      ...horas("2026-12-06T22:00:00Z", 5, 0),
      ...horas("2026-12-07T03:00:00Z", 7, 0),
      hora("2026-12-07T10:00:00Z", "3"),
      hora("2026-12-07T10:00:00Z", -1),
      ...horas("2026-12-07T11:00:00Z", 16, 0),
    ]);
    expect(somarChuvaPorDia(dados, AGORA).map((d) => d.rotulo)).toEqual(["Hoje"]);
  });

  it("resposta fora do esperado devolve lista vazia, sem erro", () => {
    for (const dados of [null, undefined, "erro", 500, [], {}, { properties: {} }, { properties: { timeseries: "x" } }, resposta([])]) {
      expect(somarChuvaPorDia(dados, AGORA)).toEqual([]);
    }
    expect(somarChuvaPorDia(resposta([null, 3, { time: "ontem" }, { time: "2026-12-06T23:00:00Z" }]), AGORA)).toEqual([]);
  });
});

describe("formatarMm", () => {
  it.each([
    [0, "0"],
    [0.04, "0"],
    [0.2, "0,2"],
    [2.5, "2,5"],
    [12.94, "12,9"],
    [13, "13"],
  ])("%s → %s", (mm, esperado) => {
    expect(formatarMm(mm)).toBe(esperado);
  });
});
