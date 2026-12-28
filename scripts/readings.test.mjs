// Autoteste de Minhas leituras: node scripts/readings.test.mjs
import assert from "node:assert/strict";
const { findReading, indicated, readings, readKey, sameBook } = await import("../src/planners/literario/index.ts");

assert.equal(new Set(indicated.map((b) => b.id)).size, indicated.length, "cada livro indicado tem um id só dele");

const [first, second] = indicated;
assert.match(readKey(first.id), /^latino\.[^.]+\.lido\.[^.]+$/, "a chave é a que os cadernos já gravam");
const values = {
  [readKey(first.id)]: "1", [`leituras.${first.id}.notas`]: "Boa.",
  [`leituras.${second.id}.estante`]: "1",
  "leituras.abc.estante": "1", "leituras.abc.titulo": "Água viva", "leituras.abc.autor": "Clarice Lispector", "leituras.abc.lido": "1",
  "latino.poesia.notas": "nota do tema",
};
const list = readings(values);
const read = (id) => list.find((b) => b.id === id)?.read;
assert.equal(list.length, 3);
assert.deepEqual([read(first.id), read(second.id), read("abc")], [true, false, true]);
assert.equal(findReading(values, first.id).hasNotes, true);
assert.equal(findReading(values, "nao-existe"), undefined);
assert.equal(findReading({ "leituras.x.estante": "1" }, "x").title, "", "livro sem título continua na estante");

assert.equal(sameBook(values, "agua VIVA", "")?.id, "abc");
assert.equal(sameBook(values, "Água viva", "Outra pessoa"), undefined, "mesmo título de outra autoria é outro livro");
assert.equal(sameBook({}, first.title, first.author)?.id, first.id, "título indicado usa o livro do caderno");
console.log("leituras: ok");
