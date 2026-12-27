"use client";

import Link from "next/link";
import { ProgressBar } from "@/components/yearly";
import { YearClosing } from "@/components/year-turn";
import { areaColors } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";
import { MONTHS, shortDate, byMonth, progress } from "@/planners/anual/plan";

export default function Panorama() {
  const { year, today } = useYear();
  const goals = useYearData((d) => d.goals.map((m) => ({
    ...m,
    progress: d.summary(m),
    stepRows: m.steps.map((a) => ({ a, p: progress(a, year, today, d.isChecked(a.id)), months: byMonth(a, year, d.isChecked(a.id)) })),
  })));
  if (goals.length === 0) {
    return (
      <section className="page grid-paper">
        <h1>{year} em panorama</h1>
        <p>O panorama aparece quando houver metas. <Link href={`/anual/${year}/metas`}>Criar a primeira</Link></p>
        <YearClosing />
      </section>
    );
  }

  return (
    <section className="page grid-paper panorama">
      <header>
        <h1>{year} em panorama</h1>
        <p>Cada azulejo é um mês e se preenche com o que você marcou. Na barra, o traço mostra o ritmo esperado até hoje.</p>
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
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Passo</th>
                    {MONTHS.map((month, i) => (
                      <th key={month} scope="col" className={today.startsWith(`${year}-${String(i + 1).padStart(2, "0")}`) ? "today" : undefined}>
                        <abbr title={month}>{month.slice(0, 3)}</abbr>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {m.stepRows.map(({ a, p, months }) => {
                    // Quem está atrás vê pela barra e pelos meses; o texto conta só o que foi feito.
                    const onPace = !m.done && a.rhythm !== "unica" && p.expected > 0 && p.done >= p.expected;
                    return (
                      <tr key={a.id}>
                        <th scope="row">
                          {a.title}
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
          )}
        </article>
      ))}
    </section>
  );
}
