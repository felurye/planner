"use client";

import Link from "next/link";
import { addTransitionType, ViewTransition, type ReactNode } from "react";

const FORWARD = "turn-forward";
const BACK = "turn-back";

/** Chame dentro de startTransition para virar a folha numa mudança de estado. */
export const turnPage = (back: boolean) => addTransitionType(back ? BACK : FORWARD);

/**
 * Uma página que vira. `left` e `right` formam o caderno aberto e giram na dobra; `single` vira inteira;
 * `stack` é o caderno todo, que vira como uma folha só quando a tela é estreita e as páginas ficam empilhadas.
 * Só anima com FORWARD ou BACK; o movimento está em globals.css.
 */
export function Page({ side, children }: { side: "left" | "right" | "single" | "stack"; children: ReactNode }) {
  const classes = { [FORWARD]: `turning-page ${side} forward`, [BACK]: `turning-page ${side} back`, default: "none" };
  return <ViewTransition name={`page-${side}`} share={classes} update={classes} default="none">{children}</ViewTransition>;
}

/** Link que vira a página. Guarda a rolagem para a folha girar de onde a pessoa estava lendo. */
export function TurnLink({ href, back = false, children }: { href: string; back?: boolean; children: ReactNode }) {
  return (
    <Link href={href} transitionTypes={[back ? BACK : FORWARD]} onClick={() => document.documentElement.style.setProperty("--scroll", `${scrollY}px`)}>
      {children}
    </Link>
  );
}
