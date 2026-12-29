"use client";

import { FolderOpen, FolderPlus, Lock, MousePointerClick } from "lucide-react";
import Link from "next/link";
import { createContext, use, useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { openKey, createVault, forgetFolder, rememberFolder, readFolder, rememberedFolder, type VaultKey, type Vault, type Folder } from "@/lib/vault";
import { Notices } from "./notice";
import { ShareLink } from "./start";
import { createQueue } from "./queue";
import { Sidebar } from "./sidebar";
import { Gate } from "./gate";

type Session = { vault: Vault; queue: ReturnType<typeof createQueue>; scheduleSave: (delay: number) => void; subscribe: (o: () => void) => () => void };
type Phase =
  | { kind: "loading" | "unsupported" | "choose" }
  | { kind: "permission" | "new" | "password"; folder: Folder }
  | { kind: "open"; session: Session };

// Fora do React: ir à página inicial e voltar não pede a senha de novo.
let openSession: Session | undefined;

const Ctx = createContext<Session | null>(null);

export function useSession() {
  const s = use(Ctx);
  if (!s) throw new Error("useSession precisa de <OpenPlanner>");
  return s;
}

/** Tudo de um planner; re-renderiza a cada campo que muda nele. Para telas de edição, prefira useField e useSelection. */
export function useValues(planner: string) {
  const { vault } = useSession();
  const read = () => vault.values(planner);
  return useSyncExternalStore(vault.subscribe, read, read);
}

async function startSession(folder: Folder, vaultKey?: VaultKey): Promise<Session> {
  const vault = createVault(folder, vaultKey);
  await vault.sync();
  await rememberFolder(folder);
  const listeners = new Set<() => void>();
  const queue = createQueue(vault.sync, () => listeners.forEach((o) => o()));
  return {
    vault, queue,
    scheduleSave: (delay) => queue.put("planner", "", delay),
    subscribe: (o) => { listeners.add(o); return () => { listeners.delete(o); }; },
  };
}

/** O que aconteceu e o que fazer, sem a mensagem técnica do navegador. */
function explain(e: unknown) {
  if (e instanceof DOMException) {
    if (e.name === "NotFoundError") return "Não encontrei esta pasta. Ela pode ter sido movida, renomeada ou estar em um disco desconectado. Escolha a pasta de novo.";
    if (e.name === "NotAllowedError" || e.name === "SecurityError") return "O navegador não liberou esta pasta. Tente de novo e escolha permitir.";
    return "Não consegui ler ou gravar nesta pasta. Veja se há espaço no disco e se outro programa não está usando os arquivos, e tente de novo.";
  }
  return "O arquivo planner.json desta pasta está estragado, e não mexi nele. Se a pasta fica na nuvem, abra o histórico de versões do arquivo no site do Dropbox, Drive ou OneDrive e restaure uma versão anterior.";
}

/** Só mostra o app com uma pasta aberta; antes disso, cuida da escolha, da permissão e da senha. */
export function OpenPlanner({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const enter = async (folder: Folder, vaultKey?: VaultKey) => {
    openSession = await startSession(folder, vaultKey);
    setPhase({ kind: "open", session: openSession });
  };
  const checkFolder = async (folder: Folder) => {
    const { main, copies } = await readFolder(folder);
    if (!main && copies.length === 0) setPhase({ kind: "new", folder });
    else if (main && "cifra" in main) setPhase({ kind: "password", folder });
    else await enter(folder);
  };
  const attempt = async (action: () => Promise<void>) => {
    setError("");
    setBusy(true);
    try { await action(); } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setError(explain(e));
    }
    setBusy(false);
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      if (openSession) return setPhase({ kind: "open", session: openSession });
      if (!("showDirectoryPicker" in window)) return setPhase({ kind: "unsupported" });
      const folder = await rememberedFolder().catch(() => undefined);
      if (!alive) return;
      if (!folder) return setPhase({ kind: "choose" });
      if ((await folder.queryPermission({ mode: "readwrite" })) !== "granted") return setPhase({ kind: "permission", folder });
      try { await checkFolder(folder); } catch { setPhase({ kind: "permission", folder }); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só na abertura
  }, []);

  const session = phase.kind === "open" ? phase.session : undefined;
  useEffect(() => {
    if (!session) return;
    const { vault, queue, scheduleSave } = session;
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") queue.flush();
      // Traz o que outra aba ou a nuvem mudou; se falhar, a fila insiste e avisa.
      else if (queue.status() === "saved") vault.sync().catch(() => scheduleSave(0));
    };
    const handleUnload = (e: BeforeUnloadEvent) => { if (queue.status() !== "saved") { queue.flush(); e.preventDefault(); } };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleUnload);
      queue.flush();
    };
  }, [session]);

  if (session) {
    return (
      <Ctx value={session}>
        <div className="app">
          <Sidebar />
          <div className="content">{children}</div>
          <Notices />
          <SaveStatus />
        </div>
      </Ctx>
    );
  }
  if (phase.kind === "loading") return <p className="loading">Abrindo o planner…</p>;

  const pickFolder = () => attempt(async () => {
    const folder = await (window as unknown as { showDirectoryPicker(o: object): Promise<Folder> }).showDirectoryPicker({ id: "planner", mode: "readwrite" });
    await checkFolder(folder);
  });
  const otherFolder = <button type="button" className="link" disabled={busy} onClick={pickFolder}>Escolher outra pasta</button>;
  const notice = error && <p className="auth-error" role="alert">{error}</p>;
  const help = <Link href="/#how-it-works">Como funciona</Link>;

  if (phase.kind === "unsupported") {
    return (
      <Gate title="Abra em outro navegador">
        <p>Seu planner fica em uma pasta sua, e este navegador não deixa um site gravar em uma pasta. Abra este endereço no Chrome ou no Edge do computador, ou no Chrome do Android.</p>
        <ShareLink className="button solid" />
        <Link href="/">Voltar ao início</Link>
      </Gate>
    );
  }
  if (phase.kind === "choose") {
    return (
      <Gate title="Onde seu planner vai ficar?">
        <p>Escolha uma pasta deste aparelho, ou a que já tem um planner.</p>
        <ul className="gate-steps">
          <li><FolderPlus size={24} aria-hidden="true" /> <span>Se for começar agora, <strong>crie uma pasta nova</strong>, como “Planner”. Para usar em mais de um aparelho, crie dentro do Dropbox, Google Drive ou OneDrive.</span></li>
          <li><MousePointerClick size={24} aria-hidden="true" /> <span>O navegador vai perguntar se o site pode ver e editar os arquivos dela. <strong>Escolha permitir.</strong></span></li>
          <li><Lock size={24} aria-hidden="true" /> <span><strong>Nada é enviado para nós.</strong> O que você escreve fica só nessa pasta.</span></li>
        </ul>
        {notice}
        <button type="button" className="button solid" disabled={busy} onClick={pickFolder}><FolderOpen size={20} aria-hidden="true" /> Escolher pasta</button>
        {help}
      </Gate>
    );
  }
  if (phase.kind === "permission") {
    return (
      <Gate title={`Abrir “${phase.folder.name}”`}>
        <p>O navegador pede sua permissão de novo a cada visita. Se ele oferecer “permitir em todas as visitas”, escolha essa opção para não precisar repetir.</p>
        {notice}
        <button type="button" className="button solid" disabled={busy} onClick={() => attempt(async () => {
          if ((await phase.folder.requestPermission({ mode: "readwrite" })) !== "granted") throw new DOMException("", "NotAllowedError");
          await checkFolder(phase.folder);
        })}><FolderOpen size={20} aria-hidden="true" /> Abrir meu planner</button>
        {otherFolder}
        {help}
      </Gate>
    );
  }
  if (phase.kind === "new") {
    return (
      <Gate title="Criar um planner aqui?">
        <p>A pasta <strong>{phase.folder.name}</strong> ainda não tem um planner. Vou criar nela o arquivo <code>planner.json</code> e uma pasta para as fotos.</p>
        <p>Se você já usa em outro aparelho, espere a nuvem terminar de sincronizar antes de criar.</p>
        {notice}
        <button type="button" className="button solid" disabled={busy} onClick={() => attempt(() => enter(phase.folder))}>Criar planner aqui</button>
        {otherFolder}
      </Gate>
    );
  }
  if (phase.kind !== "password") return null;
  return (
    <Gate title={`“${phase.folder.name}” tem senha`}>
      <PasswordForm error={error} busy={busy} onOpen={(password) => attempt(async () => {
        const { main } = await readFolder(phase.folder);
        if (!main || !("cifra" in main)) return enter(phase.folder);
        const vaultKey = await openKey(password, main.cifra).catch(() => undefined);
        if (!vaultKey) return setError("Senha incorreta. Confira maiúsculas e espaços e tente de novo.");
        await enter(phase.folder, vaultKey);
      })} />
      {otherFolder}
    </Gate>
  );
}

function PasswordForm({ error, busy, onOpen }: { error: string; busy: boolean; onOpen: (password: string) => void }) {
  return (
    <form className="auth-form" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); onOpen(String(new FormData(e.currentTarget).get("password"))); }}>
      <label>Senha<input name="password" type="password" autoComplete="current-password" required autoFocus aria-invalid={!!error} aria-describedby="password-error" /></label>
      <p id="password-error" className="auth-error" role="alert">{error}</p>
      <button type="submit" disabled={busy}>{busy ? "Abrindo…" : "Abrir"}</button>
    </form>
  );
}

function SaveStatus() {
  const { vault, queue, subscribe } = useSession();
  const status = useSyncExternalStore(subscribe, queue.status, queue.status);
  const cause = useSyncExternalStore(subscribe, queue.cause, queue.cause);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (cause === "PasswordChanged") {
    return (
      <section className="locked" aria-labelledby="locked-title">
        <h2 id="locked-title">Este planner ganhou uma senha</h2>
        <p>Ela foi posta em outra aba ou aparelho. Digite a senha para continuar: o que você escreveu aqui está guardado e será salvo.</p>
        <PasswordForm error={error} busy={busy} onOpen={async (password) => {
          setError("");
          setBusy(true);
          try { await vault.unlock(password); queue.flush(); } catch { setError("Senha incorreta. Tente de novo."); }
          setBusy(false);
        }} />
      </section>
    );
  }
  return (
    <div className={`save-status save-${status}`} role="status">
      {status === "saved" ? "Tudo salvo" : status === "saving" ? "Salvando…" : (
        <>Ainda não foi salvo. Tentando de novo… <button type="button" className="link" onClick={async () => {
          // O navegador pode ter retirado a permissão; só um clique permite pedir de novo.
          await vault.folder.requestPermission({ mode: "readwrite" }).catch(() => {});
          queue.flush();
        }}>Liberar a pasta</button></>
      )}
    </div>
  );
}

/** Esquece a pasta neste navegador; os arquivos continuam nela. */
export async function closeFolder() {
  await forgetFolder();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarregar é o que tira os dados da memória
  window.location.assign(`${process.env.BASE_PATH}/painel`);
}
