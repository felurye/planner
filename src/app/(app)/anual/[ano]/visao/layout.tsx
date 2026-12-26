"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Azulejo } from "@/planners/anual/areas";
import { useAno, useDados } from "@/planners/anual/dados";

export default function VisaoLayout({ children }: { children: React.ReactNode }) {
  const { ano } = useAno();
  const areas = useDados((d) => d.areas.map((a) => ({ ...a, n: d.visoes.filter((v) => v.area.id === a.id).length })));
  const atual = usePathname();
  const base = `/anual/${ano}/visao`;
  const corrente = (href: string) => (atual === href ? ("page" as const) : undefined);

  return (
    <section className="page grade visao">
      <header className="visao-topo">
        <h1>Vision board</h1>
        <nav aria-label="Ver o board">
          <Link className="botao" href={base} aria-current={corrente(base)}>Board inteiro</Link>
          <Link className="botao" href={`${base}/areas`} aria-current={corrente(`${base}/areas`)}>Escolher áreas</Link>
        </nav>
      </header>
      <nav aria-label="Áreas do ano">
        <ul className="areas">
          {areas.map((a) => (
            <li key={a.id}>
              <Link href={`${base}/${a.id}`} aria-current={corrente(`${base}/${a.id}`)}>
                <Azulejo estampa={a.estampa} />
                <span>{a.nome}</span>
                <small>{a.n === 0 ? "vazia" : a.n === 1 ? "1 cena" : `${a.n} cenas`}</small>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {children}
    </section>
  );
}
