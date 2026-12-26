"use client";

import { ImagePlus } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useState } from "react";
import { enviarImagem } from "@/app/actions";

const ABAS = [
  { rota: "", nome: "Abertura", cor: "#5A2A55" },
  { rota: "/visao", nome: "Vision board", cor: "#C23A13" },
  { rota: "/metas", nome: "Metas", cor: "#24766F" },
  { rota: "/semana", nome: "Semana", cor: "#2E5CB0" },
  { rota: "/panorama", nome: "Panorama", cor: "#8A4B12" },
];

export function Abas() {
  const { ano } = useParams<{ ano: string }>();
  const atual = usePathname();
  return (
    <nav className="abas" aria-label={`Seções de ${ano}`}>
      {ABAS.map((a) => {
        const href = `/anual/${ano}${a.rota}`;
        const ativa = a.rota ? atual.startsWith(href) : atual === href;
        return <Link key={a.rota} href={href} style={{ background: a.cor }} aria-current={ativa ? "page" : undefined}>{a.nome}</Link>;
      })}
    </nav>
  );
}

/** Barra de progresso; o traço marca onde seria o ritmo esperado até hoje. */
export function Barra({ feito, esperado, label }: { feito: number; esperado: number; label: string }) {
  const pct = Math.round(feito * 100);
  return (
    <div className="barra">
      <div className="trilho" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span className="cheio" style={{ width: `${pct}%` }} />
        {esperado > 0 && <span className="esperado" style={{ left: `${esperado * 100}%` }} />}
      </div>
      <strong>{pct}%</strong>
    </div>
  );
}

const LADO = 1000;

/** Reduz no navegador: fotos de celular passariam do limite de envio. */
async function reduzir(arquivo: File) {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, LADO / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * escala));
  canvas.height = Math.max(1, Math.round(bitmap.height * escala));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FBF6EC"; // JPEG não tem transparência
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((ok, erro) => canvas.toBlob((b) => (b ? ok(b) : erro(new Error())), "image/jpeg", 0.8));
}

/** Envia uma ou várias fotos; `onFoto` recebe o id de cada uma assim que ela é salva. */
export function EnviarFotos({ rotulo, varias, onFoto }: { rotulo: string; varias?: boolean; onFoto: (id: string) => void }) {
  const [andamento, setAndamento] = useState("");
  const [erro, setErro] = useState("");

  const enviar = async (arquivos: File[]) => {
    setErro("");
    const falhas: string[] = [];
    for (const [i, arquivo] of arquivos.entries()) {
      setAndamento(arquivos.length > 1 ? `Enviando ${i + 1} de ${arquivos.length}…` : "Enviando…");
      try {
        const form = new FormData();
        form.set("imagem", await reduzir(arquivo), "imagem.jpg");
        const r = await enviarImagem(form);
        if ("erro" in r) falhas.push(`${arquivo.name}: ${r.erro}`);
        else onFoto(r.id);
      } catch {
        falhas.push(`${arquivo.name}: não consegui usar esse arquivo. Tente JPG ou PNG.`);
      }
    }
    setAndamento("");
    setErro(falhas.join(" "));
  };

  return (
    <>
      <label className="botao">
        <ImagePlus size={18} aria-hidden="true" /> {andamento || rotulo}
        <input type="file" accept="image/*" multiple={varias} disabled={!!andamento} onChange={(e) => {
          const arquivos = [...(e.target.files ?? [])];
          e.target.value = "";
          if (arquivos.length) enviar(arquivos);
        }} />
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </>
  );
}
