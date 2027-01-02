"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Area } from "@/components/fields";
import { Collage } from "@/components/collage";
import { MoodPicker } from "@/components/moods";
import { Page, TurnLink } from "@/components/page-turn";
import { dayKey } from "@/planners/anual/emotions";
import { addDays, isDate, longDate, MONTHS } from "@/planners/anual/plan";
import { useYear } from "@/planners/anual/use-year";

/** Uma ajuda para começar a escrever; quem quiser ignora. */
const PROMPTS = [
  "Se o dia fosse uma foto, qual seria?",
  "O que você quer lembrar deste dia daqui a um ano?",
  "Quem passou pelo seu dia?",
  "O que ocupou a sua cabeça?",
  "Que som, cheiro ou gosto teve este dia?",
  "O que deu trabalho? E o que foi leve?",
  "O que você faria de novo?",
];

export default function DayPage() {
  const day = useSearchParams().get("data") ?? "";
  const { year, today } = useYear();
  const exists = isDate(day) && day.startsWith(year);
  if (!exists || day > today) {
    return <section className="page grid-paper"><p>{exists ? "Este dia ainda não chegou." : `Esta data não existe em ${year}.`} <Link href={`/anual/${year}/diario`}>Abrir o diário</Link></p></section>;
  }
  const href = (d: string) => `/anual/${year}/diario/dia?data=${d}`;

  return (
    <Page side="stack">
      <div className="notebook">
        <div className="spread day">
          <Page side="left">
            <section className="page grid-paper">
              <h1>{longDate(day, true)}</h1>
              <h2>{day === today ? "Como foi hoje?" : "Como foi este dia?"}</h2>
              <MoodPicker key={day} day={day} />
              <h2>O que ficou do dia</h2>
              <p>{PROMPTS[Number(day.slice(8)) % PROMPTS.length]}</p>
              <Area k={`${dayKey(day)}.texto`} label={`Texto de ${longDate(day)}`} rows={8} />
            </section>
          </Page>
          <Page side="right">
            <section className="page grid-paper">
              <Collage key={day} day={day} />
            </section>
          </Page>
        </div>
        <nav className="pager" aria-label="Outros dias">
          {day > `${year}-01-01` && <TurnLink back href={href(addDays(day, -1))}>← {longDate(addDays(day, -1))}</TurnLink>}
          <Link href={`/anual/${year}/diario?data=${day}`}>{MONTHS[Number(day.slice(5, 7)) - 1]} inteiro</Link>
          {day < today && day < `${year}-12-31` && <TurnLink href={href(addDays(day, 1))}>{longDate(addDays(day, 1))} →</TurnLink>}
        </nav>
      </div>
    </Page>
  );
}
