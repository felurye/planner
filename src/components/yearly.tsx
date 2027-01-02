"use client";

import { ImagePlus, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useState } from "react";
import { useStore } from "./store";

const TABS = [
  { path: "", name: "Abertura", color: "#621F32" },
  { path: "/visao", name: "Vision board", color: "#A23F29" },
  { path: "/metas", name: "Metas", color: "#28675E" },
  { path: "/semana", name: "Rotina", color: "#304D73" },
  { path: "/diario", name: "Diário", color: "#8D3046" },
  { path: "/panorama", name: "Panorama", color: "#8A4B12" },
];

export function Tabs() {
  const { year } = useParams<{ year: string }>();
  const current = usePathname();
  return (
    <nav className="tabs" aria-label={`Seções de ${year}`}>
      {TABS.map((a) => {
        const href = `/anual/${year}${a.path}`;
        const active = a.path ? current.startsWith(href) : current === href;
        return <Link key={a.path} href={href} style={{ background: a.color }} aria-current={active ? "page" : undefined}>{a.name}</Link>;
      })}
    </nav>
  );
}

/** Barra de progresso; o traço marca onde seria o ritmo esperado até hoje. */
export function ProgressBar({ done, expected, label }: { done: number; expected: number; label: string }) {
  const pct = Math.round(done * 100);
  return (
    <div className="progress">
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span className="progress-fill" style={{ width: `${pct}%` }} />
        {expected > 0 && <span className="progress-expected" style={{ left: `${expected * 100}%` }} />}
      </div>
      <strong>{pct}%</strong>
    </div>
  );
}

const MAX_SIDE = 1000;

/** Reduz no navegador: fotos de celular deixariam a pasta pesada. */
export async function shrink(file: Blob) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFF9ED"; // JPEG não tem transparência
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((ok, error) => canvas.toBlob((b) => (b ? ok(b) : error(new Error())), "image/jpeg", 0.8));
}

/** Guarda uma ou várias fotos na pasta; `onPhoto` recebe o id de cada uma assim que ela é salva. */
export function PhotoUpload({ label, icon: Icon = ImagePlus, multiple, onPhoto }: { label: string; icon?: LucideIcon; multiple?: boolean; onPhoto: (id: string) => void }) {
  const { vault } = useStore();
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState("");

  const send = async (files: File[]) => {
    setError("");
    const failures: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgressText(files.length > 1 ? `Salvando ${i + 1} de ${files.length}…` : "Salvando…");
      try {
        onPhoto(await vault.savePhoto(await shrink(file)));
      } catch {
        failures.push(`${file.name}: não consegui usar esse arquivo. Tente JPG ou PNG, e confira se a pasta está acessível.`);
      }
    }
    setProgressText("");
    setError(failures.join(" "));
  };

  return (
    <>
      <label className="button">
        <Icon size={18} aria-hidden="true" /> {progressText || label}
        <input type="file" accept="image/*" multiple={multiple} disabled={!!progressText} onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) send(files);
        }} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
    </>
  );
}
