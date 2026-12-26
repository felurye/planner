import { Suspense } from "react";
import { Lateral } from "@/components/lateral";
import { requireUser } from "@/lib/auth";
import { loadEntries } from "@/lib/entries";
import { anosDoPlanner } from "@/planners/anual/ano";
import "./app.css";

// Tudo aqui depende da sessão (lida dentro do <Suspense>); não há shell instantâneo a validar.
export const instant = false;

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="app">
      <Suspense fallback={null}><Navegacao /></Suspense>
      <div className="conteudo">{children}</div>
    </div>
  );
}

async function Navegacao() {
  const user = await requireUser();
  return <Lateral nome={user.name} anos={anosDoPlanner(loadEntries(user.id, "anual"))} />;
}
