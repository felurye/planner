import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { ReadCount } from "@/components/read-count";
import { notebooks, isNotebook, readKeys } from "@/planners/literario";

export function generateStaticParams() {
  return Object.keys(notebooks).map((notebook) => ({ notebook }));
}

export async function generateMetadata({ params }: PageProps<"/literario/[notebook]">) {
  const { notebook } = await params;
  return { title: isNotebook(notebook) ? notebooks[notebook].name : undefined };
}

export default async function Contents({ params }: PageProps<"/literario/[notebook]">) {
  const { notebook } = await params;
  if (!isNotebook(notebook)) notFound();
  const c = notebooks[notebook];

  return (
    <main className={notebook}>
      <div className="spread">
        <section className="page page-center">
          <Cover notebook={notebook} />
        </section>
        <section className="page contents">
          <h1>Sumário</h1>
          <p>{c.intro}</p>
          <h2>Temas</h2>
          <ol className="toc">
            {c.themes.map((t, i) => (
              <li key={t.id}>
                <span className="num">{i + 1}</span>
                <Link href={`/literario/${notebook}/${t.id}`}>{t.title}</Link>
                <ReadCount keys={readKeys(notebook, t)} />
              </li>
            ))}
          </ol>
          {c.places && (
            <>
              <h2>De onde vêm os livros</h2>
              <ul className="chips">
                {c.places.map((l) => <li key={l}>{l}</li>)}
              </ul>
            </>
          )}
          {c.quote && (
            <figure>
              <blockquote>“{c.quote.text}”</blockquote>
              <figcaption>{c.quote.author}</figcaption>
            </figure>
          )}
          {c.credit && <p className="credit">{c.credit}</p>}
        </section>
      </div>
      {c.glossary && (
        <div className="spread">
          <section className="page glossary">
            <h2>Glossário da capa</h2>
            <p>Os caracteres que aparecem na capa, e o que significam.</p>
            <ul>
              {c.glossary.map((g) => (
                <li key={g.chars}>
                  <span lang={g.lang} className={`glyph glyph-${g.lang}`}>{g.chars}</span>
                  <div>
                    <p className="rom">{g.romanization}</p>
                    <p>{g.meaning}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
