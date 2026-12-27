"use client";

import { useSelection } from "./store";

/** Quantos livros de um tema já foram lidos. */
export function ReadCount({ prefix, total }: { prefix: string; total: number }) {
  const readCount = useSelection((v) => Object.keys(v).filter((k) => k.startsWith(`${prefix}.lido.`)).length);
  return <span className="count">{readCount ? `${readCount} de ${total} lidos` : `${total} livros`}</span>;
}
