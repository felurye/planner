"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BringToFront, Minus, Plus, RotateCcw, RotateCw, Scissors, Sticker, Trash2, Type } from "lucide-react";
import { memo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { PATTERNS, Tile } from "@/planners/anual/areas";
import { dayKey, EMOTIONS, splitMoods } from "@/planners/anual/emotions";
import { fitPlace, FRAMES, placeToText, readPieces, type Piece, type Place } from "@/planners/anual/pieces";
import { useYear } from "@/planners/anual/use-year";
import { splitIds } from "@/planners/anual/year-turn";
import { Cutout } from "./cutout";
import { Cutter } from "./cutter";
import { Area, Line, Select } from "./fields";
import { MoodTile } from "./moods";
import { notify } from "./notice";
import { Photo } from "./photo";
import { PhotoLink } from "./photo-link";
import { useField, useSelection, useStore } from "./store";
import { PhotoUpload } from "./yearly";

const stampName = (stamp: string) => (Object.hasOwn(EMOTIONS, stamp) ? EMOTIONS[stamp].name : Object.hasOwn(PATTERNS, stamp) ? PATTERNS[stamp].name : "Azulejo");
const Stamp = ({ id }: { id: string }) => (Object.hasOwn(EMOTIONS, id) ? <MoodTile id={id} /> : <Tile pattern={id} />);

const describe = (p: Piece) => ({
  photo: "Foto", sticker: "Sticker", stamp: `Carimbo: ${stampName(p.stamp)}`,
  strip: p.text ? `Faixa: ${p.text}` : "Faixa de texto vazia", word: p.text ? `Palavra: ${p.text}` : "Palavra vazia",
})[p.kind];

/** `memo`: no arraste só o lugar muda, e os desenhos não se refazem a cada movimento. */
const PieceArt = memo(function PieceArt({ piece }: { piece: Piece }) {
  switch (piece.kind) {
    case "photo": return <span className={`frame-${piece.frame}`}><Photo id={piece.image} alt="" draggable={false} /></span>;
    case "sticker": return <Cutout image={piece.image} outline={piece.outline!} alt="" />;
    case "stamp": return <Stamp id={piece.stamp} />;
    case "word": return <span className="word-text">{piece.text || "Palavra"}</span>;
    case "strip": return <span className="strip-text">{piece.text || "Escreva aqui"}</span>;
  }
});

const MOVES = [
  { name: "Mover para a esquerda", Icon: ArrowLeft, key: "ArrowLeft", x: -2, y: 0 },
  { name: "Mover para a direita", Icon: ArrowRight, key: "ArrowRight", x: 2, y: 0 },
  { name: "Mover para cima", Icon: ArrowUp, key: "ArrowUp", x: 0, y: -2 },
  { name: "Mover para baixo", Icon: ArrowDown, key: "ArrowDown", x: 0, y: 2 },
];

type Drag = { id: string; mode: "move" | "shape"; from: Place; startX: number; startY: number; sheet: DOMRect; to?: Place };

/** A folha do dia: fotos, stickers, faixas e carimbos, que se arrastam, giram e mudam de tamanho. */
export function Collage({ day }: { day: string }) {
  const { year, set, addItem, removeItem } = useYear();
  const { get } = useStore();
  const pieces = useSelection((v) => readPieces(v, day));
  const moods = splitMoods(useField(`${dayKey(day)}.humor`));
  const [selected, setSelected] = useState<string>();
  const [cutting, setCutting] = useState<string>();
  // Durante o arraste o lugar fica só na tela; grava uma vez, ao soltar.
  const [moving, setMoving] = useState<{ id: string; place: Place }>();
  const sheet = useRef<HTMLUListElement>(null);
  const drag = useRef<Drag>(null);
  const list = `dia.${day}.pecas`;
  const current = pieces.find((p) => p.id === selected);
  const field = (id: string, c: string) => `${year}.peca.${id}.${c}`;

  /** Cada peça nova cai um pouco para o lado, para não esconder a anterior; as largas, menos, para caber na folha. */
  const add = (fields: Record<string, string>, width: number) => {
    const spread = () => (Math.random() * 70 - 35) * (1 - width / 100);
    const id = addItem(list, "peca", { ...fields, lugar: placeToText({ x: 50 + spread(), y: 50 + spread(), width, turn: Math.random() * 10 - 5 }) });
    return id;
  };
  // A foto chega depois de um tempo: não tira a seleção de quem já está mexendo em outra peça.
  const addPhoto = (image: string) => { const id = add({ imagem: image }, 45); setSelected((now) => now ?? id); };
  const place = (p: Piece, change: Partial<Place>, now = true) => set(field(p.id, "lugar"), placeToText({ ...p.place, ...change }), now);

  const start = (e: PointerEvent<HTMLElement>, p: Piece, mode: Drag["mode"]) => {
    // No toque, a primeira batida só escolhe: arrastar uma peça qualquer impediria rolar a página.
    if (!e.isPrimary || e.button !== 0 || (e.pointerType === "touch" && p.id !== selected)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: p.id, mode, from: p.place, startX: e.clientX, startY: e.clientY, sheet: sheet.current!.getBoundingClientRect() };
  };
  const move = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || !e.isPrimary) return;
    if (!e.buttons) return cancel();
    const [dx, dy] = [e.clientX - d.startX, e.clientY - d.startY];
    if (!d.to && Math.hypot(dx, dy) < 4) return; // tremor de clique não é arraste
    setSelected(d.id);
    const show = (to: Place) => { d.to = to; setMoving({ id: d.id, place: to }); };
    if (d.mode === "move") return show(fitPlace({ ...d.from, x: d.from.x + (dx / d.sheet.width) * 100, y: d.from.y + (dy / d.sheet.height) * 100 }));
    // A alça gira e estica em volta do centro da peça.
    const [cx, cy] = [d.sheet.left + (d.from.x / 100) * d.sheet.width, d.sheet.top + (d.from.y / 100) * d.sheet.height];
    const before = [d.startX - cx, d.startY - cy];
    const after = [e.clientX - cx, e.clientY - cy];
    const turn = d.from.turn + ((Math.atan2(after[1], after[0]) - Math.atan2(before[1], before[0])) * 180) / Math.PI;
    const next = fitPlace({ ...d.from, width: (d.from.width * Math.hypot(after[0], after[1])) / Math.max(1, Math.hypot(before[0], before[1])), turn });
    show(Math.abs(next.turn) < 4 ? { ...next, turn: 0 } : next);
  };
  const drop = () => {
    const d = drag.current;
    if (d?.to) set(field(d.id, "lugar"), placeToText(d.to), true);
    cancel();
  };
  const cancel = () => { drag.current = null; setMoving(undefined); };
  const handlers = { onPointerMove: move, onPointerUp: (e: PointerEvent) => { if (e.isPrimary) drop(); }, onPointerCancel: (e: PointerEvent) => { if (e.isPrimary) cancel(); } };

  const handleKey = (e: KeyboardEvent, p: Piece) => {
    const to = MOVES.find((m) => m.key === e.key);
    if (!to) return;
    e.preventDefault();
    place(p, { x: p.place.x + to.x, y: p.place.y + to.y }, false);
  };
  // O botão apertado some da tela: o foco volta para a peça.
  const focusPiece = (id: string) => sheet.current?.querySelector<HTMLElement>(`[data-item="${id}"] button`)?.focus();
  const remove = (p: Piece) => {
    setSelected(undefined);
    removeItem(list, "peca", p.id, `${describe(p).split(":")[0]}: peça removida da colagem.`);
  };
  const uncut = (p: Piece) => {
    const k = field(p.id, "recorte");
    const before = get(k);
    focusPiece(p.id);
    set(k, "", true);
    notify("A foto voltou a ficar inteira.", { undo: () => set(k, (now) => now || before, true) });
  };
  const cuttingPiece = pieces.find((p) => p.id === cutting);

  return (
    <>
      <h2>Colagem</h2>
      <ul ref={sheet} className="scrapbook" aria-label="Peças da colagem" onClick={(e) => { if (e.target === e.currentTarget) setSelected(undefined); }}>
        {pieces.map((p, i) => {
          const at = moving?.id === p.id ? moving.place : p.place;
          return (
            <li key={p.id} data-item={p.id} className={p.id === selected ? "scrap selected" : "scrap"}
              style={{ left: `${at.x}%`, top: `${at.y}%`, width: `${at.width}%`, "--turn": `${at.turn}deg`, "--width": at.width } as CSSProperties}>
              <button type="button" aria-pressed={p.id === selected} aria-label={`${describe(p)}, peça ${i + 1} de ${pieces.length}. Use as setas para mover.`}
                onClick={() => setSelected(p.id)} onKeyDown={(e) => handleKey(e, p)} onPointerDown={(e) => start(e, p, "move")} {...handlers}>
                <PieceArt piece={p} />
              </button>
              {p.id === selected && <span className="scrap-handle" aria-hidden="true" onPointerDown={(e) => start(e, p, "shape")} {...handlers} />}
            </li>
          );
        })}
      </ul>
      {pieces.length === 0 && <p>Monte a página do dia com fotos, stickers, faixas de texto e carimbos.</p>}

      {current && (
        <div className="scrap-edit" role="group" aria-label={`Ajustar ${describe(current)}`}>
          {current.kind === "strip" && <div className="field">Texto da faixa <Area k={field(current.id, "texto")} label="Texto da faixa" rows={2} maxLength={200} /></div>}
          {current.kind === "word" && <label className="field">Palavra <Line k={field(current.id, "texto")} label="Palavra" maxLength={40} /></label>}
          {current.kind === "photo" && (
            <label className="field">Moldura
              <Select k={field(current.id, "moldura")} label="Moldura da foto">{Object.entries(FRAMES).map(([id, name]) => <option key={id} value={id === "papel" ? "" : id}>{name}</option>)}</Select>
            </label>
          )}
          <div className="actions">
            {MOVES.map(({ name, Icon, x, y }) => <button key={name} type="button" className="button icon-button" title={name} aria-label={name} onClick={() => place(current, { x: current.place.x + x, y: current.place.y + y })}><Icon size={20} aria-hidden="true" /></button>)}
            <button type="button" className="button icon-button" title="Diminuir" aria-label="Diminuir" onClick={() => place(current, { width: current.place.width - 5 })}><Minus size={20} aria-hidden="true" /></button>
            <button type="button" className="button icon-button" title="Aumentar" aria-label="Aumentar" onClick={() => place(current, { width: current.place.width + 5 })}><Plus size={20} aria-hidden="true" /></button>
            <button type="button" className="button icon-button" title="Girar para a esquerda" aria-label="Girar para a esquerda" onClick={() => place(current, { turn: current.place.turn - 5 })}><RotateCcw size={20} aria-hidden="true" /></button>
            <button type="button" className="button icon-button" title="Girar para a direita" aria-label="Girar para a direita" onClick={() => place(current, { turn: current.place.turn + 5 })}><RotateCw size={20} aria-hidden="true" /></button>
            <button type="button" className="button" onClick={() => set(`${year}.${list}`, (l) => [...splitIds(l).filter((i) => i !== current.id), current.id].join(","), true)}><BringToFront size={18} aria-hidden="true" /> Pôr por cima</button>
            {current.image && <button type="button" className="button" onClick={() => setCutting(current.id)}><Scissors size={18} aria-hidden="true" /> {current.outline ? "Refazer recorte" : "Virar sticker"}</button>}
            {current.outline && <button type="button" className="button" onClick={() => uncut(current)}>Foto inteira</button>}
            <button type="button" className="button" onClick={() => remove(current)}><Trash2 size={18} aria-hidden="true" /> Remover</button>
            <button type="button" className="button solid" onClick={() => { focusPiece(current.id); setSelected(undefined); }}>Pronto</button>
          </div>
        </div>
      )}

      <div className="scrap-tools">
        <div className="actions">
          <PhotoUpload label="Fotos" multiple onPhoto={addPhoto} />
          <PhotoUpload label="Foto para sticker" icon={Sticker} onPhoto={(image) => { const id = add({ imagem: image }, 35); setSelected(id); setCutting(id); }} />
          <PhotoLink onPhoto={addPhoto} />
          <button type="button" className="button" onClick={() => setSelected(add({ estilo: "faixa" }, 60))}><Type size={18} aria-hidden="true" /> Faixa de texto</button>
          <button type="button" className="button" onClick={() => setSelected(add({ estilo: "palavra" }, 70))}><Type size={18} aria-hidden="true" /> Palavra grande</button>
        </div>
        <details className="change-pattern">
          <summary>Carimbar um azulejo</summary>
          <div className="stamps">
            {[...moods, ...Object.keys(PATTERNS)].map((id) => <button key={id} type="button" title={stampName(id)} aria-label={`Carimbar: ${stampName(id)}`} onClick={() => setSelected(add({ carimbo: id }, 18))}><Stamp id={id} /></button>)}
          </div>
        </details>
      </div>
      {cuttingPiece && <Cutter key={cuttingPiece.id} image={cuttingPiece.image} outline={cuttingPiece.outline} onSave={(text) => set(field(cuttingPiece.id, "recorte"), text, true)} onClose={() => setCutting(undefined)} />}
    </>
  );
}
