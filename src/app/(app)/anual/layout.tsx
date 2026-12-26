import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { loadEntries } from "@/lib/entries";
import { PlannerStore, SaveStatus } from "@/components/store";
import "./anual.css";

export const metadata = { title: "Planner anual" };
// Tudo aqui depende da sessão (lida dentro do <Suspense>); não há shell instantâneo a validar.
export const instant = false;

export default function AnualLayout({ children }: LayoutProps<"/anual">) {
  return (
    <Suspense fallback={<p className="loading">Abrindo o planner…</p>}>
      <Dados>{children}</Dados>
    </Suspense>
  );
}

async function Dados({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <PlannerStore planner="anual" initial={loadEntries(user.id, "anual")}>
      <SaveStatus />
      {children}
    </PlannerStore>
  );
}
