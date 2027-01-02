/**
 * Os dados da pessoa, em uma pasta dela: `planner.json` e `fotos/<id>.jpg`. Nada vai para o servidor.
 * Cada campo guarda quando mudou, para juntar edições de abas e aparelhos diferentes sem perder nenhuma.
 */
type Fields = Record<string, Record<string, [value: string, at: number]>>;
type Bytes = Uint8Array<ArrayBuffer>;
/** Os nomes em português aqui e em PlannerFile são os gravados no planner.json: não traduza.
 * A chave que cifra os dados vai no arquivo, trancada pela senha: trocar a senha não exige recifrar as fotos. */
type Cipher = { sal: string; iteracoes: number; chave: string };
export type VaultKey = { raw: Bytes; aes: CryptoKey; cifra: Cipher };
type PlannerFile = { campos: Fields } | { cifra: Cipher; dados: string };

const FILE_NAME = "planner.json";
/** Também pega as cópias de conflito que Dropbox, Drive e OneDrive criam ("planner (1).json"). */
const CONFLICT_COPY = /^planner.*\.json$/i;

// ===== Formato =====

/** Em cada campo vale a mudança mais recente; campo apagado é texto vazio com data. */
export function merge(a: Fields, b: Fields): Fields {
  const merged: Fields = { ...a };
  for (const [planner, fields] of Object.entries(b)) {
    merged[planner] = { ...merged[planner] };
    for (const [k, next] of Object.entries(fields)) {
      const current = merged[planner][k];
      if (!current || next[1] > current[1] || (next[1] === current[1] && next[0] > current[0])) merged[planner][k] = next;
    }
  }
  return merged;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

export function parseFile(text: string): PlannerFile {
  const doc: unknown = JSON.parse(text);
  if (isObject(doc) && doc.planner === 1) {
    const c = doc.cifra;
    if (isObject(c) && typeof c.sal === "string" && typeof c.iteracoes === "number" && typeof c.chave === "string" && typeof doc.dados === "string") {
      return { cifra: { sal: c.sal, iteracoes: c.iteracoes, chave: c.chave }, dados: doc.dados };
    }
    if (areFieldsValid(doc.campos)) return { campos: doc.campos };
  }
  throw new Error("Arquivo do planner não reconhecido.");
}

function areFieldsValid(x: unknown): x is Fields {
  return isObject(x) && Object.values(x).every((p) => isObject(p) && Object.values(p).every((c) =>
    Array.isArray(c) && typeof c[0] === "string" && Number.isFinite(c[1])));
}

// ===== Senha =====

const b64 = (b: Bytes) => { let s = ""; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
const fromB64 = (s: string): Bytes => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const importRawKey = (raw: Bytes) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);

async function encryptBytes(aes: CryptoKey, data: Bytes): Promise<Bytes> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, aes, data));
  const joined = new Uint8Array(12 + encrypted.length);
  joined.set(iv);
  joined.set(encrypted, 12);
  return joined;
}
const decryptBytes = async (aes: CryptoKey, b: Bytes): Promise<Bytes> =>
  new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, aes, b.slice(12)));

async function keyFromPassword(password: string, salt: Bytes, iterations: number) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function createKey(password: string, raw: Bytes = crypto.getRandomValues(new Uint8Array(32))): Promise<VaultKey> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iterations = 600_000;
  const vaultKey = b64(await encryptBytes(await keyFromPassword(password, salt, iterations), raw));
  return { raw, aes: await importRawKey(raw), cifra: { sal: b64(salt), iteracoes: iterations, chave: vaultKey } };
}

/** Falha se a senha estiver errada: o AES-GCM confere a integridade. */
export async function openKey(password: string, cipher: Cipher): Promise<VaultKey> {
  const raw = await decryptBytes(await keyFromPassword(password, fromB64(cipher.sal), cipher.iteracoes), fromB64(cipher.chave));
  return { raw, aes: await importRawKey(raw), cifra: cipher };
}

/** O arquivo ganhou uma senha em outra aba ou aparelho; `unlock` resolve sem perder o que está na memória. */
class PasswordChanged extends Error { name = "PasswordChanged"; }

const decodeFile = async (a: PlannerFile, vaultKey?: VaultKey): Promise<Fields> => {
  if ("campos" in a) return a.campos;
  if (!vaultKey) throw new PasswordChanged();
  const text = await decryptBytes(vaultKey.aes, fromB64(a.dados)).catch(() => { throw new PasswordChanged(); });
  const fields: unknown = JSON.parse(new TextDecoder().decode(text));
  if (!areFieldsValid(fields)) throw new Error("Arquivo do planner não reconhecido.");
  return fields;
};

const encodeFields = async (fields: Fields, vaultKey?: VaultKey) =>
  JSON.stringify(vaultKey
    ? { planner: 1, cifra: vaultKey.cifra, dados: b64(await encryptBytes(vaultKey.aes, new TextEncoder().encode(JSON.stringify(fields)))) }
    : { planner: 1, campos: fields });

// ===== Pasta =====

// O TypeScript ainda não traz estas partes da API, que só existe no Chrome, no Edge e em outros navegadores baseados no Chromium.
export type Folder = FileSystemDirectoryHandle & {
  values(): AsyncIterable<FileSystemHandle>;
  queryPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
};

/** Fotos a apagar, uma chave por foto: se a página fechar antes, a próxima abertura termina. */
const TO_DELETE = "planner.apagar.";

const isMissing = (e: unknown) => e instanceof DOMException && e.name === "NotFoundError";

async function writeFile(folder: FileSystemDirectoryHandle, name: string, data: string | Bytes) {
  // O navegador escreve em um arquivo temporário e só troca no close(): uma queda no meio não estraga o original.
  const output = await (await folder.getFileHandle(name, { create: true })).createWritable();
  await output.write(data);
  await output.close();
}

export async function readFolder(folder: Folder) {
  let main: PlannerFile | undefined;
  const copies: { name: string; file: PlannerFile }[] = [];
  for await (const item of folder.values()) {
    if (item.kind !== "file" || !CONFLICT_COPY.test(item.name)) continue;
    const text = await (await (item as FileSystemFileHandle).getFile()).text();
    // O principal ilegível precisa falhar aqui, para nunca ser sobrescrito; uma cópia ilegível só é ignorada.
    if (item.name === FILE_NAME) main = parseFile(text);
    else try { copies.push({ name: item.name, file: parseFile(text) }); } catch {}
  }
  return { main, copies };
}

// ===== Cofre aberto =====

export type Vault = ReturnType<typeof createVault>;

/** O planner aberto: a memória responde na hora e `sync` acerta a pasta. */
export function createVault(folder: Folder, initialKey?: VaultKey) {
  let vaultKey = initialKey;
  let fields: Fields = {};
  let values: Record<string, Record<string, string>> = {};
  let copies: string[] = [];
  const EMPTY = {};
  const urls = new Map<string, string>();
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((o) => o());

  const apply = (incoming: Fields) => {
    if (JSON.stringify(incoming) === JSON.stringify(fields)) return;
    fields = incoming;
    values = Object.fromEntries(Object.entries(fields).map(([p, cs]) =>
      [p, Object.fromEntries(Object.entries(cs).filter(([, c]) => c[0]).map(([k, c]) => [k, c[0]]))]));
    notify();
  };

  // Uma gravação por vez, inclusive entre abas.
  const withLock = <T,>(f: () => Promise<T>) => navigator.locks.request("planner", f) as Promise<T>;

  /** Lê a pasta, junta com a memória e devolve o que estava no arquivo principal. */
  const pull = async () => {
    const contents = await readFolder(folder);
    const onDisk = contents.main && (await decodeFile(contents.main, vaultKey));
    let merged = onDisk ?? {};
    const readNames: string[] = [];
    for (const c of contents.copies) {
      try { merged = merge(merged, await decodeFile(c.file, vaultKey)); readNames.push(c.name); } catch {} // cópia de outra senha
    }
    // A senha pode ter sido trocada ou tirada em outra aba ou aparelho: vale o que está no arquivo.
    if (contents.main) vaultKey = vaultKey && "cifra" in contents.main ? { ...vaultKey, cifra: contents.main.cifra } : undefined;
    copies = readNames;
    apply(merge(merged, fields));
    return onDisk;
  };
  const save = async () => writeFile(folder, FILE_NAME, await encodeFields(fields, vaultKey));

  const photosFolder = () => folder.getDirectoryHandle("fotos", { create: true });
  const readPhoto = async (name: string): Promise<Bytes> =>
    new Uint8Array(await (await (await (await photosFolder()).getFileHandle(name)).getFile()).arrayBuffer());
  const writePhoto = async (id: string, b: Bytes) => writeFile(await photosFolder(), `${id}.jpg`, vaultKey ? await encryptBytes(vaultKey.aes, b) : b);
  const isPlainPhoto = (b: Bytes) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const decodePhoto = async (b: Bytes) => (!isPlainPhoto(b) && vaultKey ? decryptBytes(vaultKey.aes, b) : b);

  // O que falta fazer na pasta: apagar a foto ou, se a pessoa desfez, devolver. Só sai daqui quando dá certo.
  const pendingPhotos = new Map<string, "delete" | "restore">(Object.keys(globalThis.localStorage ?? {})
    .filter((k) => k.startsWith(TO_DELETE)).map((k) => [k.slice(TO_DELETE.length), "delete"]));
  // shortcut: as fotos apagadas ficam na memória até fechar a aba, para desfazer; soltar junto com o aviso se pesar.
  const deleted = new Map<string, Bytes>();
  const settlePhotos = async () => {
    for (const [id, action] of [...pendingPhotos]) {
      const copy = deleted.get(id);
      if (action === "restore") {
        if (copy) await writePhoto(id, copy);
        deleted.delete(id);
      // Se a página fechou antes de gravar a remoção, a foto continua em uso e fica.
      } else if (!JSON.stringify(values).includes(id)) {
        try {
          const b = await readPhoto(`${id}.jpg`);
          deleted.set(id, await decodePhoto(b).catch(() => b));
          await (await photosFolder()).removeEntry(`${id}.jpg`);
        } catch (e) { if (!isMissing(e)) throw e; }
        const url = urls.get(id);
        if (url) { URL.revokeObjectURL(url); urls.delete(id); }
      }
      // Se a pessoa desfez durante a espera, a nova ação fica para a próxima gravação.
      if (pendingPhotos.get(id) !== action) continue;
      pendingPhotos.delete(id);
      globalThis.localStorage?.removeItem(TO_DELETE + id);
    }
  };
  /** Põe ou tira a senha de todas as fotos. Pode ser repetido: pula as que já estão como devem. */
  const convertPhotos = async (aes: CryptoKey, lock: boolean) => {
    const photos = (await photosFolder()) as Folder;
    const names: string[] = [];
    for await (const f of photos.values()) if (f.kind === "file" && f.name.endsWith(".jpg")) names.push(f.name);
    for (const name of names) {
      const b = await readPhoto(name);
      if (isPlainPhoto(b) === lock) await writeFile(photos, name, await (lock ? encryptBytes : decryptBytes)(aes, b));
    }
  };

  const setAll = (planner: string, entries: [string, string][]) => {
    const plannerFields = { ...fields[planner] };
    const plannerValues = { ...values[planner] };
    for (const [k, value] of entries) {
      // Sempre depois do que já existe, mesmo que o relógio deste aparelho esteja atrasado.
      plannerFields[k] = [value, Math.max(Date.now(), (plannerFields[k]?.[1] ?? 0) + 1)];
      if (value) plannerValues[k] = value;
      else delete plannerValues[k];
    }
    fields = { ...fields, [planner]: plannerFields };
    values = { ...values, [planner]: plannerValues };
    notify();
  };

  return {
    folder,
    subscribe: (o: () => void) => { listeners.add(o); return () => { listeners.delete(o); }; },
    values: (planner: string): Record<string, string> => values[planner] ?? EMPTY,
    copies: () => copies,
    hasPassword: () => !!vaultKey,
    setAll,
    set: (planner: string, k: string, value: string) => setAll(planner, [[k, value]]),
    sync: () => withLock(async () => {
      const onDisk = await pull();
      if (!onDisk || JSON.stringify(onDisk) !== JSON.stringify(fields)) await save();
      await settlePhotos();
    }),
    /** Aceita a senha posta em outro aparelho. Falha se ela estiver errada. */
    unlock: async (password: string) => {
      const { main } = await readFolder(folder);
      if (main && "cifra" in main) vaultKey = await openKey(password, main.cifra);
    },
    /** Senha vazia tira a proteção. A ordem garante que, se parar no meio, tudo continua legível. */
    changePassword: (password: string) => withLock(async () => {
      await pull();
      if (password) {
        vaultKey = await createKey(password, vaultKey?.raw);
        await save();
        await convertPhotos(vaultKey.aes, true);
      } else if (vaultKey) {
        await convertPhotos(vaultKey.aes, false);
        vaultKey = undefined;
        await save();
      }
      notify();
    }),
    savePhoto: async (photo: Blob) => {
      const b = new Uint8Array(await photo.arrayBuffer());
      const id = crypto.randomUUID();
      await writePhoto(id, b);
      return id;
    },
    /** Endereço temporário da foto, ou nada se ela ainda não chegou à pasta. */
    photo: async (id: string) => {
      const cached = urls.get(id);
      if (cached) return cached;
      try {
        const b = deleted.get(id) ?? (await decodePhoto(await readPhoto(`${id}.jpg`)));
        const url = URL.createObjectURL(new Blob([b], { type: "image/jpeg" }));
        urls.set(id, url);
        return url;
      } catch { return undefined; }
    },
    /** Apaga a foto da pasta no próximo `sync`, que a mudança do campo já agenda. */
    deletePhoto: (id: string) => { pendingPhotos.set(id, "delete"); globalThis.localStorage?.setItem(TO_DELETE + id, "1"); },
    /** Desfaz o deletePhoto, mesmo que a foto já tenha saído da pasta. */
    restorePhoto: (id: string) => { pendingPhotos.set(id, "restore"); globalThis.localStorage?.removeItem(TO_DELETE + id); },
  };
}

// ===== Lembrar a pasta entre visitas =====

function withStore<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((ok, error) => {
    const openRequest = indexedDB.open("planner", 1);
    openRequest.onupgradeneeded = () => openRequest.result.createObjectStore("pasta");
    openRequest.onerror = () => error(openRequest.error);
    openRequest.onsuccess = () => {
      const r = f(openRequest.result.transaction("pasta", mode).objectStore("pasta"));
      r.onsuccess = () => { ok(r.result); openRequest.result.close(); };
      r.onerror = () => { error(r.error); openRequest.result.close(); };
    };
  });
}
export const rememberedFolder = () => withStore<Folder | undefined>("readonly", (s) => s.get("atual"));
export const rememberFolder = (p: Folder) => withStore("readwrite", (s) => s.put(p, "atual"));
export const forgetFolder = () => withStore("readwrite", (s) => s.delete("atual"));
