import { describe, expect, it } from "vitest";
import { avisoPopup, diaDeHojeEpoch, resumoNovidades, type EntradaChangelog } from "./changelog";

const ENTRADAS: EntradaChangelog[] = [
  {
    versao: "1.4",
    data: "2026-12-06",
    descricao: ["Bulas conferidas com os nomes novos dos produtos", "Mais 5 produtos com botão Bula"],
  },
  { versao: "1.3", data: "2026-12-04", descricao: "Botão Bula no estoque abre a bula oficial do produto" },
  { versao: "1.2", data: "2026-11-11", descricao: "Abas de tratamentos mostram a chuva acumulada" },
];

const dia = (ano: number, mes: number, d: number) => Date.UTC(ano, mes - 1, d);

describe("diaDeHojeEpoch", () => {
  it("usa o dia do calendário do Brasil, não o de UTC", () => {
    // 22h30 de 06/12 no Brasil já é 07/12 em UTC.
    expect(diaDeHojeEpoch(new Date("2026-12-07T01:30:00Z"))).toBe(dia(2026, 12, 6));
    // 01h00 de 07/12 no Brasil.
    expect(diaDeHojeEpoch(new Date("2026-12-07T04:00:00Z"))).toBe(dia(2026, 12, 7));
  });
});

describe("resumoNovidades", () => {
  it("no dia da atualização: em destaque, com 'hoje' e as novidades da semana", () => {
    const r = resumoNovidades(ENTRADAS, dia(2026, 12, 6));
    expect(r.versao).toBe("1.4");
    expect(r.emDestaque).toBe(true);
    expect(r.titulo).toBe("Sistema atualizado hoje (06/12)");
    expect(r.linhas.map((l) => l.texto)).toEqual([
      "Bulas conferidas com os nomes novos dos produtos",
      "Mais 5 produtos com botão Bula",
      "Botão Bula no estoque abre a bula oficial do produto",
    ]);
    expect(new Set(r.linhas.map((l) => l.chave)).size).toBe(3);
  });

  it("nos dias seguintes: continua em destaque e diz há quantos dias", () => {
    expect(resumoNovidades(ENTRADAS, dia(2026, 12, 7)).titulo).toBe("Sistema atualizado em 06/12 (há 1 dia)");

    const setimoDia = resumoNovidades(ENTRADAS, dia(2026, 12, 13));
    expect(setimoDia.emDestaque).toBe(true);
    expect(setimoDia.titulo).toBe("Sistema atualizado em 06/12 (há 7 dias)");
    // A entrada de 04/12 já saiu da janela de 7 dias.
    expect(setimoDia.linhas.map((l) => l.texto)).toEqual([
      "Bulas conferidas com os nomes novos dos produtos",
      "Mais 5 produtos com botão Bula",
    ]);
  });

  it("depois de 7 dias: volta ao aviso discreto, sem lista", () => {
    const r = resumoNovidades(ENTRADAS, dia(2026, 12, 14));
    expect(r.emDestaque).toBe(false);
    expect(r.titulo).toBe("Última atualização em 06/12 (8 dias)");
    expect(r.linhas).toEqual([]);
    expect(r.versao).toBe("1.4");
  });

  it("mostra no máximo 6 linhas", () => {
    const cheia: EntradaChangelog[] = [
      { versao: "2.0", data: "2026-12-06", descricao: ["a", "b", "c", "d", "e"] },
      { versao: "1.9", data: "2026-12-05", descricao: ["f", "g", "h"] },
    ];
    expect(resumoNovidades(cheia, dia(2026, 12, 6)).linhas.map((l) => l.texto)).toEqual(["a", "b", "c", "d", "e", "f"]);
  });

  it("lista vazia não quebra", () => {
    expect(resumoNovidades([], dia(2026, 12, 6))).toEqual({ versao: "", emDestaque: false, titulo: "", linhas: [] });
  });

  it("entrada com data à frente do relógio conta como hoje", () => {
    const r = resumoNovidades(ENTRADAS, dia(2026, 12, 5));
    expect(r.emDestaque).toBe(true);
    expect(r.titulo).toBe("Sistema atualizado hoje (06/12)");
  });
});

describe("avisoPopup", () => {
  it("no dia da atualização: aparece, com 'hoje' e o que mudou nos últimos 3 dias", () => {
    const aviso = avisoPopup(ENTRADAS, dia(2026, 12, 6));
    expect(aviso).not.toBeNull();
    expect(aviso?.versao).toBe("1.4");
    expect(aviso?.titulo).toBe("Sistema atualizado hoje (06/12)");
    expect(aviso?.linhas.map((l) => l.texto)).toEqual([
      "Bulas conferidas com os nomes novos dos produtos",
      "Mais 5 produtos com botão Bula",
      "Botão Bula no estoque abre a bula oficial do produto",
    ]);
    expect(new Set(aviso?.linhas.map((l) => l.chave)).size).toBe(3);
  });

  it("no terceiro dia ainda aparece, só com o que é dos últimos 3 dias", () => {
    const aviso = avisoPopup(ENTRADAS, dia(2026, 12, 9));
    expect(aviso?.titulo).toBe("Sistema atualizado em 06/12 (há 3 dias)");
    // A entrada de 04/12 já saiu da janela de 3 dias.
    expect(aviso?.linhas.map((l) => l.texto)).toEqual([
      "Bulas conferidas com os nomes novos dos produtos",
      "Mais 5 produtos com botão Bula",
    ]);
  });

  it("no quarto dia não aparece mais", () => {
    expect(avisoPopup(ENTRADAS, dia(2026, 12, 10))).toBeNull();
  });

  it("lista vazia não mostra nada", () => {
    expect(avisoPopup([], dia(2026, 12, 6))).toBeNull();
  });

  it("o identificador é o mesmo enquanto a atualização é a mesma", () => {
    const hoje = avisoPopup(ENTRADAS, dia(2026, 12, 6));
    const depois = avisoPopup(ENTRADAS, dia(2026, 12, 8));
    expect(hoje?.id).toBeTruthy();
    expect(depois?.id).toBe(hoje?.id);
  });

  it("o identificador muda quando entra uma frase nova no mesmo dia", () => {
    const comMaisUma: EntradaChangelog[] = [
      { ...ENTRADAS[0], descricao: [...(ENTRADAS[0].descricao as string[]), "Mais uma novidade"] },
      ...ENTRADAS.slice(1),
    ];
    expect(avisoPopup(comMaisUma, dia(2026, 12, 6))?.id).not.toBe(avisoPopup(ENTRADAS, dia(2026, 12, 6))?.id);
  });

  it("o identificador muda quando uma frase do dia é trocada por outra", () => {
    const trocada: EntradaChangelog[] = [
      { ...ENTRADAS[0], descricao: ["Bulas conferidas com os nomes novos dos produtos", "Outra novidade"] },
      ...ENTRADAS.slice(1),
    ];
    expect(avisoPopup(trocada, dia(2026, 12, 6))?.id).not.toBe(avisoPopup(ENTRADAS, dia(2026, 12, 6))?.id);
  });

  it("o identificador muda quando sai uma versão nova", () => {
    const comNova: EntradaChangelog[] = [{ versao: "1.5", data: "2026-12-07", descricao: "Outra coisa" }, ...ENTRADAS];
    expect(avisoPopup(comNova, dia(2026, 12, 7))?.id).not.toBe(avisoPopup(ENTRADAS, dia(2026, 12, 7))?.id);
  });

  it("mostra no máximo 6 linhas", () => {
    const cheia: EntradaChangelog[] = [
      { versao: "2.0", data: "2026-12-06", descricao: ["a", "b", "c", "d", "e"] },
      { versao: "1.9", data: "2026-12-05", descricao: ["f", "g", "h"] },
    ];
    expect(avisoPopup(cheia, dia(2026, 12, 6))?.linhas.map((l) => l.texto)).toEqual(["a", "b", "c", "d", "e", "f"]);
  });

  it("entrada com data à frente do relógio conta como hoje", () => {
    expect(avisoPopup(ENTRADAS, dia(2026, 12, 5))?.titulo).toBe("Sistema atualizado hoje (06/12)");
  });
});
