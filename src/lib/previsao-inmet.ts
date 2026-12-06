import { diaDeHojeEpoch } from "@/lib/changelog";

// Previsão oficial do INMET para o município das propriedades (Lapa, PR). API
// pública, sem chave. O INMET não informa chuva em mm por dia (só em gráfico,
// como imagem): o que dá para mostrar é se vai chover, de que tipo e, nos dois
// primeiros dias, em que parte do dia.

const CODIGO_IBGE = "4113205";
const URL_PREVISAO = `https://apiprevmet3.inmet.gov.br/previsao/${CODIGO_IBGE}`;

export const LOCAL_PREVISAO_INMET = "Lapa, PR";

const MAX_DIAS = 5;
const UM_DIA_MS = 24 * 60 * 60 * 1000;
const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export type TipoChuva = "trovoada" | "chuva" | "pancadas" | "garoa";
export type Ceu = "sol" | "sol-com-nuvens" | "nublado";
export type Periodo = "manhã" | "tarde" | "noite";

/** Da mais forte para a mais fraca: o dia fica com a mais forte dos seus períodos. */
const DA_MAIS_FORTE: TipoChuva[] = ["trovoada", "chuva", "pancadas", "garoa"];

export type DiaInmet = {
  /** "dd/mm/aaaa", como vem do INMET. */
  data: string;
  /** "Hoje", "Amanhã" ou o dia da semana em três letras ("Ter"). */
  rotulo: string;
  /** A chuva mais forte prevista no dia, ou null se não há chuva prevista. */
  chuva: TipoChuva | null;
  /** Períodos com chuva, quando o INMET separa o dia (hoje e amanhã); null quando não separa. */
  periodosComChuva: Periodo[] | null;
  /** Como fica o céu, para o ícone dos dias sem chuva. */
  ceu: Ceu;
  /** O texto do INMET que definiu o dia. */
  resumo: string;
};

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

/**
 * Lê o texto livre do INMET ("Muitas nuvens com pancadas de chuva isoladas") e
 * diz que chuva ele prevê. Trovoada vem antes de tudo; garoa antes de chuva
 * ("chuvisco" contém "chuv"); pancada antes de chuva ("pancadas de chuva").
 */
export function chuvaPorResumo(resumo: unknown): TipoChuva | null {
  if (typeof resumo !== "string") return null;
  const texto = normalizar(resumo);
  if (/trovoada|tempestade|raio/.test(texto)) return "trovoada";
  if (/chuvisco|garoa/.test(texto)) return "garoa";
  if (/pancada/.test(texto)) return "pancadas";
  if (/chuv/.test(texto)) return "chuva";
  return null;
}

/** Como fica o céu segundo o texto do INMET. Qualquer coisa não reconhecida vira nublado. */
export function ceuPorResumo(resumo: unknown): Ceu {
  if (typeof resumo !== "string") return "nublado";
  const texto = normalizar(resumo);
  // \bsol\b e não "sol" solto: "isoladas" contém "sol".
  const temSol = /\bsol\b|ensolarado|claro|limpo/.test(texto);
  const temNuvem = /nuve|nublado|encoberto/.test(texto);
  if (/poucas nuvens|parcialmente/.test(texto) || (temSol && temNuvem)) return "sol-com-nuvens";
  if (temSol) return "sol";
  return "nublado";
}

/** "o dia todo", "tarde e noite", "de manhã", "à tarde", "à noite" ou "" — para a linha pequena do quadro. */
export function textoDosPeriodos(periodos: Periodo[]): string {
  if (periodos.length === 3) return "o dia todo";
  if (periodos.length === 2) return `${periodos[0]} e ${periodos[1]}`;
  if (periodos.length === 1) return { manhã: "de manhã", tarde: "à tarde", noite: "à noite" }[periodos[0]];
  return "";
}

/** "dd/mm/aaaa" → meia-noite UTC desse dia, ou null se não for uma data de verdade. */
function paraEpoch(data: string): number | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  if (!partes) return null;
  const [d, m, a] = [Number(partes[1]), Number(partes[2]), Number(partes[3])];
  const epoch = Date.UTC(a, m - 1, d);
  const conferida = new Date(epoch);
  return conferida.getUTCDate() === d && conferida.getUTCMonth() === m - 1 ? epoch : null;
}

function rotuloDoDia(epoch: number, hojeEpoch: number): string {
  if (epoch === hojeEpoch) return "Hoje";
  if (epoch === hojeEpoch + UM_DIA_MS) return "Amanhã";
  return DIAS_DA_SEMANA[new Date(epoch).getUTCDay()];
}

function textoValido(parte: Record<string, unknown>): string | null {
  return typeof parte.resumo === "string" && parte.resumo.trim() !== "" ? parte.resumo.trim() : null;
}

/** Um dia da resposta. Null quando nenhuma parte do dia tem texto: melhor pular do que inventar. */
function lerDia(bruto: Record<string, unknown>): Omit<DiaInmet, "data" | "rotulo"> | null {
  const PERIODOS: [Periodo, unknown][] = [
    ["manhã", bruto.manha],
    ["tarde", bruto.tarde],
    ["noite", bruto.noite],
  ];
  const separado = PERIODOS.some(([, p]) => ehObjeto(p));
  const partes = (separado ? PERIODOS : [[null, bruto] as const])
    .filter((par): par is [Periodo | null, Record<string, unknown>] => ehObjeto(par[1]))
    .map(([periodo, p]) => ({ periodo, texto: textoValido(p) }))
    .filter((p): p is { periodo: Periodo | null; texto: string } => p.texto !== null)
    .map((p) => ({ ...p, chuva: chuvaPorResumo(p.texto) }));

  if (partes.length === 0) return null;

  const comChuva = partes.filter((p) => p.chuva !== null);
  const decisiva =
    comChuva.length > 0
      ? comChuva.reduce((a, b) => (DA_MAIS_FORTE.indexOf(b.chuva!) < DA_MAIS_FORTE.indexOf(a.chuva!) ? b : a))
      : partes[0];

  return {
    chuva: decisiva.chuva,
    periodosComChuva: separado ? comChuva.map((p) => p.periodo as Periodo) : null,
    ceu: ceuPorResumo(decisiva.texto),
    resumo: decisiva.texto,
  };
}

/**
 * Transforma a resposta bruta do INMET na lista de dias do quadro: de hoje em
 * diante, no máximo `MAX_DIAS`. Recebe o dia de hoje (meia-noite UTC do dia no
 * calendário do Brasil, ver `diaDeHojeEpoch`) para rotular "Hoje"/"Amanhã" pela
 * data, e não pela posição — a resposta pode ter sido guardada ontem. Nunca
 * lança erro: o que não der para ler fica de fora.
 */
export function resumirChuvaInmet(dados: unknown, hojeEpoch: number): DiaInmet[] {
  if (!ehObjeto(dados)) return [];
  const bloco = dados[CODIGO_IBGE];
  if (!ehObjeto(bloco)) return [];

  return Object.entries(bloco)
    .map(([data, bruto]) => ({ data, bruto, epoch: paraEpoch(data) }))
    .filter((item): item is { data: string; bruto: Record<string, unknown>; epoch: number } =>
      item.epoch !== null && item.epoch >= hojeEpoch && ehObjeto(item.bruto),
    )
    .sort((a, b) => a.epoch - b.epoch)
    .flatMap(({ data, bruto, epoch }) => {
      const dia = lerDia(bruto);
      return dia ? [{ data, rotulo: rotuloDoDia(epoch, hojeEpoch), ...dia }] : [];
    })
    .slice(0, MAX_DIAS);
}

/**
 * Previsão do INMET para os próximos dias. Lista vazia se a busca falhar,
 * demorar mais de 6 s ou vier fora do esperado: quem desenha trata lista vazia
 * como "sem previsão agora", sem quebrar a tela.
 */
export async function buscarChuvaInmet(): Promise<DiaInmet[]> {
  try {
    const resposta = await fetch(URL_PREVISAO, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(6000),
    });
    if (!resposta.ok) return [];
    return resumirChuvaInmet(await resposta.json(), diaDeHojeEpoch());
  } catch {
    return [];
  }
}
