"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { notify, focusNeighbor } from "@/components/notice";
import { useSelection, useStore } from "@/components/store";
import { readYear } from "./year";
import { isoLocal, clampToYear } from "./plan";
import { splitIds } from "./year-turn";

/** O ano aberto e as formas de gravar nele. Não assina mudanças: para mostrar dados, use useYearData. */
// shortcut: duas abas abertas adicionando itens ao mesmo tempo, vale a última lista salva; passar a linhas no banco se houver uso simultâneo.
// shortcut: remover tira o item da lista e deixa os campos dele no banco; limpar por prefixo se o volume incomodar.
export function useYear() {
  const { year } = useParams<{ year: string }>();
  const { get, set, vault } = useStore();
  const [today] = useState(() => isoLocal(new Date()));

  const addItem = (list: string, prefix: string, fields: Record<string, string>) => {
    const id = Date.now().toString(36);
    for (const [c, v] of Object.entries(fields)) if (v) set(`${year}.${prefix}.${id}.${c}`, v, true);
    set(`${year}.${list}`, (l) => [...splitIds(l), id].join(","), true);
    return id;
  };
  /** Tira da lista, leva o foco ao vizinho e oferece desfazer. `extras` faz algo a mais junto com cada caminho. */
  const removeItem = (list: string, id: string, text: string, extras: { undo?: () => void; onDismiss?: () => void } = {}) => {
    const position = splitIds(get(`${year}.${list}`)).indexOf(id);
    focusNeighbor(`[data-item="${id}"]`);
    set(`${year}.${list}`, (l) => splitIds(l).filter((i) => i !== id).join(","), true);
    notify(text, {
      onDismiss: extras.onDismiss,
      undo: () => {
        set(`${year}.${list}`, (l) => { const p = splitIds(l); if (!p.includes(id)) p.splice(position, 0, id); return p.join(","); }, true);
        extras.undo?.();
      },
    });
  };

  return {
    year, today, set, addItem, removeItem,
    /** A foto só é apagada quando não dá mais para desfazer. */
    removeScene: (id: string) => {
      const image = get(`${year}.visao.${id}.imagem`);
      removeItem("visao.ids", id, "Cena removida do board.", { onDismiss: image ? () => vault.deletePhoto(image) : undefined });
    },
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
  const [today] = useState(() => isoLocal(new Date()));
  return useSelection((values) => select(readYear(year, today, (k) => values[k] ?? "")));
}
