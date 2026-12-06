import { buscarChuvaPrevista, FONTE_CHUVA, formatarMm, LOCAL_CHUVA, type DiaChuva } from "@/lib/chuva-prevista";

const URL_RADAR = "https://lb01.simepar.br/riak/pgw-radar/product1.jpeg";
const URL_PAGINA_RADAR = "https://www.simepar.br/simepar/radar_msc";

/**
 * Painel de campo da tela inicial, num quadro só: a chuva prevista em mm para
 * hoje e os próximos dias (Lapa) e a última imagem do radar do SIMEPAR
 * (mosaico do Paraná) — o que vem e o que está acontecendo agora. Fundo sempre
 * escuro de propósito (mostrador de instrumento), como o antigo painel de clima.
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
  const [chuva, dataUrl] = await Promise.all([buscarChuvaPrevista(), buscarImagemRadar()]);

  return (
    <section
      aria-label="Chuva prevista e radar de chuva"
      className="flex flex-col gap-2.5 overflow-hidden rounded-xl bg-[#1c2321] p-4 text-[#f2efe7]"
    >
      {chuva.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8fa398]">
              Chuva prevista · {LOCAL_CHUVA}
            </p>
            <p className="shrink-0 text-[11px] text-[#8fa398]">{FONTE_CHUVA}</p>
          </div>
          <ul
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${chuva.length}, minmax(0, 1fr))` }}
          >
            {chuva.map((dia) => (
              <DiaDeChuva key={dia.data} dia={dia} />
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#8fa398]">
          Radar de chuva · SIMEPAR
        </p>
        <p className="text-[11px] text-[#8fa398]">Paraná</p>
      </div>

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

function DiaDeChuva({ dia }: { dia: DiaChuva }) {
  const hoje = dia.rotulo === "Hoje";
  const valor = formatarMm(dia.mm);
  const choveu = valor !== "0";

  return (
    <li
      className={`flex flex-col items-center gap-0.5 rounded-lg px-0.5 py-2 ${hoje ? "bg-[#2b3632]" : "bg-[#212a27]"}`}
    >
      <span className="sr-only">{`${dia.rotulo}: ${valor} mm de chuva prevista`}</span>
      <span aria-hidden className={`text-[11px] font-semibold ${hoje ? "text-[#f2efe7]" : "text-[#8fa398]"}`}>
        {dia.rotulo}
      </span>
      <span
        aria-hidden
        className={`text-[15px] font-bold leading-tight tabular-nums ${choveu ? "text-[#8fc1e3]" : "text-[#8fa398]"}`}
      >
        {valor}
      </span>
      <span aria-hidden className="text-[10px] leading-none text-[#8fa398]">
        mm
      </span>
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
