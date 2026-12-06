"use server";

import { redirect } from "next/navigation";
import { endSession, getUser, hashPassword, startSession, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { KEY_RE, MAX_VALUE, PLANNERS, saveEntry } from "@/lib/entries";

export type AuthState = { error?: string; email?: string; name?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!name || name.length > 80) return { error: "Informe seu nome.", email, name };
  if (!EMAIL_RE.test(email) || email.length > 200) return { error: "E-mail inválido.", email, name };
  if (password.length < 8 || password.length > 200) return { error: "A senha precisa ter pelo menos 8 caracteres.", email, name };
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) return { error: "Já existe uma conta com esse e-mail.", email, name };
  const { lastInsertRowid } = db.prepare("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)").run(email, name, hashPassword(password));
  await startSession(Number(lastInsertRowid));
  redirect("/");
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const row = db.prepare("SELECT id, password_hash FROM users WHERE email = ?").get(email) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return { error: "E-mail ou senha incorretos.", email };
  await startSession(row.id);
  redirect("/");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

export async function save(planner: string, key: string, value: string) {
  const user = await getUser();
  if (!user) throw new Error("Sessão expirada. Entre de novo.");
  if (!(PLANNERS as readonly string[]).includes(planner) || !KEY_RE.test(key) || typeof value !== "string" || value.length > MAX_VALUE) {
    throw new Error("Dados inválidos.");
  }
  saveEntry(user.id, planner, key, value);
}
