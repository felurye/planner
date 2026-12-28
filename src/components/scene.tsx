"use client";

import { Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { parseFocalPoint } from "@/planners/anual/year";
import { Pattern, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { PhotoUpload } from "./yearly";
import { PhotoLink } from "./photo-link";
import { Area, Select } from "./fields";
import { Photo } from "./photo";
import { useField } from "./store";

/** Lápis e lixeira sobre a foto. `onEdit` recebe o id da cena. */
export function SceneTools({ id, name, onEdit }: { id: string; name: string; onEdit: (id: string) => void }) {
  const { removeScene } = useYear();
  return (
    <div className="scene-tools" data-item={id}>
      <button type="button" title="Editar" aria-label={`Editar: ${name}`} onClick={() => onEdit(id)}><Pencil size={20} aria-hidden="true" /></button>
      <button type="button" title="Remover" aria-label={`Remover: ${name}`} onClick={() => removeScene(id)}><Trash2 size={20} aria-hidden="true" /></button>
    </div>
  );
}

export function SceneEditor({ id, onClose }: { id: string; onClose: () => void }) {
  const { year, removeScene, replacePhoto } = useYear();
  const data = useYearData((d) => {
    const v = d.scenes.find((x) => x.id === id);
    return v && { image: v.image, focalPoint: v.focalPoint, area: v.area, areas: d.areaOptions(v.area) };
  });
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  if (!data) return null;
  const { image, focalPoint, area, areas } = data;
  const k = `${year}.visao.${id}`;

  return (
    <dialog ref={dialog} className="editor" style={areaColors(area.pattern)} aria-labelledby="editor-title" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="editor-body">
        <header>
          <h2 id="editor-title">Editar cena</h2>
          <button type="button" className="close" aria-label="Fechar" onClick={() => dialog.current?.close()}><X size={24} aria-hidden="true" /></button>
        </header>
        <div className="editor-photo">
          {image ? <Reframe k={`${k}.foco`} image={image} /> : <div className="no-photo"><Pattern pattern={area.pattern} /></div>}
        </div>
        <div className="editor-fields">
          {image && (
            <div className="preview">
              <Photo id={image} style={{ objectPosition: focalPoint }} alt="" />
              <p>Assim ela aparece no board. Toque ou arraste na foto para escolher o que não pode ser cortado.</p>
            </div>
          )}
          <div className="field">Frase <Area k={`${k}.frase`} label="Frase da cena" rows={2} maxLength={160} placeholder="Como é essa cena em dezembro?" /></div>
          <label className="field">Área
            <Select k={`${k}.area`} label="Área da cena">{areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
          </label>
          <div className="actions">
            <PhotoUpload label={image ? "Trocar foto" : "Pôr foto"} onPhoto={(newPhoto) => replacePhoto(id, newPhoto)} />
            <PhotoLink onPhoto={(newPhoto) => replacePhoto(id, newPhoto)} />
            <button type="button" className="button" onClick={() => { removeScene(id); onClose(); }}><Trash2 size={18} aria-hidden="true" /> Remover</button>
            <button type="button" className="button solid" onClick={() => dialog.current?.close()}>Pronto</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** A foto inteira com o ponto que o corte sempre preserva: arraste, toque ou use as setas. */
function Reframe({ k, image }: { k: string; image: string }) {
  const { set } = useYear();
  const [x, y] = parseFocalPoint(useField(k));
  const moveTo = (nx: number, ny: number) => {
    const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
    set(k, `${clamp(nx)} ${clamp(ny)}`);
  };
  const pointAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    moveTo(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const handleKey = (e: KeyboardEvent) => {
    const delta = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (!delta) return;
    e.preventDefault();
    moveTo(x + delta[0], y + delta[1]);
  };

  return (
    <div className="reframe" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pointAt(e); }} onPointerMove={(e) => { if (e.buttons) pointAt(e); }}>
      <Photo id={image} alt="Foto inteira" draggable={false} />
      <button type="button" className="focal-point" style={{ left: `${x}%`, top: `${y}%` }} aria-label="Ponto principal da foto. Use as setas para mover." onKeyDown={handleKey} />
    </div>
  );
}
