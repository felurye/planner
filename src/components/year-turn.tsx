"use client";

import Link from "next/link";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { readYear } from "@/planners/anual/year";
import { isYearInUse, carryEntries, readRecords } from "@/planners/anual/year-turn";
import { areaColors } from "@/planners/anual/areas";
import { notify } from "./notice";
import { Area } from "./fields";
import { useSelection, useStore } from "./store";

/** Na abertura de um ano: o que ficou do anterior e o que a pessoa quer continuar. */
export function YearTurn() {
  const { year, today, set } = useYear();
  const { values } = useStore();
  const before = String(Number(year) - 1);
  const data = useSelection((v) => {
    if (year < today.slice(0, 4) || v[`${year}.virada`] || !isYearInUse(v, before)) return null;
    const { goals, habits } = readYear(before, today, (k) => v[k] ?? "");
    return { word: v[`${before}.palavra`], total: goals.length, openGoals: goals.filter((m) => !m.done).map((m) => ({ id: m.id, title: m.title, pattern: m.area.pattern, area: m.area.name })),
      habits: habits.map(({ id, title, pattern }) => ({ id, title, pattern })), records: readRecords(v, before).map(({ id, title, pattern }) => ({ id, title, pattern })) };
  });
  if (!data) return null;
  const { word, total, openGoals, habits, records } = data;
  const doneCount = total - openGoals.length;
  const options = [
    ...openGoals.map((m) => ({ ...m, field: "goal", kind: m.area })),
    ...habits.map((h) => ({ ...h, field: "habit", kind: "Hábito" })),
    ...records.map((r) => ({ ...r, field: "record", kind: "Registro" })),
  ];

  const carryOver = (form: FormData) => {
    const [chosen, chosenHabits, chosenRecords] = ["goal", "habit", "record"].map((c) => form.getAll(c).map(String));
    for (const [k, value] of carryEntries(values(), before, year, chosen, chosenHabits, chosenRecords)) set(k, value, true);
    set(`${year}.virada`, "1", true);
    const count = chosen.length + chosenHabits.length + chosenRecords.length;
    notify(count ? `${count === 1 ? "1 item veio" : `${count} itens vieram`} de ${before}, com as áreas.` : `As áreas de ${before} vieram para ${year}.`);
  };

  return (
    <form className="year-turn" action={carryOver}>
      <h2>O que vem de {before}?</h2>
      <p>
        {word && <>Sua palavra foi <strong>{word}</strong>. </>}
        {doneCount > 0 && <>Você cumpriu {doneCount} de {total} {total === 1 ? "meta" : "metas"}. </>}
        As áreas vêm com os nomes e as estampas. {options.length > 0 && "Escolha o que continua: tudo recomeça a contar, e os passos das metas vêm junto."}
      </p>
      {options.length > 0 && (
        <ul>
          {options.map((m) => (
            <li key={m.id} style={areaColors(m.pattern)}>
              <label className="check"><input type="checkbox" name={m.field} value={m.id} /><span className="box" aria-hidden="true" /> <span>{m.title || "Sem título"} <small>{m.kind}</small></span></label>
            </li>
          ))}
        </ul>
      )}
      <div className="actions">
        <button type="submit" className="button solid">Trazer para {year}</button>
        <button type="button" className="button" onClick={() => set(`${year}.virada`, "1", true)}>Começar do zero</button>
      </div>
    </form>
  );
}

/** De dezembro em diante: a palavra e a intenção do ano voltam, com espaço para fechar. */
export function YearClosing() {
  const { year, today } = useYear();
  const { word, intention } = useSelection((v) => ({ word: v[`${year}.palavra`], intention: v[`${year}.intencao`] }));
  const { doneCount, total } = useYearData((d) => ({ doneCount: d.goals.filter((m) => m.done).length, total: d.goals.length }));
  if (today < `${year}-12-01`) return null;
  const nextYear = Number(year) + 1;

  return (
    <section className="year-closing">
      <h2>Fechar {year}</h2>
      {word && <p>Sua palavra foi <strong>{word}</strong>.</p>}
      {intention && <p>Você queria chegar a dezembro assim: “{intention}”</p>}
      {doneCount > 0 && <p>{doneCount} de {total} {total === 1 ? "meta cumprida" : "metas cumpridas"}.</p>}
      <div className="field">O que levo deste ano <Area k={`${year}.fechamento`} label={`O que levo de ${year}`} rows={3} /></div>
      {nextYear <= 2050 && <Link className="button" href={`/anual/${nextYear}`}>Abrir {nextYear}</Link>}
    </section>
  );
}
