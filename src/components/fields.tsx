"use client";

import { memo } from "react";
import { useField, useStore } from "./store";

export const Check = memo(function Check({ k, label, children, onToggle }: { k: string; label: string; children?: React.ReactNode; onToggle?: (checked: boolean) => void }) {
  const { set } = useStore();
  const checked = useField(k) === "1";
  return (
    <label className="check">
      {children}
      <input type="checkbox" checked={checked} onChange={(e) => (onToggle ? onToggle(e.target.checked) : set(k, e.target.checked ? "1" : "", true))} aria-label={label} />
      <span className="box" aria-hidden="true" />
    </label>
  );
});

export const Line = memo(function Line({ k, label, placeholder, type = "text", maxLength = 500, min, max }: { k: string; label: string; placeholder?: string; type?: string; maxLength?: number; min?: string; max?: string }) {
  const { set } = useStore();
  return <input className="line" type={type} aria-label={label} placeholder={placeholder} value={useField(k)} maxLength={maxLength} min={min} max={max} onChange={(e) => set(k, e.target.value)} />;
});

export const Area = memo(function Area({ k, label, rows = 6, placeholder, maxLength = 20000, className = "area" }: { k: string; label: string; rows?: number; placeholder?: string; maxLength?: number; className?: string }) {
  const { set } = useStore();
  return <textarea className={className} aria-label={label} rows={rows} placeholder={placeholder} value={useField(k)} maxLength={maxLength} onChange={(e) => set(k, e.target.value)} />;
});

export function Select({ k, label, children }: { k: string; label: string; children: React.ReactNode }) {
  const { set } = useStore();
  return <select className="select" aria-label={label} value={useField(k)} onChange={(e) => set(k, e.target.value, true)}>{children}</select>;
}
