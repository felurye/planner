"use client";

import { useStore } from "./store";

export function Check({ k, label, children }: { k: string; label: string; children?: React.ReactNode }) {
  const { get, set } = useStore();
  const checked = get(k) === "1";
  return (
    <label className="check">
      {children}
      <input type="checkbox" checked={checked} onChange={(e) => set(k, e.target.checked ? "1" : "", true)} aria-label={label} />
      <span className="box" aria-hidden="true" />
    </label>
  );
}

export function Line({ k, label, placeholder, type = "text" }: { k: string; label: string; placeholder?: string; type?: string }) {
  const { get, set } = useStore();
  return <input className="line" type={type} aria-label={label} placeholder={placeholder} value={get(k)} maxLength={500} onChange={(e) => set(k, e.target.value)} />;
}

export function Area({ k, label, rows = 6 }: { k: string; label: string; rows?: number }) {
  const { get, set } = useStore();
  return <textarea className="area" aria-label={label} rows={rows} value={get(k)} maxLength={20000} onChange={(e) => set(k, e.target.value)} />;
}

export function Stars({ k, label }: { k: string; label: string }) {
  const { get, set } = useStore();
  const n = Number(get(k) || 0);
  return (
    <div className="stars" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" aria-label={`${i} de 5`} aria-pressed={i <= n} onClick={() => set(k, i === n ? "" : String(i), true)}>
          {i <= n ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}
