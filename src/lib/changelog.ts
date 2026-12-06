export type EntradaChangelog = {
  versao: string;
  data: string; // "YYYY-MM-DD"
  // Uma frase = uma linha no card. Use array quando o dia tiver mais de um tema.
  descricao: string | string[];
};

/**
 * Atualizações do sistema, da mais recente para a mais antiga. A versão
 * atual é sempre a da primeira entrada.
 *
 * Uma entrada por DIA com atualização, nunca uma por commit/PR — veja a
 * seção "Changelog da tela inicial" no CLAUDE.md para o processo completo.
 * Cada tema do dia é uma frase curta (string ou item do array `descricao`),
 * e a versão sobe uma casa decimal por dia com atualização (1.1 → 1.2 → 1.3...).
 */
export const CHANGELOG: EntradaChangelog[] = [
  {
    versao: "1.4",
    data: "2026-12-06",
    descricao: [
      "Bulas conferidas com os nomes novos dos produtos",
      "Mais 5 produtos com botão Bula",
      "Aviso de atualização ao entrar no sistema e na tela inicial",
      "Previsão do tempo do INMET para os próximos dias, junto com o radar",
    ],
  },
  {
    versao: "1.3",
    data: "2026-12-04",
    descricao: "Botão Bula no estoque abre a bula oficial do produto",
  },
  {
    versao: "1.2",
    data: "2026-11-11",
    descricao: "Abas de tratamentos mostram a chuva acumulada desde a última aplicação de cada quadra",
  },
  {
    versao: "1.1",
    data: "2026-11-09",
    descricao: [
      "Estoque consolidado entre propriedades",
      "Nomes de produtos padronizados, com aviso de duplicidade",
      "Comparativo de chuva entre propriedades",
      "Resumo de novidades na tela inicial",
    ],
  },
];

export const VERSAO_ATUAL = CHANGELOG[0].versao;

const UM_DIA_MS = 24 * 60 * 60 * 1000;

/**
 * Por quantos dias, depois de uma atualização, o aviso da Home fica em destaque
 * e lista o que mudou. O dia da atualização é o dia 0.
 */
const DIAS_EM_DESTAQUE = 7;
/**
 * Por quantos dias, depois de uma atualização, o pop-up de novidades aparece
 * para quem entra no sistema e ainda não deu OK. O dia da atualização é o dia 0.
 */
const DIAS_DE_POPUP = 3;
const MAX_LINHAS = 6;

function paraEpochUTC(data: string): number {
  return new Date(`${data}T00:00:00Z`).getTime();
}

/**
 * O dia de hoje no calendário do Brasil, como meia-noite UTC desse dia (a mesma
 * escala de `paraEpochUTC`). O servidor roda em UTC: sem isso, depois das 21h o
 * aviso já contaria o dia seguinte e deixaria de dizer "hoje".
 */
export function diaDeHojeEpoch(agora: Date = new Date()): number {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(agora);
  const parte = (tipo: string) => Number(partes.find((p) => p.type === tipo)?.value);
  return Date.UTC(parte("year"), parte("month") - 1, parte("day"));
}

function diaMes(data: string): string {
  return new Date(`${data}T00:00:00Z`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  });
}

type LinhaNovidade = { chave: string; texto: string };

function frasesDe(entrada: EntradaChangelog): string[] {
  return Array.isArray(entrada.descricao) ? entrada.descricao : [entrada.descricao];
}

/** Dias corridos desde a atualização. Data à frente do relógio conta como hoje. */
function diasDesde(data: string, hojeEpoch: number): number {
  return Math.max(0, Math.round((hojeEpoch - paraEpochUTC(data)) / UM_DIA_MS));
}

function contagemDeDias(dias: number): string {
  return `${dias} dia${dias === 1 ? "" : "s"}`;
}

function tituloDeAtualizacao(data: string, dias: number): string {
  return dias === 0
    ? `Sistema atualizado hoje (${diaMes(data)})`
    : `Sistema atualizado em ${diaMes(data)} (há ${contagemDeDias(dias)})`;
}

/** As frases das entradas dos últimos `janelaDias` dias, da mais recente para a mais antiga. */
function linhasDoPeriodo(entradas: EntradaChangelog[], hojeEpoch: number, janelaDias: number): LinhaNovidade[] {
  const limite = hojeEpoch - janelaDias * UM_DIA_MS;
  return entradas
    .filter((item) => paraEpochUTC(item.data) >= limite)
    .flatMap((item) => frasesDe(item).map((texto, indice) => ({ chave: `${item.data}-${indice}`, texto })))
    .slice(0, MAX_LINHAS);
}

/** Número curto e estável a partir de um texto (não é segurança, só identificação). */
function resumoDoTexto(texto: string): string {
  let soma = 5381;
  for (let i = 0; i < texto.length; i++) soma = ((soma << 5) + soma + texto.charCodeAt(i)) | 0;
  return (soma >>> 0).toString(36);
}

export type ResumoNovidades = {
  /** Versão atual do sistema ("" se não houver nenhuma entrada). */
  versao: string;
  /** Houve atualização nos últimos dias: o aviso da Home aparece em destaque. */
  emDestaque: boolean;
  /** Frase principal do aviso ("" se não houver nenhuma entrada). */
  titulo: string;
  /** O que mudou no período de destaque. Vazio quando o aviso está discreto. */
  linhas: LinhaNovidade[];
};

/**
 * O que o aviso de novidades da Home mostra em um dado dia.
 *
 * Nos `DIAS_EM_DESTAQUE` dias depois da última atualização o aviso fica em
 * destaque e lista o que mudou nesse período; depois volta a ser só a versão e
 * a data. Recebe a lista e o dia como parâmetros para poder ser testada sem
 * depender do relógio.
 */
export function resumoNovidades(
  entradas: EntradaChangelog[] = CHANGELOG,
  hojeEpoch: number = diaDeHojeEpoch(),
): ResumoNovidades {
  const ultima = entradas[0];
  if (!ultima) return { versao: "", emDestaque: false, titulo: "", linhas: [] };

  const dias = diasDesde(ultima.data, hojeEpoch);

  if (dias > DIAS_EM_DESTAQUE) {
    return {
      versao: ultima.versao,
      emDestaque: false,
      titulo: `Última atualização em ${diaMes(ultima.data)} (${contagemDeDias(dias)})`,
      linhas: [],
    };
  }

  return {
    versao: ultima.versao,
    emDestaque: true,
    titulo: tituloDeAtualizacao(ultima.data, dias),
    linhas: linhasDoPeriodo(entradas, hojeEpoch, DIAS_EM_DESTAQUE),
  };
}

export type AvisoPopup = {
  /**
   * Identifica esta atualização. Muda quando sai uma versão nova ou quando as
   * frases do dia mudam — é o que o navegador guarda depois do "OK, entendi".
   */
  id: string;
  versao: string;
  titulo: string;
  linhas: LinhaNovidade[];
};

/**
 * O pop-up de novidades que aparece para quem entra no sistema, ou `null`
 * quando não há o que avisar.
 *
 * Só existe nos `DIAS_DE_POPUP` dias depois da última atualização; passado
 * isso, some para todo mundo, mesmo para quem nunca clicou em OK. Quem já deu
 * OK nesta atualização é decidido no navegador, comparando o `id`.
 */
export function avisoPopup(
  entradas: EntradaChangelog[] = CHANGELOG,
  hojeEpoch: number = diaDeHojeEpoch(),
): AvisoPopup | null {
  const ultima = entradas[0];
  if (!ultima) return null;

  const dias = diasDesde(ultima.data, hojeEpoch);
  if (dias > DIAS_DE_POPUP) return null;

  return {
    id: `${ultima.versao}-${ultima.data}-${resumoDoTexto(frasesDe(ultima).join("\n"))}`,
    versao: ultima.versao,
    titulo: tituloDeAtualizacao(ultima.data, dias),
    linhas: linhasDoPeriodo(entradas, hojeEpoch, DIAS_DE_POPUP),
  };
}
