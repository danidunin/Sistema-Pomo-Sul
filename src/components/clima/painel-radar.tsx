import type { LucideIcon } from "lucide-react";
import { Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSun, Sun } from "lucide-react";
import {
  buscarChuvaInmet,
  LOCAL_PREVISAO_INMET,
  textoDosPeriodos,
  type Ceu,
  type DiaInmet,
  type TipoChuva,
} from "@/lib/previsao-inmet";

const URL_RADAR = "https://lb01.simepar.br/riak/pgw-radar/product1.jpeg";
const URL_PAGINA_RADAR = "https://www.simepar.br/simepar/radar_msc";

// Cor leve só no ícone, para ler de relance sem chamar atenção.
const AZUL = "text-[#8fc1e3]";
const AMBAR = "text-[#e6c36a]";
const CINZA = "text-[#8fa398]";

const CHUVA: Record<TipoChuva, { Icone: LucideIcon; nome: string }> = {
  trovoada: { Icone: CloudLightning, nome: "Trovoada" },
  chuva: { Icone: CloudRain, nome: "Chuva" },
  pancadas: { Icone: CloudRain, nome: "Pancadas" },
  garoa: { Icone: CloudDrizzle, nome: "Garoa" },
};

const CEU: Record<Ceu, { Icone: LucideIcon; cor: string }> = {
  sol: { Icone: Sun, cor: AMBAR },
  "sol-com-nuvens": { Icone: CloudSun, cor: AMBAR },
  nublado: { Icone: Cloud, cor: CINZA },
};

/**
 * Painel de campo da tela inicial, num quadro só: a chuva prevista pelo INMET
 * para hoje e os próximos dias (Lapa) e a última imagem do radar do SIMEPAR
 * (mosaico do Paraná) — o que vem e o que está acontecendo agora. Fundo sempre
 * escuro de propósito (mostrador de instrumento), como o antigo painel de clima.
 *
 * A previsão é de propósito uma linha pequena e discreta acima do radar.
 *
 * Cada fonte falha sozinha: sem previsão, o quadro mostra só o radar; sem
 * radar, mostra a previsão e um aviso. Nenhuma das duas derruba a tela inicial.
 *
 * A imagem do radar é buscada no servidor (em vez de um <img src> direto) e
 * embutida como data URL: assim cada render pega a imagem mais recente do
 * SIMEPAR (`cache: "no-store"`) sem depender de um parâmetro de cache-busting
 * não determinístico (ex: Date.now()) dentro da renderização.
 */
export async function PainelRadar() {
  const [previsao, dataUrl] = await Promise.all([buscarChuvaInmet(), buscarImagemRadar()]);
  const temPrevisao = previsao.length > 0;

  return (
    <section
      aria-label="Chuva prevista e radar de chuva"
      className="flex flex-col gap-2 overflow-hidden rounded-xl bg-[#1c2321] p-4 text-[#f2efe7]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8fa398]">
          {temPrevisao ? (
            // Em celular estreito o título quebra em duas linhas: que quebre entre as fontes.
            <>
              <span className="whitespace-nowrap">Previsão do tempo INMET ·</span>{" "}
              <span className="whitespace-nowrap">Radar SIMEPAR</span>
            </>
          ) : (
            "Radar de chuva · SIMEPAR"
          )}
        </p>
        <p className="shrink-0 text-[11px] text-[#8fa398]">{temPrevisao ? LOCAL_PREVISAO_INMET : "Paraná"}</p>
      </div>

      {temPrevisao && (
        <ul className="grid gap-1" style={{ gridTemplateColumns: `repeat(${previsao.length}, minmax(0, 1fr))` }}>
          {previsao.map((dia) => (
            <DiaDaPrevisao key={dia.data} dia={dia} />
          ))}
        </ul>
      )}

      {dataUrl ? (
        <a
          href={URL_PAGINA_RADAR}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-opacity active:opacity-70"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- já embutida como data URL; não há o que o otimizador do Next faria aqui */}
          <img
            src={dataUrl}
            alt="Última imagem do radar meteorológico do SIMEPAR mostrando chuva no Paraná"
            className="w-full rounded-lg bg-black object-cover"
          />
        </a>
      ) : (
        <p className="py-6 text-center text-sm text-[#8fa398]">Radar indisponível no momento.</p>
      )}
    </section>
  );
}

function DiaDaPrevisao({ dia }: { dia: DiaInmet }) {
  const hoje = dia.rotulo === "Hoje";
  const { Icone, cor } = dia.chuva ? { Icone: CHUVA[dia.chuva].Icone, cor: AZUL } : CEU[dia.ceu];
  const palavra = dia.chuva ? CHUVA[dia.chuva].nome : "Sem chuva";
  const quando = dia.chuva && dia.periodosComChuva ? textoDosPeriodos(dia.periodosComChuva) : "";

  return (
    <li title={dia.resumo} className="flex flex-col items-center gap-0.5 text-center">
      <span className="sr-only">{`${dia.rotulo}: ${palavra}${quando ? `, ${quando}` : ""}. ${dia.resumo}.`}</span>
      <span aria-hidden className={`text-[10px] ${hoje ? "font-bold text-[#f2efe7]" : "text-[#8fa398]"}`}>
        {dia.rotulo}
      </span>
      <Icone aria-hidden className={`h-4 w-4 ${cor}`} strokeWidth={1.75} />
      <span aria-hidden className="text-[10px] font-semibold leading-tight text-[#d5ddd7]">
        {palavra}
      </span>
      {quando && (
        <span aria-hidden className="text-[9px] leading-tight text-[#8fa398]">
          {quando}
        </span>
      )}
    </li>
  );
}

async function buscarImagemRadar(): Promise<string | null> {
  try {
    const resposta = await fetch(URL_RADAR, { cache: "no-store" });
    if (!resposta.ok) return null;

    const buffer = await resposta.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    return `data:image/jpeg;base64,${base64}`;
  } catch {
    return null;
  }
}
