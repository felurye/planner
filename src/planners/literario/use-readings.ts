"use client";

import { focusNeighbor, notify } from "@/components/notice";
import { useStore } from "@/components/store";
import { findReading, properName, readKey, readingKey, sameBook, type Reading } from ".";

/** As formas de mudar a estante. Não assina mudanças: para mostrar dados, use useSelection com readings(). */
export function useReadings() {
  const { get, set, values, vault } = useStore();
  const nameOf = (b: { title: string }) => `“${b.title || "Livro sem título"}”`;

  // Fica na estante mesmo ao desmarcar: senão, o livro de um caderno sumiria daqui.
  const setRead = (id: string, read: boolean) => {
    set(readingKey(id, "estante"), "1", true);
    set(readKey(id), read ? "1" : "", true);
  };

  return {
    setRead,
    /** Na lista, o livro muda de seção: leva o foco ao vizinho e avisa para onde ele foi. */
    moveTo: (b: Reading, read: boolean) => {
      focusNeighbor(`[data-item="${b.id}"]`);
      setRead(b.id, read);
      notify(`${nameOf(b)} foi para ${read ? "Já li" : "Quero ler"}.`, { undo: () => setRead(b.id, !read) });
    },
    add: (title: string, author: string, read: boolean) => {
      const existing = sameBook(values(), title, author);
      const before = existing && findReading(values(), existing.id);
      if (existing && (before?.read || (!read && get(readingKey(existing.id, "estante"))))) return notify(`${nameOf(existing)} já está em ${before?.read ? "Já li" : "Quero ler"}.`);
      const id = existing?.id ?? Date.now().toString(36);
      if (!existing) {
        set(readingKey(id, "titulo"), title, true);
        set(readingKey(id, "autor"), properName(author), true);
      }
      setRead(id, read);
      notify(`${nameOf(existing ?? { title })} foi para ${read ? "Já li" : "Quero ler"}.`);
    },
    /** Apaga tudo o que foi escrito sobre o livro; a capa também sai da pasta. */
    remove: (b: Reading) => {
      const fields = Object.entries(values()).filter(([k]) => k === readKey(b.id) || k.startsWith(`leituras.${b.id}.`));
      for (const [k] of fields) set(k, "", true);
      if (b.cover) vault.deletePhoto(b.cover);
      notify(`${nameOf(b)} saiu das suas leituras${b.origin && b.read ? " e foi desmarcado no caderno" : ""}.`, {
        undo: () => {
          if (b.cover) vault.restorePhoto(b.cover);
          for (const [k, v] of fields) set(k, v, true);
        },
      });
    },
    replaceCover: (id: string, cover: string) => {
      const old = get(readingKey(id, "capa"));
      set(readingKey(id, "capa"), cover, true);
      if (old) vault.deletePhoto(old);
    },
    removeCover: (b: Reading) => {
      focusNeighbor(".book-side"); // o botão some junto com a capa
      set(readingKey(b.id, "capa"), "", true);
      vault.deletePhoto(b.cover);
      notify(`Capa de ${nameOf(b)} removida.`, { undo: () => {
        vault.restorePhoto(b.cover);
        set(readingKey(b.id, "capa"), b.cover, true);
      } });
    },
  };
}
