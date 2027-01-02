"use client";

import Link from "next/link";
import { Area, Line } from "@/components/fields";
import { YearTurn } from "@/components/year-turn";
import { YearlyCover } from "@/planners/anual/areas";
import { useYear, useYearData } from "@/planners/anual/use-year";

export default function Opening() {
  const { year } = useYear();
  const { sceneCount, goals } = useYearData((d) => ({ sceneCount: d.scenes.length, goals: d.goals.length }));
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  return (
    <div className="spread">
      <section className="page page-center">
        <YearlyCover year={year} />
      </section>
      <section className="page grid-paper opening">
        <h1>Abertura do ano</h1>
        <YearTurn />
        <label className="word">
          <span className="label">Minha palavra de {year}</span>
          <Line k={`${year}.palavra`} label={`Minha palavra de ${year}`} />
        </label>
        <div>
          <span className="label">Em dezembro, quero me sentir</span>
          <Area k={`${year}.intencao`} label="Em dezembro, quero me sentir" rows={3} />
        </div>
        <div>
          <span className="label">O que deixo para trás</span>
          <Area k={`${year}.deixar`} label="O que deixo para trás" rows={3} />
        </div>
        <ol className="toc">
          <li><span className="num">1</span><Link href={`/anual/${year}/visao`}>Imagine no vision board</Link><span>{plural(sceneCount, "cena", "cenas")}</span></li>
          <li><span className="num">2</span><Link href={`/anual/${year}/metas`}>Transforme em metas e passos</Link><span>{plural(goals, "meta", "metas")}</span></li>
          <li><span className="num">3</span><Link href={`/anual/${year}/semana`}>Marque a rotina</Link></li>
          <li><span className="num">4</span><Link href={`/anual/${year}/diario`}>Conte como foi o dia</Link></li>
          <li><span className="num">5</span><Link href={`/anual/${year}/panorama`}>Veja o ano em panorama</Link></li>
        </ol>
      </section>
    </div>
  );
}
