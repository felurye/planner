import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { logout } from "./actions";

// Tipos de planner do sistema. Para criar outro, adicione aqui e crie a rota.
const TIPOS = [
  { href: "/literario", nome: "Planner literário", descricao: "Cadernos de leitura: Literatura Latino-Americana e Leste Asiático." },
];

export default function Home() {
  return (
    <main className="home">
      <Suspense fallback={<p>Carregando…</p>}>
        <Saudacao />
      </Suspense>
      <h2>Meus planners</h2>
      <ul className="tipos">
        {TIPOS.map((t) => (
          <li key={t.href}>
            <Link href={t.href}>
              <strong>{t.nome}</strong>
              <span>{t.descricao}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

async function Saudacao() {
  const user = await requireUser();
  return (
    <header className="home-header">
      <h1>Olá, {user.name}</h1>
      <form action={logout}>
        <button type="submit" className="link">Sair</button>
      </form>
    </header>
  );
}
