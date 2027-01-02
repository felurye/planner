"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { OUTLINE_WIDTH, outlinePath, outlineToText, SHAPES, type Outline, type Point } from "@/planners/anual/pieces";
import { Photo } from "./photo";

/** Recortar um sticker: a pessoa contorna com o dedo ou o mouse, ou usa um recorte pronto. */
export function Cutter({ image, outline, onSave, onClose }: { image: string; outline?: Outline; onSave: (outline: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  const [height, setHeight] = useState(outline?.height ?? 0);
  const [points, setPoints] = useState<Point[]>(outline?.points ?? []);
  const [error, setError] = useState("");
  // Só vale o traço que começou na foto: o que entra de fora se juntaria ao contorno anterior.
  const drawing = useRef(false);

  const pointAt = (e: PointerEvent<HTMLDivElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * OUTLINE_WIDTH, ((e.clientY - r.top) / r.height) * height];
  };
  const save = () => {
    const text = outlineToText(points, height);
    if (!text) return setError(points.length ? "O contorno ficou pequeno demais. Dê a volta no que quer recortar." : "Contorne uma parte da foto ou escolha um recorte pronto.");
    onSave(text);
    dialog.current?.close();
  };

  return (
    <dialog ref={dialog} className="editor" aria-labelledby="cutter-title" onClose={onClose}>
      <div className="editor-body">
        <header>
          <h2 id="cutter-title">Recortar sticker</h2>
          <button type="button" className="close" aria-label="Fechar sem recortar" onClick={() => dialog.current?.close()}><X size={24} aria-hidden="true" /></button>
        </header>
        <div className="editor-photo">
          <div className="cutter"
            onPointerDown={(e) => { if (!height || !e.isPrimary) return; e.currentTarget.setPointerCapture(e.pointerId); drawing.current = true; setError(""); setPoints([pointAt(e)]); }}
            onPointerMove={(e) => { if (drawing.current && e.isPrimary) { const p = pointAt(e); setPoints((ps) => [...ps, p]); } }}
            onPointerUp={(e) => { if (e.isPrimary) drawing.current = false; }}
            onPointerCancel={(e) => { if (e.isPrimary) drawing.current = false; }}>
            <Photo id={image} alt="Foto para recortar" draggable={false} onLoad={(e) => setHeight(Math.round((OUTLINE_WIDTH * e.currentTarget.naturalHeight) / e.currentTarget.naturalWidth))} />
            {height > 0 && points.length > 1 && (
              <svg viewBox={`0 0 ${OUTLINE_WIDTH} ${height}`} preserveAspectRatio="none" aria-hidden="true">
                <path d={`M0 0H${OUTLINE_WIDTH}V${height}H0Z${outlinePath(points)}`} fillRule="evenodd" fill="rgb(50 41 42 / .6)" />
                <path d={outlinePath(points)} fill="none" stroke="#fff" strokeWidth="6" strokeDasharray="14 9" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
        <div className="editor-fields">
          <p>Passe o dedo ou o mouse em volta do que quer recortar. Soltou, o contorno se fecha sozinho. Para refazer, é só contornar de novo.</p>
          <div>
            <span className="label">Recortes prontos</span>
            <div className="actions">
              {Object.values(SHAPES).map((s) => <button key={s.name} type="button" className="button" disabled={!height} onClick={() => { setError(""); setPoints(s.points(height)); }}>{s.name}</button>)}
            </div>
          </div>
          <p>A foto original continua inteira na sua pasta.</p>
          <div className="actions">
            {error && <p className="error" role="alert">{error}</p>}
            <button type="button" className="button solid" onClick={save}>Recortar</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
