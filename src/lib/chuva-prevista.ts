// Previsão de chuva em milímetros para os próximos dias, no município das
// propriedades (Lapa, PR).
//
// Fonte: MET Norway (Instituto Meteorológico da Noruega), API pública e
// gratuita, inclusive para uso por empresas, desde que a fonte seja citada
// (licença CC BY 4.0). Fora da Escandinávia ela usa o modelo europeu (ECMWF).
// O SIMEPAR, fonte preferida, não tem acesso público aos dados: o site dele
// bloqueia leitura automática.

// Coordenadas da Lapa usadas pelo próprio SIMEPAR. O MET aceita até 4 casas.
const URL_PREVISAO =
  "https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-25.77&lon=-49.716";

// O MET pede que cada aplicação se identifique no cabeçalho User-Agent.
const IDENTIFICACAO = "pomar-chuva-prevista/1.0";

/** Nome da fonte, como aparece no quadro (citar a fonte é condição de uso). */
export const FONTE_CHUVA = "MET Norway";
export const LOCAL_CHUVA = "Lapa, PR";

const MAX_DIAS = 5;
const UMA_HORA_MS = 60 * 60 * 1000;
const HORAS_NO_DIA = 24;
const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const formatoDiaBrasil = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export type DiaChuva = {
  /** "aaaa-mm-dd", no calendário do Brasil. */
  data: string;
  /** "Hoje", "Amanhã" ou o dia da semana em três letras ("Ter"). */
  rotulo: string;
  /** Chuva prevista no dia, em mm, com uma casa decimal. */
  mm: number;
};

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

/** A chuva de um bloco do MET (`next_1_hours` ou `next_6_hours`), ou null se não houver um número válido. */
function chuvaDoBloco(bloco: unknown): number | null {
  if (!ehObjeto(bloco) || !ehObjeto(bloco.details)) return null;
  const mm = bloco.details.precipitation_amount;
  return typeof mm === "number" && Number.isFinite(mm) && mm >= 0 ? mm : null;
}

function diaNoBrasil(ms: number): string {
  return formatoDiaBrasil.format(ms);
}

function rotuloDoDia(data: string, hoje: string, amanha: string): string {
  if (data === hoje) return "Hoje";
  if (data === amanha) return "Amanhã";
  const [a, m, d] = data.split("-").map(Number);
  return DIAS_DA_SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
}

/**
 * Soma, dia a dia (calendário do Brasil), a chuva prevista na resposta do MET
 * Norway. A resposta vem de hora em hora nos primeiros dias e depois em blocos
 * de 6 horas; um bloco que passa da meia-noite é dividido entre os dois dias
 * em partes iguais por hora, e hora já contada não é contada de novo.
 *
 * Só entram dias que a previsão cobre inteiros (24 horas) — um dia pela metade
 * mostraria menos chuva do que a esperada. A exceção é hoje, que já começou:
 * conta o que falta do dia. Dias antes de hoje (resposta guardada) ficam de
 * fora. Nunca lança erro: o que não der para ler fica de fora.
 */
export function somarChuvaPorDia(dados: unknown, agoraMs: number): DiaChuva[] {
  if (!ehObjeto(dados) || !ehObjeto(dados.properties)) return [];
  const serie = dados.properties.timeseries;
  if (!Array.isArray(serie)) return [];

  const entradas = serie
    .filter(ehObjeto)
    .map((e) => ({ ms: typeof e.time === "string" ? Date.parse(e.time) : NaN, data: e.data }))
    .filter((e): e is { ms: number; data: Record<string, unknown> } => Number.isFinite(e.ms) && ehObjeto(e.data))
    .sort((a, b) => a.ms - b.ms);

  const hoje = diaNoBrasil(agoraMs);
  const amanha = diaNoBrasil(agoraMs + HORAS_NO_DIA * UMA_HORA_MS);
  const porDia = new Map<string, { mm: number; horas: number }>();
  let cobertoAte = -Infinity;

  const somarHora = (inicioMs: number, mm: number) => {
    const dia = diaNoBrasil(inicioMs);
    const atual = porDia.get(dia) ?? { mm: 0, horas: 0 };
    porDia.set(dia, { mm: atual.mm + mm, horas: atual.horas + 1 });
  };

  for (const { ms, data } of entradas) {
    const umaHora = chuvaDoBloco(data.next_1_hours);
    const seisHoras = umaHora === null ? chuvaDoBloco(data.next_6_hours) : null;
    const [horas, mmPorHora] = umaHora !== null ? [1, umaHora] : seisHoras !== null ? [6, seisHoras / 6] : [0, 0];

    for (let h = 0; h < horas; h++) {
      const inicio = ms + h * UMA_HORA_MS;
      if (inicio < cobertoAte) continue;
      somarHora(inicio, mmPorHora);
    }
    if (horas > 0) cobertoAte = Math.max(cobertoAte, ms + horas * UMA_HORA_MS);
  }

  return [...porDia.entries()]
    .filter(([dia, { horas }]) => (dia === hoje ? horas > 0 : dia > hoje && horas >= HORAS_NO_DIA))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, MAX_DIAS)
    .map(([dia, { mm }]) => ({ data: dia, rotulo: rotuloDoDia(dia, hoje, amanha), mm: Math.round(mm * 10) / 10 }));
}

/** "2,5", "12,9", "13", "0" — como o número aparece no quadro (sem a unidade). */
export function formatarMm(mm: number): string {
  const arredondado = Math.round(mm * 10) / 10;
  return arredondado.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
}

/**
 * Chuva prevista para hoje e os próximos dias. Lista vazia se a busca falhar,
 * demorar mais de 6 s ou vier fora do esperado: quem desenha trata lista vazia
 * como "sem previsão agora", sem quebrar a tela.
 */
export async function buscarChuvaPrevista(): Promise<DiaChuva[]> {
  try {
    const resposta = await fetch(URL_PREVISAO, {
      headers: { "User-Agent": IDENTIFICACAO },
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6000),
    });
    if (!resposta.ok) return [];
    return somarChuvaPorDia(await resposta.json(), Date.now());
  } catch {
    return [];
  }
}
