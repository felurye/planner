import "server-only";
import { db } from "./db";

export type Entries = Record<string, string>;

export const PLANNERS = ["literario", "anual"] as const;
export const KEY_RE = /^[a-z0-9:._-]{1,160}$/;
export const MAX_VALUE = 20_000;

export function loadEntries(userId: number, planner: string): Entries {
  const rows = db.prepare("SELECT key, value FROM entries WHERE user_id = ? AND planner = ?").all(userId, planner) as {
    key: string;
    value: string;
  }[];
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function saveEntry(userId: number, planner: string, key: string, value: string) {
  if (value === "") {
    db.prepare("DELETE FROM entries WHERE user_id = ? AND planner = ? AND key = ?").run(userId, planner, key);
    return;
  }
  db.prepare(
    `INSERT INTO entries (user_id, planner, key, value) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id, planner, key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`,
  ).run(userId, planner, key, value);
}
