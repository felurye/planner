"use client";

import Link from "next/link";
import { memo, useState } from "react";
import { EditorCena, Ferramentas } from "@/components/cena";
import { Azulejo, cores } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function BoardInteiro() {
  const { ano } = useAno();
  const [editando, setEditando] = useState<string>();
  const areas = useDados((d) => d.areas.map((a) => ({ ...a, cenas: d.visoes.filter((v) => v.area.id === a.id) })).filter((a) => a.cenas.length));

  if (areas.length === 0) return <p>Seu board ainda está em branco. Abra uma área aqui em cima e ponha as primeiras fotos.</p>;

  return (
    <>
      <ul className="colagem">
        {areas.flatMap((a) => [
          <li key={a.id} className="peca-area" style={cores(a.estampa)}>
            <Link href={`/anual/${ano}/visao/${a.id}`}><Azulejo estampa={a.estampa} /><strong>{a.nome}</strong></Link>
          </li>,
          ...a.cenas.map((v, i) => (
            <Peca key={v.id} id={v.id} imagem={v.imagem} foco={v.foco} frase={v.frase} area={a.nome} pergunta={a.pergunta} estampa={a.estampa} destaque={i % 3 === 0} editar={setEditando} />
          )),
        ])}
      </ul>
      {editando && <EditorCena key={editando} id={editando} fechar={() => setEditando(undefined)} />}
    </>
  );
}

type PecaProps = { id: string; imagem: string; foco: string; frase: string; area: string; pergunta: string; estampa: string; destaque: boolean; editar: (id: string) => void };

const Peca = memo(function Peca({ id, imagem, foco, frase, area, pergunta, estampa, destaque, editar }: PecaProps) {
  const classe = imagem ? (destaque || frase.length > 40 ? "peca-foto grande" : "peca-foto") : frase.length > 60 ? "peca-frase larga" : "peca-frase";
  return (
    <li className={classe} style={cores(estampa)}>
      {imagem && (
        // eslint-disable-next-line @next/next/no-img-element -- imagem privada: o otimizador do Next não envia o cookie
        <img src={`/imagens/${imagem}`} style={{ objectPosition: foco }} alt={frase || `Foto de ${area}`} loading="lazy" />
      )}
      {(frase || !imagem) && <p>{frase || pergunta}</p>}
      <Ferramentas id={id} nome={frase || `cena de ${area}`} editar={editar} />
    </li>
  );
});
