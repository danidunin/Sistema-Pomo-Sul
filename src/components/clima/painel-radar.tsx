import { ChevronRight, CloudRain } from "lucide-react";

const URL_RADAR = "https://lb01.simepar.br/riak/pgw-radar/product1.jpeg";
const URL_PAGINA_RADAR = "https://www.simepar.br/simepar/radar_msc";

// Previsão do SIMEPAR para o município das propriedades (Lapa, PR, código IBGE
// 4113205): 15 dias, com chuva acumulada em mm por dia.
const URL_PREVISAO_LAPA = "https://www.simepar.br/simepar/forecast_by_counties/4113205";

/**
 * Painel de campo: última imagem do radar meteorológico do SIMEPAR (mosaico do
 * Paraná) e um atalho para a previsão do SIMEPAR da Lapa, num quadro só. Fundo
 * sempre escuro de propósito (mostrador de instrumento), como o antigo painel
 * de clima.
 *
 * A previsão é um atalho, e não números dentro do quadro, porque o site do
 * SIMEPAR só abre em navegador de gente (bloqueia leitura automática e não
 * deixa ser embutido em outra página) e não tem acesso público aos dados.
 *
 * Busca a imagem no servidor (em vez de um <img src> direto) e a embute como
 * data URL: assim cada render pega a imagem mais recente do SIMEPAR
 * (`cache: "no-store"`) sem depender de um parâmetro de cache-busting não
 * determinístico (ex: Date.now()) dentro da renderização.
 */
export async function PainelRadar() {
  const dataUrl = await buscarImagemRadar();

  return (
    <section
      aria-label="Radar de chuva e previsão do SIMEPAR"
      className="flex flex-col gap-2.5 overflow-hidden rounded-xl bg-[#1c2321] p-4 text-[#f2efe7]"
    >
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8fa398]">
          Radar de chuva · SIMEPAR
        </p>
        <p className="text-[11px] text-[#8fa398]">Paraná</p>
      </div>

      <a
        href={URL_PREVISAO_LAPA}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg bg-[#2b3632] px-3 py-2.5 transition-opacity active:opacity-70"
      >
        <CloudRain aria-hidden className="h-5 w-5 shrink-0 text-[#8fc1e3]" strokeWidth={1.75} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-sm font-semibold">Previsão da Lapa no SIMEPAR</span>
          <span className="text-[11px] text-[#8fa398]">Chuva em mm e temperatura, dia a dia</span>
        </span>
        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-[#8fa398]" />
      </a>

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
