// Autoteste da fila de gravação: node scripts/queue.test.mjs
import assert from "node:assert/strict";
const { createQueue } = await import("../src/components/queue.ts");
const ms = (n) => new Promise((r) => setTimeout(r, n));

// Falha de um campo continua visível mesmo que outro grave, e some quando a nova tentativa grava.
let offline = true;
const stored = {};
const notices = [];
const queue = createQueue(async (k, v) => { if (offline && k === "a") throw new Error("sem rede"); stored[k] = v; }, () => notices.push(queue.status()), () => 20);
queue.put("a", "1", 0);
await ms(10);
assert.equal(queue.status(), "error");
assert.equal(queue.cause(), "Error");
queue.put("b", "2", 0);
await ms(10);
assert.equal(stored.b, "2");
assert.equal(queue.status(), "error");
queue.put("a", "3", 0); // editar de novo não esconde o aviso
assert.equal(queue.status(), "error");
await ms(50);
offline = false;
await ms(50);
assert.deepEqual(stored, { a: "3", b: "2" });
assert.deepEqual(notices, ["saving", "error", "saved"]);
assert.equal(queue.cause(), "");

// Valor trocado durante o envio: o novo também é gravado, e só então aparece "salvo".
const sent = [];
const slowQueue = createQueue(async (_, v) => { sent.push(v); await ms(20); }, () => {});
slowQueue.put("a", "velho", 0);
await ms(10);
slowQueue.put("a", "novo", 30);
await ms(20);
assert.equal(slowQueue.status(), "saving");
await ms(60);
assert.deepEqual(sent, ["velho", "novo"]);
assert.equal(slowQueue.status(), "saved");
console.log("fila ok");
