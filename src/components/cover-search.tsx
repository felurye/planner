"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { searchCovers, type CoverOption } from "@/lib/covers";
import { useStore } from "./store";
import { shrink } from "./yearly";

/** Procura capas só quando a pessoa clica; `onPhoto` recebe o id da escolhida, já guardada na pasta. */
export function CoverSearch({ title, author, onPhoto }: { title: string; author: string; onPhoto: (id: string) => void }) {
  const { vault } = useStore();
  const [options, setOptions] = useState<CoverOption[]>();
  const [busy, setBusy] = useState<"search" | "save">();
  const [error, setError] = useState("");

  const run = async (kind: "search" | "save", work: () => Promise<void>, message: string) => {
    setBusy(kind);
    setError("");
    try { await work(); } catch { setError(message); }
    setBusy(undefined);
  };
  const search = () => {
    setOptions(undefined);
    return run("search", async () => setOptions(await searchCovers(title, author)), "Não consegui buscar agora. Confira a internet e tente de novo.");
  };
  const choose = (o: CoverOption) => run("save", async () => {
    const r = await fetch(o.image, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(String(r.status));
    onPhoto(await vault.savePhoto(await shrink(await r.blob())));
    setOptions(undefined);
  }, "Não consegui guardar essa capa. Tente outra, ou ponha uma imagem sua.");

  return (
    <div className="cover-search">
      <button type="button" className="button" disabled={!title.trim() || !!busy} onClick={search}><Search size={18} aria-hidden="true" /> {busy === "search" ? "Buscando…" : "Buscar capa"}</button>
      <p>A busca envia o título e a autoria para a Apple e a Open Library. Suas notas não vão.</p>
      <div role="status">
        {busy === "save" && <p>Guardando a capa na sua pasta…</p>}
        {options && !busy && <p>{options.length ? "Escolha a capa certa:" : "Não encontrei capa para este livro. Você pode pôr uma imagem sua."}</p>}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!!options?.length && (
        <ul>
          {options.map((o) => (
            <li key={o.image}>
              <button type="button" disabled={!!busy} onClick={() => choose(o)} aria-label={`Usar a capa de ${o.title}, ${o.author}, da ${o.source}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- site estático, sem otimizador */}
                <img src={o.thumb} alt="" crossOrigin="anonymous" />
                <span>{o.title}</span>
                <small>{o.author}</small>
                <small>{o.source}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
