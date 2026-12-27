type Status = "saved" | "saving" | "error";
type Item = { value: string; timer?: ReturnType<typeof setTimeout>; sending?: boolean; failures: number };

/** Fila de gravação: o campo só sai dela quando a gravação termina; se falhar, tenta de novo até conseguir. */
export function createQueue(save: (k: string, value: string) => Promise<unknown>, onStatusChange: () => void, retryDelay = (failures: number) => Math.min(30_000, 1000 * 2 ** failures)) {
  const items = new Map<string, Item>();
  let status: Status = "saved";
  let cause = ""; // nome do último erro, enquanto houver erro

  let lastError = "";

  const updateStatus = () => {
    const all = [...items.values()];
    const next: Status = all.length === 0 ? "saved" : all.some((i) => i.failures > 0) ? "error" : "saving";
    const nextCause = next === "error" ? lastError : "";
    if (next === status && nextCause === cause) return;
    status = next;
    cause = nextCause;
    onStatusChange();
  };
  const send = (k: string) => {
    const item = items.get(k);
    if (!item || item.sending) return;
    clearTimeout(item.timer);
    item.sending = true;
    save(k, item.value).then(
      () => { if (items.get(k) === item) items.delete(k); },
      (e) => {
        lastError = e instanceof Error || e instanceof DOMException ? e.name : "Error";
        item.sending = false;
        item.failures++;
        // Se o campo mudou durante o envio, o valor novo já tem a própria vez na fila.
        if (items.get(k) === item) item.timer = setTimeout(() => send(k), retryDelay(item.failures));
      },
    ).then(updateStatus);
  };

  return {
    status: () => status,
    cause: () => cause,
    put: (k: string, value: string, delay: number) => {
      const before = items.get(k);
      clearTimeout(before?.timer);
      items.set(k, { value, failures: before?.failures ?? 0, timer: setTimeout(() => send(k), delay) });
      updateStatus();
    },
    flush: () => [...items.keys()].forEach(send),
  };
}
