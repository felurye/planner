// Autoteste de Minhas leituras: node scripts/readings.test.mjs
import assert from "node:assert/strict";
const { findReading, indicated, notebooks, placeAndYear, properName, readings, readKey, readKeys, sameBook } = await import("../src/planners/literario/index.ts");

assert.equal(new Set(indicated.map((b) => b.id)).size, indicated.length, "cada livro indicado tem um id só dele");

// O livro que está em dois cadernos tem uma marcação só, e ela existe.
for (const [id, c] of Object.entries(notebooks)) for (const t of c.themes) {
  assert.equal(new Set(readKeys(id, t)).size, t.books.length, `livro repetido em ${t.title}`);
  for (const b of t.books) if (b.sameAs) assert.ok(indicated.some((i) => i.id === b.sameAs), b.title);
}
// Todo livro indicado tem nome, autor, país e ano. Destas antologias não achamos a data da edição.
const allBooks = Object.values(notebooks).flatMap((c) => c.themes.flatMap((t) => t.books));
for (const b of allBooks) assert.ok(b.title && b.author && b.country, `faltam dados em ${b.title}`);
assert.deepEqual(allBooks.filter((b) => !b.year).map((b) => b.title), ["Poemas escolhidos", "Antologia", "Poemas"]);
// O ícone precisa se destacar da capa: nem a mesma cor, nem um tom vizinho dela.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
for (const t of Object.values(notebooks).flatMap((c) => c.themes)) {
  const background = rgb(/<rect[^>]*fill="(#\w{6})"/.exec(t.iconSvg)[1]);
  assert.ok(Math.hypot(...rgb(t.color).map((v, i) => v - background[i])) > 80, `${t.id}: o fundo do ícone some na capa`);
}

assert.equal(placeAndYear(notebooks.curadoria.themes[0].books[0]), "Acre, Brasil · 1976");
assert.equal(placeAndYear({ title: "Meu livro", author: "" }), "", "livro da pessoa não tem país nem ano");

const pachinko = notebooks.curadoria.themes.flatMap((t) => readKeys("curadoria", t)).find((k) => k.endsWith(".pachinko"));
assert.deepEqual(readings({ [pachinko]: "1" }).map((b) => b.id), ["leste.modernismos.pachinko"], "não duplica na estante");

for (const [from, to] of [["bell hooks", "Bell Hooks"], ["CLARICE LISPECTOR", "Clarice Lispector"], ["rachel De queiroz", "Rachel de Queiroz"],
  ["kim do-yeon", "Kim Do-Yeon"], ["R. F. Kuang", "R. F. Kuang"], ["édouard glissant (org.)", "Édouard Glissant (org.)"], ["", ""]]) assert.equal(properName(from), to);
for (const b of indicated) assert.equal(b.author, properName(b.author), b.title);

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
