"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { memo, useState } from "react";
import { countByDay, dayKey, EMOTIONS, emotionsOf, FAMILIES, MAX_MOODS, splitMoods, toggleMood, type Day, type Family } from "@/planners/anual/emotions";
import { longDate, MONTHS } from "@/planners/anual/plan";
import { useToday } from "@/planners/anual/use-year";
import { isYearInUse } from "@/planners/anual/year-turn";
import { focusNeighbor } from "./notice";
import { useField, useSelection, useStore } from "./store";

/** O azulejo de uma emoção. O nome dela vem sempre escrito ao lado ou no rótulo de quem o usa. */
export const MoodTile = memo(function MoodTile({ id }: { id: string }) {
  return <svg className="tile" viewBox="0 0 92 92" aria-hidden="true" dangerouslySetInnerHTML={{ __html: EMOTIONS[id].art }} />;
});

export const moodNames = (moods: string[]) => moods.map((id) => EMOTIONS[id].name).join(", ");

/** Dois toques: a família e a emoção. Use `key={day}` para começar do zero em outro dia. */
export function MoodPicker({ day }: { day: string }) {
  const k = `${dayKey(day)}.humor`;
  const { set } = useStore();
  const moods = splitMoods(useField(k));
  const [family, setFamily] = useState<Family>(moods[0] ? EMOTIONS[moods[0]].family : "up");
  const toggle = (id: string) => set(k, (v) => toggleMood(v, id), true);

  return (
    <div className="mood-picker">
      <div className="mood-families" role="group" aria-label="Família de emoções">
        {(Object.keys(FAMILIES) as Family[]).map((f) => (
          <button key={f} type="button" className="button" aria-pressed={f === family} onClick={() => setFamily(f)}>
            <span className="swatch" style={{ background: FAMILIES[f].color }} aria-hidden="true" />{FAMILIES[f].name}
          </button>
        ))}
      </div>
      <div className="mood-options" role="group" aria-label={`Emoções: ${FAMILIES[family].name}`}>
        {emotionsOf(family).map((id) => (
          <button key={id} type="button" aria-pressed={moods.includes(id)} disabled={moods.length === MAX_MOODS && !moods.includes(id)} onClick={() => toggle(id)}>
            <MoodTile id={id} />{EMOTIONS[id].name}
          </button>
        ))}
      </div>
      {moods.length > 0 && (
        <ul className="mood-chosen" aria-label="Emoções do dia">
          {moods.map((id, i) => (
            <li key={id} data-item={id}>
              <MoodTile id={id} />
              <span>{EMOTIONS[id].name}{i === 0 && <small>pinta o dia</small>}</span>
              <button type="button" aria-label={`Tirar ${EMOTIONS[id].name}`} onClick={() => { focusNeighbor(`[data-item="${id}"]`); toggle(id); }}><X size={18} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}
      <p className="hint" role="status">{moods.length === 0 ? "Escolha até três. A primeira pinta o dia." : moods.length === MAX_MOODS ? "O dia já tem três. Tire uma para trocar." : `Dá para somar mais ${MAX_MOODS - moods.length === 1 ? "uma" : "duas"}.`}</p>
    </div>
  );
}

/** "Como foi hoje?" no painel, para quem usa o planner anual: conta o ano vizinho, para não sumir na virada. Fica aberto depois da escolha, para dar tempo de somar outra. */
export function TodayMood() {
  const today = useToday();
  const inUse = useSelection((v) => [-1, 0, 1].some((n) => isYearInUse(v, String(Number(today.slice(0, 4)) + n))));
  return inUse && <TodayCard key={today} day={today} />;
}

function TodayCard({ day }: { day: string }) {
  const moods = splitMoods(useField(`${dayKey(day)}.humor`));
  const [picking] = useState(moods.length === 0);
  return (
    <section className="today-mood" aria-labelledby="today-mood">
      <div className="today-title">
        <h2 id="today-mood">Como foi hoje?</h2>
        <Link className="button" href={`/anual/${day.slice(0, 4)}/diario/dia?data=${day}`}>Abrir o dia</Link>
      </div>
      {picking ? <MoodPicker day={day} /> : (
        <p className="today-chosen">{moods.length === 0 ? "Sem emoção anotada." : <><MoodTile id={moods[0]} /> {moodNames(moods)}</>}</p>
      )}
    </section>
  );
}

/** Um quadradinho por dia, um mês por linha. */
export function YearMoods({ year, days }: { year: string; days: Day[] }) {
  return (
    <ul className="year-moods">
      {MONTHS.map((month, i) => {
        const first = `${year}-${String(i + 1).padStart(2, "0")}`;
        const ofMonth = days.filter((d) => d.date.startsWith(first));
        const families = countByDay(ofMonth.map((d) => d.moods.map((id) => EMOTIONS[id].family)));
        const text = families.map(([f, n]) => `${FAMILIES[f].name}, ${n} ${n === 1 ? "dia" : "dias"}`).join("; ") || "nada anotado";
        return (
          <li key={month}>
            <Link href={`/anual/${year}/diario?data=${first}-01`} aria-label={month}>{month.slice(0, 3)}</Link>
            <span className="year-days" role="img" aria-label={`${month}: ${text}`}>
              {ofMonth.map((d) => (
                <span key={d.date} title={d.moods.length ? `${longDate(d.date)}: ${moodNames(d.moods)}` : undefined}>{d.moods[0] && <MoodTile id={d.moods[0]} />}</span>
              ))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

const SHORT_LIST = 5;

/** Quantas vezes cada emoção apareceu, sem dar nota ao período. */
export function MoodCounts({ days, period, families }: { days: Day[]; period: string; families?: boolean }) {
  const emotions = countByDay(days.map((d) => d.moods));
  if (emotions.length === 0) return null;
  const byFamily = countByDay(days.map((d) => d.moods.map((id) => EMOTIONS[id].family)));
  const bars = (top: number, rows: { key: string; id: string; name: string; color: string; count: number }[]) => (
    <ul className="mood-counts">
      {rows.map((r) => (
        <li key={r.key}>
          <MoodTile id={r.id} /><span>{r.name}</span>
          <span className="bar" aria-hidden="true"><span style={{ width: `${(r.count / top) * 100}%`, background: r.color }} /></span>
          <strong>{r.count} {r.count === 1 ? "dia" : "dias"}</strong>
        </li>
      ))}
    </ul>
  );
  const rows = emotions.map(([id, count]) => ({ key: id, id, name: EMOTIONS[id].name, color: FAMILIES[EMOTIONS[id].family].color, count }));
  return (
    <>
      {families && (
        <section>
          <h2>Cores do ano</h2>
          {bars(byFamily[0][1], byFamily.map(([f, count]) => ({ key: f, id: emotionsOf(f)[0], name: FAMILIES[f].name, color: FAMILIES[f].color, count })))}
        </section>
      )}
      <section>
        <h2>Mais frequentes {period}</h2>
        {bars(rows[0].count, rows.slice(0, SHORT_LIST))}
        {rows.length > SHORT_LIST && <details><summary>Ver mais {rows.length - SHORT_LIST}</summary>{bars(rows[0].count, rows.slice(SHORT_LIST))}</details>}
      </section>
    </>
  );
}
