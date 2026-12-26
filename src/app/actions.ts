"use server";

import { randomUUID } from "node:crypto";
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
  redirect("/painel");
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const row = db.prepare("SELECT id, password_hash FROM users WHERE email = ?").get(email) as
    | { id: number; password_hash: string }
    | undefined;
  if (!row || !verifyPassword(password, row.password_hash)) return { error: "E-mail ou senha incorretos.", email };
  await startSession(row.id);
  redirect("/painel");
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

const MAX_IMAGEM = 900_000; // abaixo do limite de 1 MB das server actions
const MAX_IMAGENS = 300;

/** Recebe o JPEG já reduzido no navegador. Devolve o erro em vez de lançar: em produção o Next esconde a mensagem. */
export async function enviarImagem(form: FormData): Promise<{ id: string } | { erro: string }> {
  const user = await getUser();
  if (!user) return { erro: "Sessão expirada. Entre de novo." };
  const arquivo = form.get("imagem");
  if (!(arquivo instanceof File) || arquivo.size > MAX_IMAGEM) return { erro: "Imagem grande demais." };
  const data = new Uint8Array(await arquivo.arrayBuffer());
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) return { erro: "Formato de imagem inválido." };
  const { n } = db.prepare("SELECT count(*) AS n FROM images WHERE user_id = ?").get(user.id) as { n: number };
  if (n >= MAX_IMAGENS) return { erro: `Limite de ${MAX_IMAGENS} imagens atingido.` };
  const id = randomUUID();
  db.prepare("INSERT INTO images (id, user_id, data) VALUES (?, ?, ?)").run(id, user.id, data);
  return { id };
}

export async function apagarImagem(id: string) {
  const user = await getUser();
  if (!user || typeof id !== "string") return;
  db.prepare("DELETE FROM images WHERE id = ? AND user_id = ?").run(id, user.id);
}
