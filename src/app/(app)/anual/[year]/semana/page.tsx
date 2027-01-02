"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useRef, useState } from "react";
import { Check } from "@/components/fields";
import { Page, turnPage } from "@/components/page-turn";
import { RecordRow } from "@/components/record-row";
import { useSelection } from "@/components/store";
import { Tile, areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { readRecords } from "@/planners/anual/year-turn";
import { RHYTHMS, shortDate, clampToYear, periodOf, periods, mondayOf, addDays, type Rhythm, type Step } from "@/planners/anual/plan";

const DAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const FILTERS = { all: "Tudo", goals: "Vision board e metas", habits: "Hábitos", records: "Registros" };
const BLOCKS: { rhythm: Rhythm; title: string }[] = [
  { rhythm: "semanal", title: "Nesta semana" },
  { rhythm: "mensal", title: "Neste mês" },
  { rhythm: "trimestral", title: "Neste trimestre" },
  { rhythm: "unica", title: "Uma vez no ano" },
];

export default function WeekPage() {
  const { year, today, referenceDay } = useYear();
  const { goals, habits } = useYearData((d) => ({ goals: d.goals, habits: d.habits }));
  const records = useSelection((v) => readRecords(v, year));
  const [filter, setFilter] = useState<keyof typeof FILTERS>("all");
  // Sem um dia escolhido, acompanha o de hoje.
  const [chosenDay, setDay] = useState<string>();
  const day = chosenDay ?? referenceDay;
  const start = mondayOf(day);
  const week = DAYS.map((_, i) => addDays(start, i));
  const toRow = (a: Step, pattern: string, origin: string) => ({ a, pattern, origin, ps: new Map(periods(a, year).map((p) => [p.key, p])) });
  const rowsOf = {
    goals: goals.filter((m) => !m.done).flatMap((m) => m.steps.map((a) => toRow(a, m.area.pattern, `${m.scene ? "Vision board" : "Meta"}: ${m.title || "sem título"}`))),
    habits: habits.map((h) => toRow(h, h.pattern, "Hábito")),
  };
  // Com uma origem só não há o que filtrar; se a escolhida ficou vazia, volta a mostrar tudo.
  const filled = (["goals", "habits", "records"] as const).filter((o) => (o === "records" ? records : rowsOf[o]).length > 0);
  const shown = filled.length > 1 && filled.some((o) => o === filter) ? filter : "all";
  const shows = (origin: typeof filter) => shown === "all" || shown === origin;
  const stepRows = [...(shows("goals") ? rowsOf.goals : []), ...(shows("habits") ? rowsOf.habits : [])];
  const dailySteps = stepRows.filter((p) => p.a.rhythm === "diaria" && week.some((d) => p.ps.has(`d${d}`)));
  const doneGoals = shows("goals") ? goals.filter((m) => m.done && m.steps.length) : [];
  // Em tela estreita a tabela rola: abre com hoje à vista, ao lado do nome do passo.
  const table = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const column = table.current?.querySelector<HTMLElement>("thead .today");
    const names = table.current?.querySelector<HTMLElement>("thead th");
    if (column && names) table.current!.scrollLeft = column.offsetLeft - names.offsetWidth;
  }, [start, dailySteps.length]);
  const goTo = (d: string) => startTransition(() => {
    turnPage(d < day);
    setDay(d === referenceDay ? undefined : clampToYear(d, year));
  });

  return (
    <section className="page grid-paper yearly-week">
      <header className="week-header">
        <h1>Rotina</h1>
        <span>de {shortDate(start)} a {shortDate(week[6])}</span>
        <div className="week-nav">
          <button type="button" disabled={start <= `${year}-01-01`} onClick={() => goTo(addDays(day, -7))}>← Anterior</button>
          <button type="button" onClick={() => goTo(referenceDay)}>{today === referenceDay ? "Hoje" : `Início de ${year}`}</button>
          <button type="button" disabled={week[6] >= `${year}-12-31`} onClick={() => goTo(addDays(day, 7))}>Próxima →</button>
        </div>
      </header>
      <div className="routine-bar">
        {filled.length > 1 && (
          <div role="group" aria-label="Mostrar">
            {(["all", ...filled] as const).map((f) => <button key={f} type="button" className="button" aria-pressed={shown === f} onClick={() => setFilter(f)}>{FILTERS[f]}</button>)}
          </div>
        )}
        <Link className="button solid" href={`/anual/${year}/semana/acompanhar`}>Criar ou ajustar</Link>
      </div>
      <Page side="single">
      <div className="sheet">
      {filled.length === 0 && doneGoals.length === 0 && (
        <p>Ainda não há nada para marcar. Monte o plano de ação de uma <Link href={`/anual/${year}/metas`}>meta</Link> ou crie um hábito ou registro.</p>
      )}
      {dailySteps.length > 0 && (
        <div className="table-scroll" ref={table}>
          <table className="daily">
            <thead>
              <tr>
                <th scope="col">Todo dia</th>
                {week.map((d, i) => <th key={d} scope="col" className={d === today ? "today" : undefined}>{DAYS[i]}<small>{shortDate(d)}</small></th>)}
              </tr>
            </thead>
            <tbody>
              {dailySteps.map(({ a, pattern, origin, ps }) => (
                <tr key={a.id} style={areaColors(pattern)}>
                  <th scope="row"><StepLabel title={a.title} pattern={pattern} origin={origin} /></th>
                  {week.map((d) => (
                    <td key={d} className={d === today ? "today" : undefined}>
                      {ps.has(`d${d}`) && <Check k={`${year}.acao.${a.id}.d${d}.0`} label={`${a.title}, ${shortDate(d)}`} />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="blocks">
        {BLOCKS.map(({ rhythm, title }) => {
          const { key, end } = periodOf(rhythm, day);
          const items = stepRows.filter((p) => p.a.rhythm === rhythm && p.ps.has(key));
          if (items.length === 0) return null;
          return (
            <section key={rhythm}>
              <h2>{title}{rhythm !== "unica" && <small> até {shortDate(end)}</small>}</h2>
              <ul>
                {items.map(({ a, pattern, origin, ps }) => (
                  <li key={a.id} style={areaColors(pattern)}>
                    <StepLabel title={a.title} pattern={pattern} origin={origin} deadline={rhythm === "unica" && a.end ? ps.get(key)!.end : undefined} />
                    <span className="times">
                      {Array.from({ length: a.times }, (_, n) => (
                        <Check key={n} k={`${year}.acao.${a.id}.${key}.${n}`} label={a.times === 1 ? a.title : `${a.title}: ${n + 1} de ${a.times} por ${RHYTHMS[rhythm].per}`} />
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {records.length > 0 && shows("records") && (
        <section className="records">
          <h2>Registros</h2>
          <ul>{records.map((r) => <RecordRow key={r.id} record={r} start={start} />)}</ul>
        </section>
      )}
      {doneGoals.length > 0 && (
        <section className="done-goals">
          <h2>{doneGoals.length === 1 ? "Meta cumprida" : "Metas cumpridas"}</h2>
          <p>Os passos destas metas saíram da semana porque você já chegou lá.</p>
          <ul>
            {doneGoals.map((m) => <li key={m.id} style={areaColors(m.area.pattern)}><CircleCheck size={22} aria-hidden="true" /> <Link href={`/anual/${year}/metas/meta?id=${m.id}`}>{m.title || "Meta sem título"}</Link></li>)}
          </ul>
        </section>
      )}
      </div>
      </Page>
    </section>
  );
}

function StepLabel({ title, pattern, origin, deadline }: { title: string; pattern: string; origin: string; deadline?: string }) {
  return (
    <span className="step-label">
      <Tile pattern={pattern} />
      <span>{title || "Sem título"}<small>{origin}{deadline && ` · até ${shortDate(deadline)}`}</small></span>
    </span>
  );
}
