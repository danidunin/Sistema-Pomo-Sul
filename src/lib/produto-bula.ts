const TAMANHO_MAXIMO = 2000;

export type BulaUrlNormalizada = { ok: true; url: string | null } | { ok: false };

/**
 * Confere o endereço digitado no campo "Link da bula" do produto.
 *
 * - Vazio é válido e significa "sem link" (o botão Bula some).
 * - Só endereço de site (http/https) é aceito: o valor vira o `href` do botão
 *   Bula, então qualquer outro esquema (ex: `javascript:`) é recusado.
 * - Endereço colado sem o começo (ex: "www.adapar.pr.gov.br/...") ganha `https://`.
 */
export function normalizarBulaUrl(valor: string): BulaUrlNormalizada {
  const digitado = valor.trim();
  if (!digitado) return { ok: true, url: null };
  if (/\s/.test(digitado)) return { ok: false };

  // Tem esquema quando começa com letras seguidas de ":" (https:, javascript:, data:...).
  const temEsquema = /^[a-z][a-z0-9+.-]*:/i.test(digitado);
  const endereco = temEsquema ? digitado : `https://${digitado}`;
  if (endereco.length > TAMANHO_MAXIMO) return { ok: false };
  // "https:/site" ou "https:site" passam no `new URL`, mas como `href` o navegador
  // trata como caminho dentro do próprio sistema — o botão abriria uma página errada.
  if (!/^https?:\/\//i.test(endereco)) return { ok: false };

  let url: URL;
  try {
    url = new URL(endereco);
  } catch {
    return { ok: false };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return { ok: false };
  if (!url.hostname.includes(".")) return { ok: false };

  return { ok: true, url: endereco };
}
