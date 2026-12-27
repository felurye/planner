"use client";

import { CloudDownload } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";
import { useStore } from "./store";

/** Uma foto da pasta da pessoa. Se a nuvem ainda não trouxe o arquivo, diz isso e continua tentando. */
export function Photo({ id, alt, ...props }: { id: string; alt: string } & Omit<ComponentProps<"img">, "src" | "id" | "alt">) {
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
  if (url === undefined) return null;
  if (!url) return <span className="photo-missing" role="img" aria-label={`${alt || "Foto"}. A foto ainda está chegando da nuvem.`}><CloudDownload size={28} aria-hidden="true" /> A foto ainda está chegando da nuvem</span>;
  // eslint-disable-next-line @next/next/no-img-element -- a foto é um arquivo local, não passa pelo otimizador
  return <img src={url} alt={alt} {...props} />;
}
