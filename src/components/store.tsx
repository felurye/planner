"use client";

import { createContext, use, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { save } from "@/app/actions";

type Valores = Record<string, string>;
type Estado = { status: "salvo" | "salvando" | "erro"; error?: string };
type Store = ReturnType<typeof criarStore>;

/** Guarda os campos fora do React: digitar em um campo só atualiza quem mostra aquele campo. */
function criarStore(planner: string, inicial: Valores) {
  let valores = inicial;
  let estado: Estado = { status: "salvo" };
  const ouvintes = new Set<() => void>();
  const pendentes = new Map<string, { value: string; timer: ReturnType<typeof setTimeout> }>();

  const avisar = () => ouvintes.forEach((o) => o());
  const mudarEstado = (novo: Estado) => {
    if (novo.status === estado.status && novo.error === estado.error) return;
    estado = novo;
    avisar();
  };
  const flush = (k: string) => {
    const p = pendentes.get(k);
    if (!p) return;
    clearTimeout(p.timer);
    pendentes.delete(k);
    save(planner, k, p.value).then(
      () => { if (pendentes.size === 0) mudarEstado({ status: "salvo" }); },
      (e: Error) => mudarEstado({ status: "erro", error: e.message }),
    );
  };

  return {
    assinar: (ouvinte: () => void) => {
      ouvintes.add(ouvinte);
      return () => { ouvintes.delete(ouvinte); };
    },
    valores: () => valores,
    estado: () => estado,
    /** Valor de agora, sem assinar mudanças: use em eventos. Para mostrar na tela, use useCampo ou useSelecao. */
    get: (k: string) => valores[k] ?? "",
    /** `valor` pode ser função do valor mais recente, para quem grava depois de um await. */
    set: (k: string, valor: string | ((atual: string) => string), now?: boolean) => {
      const v = typeof valor === "function" ? valor(valores[k] ?? "") : valor;
      valores = { ...valores, [k]: v };
      const antes = pendentes.get(k);
      if (antes) clearTimeout(antes.timer);
      pendentes.set(k, { value: v, timer: setTimeout(() => flush(k), now ? 0 : 700) });
      estado = { status: "salvando" };
      avisar();
    },
    flushAll: () => [...pendentes.keys()].forEach(flush),
  };
}

const Ctx = createContext<Store | null>(null);

export function useStore() {
  const s = use(Ctx);
  if (!s) throw new Error("useStore precisa de <PlannerStore>");
  return s;
}

/** Um campo: só re-renderiza quando ele muda. */
export function useCampo(k: string) {
  const s = useStore();
  const ler = () => s.get(k);
  return useSyncExternalStore(s.assinar, ler, ler);
}

/** Um recorte do planner: só re-renderiza quando o resultado (comparado como JSON) muda. */
export function useSelecao<T>(selecionar: (valores: Valores) => T): T {
  const s = useStore();
  const [lembrar] = useState(() => criarMemoria<T>());
  const ler = () => lembrar(s.valores(), selecionar);
  return useSyncExternalStore(s.assinar, ler, ler);
}

function criarMemoria<T>() {
  let ultimo: { valores: Valores; selecionar: unknown; json: string; resultado: T } | undefined;
  return (valores: Valores, selecionar: (v: Valores) => T): T => {
    if (ultimo?.valores === valores && ultimo.selecionar === selecionar) return ultimo.resultado;
    const novo = selecionar(valores);
    const json = JSON.stringify(novo);
    ultimo = { valores, selecionar, json, resultado: ultimo?.json === json ? ultimo.resultado : novo };
    return ultimo.resultado;
  };
}

export function PlannerStore({ planner, initial, children }: { planner: string; initial: Valores; children: ReactNode }) {
  const [store] = useState(() => criarStore(planner, initial));

  // Não perder o que foi digitado nos últimos instantes antes de sair da página.
  useEffect(() => {
    window.addEventListener("pagehide", store.flushAll);
    return () => { window.removeEventListener("pagehide", store.flushAll); store.flushAll(); };
  }, [store]);

  return <Ctx value={store}>{children}</Ctx>;
}

export function SaveStatus() {
  const s = useStore();
  const { status, error } = useSyncExternalStore(s.assinar, s.estado, s.estado);
  const label = status === "salvo" ? "Tudo salvo" : status === "salvando" ? "Salvando…" : `Erro ao salvar: ${error}`;
  return <p className={`save-status save-${status}`} role="status">{label}</p>;
}
