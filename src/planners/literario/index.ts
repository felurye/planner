import content from "./content.json" with { type: "json" };

type Quote = { text: string; author: string };
type Theme = {
  id: string;
  title: string;
  intro: string;
  books: { title: string; author?: string; country?: string; note?: string }[];
  quote?: Quote | null;
  // A capa do tema: estampa com placa no latino, cor com ícone no leste.
  patternSvg?: string;
  titleBg?: string;
  panel?: string;
  iconSvg?: string;
  color?: string;
};
type Planner = {
  name: string;
  intro: string;
  themes: Theme[];
  places: string[];
  quote: Quote;
  glossary?: { lang: string; chars: string; romanization: string; meaning: string }[];
};

/** Os cadernos têm a mesma estrutura; só as capas, as cores e os tipos mudam. */
export const latino: Planner = content.latino;
export const leste: Planner = content.leste;
export const notebooks = { latino, leste };
type Id = keyof typeof notebooks;
export const isNotebook = (id: string): id is Id => Object.hasOwn(notebooks, id);

// Marcação estática vinda do canvas de design (não é entrada de usuário).
export const covers = { latino: content.latinoCover, leste: content.lesteCover };

export const slug = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

// ===== Minhas leituras: o que está nos cadernos e o que a pessoa acrescentou =====

export const READINGS_NAME = "Minhas leituras";
type Book = { id: string; title: string; author: string; origin?: { name: string; href: string } };
export type Reading = Book & { read: boolean; cover: string; hasNotes: boolean };
type Values = Record<string, string>;

/** Os livros indicados. O id tem pontos ("latino.<tema>.<livro>"); o dos livros da pessoa, não. */
export const indicated: Book[] = Object.entries(notebooks).flatMap(([notebook, c]) => c.themes.flatMap((t) => t.books.map((b) => ({
  id: `${notebook}.${t.id}.${slug(b.title)}`, title: b.title, author: b.author ?? "",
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
