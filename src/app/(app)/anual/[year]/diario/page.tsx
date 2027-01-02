"use client";

import { PenLine } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MoodCounts, MoodTile, moodNames, YearMoods } from "@/components/moods";
import { Page, TurnLink } from "@/components/page-turn";
import { Cutout } from "@/components/cutout";
import { Photo } from "@/components/photo";
import { useSelection, useStore } from "@/components/store";
import { readDay } from "@/planners/anual/emotions";
import { dayPicture, readPieces } from "@/planners/anual/pieces";
import { addDays, datesBetween, isDate, longDate, mondayOf, MONTHS, periodOf, shortDate, WEEKDAYS } from "@/planners/anual/plan";
import { useYear } from "@/planners/anual/use-year";

const VIEWS = {
  semana: { name: "Semana", rhythm: "semanal", period: "na semana" },
  mes: { name: "Mês", rhythm: "mensal", period: "no mês" },
  ano: { name: "Ano", rhythm: "unica", period: "no ano" },
} as const;
type View = keyof typeof VIEWS;

export default function Diary() {
  const { year, today, referenceDay } = useYear();
  const { vault } = useStore();
  const query = useSearchParams();
  const asked = query.get("ver") ?? "";
  const view = Object.hasOwn(VIEWS, asked) ? (asked as View) : "mes";
  const date = query.get("data") ?? "";
  const day = isDate(date) && date.startsWith(year) ? date : referenceDay;
  const { start, end } = periodOf(VIEWS[view].rhythm, day);
  const days = useSelection((v) => datesBetween(start, end).map((d) => {
    const pieces = readPieces(v, d);
    return { ...readDay(v, d), picture: dayPicture(pieces), hasPieces: pieces.length > 0 };
  }));
  const href = (data: string, ver: View = view) => `/anual/${year}/diario?ver=${ver}&data=${data}`;
  const dayHref = (d: string) => `/anual/${year}/diario/dia?data=${d}`;
  const title = { semana: `de ${shortDate(start)} a ${shortDate(end)}`, mes: MONTHS[Number(day.slice(5, 7)) - 1], ano: year }[view];

  return (
    <section className="page grid-paper diary">
      <header className="week-header">
        <h1>Diário</h1>
        <span>{title}</span>
        {view !== "ano" && (
          <div className="week-nav">
            {start > `${year}-01-01` && <TurnLink back href={href(addDays(start, -1))}>← Anterior</TurnLink>}
            {end < `${year}-12-31` && <TurnLink href={href(addDays(end, 1))}>Próximo →</TurnLink>}
          </div>
        )}
      </header>
      <div className="routine-bar">
        <nav aria-label="Período">
          {(Object.keys(VIEWS) as View[]).map((v) => <Link key={v} className="button" href={href(day, v)} aria-current={v === view ? "true" : undefined}>{VIEWS[v].name}</Link>)}
        </nav>
        {today.startsWith(year) && <Link className="button solid" href={dayHref(today)}>Contar como foi hoje</Link>}
      </div>
      <Page side="single">
        <div className="sheet">
          {today < `${year}-01-01` ? <p>O diário de {year} começa em 1º de janeiro.</p> : !days.some((d) => d.moods.length || d.hasText || d.hasPieces) && (
            <p>
              Nada anotado {VIEWS[view].period} ainda. {view !== "ano" && start <= today && "Abra um dia para dizer como foi e escrever o que quiser."}
              {!vault.hasPassword() && <> Vai anotar algo pessoal? Em <Link href="/dados">Meus dados</Link> você pode pôr uma senha no planner.</>}
            </p>
          )}
          <div className={view === "ano" ? "moods" : "moods with-calendar"}>
            {view === "ano" ? <YearMoods year={year} days={days} /> : (
              <div>
                <div className="calendar weekdays" aria-hidden="true">{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
                <ul className="calendar">
                  {days.map(({ date: d, moods, hasText, picture, hasPieces }, i) => {
                    const content = (
                      <>
                        <span className="day-number" aria-hidden="true">{Number(d.slice(8))}{(hasText || (hasPieces && !picture)) && <PenLine size={14} />}</span>
                        <span className={picture ? "day-tile with-picture" : "day-tile"}>
                          {picture && (picture.outline ? <Cutout image={picture.image} outline={picture.outline} alt="" /> : <Photo id={picture.image} alt="" />)}
                          {moods[0] && <MoodTile id={moods[0]} />}
                        </span>
                      </>
                    );
                    const label = `${longDate(d)}: ${moodNames(moods) || "sem emoção"}${hasText ? ", com texto" : ""}${hasPieces ? ", com colagem" : ""}`;
                    return (
                      <li key={d} style={i === 0 ? { gridColumnStart: datesBetween(mondayOf(d), d).length } : undefined}>
                        {d <= today && d.startsWith(year)
                          ? <Link href={dayHref(d)} aria-label={label} title={moodNames(moods) || undefined} aria-current={d === today ? "date" : undefined}>{content}</Link>
                          : <span className="closed-day" role="img" aria-label={label}>{content}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <div className="mood-summary"><MoodCounts days={days} period={VIEWS[view].period} families={view === "ano"} /></div>
          </div>
        </div>
      </Page>
    </section>
  );
}
