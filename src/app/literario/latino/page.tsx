import Link from "next/link";
import { Capa } from "@/components/capa";
import { Check, Line } from "@/components/fields";
import { latino } from "@/planners/literario";

export default function Latino() {
  return (
    <main className="latino">
      <div className="spread">
        <section className="page page-center">
          <Capa caderno="latino" />
        </section>
        <section className="page sumario">
          <h1 className="tag">Sumário</h1>
          <p>{latino.intro}</p>
          <ol className="toc">
            {latino.temas.map((t, i) => (
              <li key={t.id}>
                <span className="num">{String(i + 1).padStart(2, "0")}</span>
                <Link href={`/literario/latino/${t.id}`}>{t.title}</Link>
                <span className="count">{t.books.length} livros</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
      <div className="spread">
        <section className="page sumario">
          <h2 className="tag">Livros que quero ler</h2>
          <ul className="lines">
            {Array.from({ length: 20 }, (_, i) => (
              <li key={i}>
                <Line k={`latino.quero-ler.${i}`} label={`Livro que quero ler ${i + 1}`} />
                <Check k={`latino.quero-ler.${i}.lido`} label={`Livro ${i + 1} lido`} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
