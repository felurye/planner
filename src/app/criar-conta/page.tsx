import { LoginForm } from "../login/login-form";

export const metadata = { title: "Criar conta · Planner" };

export default function CriarConta() {
  return (
    <main className="auth">
      <h1>Planner</h1>
      <p>Crie sua conta para abrir os cadernos.</p>
      <LoginForm inicial="signup" />
    </main>
  );
}
