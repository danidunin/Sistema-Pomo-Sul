import { describe, expect, it } from "vitest";
import { ceuPorResumo, chuvaPorResumo, resumirChuvaInmet, textoDosPeriodos } from "./previsao-inmet";

const dia = (ano: number, mes: number, d: number) => Date.UTC(ano, mes - 1, d);

// Mesmo formato que o INMET devolve: cada período (ou dia) traz bem mais campos
// do que usamos (temperatura, vento, umidade, ícones em base64...).
const parte = (resumo: string) => ({ uf: "PR", entidade: "Lapa", resumo, temp_max: 25, temp_min: 15, int_vento: "Fracos" });

const RESPOSTA = {
  "4113205": {
    "06/12/2026": {
      manha: parte("Muitas nuvens com pancadas de chuva isoladas"),
      tarde: parte("Nublado com pancadas de chuva e trovoadas isoladas"),
      noite: parte("Muitas nuvens com pancadas de chuva e trovoadas isoladas"),
    },
    "07/12/2026": {
      manha: parte("Muitas nuvens"),
      tarde: parte("Muitas nuvens com pancadas de chuva"),
      noite: parte("Nublado com chuva"),
    },
    "08/12/2026": parte("Parcialmente nublado"),
    "09/12/2026": parte("Claro"),
    "10/12/2026": parte("Chuvisco"),
  },
};

describe("chuvaPorResumo", () => {
  it.each([
    ["Muitas nuvens com pancadas de chuva e trovoadas isoladas", "trovoada"],
    ["Tempestade", "trovoada"],
    ["Muitas nuvens com pancadas de chuva isoladas", "pancadas"],
    ["Chuvoso", "chuva"],
    ["Nublado com chuva fraca", "chuva"],
    ["Chuvisco", "garoa"],
    ["Garoa", "garoa"],
    ["Muitas nuvens", null],
    ["Claro", null],
    ["Nublado com áreas isoladas", null],
  ])("%s → %s", (resumo, esperado) => {
    expect(chuvaPorResumo(resumo)).toBe(esperado);
  });

  it("texto ausente ou estranho vira 'sem chuva', sem erro", () => {
    for (const valor of [undefined, null, 42, "", {}]) expect(chuvaPorResumo(valor)).toBeNull();
  });
});

describe("ceuPorResumo", () => {
  it.each([
    ["Claro", "sol"],
    ["Sol", "sol"],
    ["Poucas nuvens", "sol-com-nuvens"],
    ["Parcialmente nublado", "sol-com-nuvens"],
    ["Sol com muitas nuvens", "sol-com-nuvens"],
    ["Muitas nuvens", "nublado"],
    ["Encoberto", "nublado"],
    ["Nublado com áreas isoladas", "nublado"],
  ])("%s → %s", (resumo, esperado) => {
    expect(ceuPorResumo(resumo)).toBe(esperado);
  });

  it("texto estranho vira nublado", () => {
    expect(ceuPorResumo(undefined)).toBe("nublado");
  });
});

describe("resumirChuvaInmet", () => {
  it("resposta normal: cinco dias, a chuva mais forte do dia e os períodos com chuva", () => {
    expect(resumirChuvaInmet(RESPOSTA, dia(2026, 12, 6))).toEqual([
      {
        data: "06/12/2026",
        rotulo: "Hoje",
        chuva: "trovoada",
        periodosComChuva: ["manhã", "tarde", "noite"],
        ceu: "nublado",
        resumo: "Nublado com pancadas de chuva e trovoadas isoladas",
      },
      {
        data: "07/12/2026",
        rotulo: "Amanhã",
        chuva: "chuva",
        periodosComChuva: ["tarde", "noite"],
        ceu: "nublado",
        resumo: "Nublado com chuva",
      },
      { data: "08/12/2026", rotulo: "Ter", chuva: null, periodosComChuva: null, ceu: "sol-com-nuvens", resumo: "Parcialmente nublado" },
      { data: "09/12/2026", rotulo: "Qua", chuva: null, periodosComChuva: null, ceu: "sol", resumo: "Claro" },
      { data: "10/12/2026", rotulo: "Qui", chuva: "garoa", periodosComChuva: null, ceu: "nublado", resumo: "Chuvisco" },
    ]);
  });

  it("período sem texto é ignorado; dia sem nenhum texto é pulado", () => {
    const resposta = {
      "4113205": {
        "06/12/2026": { manha: { dia_semana: "Domingo" }, tarde: parte("Chuvoso"), noite: parte("Muitas nuvens") },
        "07/12/2026": { manha: {}, tarde: { resumo: "" }, noite: { resumo: 3 } },
        "08/12/2026": "sem dados",
        "data torta": parte("Chuvoso"),
      },
    };
    expect(resumirChuvaInmet(resposta, dia(2026, 12, 6))).toEqual([
      { data: "06/12/2026", rotulo: "Hoje", chuva: "chuva", periodosComChuva: ["tarde"], ceu: "nublado", resumo: "Chuvoso" },
    ]);
  });

  it("resposta guardada de ontem: o dia que passou some e 'Hoje' cai no dia certo", () => {
    expect(resumirChuvaInmet(RESPOSTA, dia(2026, 12, 7)).map((d) => [d.data, d.rotulo])).toEqual([
      ["07/12/2026", "Hoje"],
      ["08/12/2026", "Amanhã"],
      ["09/12/2026", "Qua"],
      ["10/12/2026", "Qui"],
    ]);
  });

  it("mostra no máximo 5 dias, em ordem de data", () => {
    const resposta = { "4113205": { "12/12/2026": parte("Claro"), ...RESPOSTA["4113205"], "11/12/2026": parte("Claro") } };
    expect(resumirChuvaInmet(resposta, dia(2026, 12, 6)).map((d) => d.data)).toEqual([
      "06/12/2026",
      "07/12/2026",
      "08/12/2026",
      "09/12/2026",
      "10/12/2026",
    ]);
  });

  it("resposta fora do esperado devolve lista vazia, sem erro", () => {
    for (const resposta of [null, undefined, "erro", 500, [], {}, { "9999999": RESPOSTA["4113205"] }, { "4113205": {} }, { "4113205": null }]) {
      expect(resumirChuvaInmet(resposta, dia(2026, 12, 6))).toEqual([]);
    }
  });
});

describe("textoDosPeriodos", () => {
  it.each([
    [["manhã", "tarde", "noite"], "o dia todo"],
    [["tarde", "noite"], "tarde e noite"],
    [["manhã", "noite"], "manhã e noite"],
    [["manhã"], "de manhã"],
    [["tarde"], "à tarde"],
    [["noite"], "à noite"],
    [[], ""],
  ] as const)("%j → %s", (periodos, esperado) => {
    expect(textoDosPeriodos([...periodos])).toBe(esperado);
  });
});
