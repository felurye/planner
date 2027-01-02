"use client";

import { X } from "lucide-react";
import { useStore } from "@/components/store";
import { Tile, areaColors } from "@/planners/anual/areas";
import { addDays, clampToYear, isoLocal, shortDate } from "@/planners/anual/plan";
import { useYear } from "@/planners/anual/use-year";
import type { Entry, TrackedRecord } from "@/planners/anual/year-turn";
import { focusNeighbor, notify } from "./notice";

/** "05/03, 22:40", ou só o dia quando a hora não foi dita. */
export const when = (e: { date: string; time: string }) => `${shortDate(e.date)}${e.time && `, ${e.time}`}`;

/** Um registro na semana que começa em `start`: as vezes em que aconteceu e como anotar outra. */
export function RecordRow({ record, start }: { record: TrackedRecord; start: string }) {
  const { year, today } = useYear();
  const { set } = useStore();
  const end = addDays(start, 6);
  const entries = record.entries.filter((e) => e.date >= start && e.date <= end);
  const title = record.title || "Registro sem título";
  // Na semana que cruza o ano, aqui só aparece a parte deste ano.
  const scope = start < `${year}-01-01` || end > `${year}-12-31` ? `em ${year}, nesta semana` : "nesta semana";
  const last = clampToYear(today, year);
  const isCurrent = today >= start && today <= end && today.startsWith(year);

  const add = (date: string, time: string) => {
    const k = `${year}.registro.${record.id}.d${date}.${Date.now().toString(36)}`;
    set(k, time || "1", true);
    notify(`${title}: registrado em ${when({ date, time })}.`, { undo: () => set(k, "", true) });
  };
  const addNow = () => {
    const now = new Date();
    if (!isoLocal(now).startsWith(year)) return notify(`Já é ${now.getFullYear()}. Registre no planner do ano novo.`);
    add(isoLocal(now), `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
  };
  const remove = (e: Entry) => {
    const k = `${year}.registro.${record.id}.d${e.date}.${e.id}`;
    focusNeighbor(`[data-item="${e.id}"]`);
    set(k, "", true);
    notify(`${title}: registro de ${when(e)} removido.`, { undo: () => set(k, e.time || "1", true) });
  };

  return (
    <li style={areaColors(record.pattern)}>
      <span className="step-label">
        <Tile pattern={record.pattern} />
        <span>{title}<small>{entries.length === 0 ? `Nenhuma vez ${scope}` : `${entries.length} ${entries.length === 1 ? "vez" : "vezes"} ${scope}`}</small></span>
      </span>
      {entries.length > 0 && (
        <ul className="entries">
          {entries.map((e) => (
            <li key={e.id} data-item={e.id}>{when(e)}<button type="button" aria-label={`Remover ${title} de ${when(e)}`} onClick={() => remove(e)}><X size={18} aria-hidden="true" /></button></li>
          ))}
        </ul>
      )}
      {start <= today && today >= `${year}-01-01` && (
        <div className="actions">
          {isCurrent && <button type="button" className="button solid" onClick={addNow}>Registrar agora</button>}
          <details name="past-entry">
            <summary>{isCurrent ? "Outro dia ou hora" : "Registrar nesta semana"}</summary>
            <form className="new-item" action={(form) => add(String(form.get("date")), String(form.get("time")))}>
              <label>Dia <input key={start} className="line" type="date" name="date" required min={`${year}-01-01`} max={last} defaultValue={isCurrent ? today : clampToYear(start, year)} /></label>
              <label>Hora, se quiser <input className="line" type="time" name="time" /></label>
              <button type="submit" className="button">Registrar</button>
            </form>
          </details>
        </div>
      )}
    </li>
  );
}
