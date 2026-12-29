"use client";

import { Check, Copy, Share2 } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const noop = () => () => {};

/** O botão principal da página inicial. Onde o app não funciona, ajuda a levar o endereço a outro aparelho. */
export function StartButton({ className }: { className: string }) {
  const supported = useSyncExternalStore(noop, () => "showDirectoryPicker" in window, () => true);
  if (supported) return <Link className={className} href="/painel">Criar meu planner</Link>;
  return (
    <>
      <p>Este navegador não consegue gravar em uma pasta. Abra o endereço no Chrome ou no Edge do computador, ou no Chrome do Android.</p>
      <ShareLink className={className} />
    </>
  );
}

/** Só no navegador: usa o compartilhamento do aparelho ou, sem ele, copia. */
export function ShareLink({ className }: { className: string }) {
  const [shareState, setShareState] = useState<"" | "copied" | "failed">("");
  const url = `${location.origin}${process.env.BASE_PATH}/`;
  const canShare = typeof navigator.share === "function";
  const send = async () => {
    try {
      if (canShare) await navigator.share({ title: "Planner", url });
      else { await navigator.clipboard.writeText(url); setShareState("copied"); }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setShareState("failed");
    }
  };
  return (
    <>
      <button type="button" className={className} onClick={send}>
        {canShare ? <><Share2 size={20} aria-hidden="true" /> Enviar o endereço</> : shareState === "copied" ? <><Check size={20} aria-hidden="true" /> Endereço copiado</> : <><Copy size={20} aria-hidden="true" /> Copiar o endereço</>}
      </button>
      <span role="status" className="address">{shareState === "failed" && `Não consegui copiar. O endereço é ${url}`}</span>
    </>
  );
}
