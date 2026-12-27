import { Suspense } from "react";
import { OpenPlanner } from "@/components/vault";
import "./anual/anual.css";
import "./app.css";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <Suspense fallback={<p className="loading">Abrindo o planner…</p>}><OpenPlanner>{children}</OpenPlanner></Suspense>;
}
