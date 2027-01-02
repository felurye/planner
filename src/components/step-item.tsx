"use client";

import { areaColors } from "@/planners/anual/areas";
import { progress as stepProgress, RHYTHMS, type Rhythm, type Step } from "@/planners/anual/plan";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { Line, Select } from "./fields";
import { notify } from "./notice";
import { PatternPicker } from "./pattern-picker";
import { useSelection } from "./store";

export const rhythmOptions = Object.entries(RHYTHMS).map(([id, r]) => <option key={id} value={id}>{r.name}</option>);

/** Um passo para editar: de uma meta ou, com `pattern`, um hábito, que tem a própria estampa. */
export function StepItem({ a, pattern, onRemove }: { a: Step; pattern?: string; onRemove: () => void }) {
  const { year, today, set } = useYear();
  const k = `${year}.acao.${a.id}`;
  const p = useYearData((d) => stepProgress(a, year, today, d.isChecked(a.id)));
  const once = a.rhythm === "unica";
  // Cada ritmo guarda as marcações com a própria inicial: as de outro ritmo, ou acima das vezes de agora, não contam.
  const uncounted = useSelection((v) => Object.keys(v).filter((c) => {
    const m = c.startsWith(`${k}.`) && /^([dsmtu])[^.]*\.(\d+)$/.exec(c.slice(k.length + 1));
    return m && (m[1] !== a.rhythm[0] || Number(m[2]) >= a.times);
  }).length);
  const changeRhythm = (next: Rhythm) => {
    const before = a.rhythm;
    set(`${k}.ritmo`, next, true);
    if (p.done) notify(`O que você marcou em “${RHYTHMS[before].name}” não conta em “${RHYTHMS[next].name}”. Continua guardado.`, { undo: () => set(`${k}.ritmo`, before, true) });
  };
  const reversed = !once && !!a.start && !!a.end && a.end < a.start;
  const [first, last] = [`${year}-01-01`, `${year}-12-31`];

  return (
    <li data-item={a.id} style={pattern ? areaColors(pattern) : undefined}>
      <Line k={`${k}.titulo`} label={pattern ? "Hábito" : "Passo"} />
      <div className="step-rhythm">
        <select className="select" aria-label={`Ritmo de ${a.title}`} value={a.rhythm} onChange={(e) => changeRhythm(e.target.value as Rhythm)}>{rhythmOptions}</select>
        {a.rhythm !== "diaria" && !once && (
          <Select k={`${k}.vezes`} label={`Vezes por ${RHYTHMS[a.rhythm].per}`}>
            {Array.from({ length: 10 }, (_, i) => <option key={i} value={i ? i + 1 : ""}>{i + 1}× por {RHYTHMS[a.rhythm].per}</option>)}
          </Select>
        )}
        {!once && <label>de <Line k={`${k}.inicio`} label={`Começo de ${a.title}`} type="date" min={first} max={a.end || last} /></label>}
        <label>até <Line k={`${k}.fim`} label={`Prazo de ${a.title}`} type="date" min={(!once && a.start) || first} max={last} /></label>
      </div>
      {pattern && <PatternPicker k={`${k}.estampa`} pattern={pattern} name={a.title} />}
      <div className="step-footer">
        <small className={reversed ? "error" : undefined}>{reversed ? "O fim está antes do começo. Ajuste uma das datas." : p.total === 0 ? `As datas não caem em ${year}.` : once ? (p.done ? "Feito" : "A fazer") : `${p.done} de ${p.total} no ano`}</small>
        <button type="button" className="link" onClick={onRemove}>Remover</button>
      </div>
      {uncounted > 0 && <small>{uncounted === 1 ? "1 marcação de antes não conta" : `${uncounted} marcações de antes não contam`} neste ritmo. {uncounted === 1 ? "Ela volta" : "Elas voltam"} se você desfizer a mudança.</small>}
    </li>
  );
}
