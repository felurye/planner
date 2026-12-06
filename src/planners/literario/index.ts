import content from "./content.json";

export const ANO = 2026;

export const latino = content.latino;
export const leste = content.leste;
// Marcação estática vinda do canvas de design (não é entrada de usuário).
export const capas = { latino: content.latinoCapa, leste: content.lesteCapa };

export const slug = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export { MESES, semanasDoMes } from "./calendar";
