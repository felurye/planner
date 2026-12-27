import Link from "next/link";
import type { ReactNode } from "react";
import { YearlyCover } from "@/planners/anual/areas";
import { plannerYears } from "@/planners/anual/year-turn";
import { Logo } from "./logo";

/** A capa do planner anual ao lado do que falta para abrir o planner. */
export function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="gate">
      <div className="gate-cover" aria-hidden="true"><YearlyCover year={plannerYears({})[0]} /></div>
      <main>
        <Link className="gate-brand" href="/"><Logo /></Link>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
