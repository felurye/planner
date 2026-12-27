"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Tile } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export function BoardLayout({ children }: { children: React.ReactNode }) {
  const { year } = useYear();
  const areas = useYearData((d) => d.areas.map((a) => ({ ...a, n: d.scenes.filter((v) => v.area.id === a.id).length })));
  const pathname = usePathname();
  const id = useSearchParams().get("id");
  const current = id ? `${pathname}?id=${id}` : pathname;
  const base = `/anual/${year}/visao`;
  const currentPage = (href: string) => (current === href ? ("page" as const) : undefined);

  return (
    <section className="page grid-paper">
      <header className="board-header">
        <h1>Vision board</h1>
        <nav aria-label="Ver o board">
          <Link className="button" href={base} aria-current={currentPage(base)}>Board inteiro</Link>
          <Link className="button" href={`${base}/areas`} aria-current={currentPage(`${base}/areas`)}>Escolher áreas</Link>
        </nav>
      </header>
      <nav aria-label="Áreas do ano">
        <ul className="areas">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`${base}/area?id=${a.id}`} aria-current={currentPage(`${base}/area?id=${a.id}`)}>
                <Tile pattern={a.pattern} />
                <span>{a.name}</span>
                <small>{a.n === 0 ? "vazia" : a.n === 1 ? "1 cena" : `${a.n} cenas`}</small>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </section>
  );
}
