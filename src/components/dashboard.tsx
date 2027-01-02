"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { readYear } from "@/planners/anual/year";
import { YearlyCover, areaColors } from "@/planners/anual/areas";
import { isoLocal, yearlyName } from "@/planners/anual/plan";
import { countDiaryDays, isYearInUse, plannerYears, readRecords } from "@/planners/anual/year-turn";
import { notebooks as readingNotebooks, readings, readKeys, READINGS_NAME, type NotebookId } from "@/planners/literario";
import { ProgressBar } from "./yearly";
import { Cover, ReadingsCover } from "./cover";
import { TodayMood } from "./moods";
import { PlannerStore } from "./store";
import { useValues } from "./vault";

type Notebook = { href: string; name: string; cover: ReactNode; summary: string; pattern: string; done?: number; shortcuts: [string, string][]; inUse: boolean };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const sentence = (parts: string[]) => `${new Intl.ListFormat("pt-BR").format(parts)}.`;

export function Dashboard() {
  const reading = useValues("literario");
  const yearly = useValues("anual");

  // Tipos de planner do sistema. Para criar outro, monte aqui os cadernos dele e crie a rota.
  const today = isoLocal(new Date());
  const read = (k: string) => yearly[k] ?? "";
  const currentYear = today.slice(0, 4);
  const week = readYear(currentYear, today, read).week();
  const yearlyNotebooks = plannerYears(yearly).map((year): Notebook => {
    const { scenes, goals, habits, summary } = readYear(year, today, read);
    const href = `/anual/${year}`;
    const inUse = isYearInUse(yearly, year);
    const tracked = habits.length + readRecords(yearly, year).length;
    const diaryDays = countDiaryDays(yearly, year);
    return {
      href, name: yearlyName(year), cover: <YearlyCover year={year} />, pattern: "interior", inUse,
      summary: inUse
        ? sentence([
            plural(scenes.length, "cena no board", "cenas no board"), plural(goals.length, "meta", "metas"),
            ...(tracked ? [plural(tracked, "hábito ou registro", "hábitos ou registros")] : []),
            ...(diaryDays ? [plural(diaryDays, "dia no diário", "dias no diário")] : []),
          ])
        : "Vision board, metas e plano de ação para acompanhar o ano.",
      done: goals.length ? goals.reduce((t, m) => t + summary(m).done, 0) / goals.length : undefined,
      shortcuts: [["Vision board", `${href}/visao`], ["Metas", `${href}/metas`], ["Rotina", `${href}/semana`], ["Diário", `${href}/diario`]],
    };
  });

  const readingNotebook = (id: NotebookId, pattern: string): Notebook => {
    const { name, themes } = readingNotebooks[id];
    const keys = themes.flatMap((t) => readKeys(id, t));
    const done = keys.filter((k) => reading[k]).length;
    const inUse = Object.keys(reading).some((k) => k.startsWith(`${id}.`));
    return {
      href: `/literario/${id}`, name, cover: <Cover notebook={id} />, pattern, inUse, shortcuts: [],
      summary: inUse ? `${done} de ${keys.length} livros lidos.` : "Livros indicados por tema, com espaço para notas.",
      done: inUse ? done / keys.length : undefined,
    };
  };
  const shelf = readings(reading);
  const shelfRead = shelf.filter((b) => b.read).length;
  const shelfNotebook: Notebook = {
    href: "/literario/leituras", name: READINGS_NAME, cover: <ReadingsCover />, pattern: "estudos", inUse: shelf.length > 0, shortcuts: [],
    summary: shelf.length ? `${plural(shelfRead, "livro lido", "livros lidos")}, ${shelf.length - shelfRead} para ler.` : "Os livros que você leu e os que quer ler, com notas de cada um.",
  };

  const notebooks = [
    ...yearlyNotebooks,
    shelfNotebook,
    readingNotebook("latino", "trabalho"),
    readingNotebook("leste", "saude"),
    readingNotebook("curadoria", "afetos"),
  ];
  const inUse = notebooks.filter((c) => c.inUse);
  const unused = notebooks.filter((c) => !c.inUse);

  return (
    <div className="home">
      <main className="dashboard">
        <h1>Meus planners</h1>
        {week.total > 0 && (
          <section className="this-week" style={areaColors("interior")} aria-labelledby="this-week">
            <div>
              <h2 id="this-week">Esta semana</h2>
              <p>{week.done === week.total ? `Tudo marcado: ${week.total} de ${week.total}.` : `${week.done} de ${week.total} marcados.`}</p>
            </div>
            <ProgressBar done={week.done / week.total} expected={0} label="Progresso da semana" />
            <Link className="button solid" href={`/anual/${currentYear}/semana`}>Marcar a semana</Link>
          </section>
        )}
        <PlannerStore planner="anual"><TodayMood /></PlannerStore>
        {inUse.length > 0 && (
          <section>
            <h2>Em uso</h2>
            <ul className="notebooks-in-use">
              {inUse.map((c) => (
                <li key={c.href} style={areaColors(c.pattern)}>
                  <Link href={c.href} aria-hidden="true" tabIndex={-1}>{c.cover}</Link>
                  <div>
                    <h3><Link href={c.href}>{c.name}</Link></h3>
                    <p>{c.summary}</p>
                    {c.done !== undefined && <ProgressBar done={c.done} expected={0} label={`Progresso: ${c.name}`} />}
                    {c.shortcuts.length > 0 && <nav aria-label={`Atalhos: ${c.name}`}>{c.shortcuts.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {unused.length > 0 && (
          <section>
            <h2>{inUse.length ? "Abrir outro" : "Escolha por onde começar"}</h2>
            <ul className="notebooks-new">
              {unused.map((c) => <li key={c.href}><Link href={c.href}><div aria-hidden="true">{c.cover}</div><strong>{c.name}</strong><span>{c.summary}</span></Link></li>)}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
