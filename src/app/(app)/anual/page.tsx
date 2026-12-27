"use client";

import Link from "next/link";
import { useValues } from "@/components/vault";
import { plannerYears } from "@/planners/anual/year-turn";
import { YearlyCover } from "@/planners/anual/areas";
import { yearlyName } from "@/planners/anual/plan";

export default function YearlyPlanner() {
  const years = plannerYears(useValues("anual"));

  return (
    <main className="notebooks">
      <h1>Planner anual</h1>
      <p>Escolha um ano.</p>
      <div className="notebooks-grid">
        {years.map((year) => (
          <Link key={year} href={`/anual/${year}`} aria-label={yearlyName(year)}>
            <YearlyCover year={year} />
          </Link>
        ))}
      </div>
    </main>
  );
}
