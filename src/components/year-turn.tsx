"use client";

import Link from "next/link";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { readYear } from "@/planners/anual/year";
import { isYearInUse, carryEntries } from "@/planners/anual/year-turn";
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
    const { goals } = readYear(before, today, (k) => v[k] ?? "");
    return { word: v[`${before}.palavra`], total: goals.length, openGoals: goals.filter((m) => !m.done).map((m) => ({ id: m.id, title: m.title, pattern: m.area.pattern, area: m.area.name })) };
  });
  if (!data) return null;
  const { word, total, openGoals } = data;
  const doneCount = total - openGoals.length;

  const carryOver = (form: FormData) => {
    const chosen = form.getAll("goal").map(String);
    for (const [k, value] of carryEntries(values(), before, year, chosen)) set(k, value, true);
    set(`${year}.virada`, "1", true);
    notify(chosen.length ? `${chosen.length === 1 ? "1 meta veio" : `${chosen.length} metas vieram`} de ${before}, com as áreas e os passos.` : `As áreas de ${before} vieram para ${year}.`);
  };

  return (
    <form className="year-turn" action={carryOver}>
      <h2>O que vem de {before}?</h2>
      <p>
        {word && <>Sua palavra foi <strong>{word}</strong>. </>}
        {doneCount > 0 && <>Você cumpriu {doneCount} de {total} {total === 1 ? "meta" : "metas"}. </>}
        As áreas vêm com os nomes e as estampas. {openGoals.length > 0 && "Escolha as metas que continuam; os passos vêm junto e recomeçam a contar."}
      </p>
      {openGoals.length > 0 && (
        <ul>
          {openGoals.map((m) => (
            <li key={m.id} style={areaColors(m.pattern)}>
              <label className="check"><input type="checkbox" name="goal" value={m.id} /><span className="box" aria-hidden="true" /> <span>{m.title || "Meta sem título"} <small>{m.area}</small></span></label>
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
