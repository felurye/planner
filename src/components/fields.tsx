"use client";

import { memo } from "react";
import { useCampo, useStore } from "./store";

export const Check = memo(function Check({ k, label, children }: { k: string; label: string; children?: React.ReactNode }) {
  const { set } = useStore();
  const checked = useCampo(k) === "1";
  return (
    <label className="check">
      {children}
      <input type="checkbox" checked={checked} onChange={(e) => set(k, e.target.checked ? "1" : "", true)} aria-label={label} />
      <span className="box" aria-hidden="true" />
    </label>
  );
});

export const Line = memo(function Line({ k, label, placeholder, type = "text", maxLength = 500 }: { k: string; label: string; placeholder?: string; type?: string; maxLength?: number }) {
  const { set } = useStore();
  return <input className="line" type={type} aria-label={label} placeholder={placeholder} value={useCampo(k)} maxLength={maxLength} onChange={(e) => set(k, e.target.value)} />;
});

export const Area = memo(function Area({ k, label, rows = 6, placeholder, maxLength = 20000, className = "area" }: { k: string; label: string; rows?: number; placeholder?: string; maxLength?: number; className?: string }) {
  const { set } = useStore();
  return <textarea className={className} aria-label={label} rows={rows} placeholder={placeholder} value={useCampo(k)} maxLength={maxLength} onChange={(e) => set(k, e.target.value)} />;
});

export function Escolha({ k, label, children }: { k: string; label: string; children: React.ReactNode }) {
  const { set } = useStore();
  return <select className="escolha" aria-label={label} value={useCampo(k)} onChange={(e) => set(k, e.target.value, true)}>{children}</select>;
}
