"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type Notice = { text: string; undo?: () => void; onDismiss?: () => void };

let current: Notice | undefined;
const listeners = new Set<() => void>();
const replaceNotice = (next?: Notice, undone = false) => {
  const before = current;
  current = next;
  if (!undone) before?.onDismiss?.();
  listeners.forEach((o) => o());
};

/** Mostra o que acabou de acontecer. `onDismiss` faz o que não tem volta, e só roda se a pessoa não desfizer. */
export const notify = (text: string, options: Omit<Notice, "text"> = {}) => replaceNotice({ text, ...options });

const subscribe = (o: () => void) => { listeners.add(o); return () => { listeners.delete(o); }; };

/** Foca um título que não recebe foco sozinho. */
const focusTitle = () => {
  const h1 = document.querySelector<HTMLElement>(".content h1");
  h1?.setAttribute("tabindex", "-1");
  h1?.focus({ preventScroll: true });
};

/** Chame antes de remover um item de lista: depois da remoção, o foco vai para o vizinho, ou para o título. */
export function focusNeighbor(selector: string) {
  const li = document.querySelector(selector)?.closest("li");
  const target = [li?.nextElementSibling, li?.previousElementSibling].map((v) => v?.querySelector<HTMLElement>("button, a, input, textarea")).find(Boolean);
  setTimeout(() => (target?.isConnected ? target.focus() : focusTitle()));
}

export function Notices() {
  const notice = useSyncExternalStore(subscribe, () => current, () => undefined);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!notice || paused) return;
    const timer = setTimeout(() => replaceNotice(), 10_000);
    return () => clearTimeout(timer);
  }, [notice, paused]);
  useEffect(() => {
    // shortcut: fechar a aba com o aviso aberto pode deixar uma foto sem uso na pasta; varrer as órfãs se isso pesar.
    const dismiss = () => replaceNotice();
    window.addEventListener("pagehide", dismiss);
    return () => window.removeEventListener("pagehide", dismiss);
  }, []);

  return (
    <div className="notices" role="status" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {notice && (
        <p>
          {notice.text}
          {notice.undo && <button type="button" onClick={() => { const { undo } = notice; replaceNotice(undefined, true); setPaused(false); undo?.(); focusTitle(); }}>Desfazer</button>}
        </p>
      )}
    </div>
  );
}
