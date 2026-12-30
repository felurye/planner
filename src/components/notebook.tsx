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

type ThemeProps = { notebook: NotebookId; theme: Theme; position: string };

/** Cor lisa com o ícone acima do título; livros e notas na mesma folha pontilhada. */
function IconTheme({ notebook, theme, position }: ThemeProps & { theme: Extract<Theme, { iconSvg: string }> }) {
  return (
    <div className="spread theme-icon" style={{ "--cover": theme.color } as React.CSSProperties}>
      <Page side="left">
        <section className="page theme-cover">
          <div className="theme-heading">
            <Svg markup={theme.iconSvg} className="icon" />
            <ThemeHeading theme={theme} position={position} />
          </div>
        </section>
      </Page>
      <ThemeBooks notebook={notebook} theme={theme} />
    </div>
  );
}

/** Estampa com o título em uma placa; livros em um painel de cor e notas na folha pontilhada. */
function PatternTheme({ notebook, theme, position }: ThemeProps & { theme: Extract<Theme, { patternSvg: string }> }) {
  return (
    <div className="spread theme-pattern" style={{ "--cover": theme.titleBg, "--panel": theme.panel } as React.CSSProperties}>
      <Page side="left">
        <section className="page theme-cover">
          <Svg markup={theme.patternSvg} className="pattern" />
          <div className="theme-heading">
            <ThemeHeading theme={theme} position={position} />
          </div>
        </section>
      </Page>
      <ThemeBooks notebook={notebook} theme={theme} />
    </div>
  );
}

/** O caderno aberto em um tema, no layout da capa que ele tem. */
export function ThemeSpread({ theme, ...props }: ThemeProps) {
  return "patternSvg" in theme ? <PatternTheme theme={theme} {...props} /> : <IconTheme theme={theme} {...props} />;
}

function ThemeHeading({ theme, position }: { theme: Theme; position: string }) {
  return (
    <>
      <p className="kicker">{position}</p>
      <h1>{theme.title}</h1>
      <p className="description">{theme.intro}</p>
    </>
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
