import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar · Planner" };

export default function LoginPage() {
  return (
    <main className="auth">
      <h1>Planner</h1>
      <p>Seu planner pessoal digital.</p>
      <LoginForm />
    </main>
  );
}
