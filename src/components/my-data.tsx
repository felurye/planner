"use client";

import { CircleCheck } from "lucide-react";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { closeFolder, useSession } from "./vault";

export function MyData() {
  const { vault } = useSession();
  const hasPassword = useSyncExternalStore(vault.subscribe, vault.hasPassword, vault.hasPassword);
  const copies = useSyncExternalStore(vault.subscribe, vault.copies, vault.copies);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const applyPassword = async (password: string, successText: string) => {
    setNotice("");
    setError("");
    setBusy(true);
    try {
      await vault.changePassword(password);
      setNotice(successText);
    } catch {
      setError("Não consegui terminar a troca. Nada foi perdido: confira se a pasta está acessível e tente de novo.");
    }
    setBusy(false);
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const password = String(data.get("password"));
    if (password !== data.get("repeat")) { setNotice(""); setError("As duas senhas estão diferentes."); return; }
    applyPassword(password, "Pronto. A pasta agora só abre com essa senha.").then(() => { form.reset(); setShow(false); });
  };

  return (
    <main className="my-data">
      <h1>Meus dados</h1>
      <section>
        <h2>Pasta</h2>
        <p>Tudo o que você escreve está na pasta <strong>{vault.folder.name}</strong>: o texto em <code>planner.json</code> e as fotos em <code>fotos</code>. Para ter backup, copie a pasta.</p>
        {copies.length > 0 && <p>A nuvem criou cópias de conflito, que já foram juntadas ao seu planner. Você pode apagar: {copies.join(", ")}.</p>}
        <button type="button" className="link" onClick={closeFolder}>Fechar esta pasta neste navegador</button>
      </section>
      <section>
        <h2>Senha</h2>
        <p>{hasPassword ? "A pasta está protegida por senha. O texto e as fotos ficam cifrados." : "Sem senha, quem abrir a pasta consegue ler tudo. Com senha, o texto e as fotos ficam cifrados."}</p>
        <p><strong>Se você esquecer a senha, não há como recuperar os dados.</strong> A nuvem pode guardar versões antigas dos arquivos, de antes da senha.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>{hasPassword ? "Nova senha" : "Senha"}<input name="password" type={show ? "text" : "password"} autoComplete="new-password" required minLength={10} /></label>
          <label>Repita a senha<input name="repeat" type={show ? "text" : "password"} autoComplete="new-password" required minLength={10} /></label>
          <label className="option"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Mostrar a senha</label>
          <label className="option"><input type="checkbox" name="noted" required /> Anotei a senha em um lugar seguro</label>
          <button type="submit" disabled={busy}>{busy ? "Aplicando…" : hasPassword ? "Trocar senha" : "Proteger com senha"}</button>
        </form>
        {hasPassword && <button type="button" className="link" disabled={busy} onClick={() => { if (confirm("Tirar a senha? Quem abrir a pasta vai conseguir ler tudo.")) applyPassword("", "Pronto. A pasta ficou sem senha."); }}>Tirar a senha</button>}
        <div role="status">{notice && <p className="success"><CircleCheck size={22} aria-hidden="true" /> {notice}</p>}</div>
        {error && <p className="auth-error" role="alert">{error}</p>}
      </section>
    </main>
  );
}
