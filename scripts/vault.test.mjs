// Autoteste do cofre (pasta, senha e junção): node scripts/vault.test.mjs
import assert from "node:assert/strict";
const { openKey, createVault, merge, parseFile, readFolder } = await import("../src/lib/vault.ts");

// Pasta de mentira, com o mínimo da API de arquivos do navegador.
const fakeFolder = (name = "raiz") => {
  const items = new Map();
  const missing = () => { throw new DOMException("não existe", "NotFoundError"); };
  return {
    kind: "directory", name, items,
    async *values() { yield* [...items.values()]; },
    async getDirectoryHandle(n) { if (!items.has(n)) items.set(n, fakeFolder(n)); return items.get(n); },
    async getFileHandle(n, o) {
      if (!items.has(n)) {
        if (!o?.create) missing();
        const file = { kind: "file", name: n, blob: new Blob([]), getFile: async () => file.blob,
          createWritable: async () => { let next; return { write: async (d) => { next = new Blob([d]); }, close: async () => { file.blob = next; } }; } };
        items.set(n, file);
      }
      return items.get(n);
    },
    async removeEntry(n) { if (!items.delete(n)) missing(); },
  };
};
const text = (p, n = "planner.json") => p.items.get(n).blob.text();
const writeRaw = async (p, n, t) => { const s = await (await p.getFileHandle(n, { create: true })).createWritable(); await s.write(t); await s.close(); };

// Junção: vale a mudança mais nova de cada campo, inclusive a que apagou.
assert.deepEqual(merge({ a: { x: ["velho", 1], y: ["fica", 5] } }, { a: { x: ["", 2], y: ["antigo", 3] }, b: { z: ["novo", 1] } }),
  { a: { x: ["", 2], y: ["fica", 5] }, b: { z: ["novo", 1] } });
assert.throws(() => parseFile('{"planner":1,"campos":{"anual":{"k":"sem data"}}}'));

// Duas abas na mesma pasta: nenhuma apaga o que a outra escreveu.
const folder = fakeFolder();
const a = createVault(folder), b = createVault(folder);
await a.sync(); await b.sync();
a.set("anual", "2027.palavra", "calma");
b.set("anual", "2027.deixo", "pressa");
await Promise.all([a.sync(), b.sync()]);
await a.sync();
assert.deepEqual(a.values("anual"), { "2027.palavra": "calma", "2027.deixo": "pressa" });

// Apagar some da tela e continua apagado depois de juntar.
a.set("anual", "2027.deixo", "");
await a.sync(); await b.sync();
assert.deepEqual(b.values("anual"), { "2027.palavra": "calma" });

// Cópia de conflito da nuvem entra na junção.
await writeRaw(folder, "planner (cópia em conflito).json", JSON.stringify({ planner: 1, campos: { literario: { nota: ["da cópia", 9] } } }));
await a.sync();
assert.equal(a.values("literario").nota, "da cópia");
assert.equal(a.copies().length, 1);
await folder.removeEntry("planner (cópia em conflito).json");

// Senha: arquivo e fotos ficam ilegíveis, a senha certa abre e a errada não.
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]);
const photo = await a.savePhoto(new Blob([jpg]));
const photoBytes = async () => new Uint8Array(await folder.items.get("fotos").items.get(`${photo}.jpg`).blob.arrayBuffer());
await a.changePassword("uma senha comprida");
assert.ok(!(await text(folder)).includes("calma"));
assert.notDeepEqual((await photoBytes()).slice(0, 3), jpg.slice(0, 3));
const { main } = await readFolder(folder);
await assert.rejects(openKey("senha errada", main.cifra));
const c = createVault(folder, await openKey("uma senha comprida", main.cifra));
await c.sync();
assert.equal(c.values("anual")["2027.palavra"], "calma");
assert.ok((await c.photo(photo)).startsWith("blob:"));

// Aba aberta antes da senha não sobrescreve o arquivo protegido.
b.set("anual", "2027.palavra", "sem senha");
await assert.rejects(b.sync(), { name: "PasswordChanged" });
assert.ok("cifra" in parseFile(await text(folder)));

// Com a senha, a mesma aba continua e grava o que tinha ficado só na memória.
await assert.rejects(b.unlock("senha errada"));
await b.unlock("uma senha comprida");
await b.sync();
await a.sync();
assert.equal(a.values("anual")["2027.palavra"], "sem senha");

// Trocar a senha em uma aba não derruba a outra; tirar a senha devolve tudo como era.
await a.changePassword("outra senha comprida");
c.set("anual", "2027.palavra", "coragem");
await c.sync();
await openKey("outra senha comprida", (await readFolder(folder)).main.cifra);
await c.changePassword("");
assert.ok((await text(folder)).includes("coragem"));
assert.deepEqual(await photoBytes(), jpg);

// Foto removida sai da pasta na gravação seguinte, e desfazer a devolve, mesmo com a senha posta no meio.
const photoFiles = folder.items.get("fotos").items;
a.deletePhoto(photo);
await a.sync();
assert.ok(!photoFiles.has(`${photo}.jpg`));
await a.changePassword("senha posta no meio");
a.restorePhoto(photo);
assert.ok(await a.photo(photo)); // já aparece na tela, antes de voltar para a pasta
await a.sync();
assert.notDeepEqual((await photoBytes()).slice(0, 3), jpg.slice(0, 3));
await a.changePassword("");
assert.deepEqual(await photoBytes(), jpg);

// Desfazer antes ou durante a gravação não perde a foto.
a.deletePhoto(photo);
a.restorePhoto(photo);
await a.sync();
assert.deepEqual(await photoBytes(), jpg);
const { removeEntry } = folder.items.get("fotos");
folder.items.get("fotos").removeEntry = async (n) => { await removeEntry(n); a.restorePhoto(photo); };
a.deletePhoto(photo);
await a.sync();
await a.sync();
assert.deepEqual(await photoBytes(), jpg);

// Arquivo em uso: a gravação falha, para a fila insistir, e a foto sai na tentativa seguinte.
folder.items.get("fotos").removeEntry = async () => { throw new DOMException("em uso", "NoModificationAllowedError"); };
a.deletePhoto(photo);
await assert.rejects(a.sync());
folder.items.get("fotos").removeEntry = removeEntry;
await a.sync();
assert.equal(photoFiles.size, 0);

// Página fechada antes de apagar: a próxima abertura termina, mas não mexe em foto ainda em uso.
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: Object.create({
  setItem(k, v) { this[k] = v; }, removeItem(k) { delete this[k]; },
}) });
const [gone, inUse] = [await a.savePhoto(new Blob([jpg])), await a.savePhoto(new Blob([jpg]))];
a.set("anual", "2027.visao.x.imagem", inUse);
await a.sync();
a.deletePhoto(gone);
a.deletePhoto(inUse);
await createVault(folder).sync();
assert.deepEqual([...photoFiles.keys()], [`${inUse}.jpg`]);
assert.deepEqual(Object.keys(localStorage), []);

// Arquivo estragado nunca é sobrescrito.
await writeRaw(folder, "planner.json", "{ pela metade");
a.set("anual", "2027.palavra", "x");
await assert.rejects(a.sync());
assert.equal(await text(folder), "{ pela metade");
console.log("cofre ok");
