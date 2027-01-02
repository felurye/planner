"use client";

import { createContext, use, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Vault } from "@/lib/vault";
import { useSession } from "./vault";

type Values = Record<string, string>;
type Store = ReturnType<typeof createPlannerStore>;

/** Os campos de um planner, vistos a partir da pasta aberta. */
const createPlannerStore = (planner: string, vault: Vault, scheduleSave: (delay: number) => void) => ({
  vault,
  subscribe: vault.subscribe,
  values: (): Values => vault.values(planner),
  /** Valor de agora, sem assinar mudanças: use em eventos. Para mostrar na tela, use useField ou useSelection. */
  get: (k: string) => vault.values(planner)[k] ?? "",
  /** `value` pode ser função do valor mais recente, para quem grava depois de um await. */
  set: (k: string, value: string | ((current: string) => string), now?: boolean) => {
    vault.set(planner, k, typeof value === "function" ? value(vault.values(planner)[k] ?? "") : value);
    scheduleSave(now ? 0 : 700);
  },
  /** Vários campos de uma vez, com um só aviso às telas. */
  setAll: (entries: [string, string][]) => { vault.setAll(planner, entries); scheduleSave(0); },
});

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = use(Ctx);
  if (!s) throw new Error("useStore precisa de <PlannerStore>");
  return s;
}

/** Um campo: só re-renderiza quando ele muda. */
export function useField(k: string) {
  const s = useStore();
  const read = () => s.get(k);
  return useSyncExternalStore(s.subscribe, read, read);
}

/** Um recorte do planner: só re-renderiza quando o resultado (comparado como JSON) muda. */
export function useSelection<T>(select: (values: Values) => T): T {
  const s = useStore();
  const [memoize] = useState(() => createMemo<T>());
  const read = () => memoize(s.values(), select);
  return useSyncExternalStore(s.subscribe, read, read);
}

function createMemo<T>() {
  let last: { values: Values; select: unknown; json: string; result: T } | undefined;
  return (values: Values, select: (v: Values) => T): T => {
    if (last?.values === values && last.select === select) return last.result;
    const next = select(values);
    const json = JSON.stringify(next);
    last = { values, select, json, result: last && last.json === json ? last.result : next };
    return last.result;
  };
}

export function PlannerStore({ planner, children }: { planner: string; children: ReactNode }) {
  const { vault, scheduleSave } = useSession();
  const store = useMemo(() => createPlannerStore(planner, vault, scheduleSave), [planner, vault, scheduleSave]);
  return <Ctx value={store}>{children}</Ctx>;
}
