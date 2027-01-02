"use client";

import { useParams } from "next/navigation";
import { useSyncExternalStore } from "react";
import { notify, focusNeighbor } from "@/components/notice";
import { useSelection, useStore } from "@/components/store";
import { readYear } from "./year";
import { isoLocal, clampToYear } from "./plan";
import { splitIds } from "./year-turn";

const readToday = () => isoLocal(new Date());
const watchToday = (o: () => void) => {
  const timer = setInterval(o, 60_000);
  document.addEventListener("visibilitychange", o);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", o); };
};
/** O dia de hoje, que muda sozinho se a página ficar aberta até depois da meia-noite. */
export const useToday = () => useSyncExternalStore(watchToday, readToday, readToday);

/** O ano aberto e as formas de gravar nele. Não assina mudanças: para mostrar dados, use useYearData. */
// shortcut: duas abas abertas adicionando itens ao mesmo tempo, vale a última lista salva; passar a linhas no banco se houver uso simultâneo.
export function useYear() {
  const { year } = useParams<{ year: string }>();
  const { get, set, setAll, values, vault } = useStore();
  const today = useToday();

  const addItem = (list: string, prefix: string, fields: Record<string, string>) => {
    const id = Date.now().toString(36);
    for (const [c, v] of Object.entries(fields)) if (v) set(`${year}.${prefix}.${id}.${c}`, v, true);
    set(`${year}.${list}`, (l) => [...splitIds(l), id].join(","), true);
    return id;
  };
  /** Apaga da pasta o item, com a foto e os passos que tiver, leva o foco ao vizinho e oferece desfazer. `undo` faz algo a mais ao desfazer. */
  const removeItem = (list: string, prefix: string, id: string, text: string, undo?: () => void) => {
    const own = `${year}.${prefix}.${id}.`;
    const image = get(`${own}imagem`);
    const prefixes = [own, ...splitIds(get(`${own}acoes`)).map((a) => `${year}.acao.${a}.`)];
    const fields = Object.entries(values()).filter(([k]) => prefixes.some((p) => k.startsWith(p)));
    const position = splitIds(get(`${year}.${list}`)).indexOf(id);
    focusNeighbor(`[data-item="${id}"]`);
    set(`${year}.${list}`, (l) => splitIds(l).filter((i) => i !== id).join(","), true);
    setAll(fields.map(([k]) => [k, ""]));
    if (image) vault.deletePhoto(image);
    notify(text, {
      undo: () => {
        if (image) vault.restorePhoto(image);
        setAll(fields);
        set(`${year}.${list}`, (l) => { const p = splitIds(l); if (!p.includes(id)) p.splice(position, 0, id); return p.join(","); }, true);
        undo?.();
      },
    });
  };

  return {
    year, today, set, addItem, removeItem,
    removeScene: (id: string) => removeItem("visao.ids", "visao", id, "Cena removida do board."),
    replacePhoto: (id: string, image: string) => {
      const oldPhoto = get(`${year}.visao.${id}.imagem`);
      set(`${year}.visao.${id}.imagem`, image, true);
      set(`${year}.visao.${id}.foco`, "", true);
      if (oldPhoto) vault.deletePhoto(oldPhoto);
    },
    /** Põe ou tira a área do ano. Lista vazia no banco quer dizer "as sugeridas". */
    toggleArea: (id: string, active: boolean) => {
      const others = readYear(year, today, get).areas.map((a) => a.id).filter((a) => a !== id);
      set(`${year}.areas`, (active ? [...others, id] : others).join(","), true);
    },
    /** Hoje, ou a ponta do ano mais próxima quando se planeja outro ano. */
    referenceDay: clampToYear(today, year),
  };
}

/** Só o que a tela mostra: escolha o mínimo, porque ela re-renderiza quando esse recorte muda. */
export function useYearData<T>(select: (d: ReturnType<typeof readYear>) => T): T {
  const { year } = useParams<{ year: string }>();
  const today = useToday();
  return useSelection((values) => select(readYear(year, today, (k) => values[k] ?? "")));
}
