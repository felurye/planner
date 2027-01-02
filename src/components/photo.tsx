"use client";

import { CloudDownload } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";
import { useStore } from "./store";

/** O endereço de uma foto da pasta: indefinido enquanto lê; nulo se a nuvem ainda não trouxe o arquivo, e aí continua tentando. */
export function usePhoto(id: string) {
  const { vault } = useStore();
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      const u = await vault.photo(id);
      if (!alive) return;
      setUrl(u ?? null);
      if (!u) timer = setTimeout(load, 15_000);
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [vault, id]);
  return url;
}

export const PhotoMissing = ({ alt }: { alt: string }) => (
  <span className="photo-missing" role="img" aria-label={`${alt || "Foto"}. A foto ainda está chegando da nuvem.`}><CloudDownload size={28} aria-hidden="true" /> A foto ainda está chegando da nuvem</span>
);

/** Uma foto da pasta da pessoa. Se ela ainda não chegou, diz isso. */
export function Photo({ id, alt, ...props }: { id: string; alt: string } & Omit<ComponentProps<"img">, "src" | "id" | "alt">) {
  const url = usePhoto(id);
  if (url === undefined) return null;
  if (!url) return <PhotoMissing alt={alt} />;
  // eslint-disable-next-line @next/next/no-img-element -- a foto é um arquivo local, não passa pelo otimizador
  return <img src={url} alt={alt} {...props} />;
}
