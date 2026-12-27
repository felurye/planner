"use client";

import { Trash2 } from "lucide-react";
import { memo } from "react";
import { Line } from "@/components/fields";
import { Tile, PATTERNS, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export default function ChooseAreas() {
  const { addItem, toggleArea } = useYear();
  const rows = useYearData((d) => d.allAreas.map((a) => {
    const active = d.areas.some((x) => x.id === a.id);
    return { ...a, active, last: active && d.areas.length === 1, inUse: [...d.scenes, ...d.goals].some((x) => x.area.id === a.id) };
  }));

  const create = (form: FormData) => {
    const name = String(form.get("name")).trim();
    if (name) toggleArea(addItem("areas.minhas", "area", { nome: name, estampa: "sol" }), true);
  };

  return (
    <div className="choose-areas">
      <h2>Áreas do meu ano</h2>
      <p>Marque o que você quer trabalhar, mude os nomes e troque as estampas. Uma área desmarcada sai do board, mas as fotos ficam guardadas para quando você marcar de novo.</p>
      <form className="new-item" action={create}>
        <label>Nova área <input className="line" name="name" required maxLength={40} placeholder="Ex.: maternidade, ateliê, inglês" /></label>
        <button type="submit" className="button solid">Criar área</button>
      </form>
      <ul>{rows.map((a) => <AreaRow key={a.id} {...a} />)}</ul>
    </div>
  );
}

type AreaRowProps = { id: string; name: string; pattern: string; custom: boolean; active: boolean; last: boolean; inUse: boolean };

const AreaRow = memo(function AreaRow(a: AreaRowProps) {
  const { active, last, inUse } = a;
  const { year, set, toggleArea, removeItem } = useYear();
  const k = `${year}.area.${a.id}`;

  return (
    <li style={areaColors(a.pattern)} data-item={a.id}>
      <label className="check" title={last ? "Deixe pelo menos uma área no ano" : undefined}>
        <input type="checkbox" checked={active} disabled={last} onChange={(e) => toggleArea(a.id, e.target.checked)} aria-label={`${a.name} no meu ano`} />
        <span className="box" aria-hidden="true" />
      </label>
      <Tile pattern={a.pattern} />
      <Line k={`${k}.nome`} label={`Nome da área ${a.name}`} placeholder={a.name} maxLength={40} />
      <details className="change-pattern" name="patterns">
        <summary aria-label={`Trocar a estampa de ${a.name}`}>Trocar estampa</summary>
        <fieldset className="patterns">
        <legend>Estampa de {a.name}</legend>
        {Object.entries(PATTERNS).map(([id, e]) => (
          <label key={id} title={e.name}>
            <input type="radio" name={`pattern-${a.id}`} checked={a.pattern === id} onChange={() => set(`${k}.estampa`, id, true)} aria-label={e.name} />
            <Tile pattern={id} />
          </label>
        ))}
        </fieldset>
      </details>
      {a.custom && !inUse && !last && (
        <button type="button" className="close" title="Remover" aria-label={`Remover a área ${a.name}`} onClick={() => { if (active) toggleArea(a.id, false); removeItem("areas.minhas", a.id, `Área removida: ${a.name}.`, { undo: () => { if (active) toggleArea(a.id, true); } }); }}><Trash2 size={20} aria-hidden="true" /></button>
      )}
    </li>
  );
});
