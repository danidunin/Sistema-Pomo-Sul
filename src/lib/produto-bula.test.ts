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
    expect(normalizarBulaUrl("http://exemplo.com.br/bula.pdf")).toEqual({
      ok: true,
      url: "http://exemplo.com.br/bula.pdf",
    });
  });

  it("completa com https:// quando falta", () => {
    expect(normalizarBulaUrl("www.adapar.pr.gov.br/x/delan.pdf")).toEqual({
      ok: true,
      url: "https://www.adapar.pr.gov.br/x/delan.pdf",
    });
  });

  it("recusa endereço com o começo incompleto, que abriria uma página errada dentro do sistema", () => {
    expect(normalizarBulaUrl("https:/www.adapar.pr.gov.br/x/delan.pdf")).toEqual({ ok: false });
    expect(normalizarBulaUrl("https:www.adapar.pr.gov.br/x/delan.pdf")).toEqual({ ok: false });
    expect(normalizarBulaUrl("http:/exemplo.com.br/bula.pdf")).toEqual({ ok: false });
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
