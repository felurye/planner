import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { loadEntries } from "@/lib/entries";
import { PlannerStore, SaveStatus } from "@/components/store";

export const metadata = { title: "Planner literário" };
// Tudo aqui depende da sessão (lida dentro do <Suspense>); não há shell instantâneo a validar.
export const instant = false;

export default function LiterarioLayout({ children }: LayoutProps<"/literario">) {
  return (
    <Suspense fallback={<p className="loading">Abrindo o planner…</p>}>
      <Dados>{children}</Dados>
    </Suspense>
  );
}

async function Dados({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <PlannerStore planner="literario" initial={loadEntries(user.id, "literario")}>
      <SaveStatus />
      {children}
    </PlannerStore>
  );
}
