"use client";

import { useEffect, useRef } from "react";
import type { AvisoPopup } from "@/lib/changelog";
import { Button } from "@/components/ui/button";

/** Onde o navegador guarda o `id` da última atualização que já teve "OK, entendi". */
const CHAVE_OK = "pomosul:aviso-atualizacao-ok";

function jaDeuOk(id: string): boolean {
  try {
    return window.localStorage.getItem(CHAVE_OK) === id;
  } catch {
    // Navegador sem armazenamento (modo anônimo restrito): mostra o aviso.
    return false;
  }
}

function guardarOk(id: string) {
  try {
    window.localStorage.setItem(CHAVE_OK, id);
  } catch {
    // Sem armazenamento o aviso só volta a aparecer na próxima entrada.
  }
}

/**
 * Pop-up de novidades para quem entra no sistema logo depois de uma atualização.
 *
 * Aparece em qualquer tela interna. A pessoa clica em "OK, entendi" e ele não
 * volta até a próxima novidade — o OK fica guardado neste aparelho, não no
 * banco. Quando some de vez (prazo, texto) é decidido em `avisoPopup`
 * (src/lib/changelog.ts); sem aviso, este componente não desenha nada.
 */
export function AvisoAtualizacao({ aviso }: { aviso: AvisoPopup | null }) {
  const janela = useRef<HTMLDialogElement>(null);
  const id = aviso?.id;

  useEffect(() => {
    const dialog = janela.current;
    if (!dialog || !id || dialog.open || jaDeuOk(id)) return;
    dialog.showModal();
  }, [id]);

  if (!aviso) return null;

  return (
    <dialog
      ref={janela}
      aria-labelledby="aviso-atualizacao-titulo"
      // Fechar pelo botão ou pela tecla Esc vale como OK.
      onClose={() => guardarOk(aviso.id)}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-xl bg-white p-5 text-neutral-900 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded bg-green-700 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
          Novo
        </span>
        <span className="text-xs text-neutral-500">v{aviso.versao}</span>
      </div>
      <h2 id="aviso-atualizacao-titulo" className="mt-3 text-lg font-semibold text-green-900">
        {aviso.titulo}
      </h2>
      {aviso.linhas.length > 0 && (
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-neutral-700 marker:text-green-600">
          {aviso.linhas.map((linha) => (
            <li key={linha.chave}>{linha.texto}</li>
          ))}
        </ul>
      )}
      {/* Guarda o OK já no clique: o evento de fechar da janela pode chegar com atraso. */}
      <form method="dialog" className="mt-5" onSubmit={() => guardarOk(aviso.id)}>
        <Button type="submit" size="lg" autoFocus>
          OK, entendi
        </Button>
      </form>
    </dialog>
  );
}
