import Link from "next/link";
import { Capa } from "@/components/capa";

export default function Literario() {
  return (
    <main className="cadernos">
      <h1>Planner literário</h1>
      <p>Escolha um caderno.</p>
      <div className="cadernos-grid">
        <Link href="/literario/latino" aria-label="Seção 1: Literatura Latino-Americana">
          <Capa caderno="latino" />
        </Link>
        <Link href="/literario/leste" aria-label="Seção 2: Caligrafias do Leste Asiático">
          <Capa caderno="leste" />
        </Link>
      </div>
    </main>
  );
}
