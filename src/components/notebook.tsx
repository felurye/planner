import Link from "next/link";
import { Page } from "./page-turn";
import { placeAndYear, readKeys, type NotebookId, type Planner, type Quote as QuoteInfo, type Theme } from "@/planners/literario";
import { Svg } from "./cover";
import { Area, Check } from "./fields";
import { ReadCount } from "./read-count";

/** As partes das páginas de um caderno. As cores vêm de --ink e --accent, uma dupla por caderno. */

export function Quote({ quote }: { quote: QuoteInfo }) {
  return (
    <figure>
      <blockquote>“{quote.text}”</blockquote>
      <figcaption>{quote.author}</figcaption>
    </figure>
  );
}

export function ThemeList({ notebook, themes }: { notebook: NotebookId; themes: Theme[] }) {
  return (
    <ol className="toc">
      {themes.map((t, i) => (
        <li key={t.id}>
          <span className="num">{i + 1}</span>
          <Link href={`/literario/${notebook}/${t.id}`}>{t.title}</Link>
          <ReadCount keys={readKeys(notebook, t)} />
        </li>
      ))}
    </ol>
  );
}

export function Glossary({ items }: { items: NonNullable<Planner["glossary"]> }) {
  return (
    <section className="page glossary">
      <h2>Glossário da capa</h2>
      <p>Os caracteres que aparecem na capa, e o que significam.</p>
      <ul>
        {items.map((g) => (
          <li key={g.chars}>
            <span lang={g.lang} className={`glyph glyph-${g.lang}`}>{g.chars}</span>
            <div>
              <p><strong>{g.romanization}</strong></p>
              <p>{g.meaning}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** O caderno aberto em um tema: a capa em cor lisa com o ícone, e os livros e as notas na folha pontilhada. */
export function ThemeSpread({ notebook, theme, position }: { notebook: NotebookId; theme: Theme; position: string }) {
  return (
    <div className="spread">
      <Page side="left">
        <section className="page theme-cover" style={{ backgroundColor: theme.color }}>
          <div className="theme-heading">
            <Svg markup={theme.iconSvg} className="icon" />
            <p className="kicker">{position}</p>
            <h1>{theme.title}</h1>
            <p className="description">{theme.intro}</p>
          </div>
        </section>
      </Page>
      <ThemeBooks notebook={notebook} theme={theme} />
    </div>
  );
}

function ThemeBooks({ notebook, theme }: { notebook: NotebookId; theme: Theme }) {
  const keys = readKeys(notebook, theme);
  return (
    <Page side="right">
      <section className="page theme-books">
        <div className="books">
          <h2>Livros indicados</h2>
          <ul>
            {theme.books.map((b, n) => (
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
          <Area k={`${notebook}.${theme.id}.notas`} label={`Notas de leitura: ${theme.title}`} rows={8} />
          {theme.quote && <Quote quote={theme.quote} />}
        </div>
      </section>
    </Page>
  );
}
