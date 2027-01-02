"use client";

import { PATTERNS, Tile } from "@/planners/anual/areas";
import { useStore } from "./store";

/** Abre as estampas e grava a escolhida em `k`. */
export function PatternPicker({ k, pattern, name }: { k: string; pattern: string; name: string }) {
  const { set } = useStore();
  return (
    <details className="change-pattern" name="patterns">
      <summary aria-label={`Trocar a estampa de ${name}`}>Trocar estampa</summary>
      <fieldset className="patterns">
        <legend>Estampa de {name}</legend>
        {Object.entries(PATTERNS).map(([id, e]) => (
          <label key={id} title={e.name}>
            <input type="radio" name={k} checked={pattern === id} onChange={() => set(k, id, true)} aria-label={e.name} />
            <Tile pattern={id} />
          </label>
        ))}
      </fieldset>
    </details>
  );
}
