"use client";

import { useActionState, useState } from "react";
import { login, signup, type AuthState } from "../actions";

export function LoginForm({ inicial = "login" }: { inicial?: "login" | "signup" }) {
  const [mode, setMode] = useState(inicial);
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : signup, {});
  const novo = mode === "signup";

  return (
    <form action={action} className="auth-form">
      {novo && (
        <label>
          Nome
          <input name="name" autoComplete="name" required maxLength={80} defaultValue={state.name} />
        </label>
      )}
      <label>
        E-mail
        <input name="email" type="email" autoComplete="email" required defaultValue={state.email} />
      </label>
      <label>
        Senha
        <input name="password" type="password" autoComplete={novo ? "new-password" : "current-password"} required minLength={novo ? 8 : undefined} />
      </label>
      {state.error && <p className="auth-error" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Aguarde…" : novo ? "Criar conta" : "Entrar"}</button>
      <button type="button" className="link" onClick={() => setMode(novo ? "login" : "signup")}>
        {novo ? "Já tenho conta" : "Criar uma conta"}
      </button>
    </form>
  );
}
