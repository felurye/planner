"use client";

import Link from "next/link";
import { MoodCounts, YearMoods } from "@/components/moods";
import { ProgressBar } from "@/components/yearly";
import { YearClosing } from "@/components/year-turn";
import { when } from "@/components/record-row";
import { useSelection } from "@/components/store";
import { areaColors } from "@/planners/anual/areas";
import { readDay } from "@/planners/anual/emotions";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { MONTHS, datesBetween, shortDate, byMonth, progress, type Step } from "@/planners/anual/plan";
import { readRecords, type TrackedRecord } from "@/planners/anual/year-turn";

export default function Panorama() {
  const { year, today } = useYear();
  const { goals, habits } = useYearData((d) => {
    const row = (a: Step, pattern?: string) => ({ a, pattern, p: progress(a, year, today, d.isChecked(a.id)), months: byMonth(a, year, d.isChecked(a.id)) });
    return {
      goals: d.goals.map((m) => ({ ...m, progress: d.summary(m), stepRows: m.steps.map((a) => row(a)) })),
      habits: d.habits.map((h) => row(h, h.pattern)),
    };
  });
  const records = useSelection((v) => readRecords(v, year));
  const days = useSelection((v) => datesBetween(`${year}-01-01`, `${year}-12-31`).map((d) => readDay(v, d)));
  const hasMoods = days.some((d) => d.moods.length > 0);
  const hasPlans = goals.length + habits.length + records.length > 0;
  if (!hasPlans && !hasMoods) {
    return (
      <section className="page grid-paper">
        <h1>{year} em panorama</h1>
        <p>O panorama aparece quando houver <Link href={`/anual/${year}/metas`}>metas</Link>, <Link href={`/anual/${year}/semana/acompanhar`}>hábitos e registros</Link> ou emoções anotadas no <Link href={`/anual/${year}/diario`}>Diário</Link>.</p>
        <YearClosing />
      </section>
    );
  }

  return (
    <section className="page grid-paper panorama">
      <header>
        <h1>{year} em panorama</h1>
        {hasPlans && <p>Cada azulejo é um mês e se preenche com o que você marcou. Na barra, o traço mostra o ritmo esperado até hoje.</p>}
      </header>
      <YearClosing />
      {goals.map((m) => (
        <article key={m.id} style={areaColors(m.area.pattern)}>
          <header>
            <h2><Link href={`/anual/${year}/metas/meta?id=${m.id}`}>{m.title || "Meta sem título"}</Link></h2>
            <ProgressBar {...m.progress} label={`Progresso: ${m.title}`} />
          </header>
          {m.steps.length === 0 ? (
            <p>{m.done ? "Meta cumprida." : "Sem plano de ação ainda."}</p>
          ) : (
            <MonthsTable name="Passo" rows={m.stepRows} done={m.done} />
          )}
        </article>
      ))}
      {habits.length > 0 && (
        <article style={areaColors("onda")}>
          <header><h2><Link href={`/anual/${year}/semana/acompanhar`}>Hábitos</Link></h2></header>
          <MonthsTable name="Hábito" rows={habits} />
        </article>
      )}
      {records.length > 0 && (
        <article style={areaColors("interior")}>
          <header><h2><Link href={`/anual/${year}/semana/acompanhar`}>Registros</Link></h2></header>
          <RecordsTable records={records} />
        </article>
      )}
      {hasMoods && (
        <article style={areaColors("afetos")}>
          <header><h2><Link href={`/anual/${year}/diario?ver=ano`}>Humor</Link></h2></header>
          <div className="moods">
            <YearMoods year={year} days={days} />
            <div className="mood-summary"><MoodCounts days={days} period="no ano" families /></div>
          </div>
        </article>
      )}
    </section>
  );
}

function MonthsHead({ name }: { name: string }) {
  const { year, today } = useYear();
  return (
    <thead>
      <tr>
        <th scope="col">{name}</th>
        {MONTHS.map((month, i) => (
          <th key={month} scope="col" className={today.startsWith(`${year}-${String(i + 1).padStart(2, "0")}`) ? "today" : undefined}>
            <abbr title={month}>{month.slice(0, 3)}</abbr>
          </th>
        ))}
      </tr>
    </thead>
  );
}

type Row = { a: Step; pattern?: string; p: ReturnType<typeof progress>; months: ReturnType<typeof byMonth> };

/** Cada azulejo é um mês e se enche com o que foi marcado. */
function MonthsTable({ name, rows, done }: { name: string; rows: Row[]; done?: boolean }) {
  return (
    <div className="table-scroll">
      <table>
        <MonthsHead name={name} />
        <tbody>
          {rows.map(({ a, pattern, p, months }) => {
            // Quem está atrás vê pela barra e pelos meses; o texto conta só o que foi feito.
            const onPace = !done && a.rhythm !== "unica" && p.expected > 0 && p.done >= p.expected;
            return (
              <tr key={a.id} style={pattern ? areaColors(pattern) : undefined}>
                <th scope="row">
                  {a.title || "Sem título"}
                  <small>{a.rhythm === "unica" ? (p.done ? "Feito" : a.end ? `Até ${shortDate(a.end)}` : "A fazer") : `${p.done} de ${p.total} no ano`}{onPace && " · no ritmo"}</small>
                </th>
                {months.map((x, i) => {
                  const text = x.total ? `${MONTHS[i]}: ${x.done} de ${x.total}` : `${MONTHS[i]}: nada previsto`;
                  return (
                    <td key={i}>
                      <span role="img" aria-label={text} title={text} className={x.total ? "month" : "month empty"}>
                        {x.done > 0 && <span style={{ height: `${(x.done / x.total) * 100}%` }} />}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Registro não tem quanto se espera: cada mês mostra só quantas vezes, e as datas ficam logo abaixo. */
function RecordsTable({ records }: { records: TrackedRecord[] }) {
  return (
    <>
      <div className="table-scroll">
        <table>
          <MonthsHead name="Registro" />
          <tbody>
            {records.map((r) => (
              <tr key={r.id} style={areaColors(r.pattern)}>
                <th scope="row">{r.title || "Sem título"}<small>{r.entries.length} {r.entries.length === 1 ? "vez" : "vezes"} no ano</small></th>
                {MONTHS.map((month, i) => {
                  const count = r.entries.filter((e) => Number(e.date.slice(5, 7)) === i + 1).length;
                  return <td key={month}>{count ? <span className="month count">{count}</span> : <span role="img" aria-label="Nenhuma vez" className="month empty" />}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {records.filter((r) => r.entries.length > 0).map((r) => (
        <details key={r.id} className="record-dates" style={areaColors(r.pattern)}>
          <summary>Quando: {r.title || "Sem título"}</summary>
          <ul>{r.entries.map((e) => <li key={e.id}>{when(e)}</li>)}</ul>
        </details>
      ))}
    </>
  );
}
