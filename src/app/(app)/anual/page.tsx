import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { loadEntries } from "@/lib/entries";
import { anosDoPlanner } from "@/planners/anual/ano";
import { CapaAnual } from "@/planners/anual/areas";

// A espera real é a sessão, já em <Suspense> no layout.
export const instant = false;

export default async function Anual() {
  const user = await requireUser();
  const anos = anosDoPlanner(loadEntries(user.id, "anual"));

  return (
    <main className="cadernos">
      <h1>Planner anual</h1>
      <p>Escolha um ano.</p>
      <div className="cadernos-grid">
        {anos.map((ano) => (
          <Link key={ano} href={`/anual/${ano}`} aria-label={`Almanaque ${ano}`}>
            <CapaAnual ano={ano} />
          </Link>
        ))}
      </div>
    </main>
  );
}
