import Link from "next/link";
import { Cover, ReadingsCover } from "@/components/cover";

export default function ReadingPlanner() {
  return (
    <main className="notebooks">
      <h1>Planner literário</h1>
      <p>Escolha um caderno.</p>
      <div className="notebooks-grid">
        <Link href="/literario/leituras" aria-label="Minhas leituras">
          <ReadingsCover />
        </Link>
        <Link href="/literario/latino" aria-label="Latino-Americana">
          <Cover notebook="latino" />
        </Link>
        <Link href="/literario/leste" aria-label="Leste Asiático">
          <Cover notebook="leste" />
        </Link>
        <Link href="/literario/curadoria" aria-label="Curadoria de Cabeceira">
          <Cover notebook="curadoria" />
        </Link>
      </div>
    </main>
  );
}
