// Autoteste das fotos por link, sem internet: node scripts/photo-link.test.mjs
import assert from "node:assert/strict";
const { fetchPhoto } = await import("../src/lib/photo-link.ts");

const image = () => new Response("x", { headers: { "content-type": "image/jpeg" } });
let calls, answer;
globalThis.fetch = async (url) => { calls.push(url); return answer(new URL(url)); };
const run = (link, reply) => { calls = []; answer = reply; return fetchPhoto(link); };

await run("https://site.com/a.jpg", image);
assert.deepEqual(calls, ["https://site.com/a.jpg"], "se o site deixa, o link não passa por mais ninguém");

const pinterest = (u) => {
  if (u.hostname === "widgets.pinterest.com") return Response.json({ data: [{ images: { "564x": { url: "https://i.pinimg.com/564x/a/b.jpg" } } }] });
  if (u.hostname === "wsrv.nl") return image();
  throw new TypeError("Failed to fetch");
};
for (const link of ["https://br.pinterest.com/pin/123/", "https://www.pinterest.com/pin/casa-na-praia--123/?utm=1", " https://pinterest.com.mx/pin/123 "]) {
  await run(link, pinterest);
  assert.match(calls[0], /pin_ids=123$/, link);
  assert.equal(new URL(calls.at(-1)).searchParams.get("url"), "https://i.pinimg.com/736x/a/b.jpg", link);
}

await assert.rejects(run("https://site.com/pagina?a=1&b=2", () => new Response("<html>", { headers: { "content-type": "text/html" } })), /não da página/);
assert.equal(new URL(calls[1]).searchParams.get("url"), "https://site.com/pagina?a=1&b=2", "o link vai inteiro para o wsrv.nl");
await assert.rejects(run("https://pinterest.com/pin/1/", () => Response.json({ data: [{ id: "1", error: "Not found" }] })), /privado/);
for (const [link, message] of [["https://pin.it/abc", /link curto/], ["https://pinterest.com/ana/casa/", /não é de um pin/], ["foto.jpg", /https/], ["file:///c/foto.jpg", /https/]]) {
  await assert.rejects(run(link, image), message);
  assert.deepEqual(calls, [], `${link} não sai do navegador`);
}
console.log("fotos por link: ok");
