// Autoteste da busca de capas, sem internet: node scripts/covers.test.mjs
import assert from "node:assert/strict";
const { searchCovers } = await import("../src/lib/covers.ts");

const answers = {
  "itunes.apple.com": { results: [{ trackName: "Torto arado", artistName: "Itamar", artworkUrl100: "https://x.mzstatic.com/a.jpg/100x100bb.jpg" }, { trackName: "Sem imagem" }] },
  "openlibrary.org": { docs: [{ title: "Torto Arado", author_name: ["Itamar"], cover_i: 7 }, { title: "Sem capa" }] },
};
let down = [];
globalThis.fetch = async (url) => {
  const { host } = new URL(url);
  return down.includes(host) ? new Response("", { status: 429 }) : Response.json(answers[host]);
};
const images = async () => (await searchCovers("Torto arado", "Itamar")).map((o) => o.image);
const [fromApple, fromOpenLibrary] = ["https://x.mzstatic.com/a.jpg/1000x1000bb.jpg", "https://covers.openlibrary.org/b/id/7-L.jpg"];

assert.deepEqual(await images(), [fromApple, fromOpenLibrary], "só entra quem tem capa");
down = ["itunes.apple.com"];
assert.deepEqual(await images(), [fromOpenLibrary], "uma fonte fora do ar não derruba a outra");
down = Object.keys(answers);
await assert.rejects(images(), "com as duas fora do ar, avisa em vez de dizer que não achou");
console.log("capas: ok");
