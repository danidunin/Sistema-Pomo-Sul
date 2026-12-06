import { resumoNovidades } from "@/lib/changelog";

/**
 * Aviso de novidades no topo da Home.
 *
 * Nos dias seguintes a uma atualização ele aparece em destaque — faixa verde
 * clara com selo "Novo" e a lista do que mudou — para quem entra perceber que o
 * sistema foi atualizado. Passado esse período volta a ser uma linha discreta
 * com a versão e a data. A regra fica em `resumoNovidades` (src/lib/changelog.ts).
 */
export function NovidadesBar() {
  const { versao, emDestaque, titulo, linhas } = resumoNovidades();
  if (!titulo) return null;

  if (!emDestaque) {
    return (
      <div className="flex items-center gap-x-2 pb-2 text-[11px] text-neutral-400">
        <span className="font-medium text-neutral-500">v{versao}</span>
        <span aria-hidden>·</span>
        <span>{titulo}</span>
      </div>
    );
  }

  return (
    <section
      aria-label="Novidades do sistema"
      className="mb-3 rounded-lg border border-green-200 bg-green-50 px-3 py-2.5"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="rounded bg-green-700 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
          Novo
        </span>
        <p className="text-sm font-medium text-green-900">{titulo}</p>
        <span className="text-xs text-green-700">v{versao}</span>
      </div>
      {linhas.length > 0 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-sm text-green-800 marker:text-green-600">
          {linhas.map((linha) => (
            <li key={linha.chave}>{linha.texto}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
