// Leva os dados do banco antigo para uma pasta do planner: npm run export -- <pasta> [e-mail da conta]
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const [folder, email] = process.argv.slice(2);
const quit = (m) => { console.error(m); process.exit(1); };
if (!folder) quit("Diga a pasta de destino: npm run export -- <pasta> [e-mail da conta]");
const destination = join(folder, "planner.json");
if (existsSync(destination)) quit(`Já existe um planner em ${destination}. Escolha outra pasta.`);

const db = new DatabaseSync(process.env.DATABASE_PATH ?? "data/planner.db", { readOnly: true });
const accounts = db.prepare("SELECT id, email FROM users").all().filter((u) => !email || u.email === email);
if (accounts.length !== 1) quit(accounts.length ? "O banco tem mais de uma conta. Informe o e-mail depois da pasta." : "Conta não encontrada.");
const { id } = accounts[0];

const fields = {};
const rows = db.prepare("SELECT planner, key, value, updated_at FROM entries WHERE user_id = ?").all(id);
for (const l of rows) (fields[l.planner] ??= {})[l.key] = [l.value, Date.parse(`${l.updated_at.replace(" ", "T")}Z`)];
const hasPhotos = db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'images'").get();
const photos = hasPhotos ? db.prepare("SELECT id, data FROM images WHERE user_id = ?").all(id) : [];

mkdirSync(join(folder, "fotos"), { recursive: true });
for (const f of photos) writeFileSync(join(folder, "fotos", `${f.id}.jpg`), f.data);
writeFileSync(destination, JSON.stringify({ planner: 1, campos: fields }));
console.log(`${rows.length} campos e ${photos.length} fotos em ${folder}. O banco não foi alterado.`);
