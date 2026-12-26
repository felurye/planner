import Link from "next/link";
import { notFound } from "next/navigation";
import { Svg } from "@/components/capa";
import { Area, Check } from "@/components/fields";
import { leste, slug } from "@/planners/literario";

// Todas as rotas vêm de generateStaticParams; a espera real é a sessão, já em <Suspense> no layout.
export const instant = false;

export function generateStaticParams() {
  return leste.eixos.map((e) => ({ eixo: e.id }));
}

export default async function Eixo({ params }: PageProps<"/literario/leste/eixo/[eixo]">) {
  const { eixo: id } = await params;
  const i = leste.eixos.findIndex((e) => e.id === id);
  if (i < 0) notFound();
  const e = leste.eixos[i];
  const prox = leste.eixos[i + 1];

  return (
    <main className="leste">
      <div className="spread">
        <section className="page eixo-capa" style={{ background: e.color }}>
          <Svg markup={e.iconSvg} className="icone" />
          <p className="kicker">Eixo {e.number} de {leste.eixos.length}</p>
          <h1>{e.title}</h1>
          <p>{e.intro}</p>
        </section>
        <section className="page grade eixo-livros">
          <h2>Livros indicados</h2>
          <ul>
            {e.books.map((b) => (
              <li key={b.title}>
                <div>
                  <p className="titulo">{b.title}</p>
                  <p>{b.author}</p>
                </div>
                {"note" in b && <span className="nota">{b.note}</span>}
                <Check k={`leste.${e.id}.lido.${slug(b.title)}`} label={`Li ${b.title}`}>
                  <span className="lido">LIDO</span>
                </Check>
              </li>
            ))}
          </ul>
          <h2>Notas de leitura</h2>
          <Area k={`leste.${e.id}.notas`} label={`Notas de leitura: ${e.title}`} rows={8} />
          {e.quote && (
            <figure>
              <blockquote>“{e.quote.text}”</blockquote>
              <figcaption>{e.quote.author}</figcaption>
            </figure>
          )}
        </section>
      </div>
      <nav className="pager">
        <Link href="/literario/leste">Apresentação</Link>
        {prox && <Link href={`/literario/leste/eixo/${prox.id}`}>Próximo: {prox.title}</Link>}
      </nav>
    </main>
  );
}
