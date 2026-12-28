"use client";

import { Link2 } from "lucide-react";
import { useState } from "react";
import { fetchPhoto } from "@/lib/photo-link";
import { useStore } from "./store";
import { shrink } from "./yearly";

/** Guarda na pasta a imagem de um link; `onPhoto` recebe o id dela. */
export function PhotoLink({ onPhoto }: { onPhoto: (id: string) => void }) {
  const { vault } = useStore();
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const photo = await fetchPhoto(link);
      try {
        onPhoto(await vault.savePhoto(await shrink(photo)));
        setLink("");
      } catch {
        setError("Não consegui guardar essa imagem. Tente outra, e confira se a pasta está acessível.");
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <>
      <button type="button" className="button" aria-expanded={open} onClick={() => setOpen(!open)}><Link2 size={18} aria-hidden="true" /> Usar link</button>
      {open && (
        <form className="new-item photo-link" onSubmit={(e) => { e.preventDefault(); if (!busy) save(); }}>
          <label>Link do pin ou da imagem
            <input className="line" type="url" required autoFocus placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} />
          </label>
          <button type="submit" className="button" disabled={busy}>{busy ? "Salvando…" : "Salvar foto"}</button>
          <p>O link vai para o site da imagem e, se ele bloquear, para o wsrv.nl, que busca a foto. Ela fica salva na sua pasta.</p>
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}
    </>
  );
}
