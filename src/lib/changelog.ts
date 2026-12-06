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
      "Aviso de atualização mais visível na tela inicial",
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

export type ResumoNovidades = {
  /** Versão atual do sistema ("" se não houver nenhuma entrada). */
  versao: string;
  /** Houve atualização nos últimos dias: o aviso da Home aparece em destaque. */
  emDestaque: boolean;
  /** Frase principal do aviso ("" se não houver nenhuma entrada). */
  titulo: string;
  /** O que mudou no período de destaque. Vazio quando o aviso está discreto. */
  linhas: { chave: string; texto: string }[];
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

  const dias = Math.max(0, Math.round((hojeEpoch - paraEpochUTC(ultima.data)) / UM_DIA_MS));
  const data = diaMes(ultima.data);
  const contagem = `${dias} dia${dias === 1 ? "" : "s"}`;

  if (dias > DIAS_EM_DESTAQUE) {
    return {
      versao: ultima.versao,
      emDestaque: false,
      titulo: `Última atualização em ${data} (${contagem})`,
      linhas: [],
    };
  }

  const limite = hojeEpoch - DIAS_EM_DESTAQUE * UM_DIA_MS;
  const linhas = entradas
    .filter((item) => paraEpochUTC(item.data) >= limite)
    .flatMap((item) =>
      (Array.isArray(item.descricao) ? item.descricao : [item.descricao]).map((texto, indice) => ({
        chave: `${item.data}-${indice}`,
        texto,
      })),
    )
    .slice(0, MAX_LINHAS);

  return {
    versao: ultima.versao,
    emDestaque: true,
    titulo: dias === 0 ? `Sistema atualizado hoje (${data})` : `Sistema atualizado em ${data} (há ${contagem})`,
    linhas,
  };
}
