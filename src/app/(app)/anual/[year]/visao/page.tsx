"use client";

import Link from "next/link";
import { memo, useState } from "react";
import { SceneEditor, SceneTools } from "@/components/scene";
import { Photo } from "@/components/photo";
import { Tile, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export default function FullBoard() {
  const { year } = useYear();
  const [editing, setEditing] = useState<string>();
  const areas = useYearData((d) => d.areas.map((a) => ({ ...a, areaScenes: d.scenes.filter((v) => v.area.id === a.id) })).filter((a) => a.areaScenes.length));

  if (areas.length === 0) return <p>Seu board ainda está em branco. Abra uma área aqui em cima e ponha as primeiras fotos.</p>;

  return (
    <>
      <ul className="collage">
        {areas.flatMap((a) => [
          <li key={a.id} className="piece-area" style={areaColors(a.pattern)}>
            <Link href={`/anual/${year}/visao/area?id=${a.id}`}><Tile pattern={a.pattern} /><strong>{a.name}</strong></Link>
          </li>,
          ...a.areaScenes.map((v, i) => (
            <Piece key={v.id} id={v.id} image={v.image} focalPoint={v.focalPoint} phrase={v.phrase} area={a.name} question={a.question} pattern={a.pattern} featured={i % 3 === 0} onEdit={setEditing} />
          )),
        ])}
      </ul>
      {editing && <SceneEditor key={editing} id={editing} onClose={() => setEditing(undefined)} />}
    </>
  );
}

type PieceProps = { id: string; image: string; focalPoint: string; phrase: string; area: string; question: string; pattern: string; featured: boolean; onEdit: (id: string) => void };

const Piece = memo(function Piece({ id, image, focalPoint, phrase, area, question, pattern, featured, onEdit }: PieceProps) {
  const pieceClass = image ? (featured || phrase.length > 40 ? "piece-photo large" : "piece-photo") : phrase.length > 60 ? "piece-phrase wide" : "piece-phrase";
  return (
    <li className={pieceClass} style={areaColors(pattern)}>
      {image && (
        <Photo id={image} style={{ objectPosition: focalPoint }} alt={phrase || `Foto de ${area}`} />
      )}
      {(phrase || !image) && <p>{phrase || question}</p>}
      <SceneTools id={id} name={phrase || `cena de ${area}`} onEdit={onEdit} />
    </li>
  );
});
