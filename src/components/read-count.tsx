"use client";

import { useSelection } from "./store";

/** Quantos livros de um tema já foram lidos. */
export function ReadCount({ keys }: { keys: string[] }) {
  const readCount = useSelection((v) => keys.filter((k) => v[k]).length);
  return <span className="count">{readCount ? `${readCount} de ${keys.length} lidos` : `${keys.length} livros`}</span>;
}
