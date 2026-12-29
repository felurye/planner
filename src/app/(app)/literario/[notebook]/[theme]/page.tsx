import Link from "next/link";
import { notFound } from "next/navigation";
import { Svg } from "@/components/cover";
import { Area, Check } from "@/components/fields";
import { Page, TurnLink } from "@/components/page-turn";
import { notebooks, isNotebook, placeAndYear, readKeys } from "@/planners/literario";

export function generateStaticParams() {
  return Object.entries(notebooks).flatMap(([notebook, c]) => c.themes.map((t) => ({ notebook, theme: t.id })));
}

export async function generateMetadata({ params }: PageProps<"/literario/[notebook]/[theme]">) {
  const { notebook, theme } = await params;
  return { title: isNotebook(notebook) ? notebooks[notebook].themes.find((t) => t.id === theme)?.title : undefined };
}

export default async function Theme({ params }: PageProps<"/literario/[notebook]/[theme]">) {
  const { notebook, theme } = await params;
  if (!isNotebook(notebook)) notFound();
  const { themes } = notebooks[notebook];
  const i = themes.findIndex((t) => t.id === theme);
  if (i < 0) notFound();
  const t = themes[i];
  const keys = readKeys(notebook, t);
  const prev = themes[i - 1];
  const next = themes[i + 1];

  return (
    <main className={notebook}>
      <Page side="stack">
        <div className="notebook">
        <div className="spread">
          <Page side="left">
            <section className="page theme-cover" style={{ background: t.color }}>
              {t.patternSvg && <Svg markup={t.patternSvg} className="pattern" />}
              {t.iconSvg && <Svg markup={t.iconSvg} className="icon" />}
              <div className="theme-title">
                <p className="kicker">Tema {i + 1} de {themes.length}</p>
                <h1 style={{ background: t.titleBg }}>{t.title}</h1>
                <p className="intro">{t.intro}</p>
              </div>
            </section>
          </Page>
          <Page side="right">
            <section className="page theme-books">
              <div className="books" style={{ background: t.panel }}>
                <h2>Livros indicados</h2>
                <ul>
                  {t.books.map((b, n) => (
                    <li key={b.title}>
                      <Check k={keys[n]} label={`Li ${b.title}`} />
                      <div>
                        <p><em>{b.title}</em>, {b.author}</p>
                        <p className="detail">{placeAndYear(b)}</p>
                        {b.note && <p>{b.note}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="notes">
                <h2>Notas de leitura</h2>
                <Area k={`${notebook}.${t.id}.notas`} label={`Notas de leitura: ${t.title}`} rows={8} />
                {t.quote && (
                  <figure>
                    <blockquote>“{t.quote.text}”</blockquote>
                    <figcaption>{t.quote.author}</figcaption>
                  </figure>
                )}
              </div>
            </section>
          </Page>
        </div>
        <nav className="pager" aria-label="Outras páginas do caderno">
          {prev && <TurnLink back href={`/literario/${notebook}/${prev.id}`}>Anterior: {prev.title}</TurnLink>}
          <Link href={`/literario/${notebook}`}>Sumário</Link>
          {next && <TurnLink href={`/literario/${notebook}/${next.id}`}>Próximo: {next.title}</TurnLink>}
        </nav>
      </div>
      </Page>
    </main>
  );
}
