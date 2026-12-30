import content from "./content.json" with { type: "json" };

export type Quote = { text: string; author: string };
/** O que identifica um livro em qualquer lista. */
type BookInfo = {
  title: string;
  author: string;
  /** De onde vem quem escreveu. */
  country?: string;
  /** O estado, quando o tema é por estado do Brasil. */
  state?: string;
  /** A primeira publicação; texto, porque há "c. 170-180" e "séc. XVII". */
  year?: string;
};
type ThemeInfo = {
  id: string;
  title: string;
  intro: string;
  books: (BookInfo & { country: string; note?: string; /** O id do mesmo livro em outro caderno: a marcação é uma só. */ sameAs?: string })[];
  quote?: Quote | null;
};
/** Todo tema tem um dos dois layouts de capa, em components/notebook.tsx: ícone sobre cor lisa ou estampa com placa. */
export type Theme = ThemeInfo & ({ iconSvg: string; color: string } | { patternSvg: string; titleBg: string; panel: string });
export type Planner = {
  name: string;
  intro: string;
  themes: Theme[];
  quote?: Quote;
  credit?: string;
  glossary?: { lang: string; chars: string; romanization: string; meaning: string }[];
};

/** Os cadernos têm a mesma estrutura; só as capas e as cores mudam. */
export const latino: Planner = content.latino;
export const leste: Planner = content.leste;
const curadoria: Planner = content.curadoria;
export const notebooks = { latino, leste, curadoria };
export type NotebookId = keyof typeof notebooks;
export const isNotebook = (id: string): id is NotebookId => Object.hasOwn(notebooks, id);

// Marcação estática vinda do canvas de design (não é entrada de usuário).
export const covers = { latino: content.latinoCover, leste: content.lesteCover, curadoria: content.curadoriaCover };

const slug = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/** Cada parte do nome com inicial maiúscula; "de", "da", "e" ficam minúsculos, e "(org.)" como está. */
export const properName = (s: string) =>
  (s === s.toUpperCase() ? s.toLowerCase() : s).replace(/\([^)]*\)|(?<=\s)(d[aeo]s?|del|di|e|la|van|von|y)(?=\s)|[\p{L}\p{M}.'’]+/giu,
    (w, particle?: string) => particle?.toLowerCase() ?? w[0].toUpperCase() + w.slice(1));

/** "Acre, Brasil · 1976". Vazio nos livros que a pessoa acrescentou, que não têm esses dados. */
export const placeAndYear = (b: BookInfo) => [[b.state, b.country].filter(Boolean).join(", "), b.year].filter(Boolean).join(" · ");

// ===== Minhas leituras: o que está nos cadernos e o que a pessoa acrescentou =====

export const READINGS_NAME = "Minhas leituras";
type Book = BookInfo & { id: string; origin?: { name: string; href: string } };
export type Reading = Book & { read: boolean; cover: string; hasNotes: boolean };
type Values = Record<string, string>;

const bookId = (notebook: string, theme: Theme, b: Theme["books"][number]) => b.sameAs ?? `${notebook}.${theme.id}.${slug(b.title)}`;
/** A chave de "lido" de cada livro de um tema, na ordem dos livros. */
export const readKeys = (notebook: string, theme: Theme) => theme.books.map((b) => readKey(bookId(notebook, theme, b)));

/** Os livros indicados, sem repetir o que está em dois cadernos. O id tem pontos ("latino.<tema>.<livro>"); o dos livros da pessoa, não. */
export const indicated: Book[] = Object.entries(notebooks).flatMap(([notebook, c]) => c.themes.flatMap((t) => t.books.filter((b) => !b.sameAs).map((b) => ({
  id: bookId(notebook, t, b), title: b.title, author: b.author, country: b.country, state: b.state, year: b.year,
  origin: { name: `${c.name}: ${t.title}`, href: `/literario/${notebook}/${t.id}` },
}))));

export const readingKey = (id: string, field: "titulo" | "autor" | "estante" | "notas" | "capa") => `leituras.${id}.${field}`;
/** Nos livros indicados é a própria marcação do caderno: marcar em um lugar marca no outro. */
export const readKey = (id: string) => {
  const [notebook, theme, book] = id.split(".");
  return book ? `${notebook}.${theme}.lido.${book}` : `leituras.${id}.lido`;
};

export function findReading(values: Values, id: string): Reading | undefined {
  const book = indicated.find((b) => b.id === id) ??
    (values[readingKey(id, "estante")] ? { id, title: values[readingKey(id, "titulo")] ?? "", author: values[readingKey(id, "autor")] ?? "" } : undefined);
  return book && { ...book, read: values[readKey(id)] === "1", cover: values[readingKey(id, "capa")] ?? "", hasNotes: !!values[readingKey(id, "notas")]?.trim() };
}

/** Tudo o que foi lido em qualquer caderno, mais o que foi posto na estante, em ordem alfabética. */
export function readings(values: Values): Reading[] {
  const own = Object.keys(values).flatMap((k) => /^leituras\.([^.]+)\.estante$/.exec(k)?.[1] ?? []);
  const fromNotebooks = indicated.filter((b) => values[readKey(b.id)] === "1" || values[readingKey(b.id, "estante")]).map((b) => b.id);
  return [...own, ...fromNotebooks].map((id) => findReading(values, id)!).sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}

/** O mesmo livro já na estante ou indicado em um caderno. Sem autor em um dos lados, vale o título. */
export const sameBook = (values: Values, title: string, author: string) =>
  [...readings(values), ...indicated].find((b) => slug(b.title) === slug(title) && (!author || !b.author || slug(b.author) === slug(author)));
