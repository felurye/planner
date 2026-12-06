"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";
import { save } from "@/app/actions";

type Status = "salvo" | "salvando" | "erro";
type Store = { get: (k: string) => string; set: (k: string, v: string, now?: boolean) => void; status: Status; error?: string };

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = use(Ctx);
  if (!s) throw new Error("useStore precisa de <PlannerStore>");
  return s;
}

export function PlannerStore({ planner, initial, children }: { planner: string; initial: Record<string, string>; children: ReactNode }) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState<Status>("salvo");
  const [error, setError] = useState<string>();
  const pending = useRef(new Map<string, { value: string; timer: ReturnType<typeof setTimeout> }>());

  const flush = (k: string) => {
    const p = pending.current.get(k);
    if (!p) return;
    clearTimeout(p.timer);
    pending.current.delete(k);
    save(planner, k, p.value).then(
      () => pending.current.size === 0 && setStatus("salvo"),
      (e: Error) => { setStatus("erro"); setError(e.message); },
    );
  };

  // Não perder o que foi digitado nos últimos instantes antes de sair da página.
  useEffect(() => {
    const flushAll = () => [...pending.current.keys()].forEach(flush);
    window.addEventListener("pagehide", flushAll);
    return () => { window.removeEventListener("pagehide", flushAll); flushAll(); };
    // flush só usa refs e setters estáveis; registrar uma vez basta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const store: Store = {
    get: (k) => values[k] ?? "",
    set: (k, v, now) => {
      setValues((old) => ({ ...old, [k]: v }));
      setStatus("salvando");
      const prev = pending.current.get(k);
      if (prev) clearTimeout(prev.timer);
      pending.current.set(k, { value: v, timer: setTimeout(() => flush(k), now ? 0 : 700) });
    },
    status,
    error,
  };

  return <Ctx value={store}>{children}</Ctx>;
}

export function SaveStatus() {
  const { status, error } = useStore();
  const label = status === "salvo" ? "Tudo salvo" : status === "salvando" ? "Salvando…" : `Erro ao salvar: ${error}`;
  return <p className={`save-status save-${status}`} role="status">{label}</p>;
}
