import content from "./content.json";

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
