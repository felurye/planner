import Link from "next/link";
import { notFound } from "next/navigation";
import { Svg } from "@/components/capa";
import { Area, Check } from "@/components/fields";
import { latino, slug } from "@/planners/literario";

// Todas as rotas vêm de generateStaticParams; a espera real é a sessão, já em <Suspense> no layout.
export const instant = false;

export function generateStaticParams() {
  return latino.temas.map((t) => ({ tema: t.id }));
}

export default async function Tema({ params }: PageProps<"/literario/latino/[tema]">) {
  const { tema: id } = await params;
  const i = latino.temas.findIndex((t) => t.id === id);
  if (i < 0) notFound();
  const t = latino.temas[i];
  const prox = latino.temas[i + 1];

  return (
    <main className="latino">
      <div className="spread">
        <section className="page tema-capa">
          <Svg markup={t.patternSvg} className="pattern" />
          <div className="tema-titulo">
            <h1 style={{ background: t.titleBg }}>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
        </section>
        <section className="page tema-livros">
          <div className="indica" style={{ background: t.panel }}>
            <h2>TAG indica</h2>
            <ul>
              {t.books.map((b) => (
                <li key={b.title}>
                  <Check k={`latino.${t.id}.lido.${slug(b.title)}`} label={`Li ${b.title}`} />
                  <div>
                    <p>
                      <em>{b.title}</em>
                      {b.author && `, ${b.author}`}
                    </p>
                    <p className="pais">{b.country}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="notas">
            <h2>Notas de leitura</h2>
            <Area k={`latino.${t.id}.notas`} label={`Notas de leitura: ${t.title}`} rows={8} />
            {t.quote && (
              <figure>
                <blockquote>“{t.quote.text}”</blockquote>
                <figcaption>{t.quote.author}</figcaption>
              </figure>
            )}
          </div>
        </section>
      </div>
      <nav className="pager">
        <Link href="/literario/latino">Sumário</Link>
        {prox && <Link href={`/literario/latino/${prox.id}`}>Próximo: {prox.title}</Link>}
      </nav>
    </main>
  );
}
