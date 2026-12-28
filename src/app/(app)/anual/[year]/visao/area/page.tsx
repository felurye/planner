"use client";

import { Type } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { memo, useState } from "react";
import { PhotoUpload } from "@/components/yearly";
import { PhotoLink } from "@/components/photo-link";
import { SceneEditor, SceneTools } from "@/components/scene";
import { Photo } from "@/components/photo";
import { Area } from "@/components/fields";
import { useField } from "@/components/store";
import { Pattern, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export default function BoardArea() {
  const id = useSearchParams().get("id") ?? "";
  const { year, addItem } = useYear();
  const [editing, setEditing] = useState<string>();
  // Sem a frase no recorte: digitar nela atualiza só a própria cena.
  const { area, areaScenes } = useYearData((d) => ({
    area: d.areas.find((a) => a.id === id),
    areaScenes: d.scenes.filter((v) => v.area.id === id).map((v) => ({ id: v.id, image: v.image, focalPoint: v.focalPoint, goal: d.goals.find((m) => m.scene?.id === v.id)?.id })),
  }));
  if (!area) return <p>Esta área não está no seu ano. <Link href={`/anual/${year}/visao/areas`}>Escolher áreas</Link></p>;

  return (
    <div className="open-area" style={areaColors(area.pattern)}>
      <header>
        <div>
          <h2>{area.name}</h2>
          <p>{area.question}</p>
        </div>
        <div className="actions">
          <PhotoUpload label="Adicionar fotos" multiple onPhoto={(image) => addItem("visao.ids", "visao", { area: id, imagem: image })} />
          <PhotoLink onPhoto={(image) => addItem("visao.ids", "visao", { area: id, imagem: image })} />
          <button type="button" className="button" onClick={() => addItem("visao.ids", "visao", { area: id })}><Type size={18} aria-hidden="true" /> Adicionar frase</button>
        </div>
      </header>
      {areaScenes.length === 0 && <p>Nenhuma cena ainda. Você pode escolher várias fotos de uma vez, ou começar só com uma frase.</p>}
      <ul className="scenes">
        {areaScenes.map((c) => <Scene key={c.id} id={c.id} image={c.image} focalPoint={c.focalPoint} goal={c.goal} areaId={id} area={area.name} pattern={area.pattern} onEdit={setEditing} />)}
      </ul>
      {editing && <SceneEditor key={editing} id={editing} onClose={() => setEditing(undefined)} />}
    </div>
  );
}

type SceneProps = { id: string; image: string; focalPoint: string; goal?: string; areaId: string; area: string; pattern: string; onEdit: (id: string) => void };

const Scene = memo(function Scene({ id, image, focalPoint, goal, areaId, area, pattern, onEdit }: SceneProps) {
  const { year, addItem } = useYear();
  const router = useRouter();
  const k = `${year}.visao.${id}.frase`;
  const phrase = useField(k).trim();

  return (
    <li className="scene-card">
      <div className="scene">
        {image ? (
          <Photo id={image} style={{ objectPosition: focalPoint }} alt={phrase || `Foto de ${area}`} />
        ) : (
          <Pattern pattern={pattern} />
        )}
        <SceneTools id={id} name={phrase || `cena de ${area}`} onEdit={onEdit} />
        <Area k={k} className="plate" label="Frase da cena" rows={2} maxLength={160} placeholder="Como é essa cena em dezembro?" />
      </div>
      <div className="actions">
        {goal ? (
          <Link className="button solid" href={`/anual/${year}/metas/meta?id=${goal}`}>Ver meta</Link>
        ) : (
          <button type="button" className="button solid" disabled={!phrase} title={phrase ? undefined : "Escreva a frase primeiro"}
            onClick={() => router.push(`/anual/${year}/metas/meta?id=${addItem("meta.ids", "meta", { titulo: phrase, area: areaId, visao: id })}`)}>
            Virar meta
          </button>
        )}
      </div>
    </li>
  );
});
