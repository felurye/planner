// Datas são sempre "AAAA-MM-DD": comparam como texto e não sofrem com fuso.
export const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
export const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/** O nome do planner anual: capa, menu, painel e abas saem daqui. */
export const YEARLY_NAME = "Planner";
export const yearlyName = (year: string) => `${YEARLY_NAME} ${year}`;

export const RHYTHMS = {
  diaria: { name: "Todo dia", per: "dia" },
  semanal: { name: "Toda semana", per: "semana" },
  mensal: { name: "Todo mês", per: "mês" },
  trimestral: { name: "Todo trimestre", per: "trimestre" },
  unica: { name: "Uma vez", per: "ano" },
};
export type Rhythm = keyof typeof RHYTHMS;
export type Step = { id: string; title: string; rhythm: Rhythm; times: number; start: string; end: string };
type Period = { key: string; start: string; end: string };
type IsChecked = (suffix: string) => boolean;

export const isoLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fromUtc = (d: Date) => d.toISOString().slice(0, 10);
export const addDays = (iso: string, days: number) => fromUtc(new Date(utc(iso).getTime() + days * 86_400_000));
export const mondayOf = (iso: string) => addDays(iso, -((utc(iso).getUTCDay() + 6) % 7));
/** Confere se um texto de fora, como o da barra de endereço, é uma data que existe. */
export const isDate = (text: string) => {
  const d = utc(text);
  return !isNaN(d.getTime()) && fromUtc(d) === text;
};
export const datesBetween = (start: string, end: string) => {
  const dates: string[] = [];
  for (let d = start; d <= end; d = addDays(d, 1)) dates.push(d);
  return dates;
};
/** "2 de janeiro"; com `weekday`, "Sábado, 2 de janeiro". */
export const longDate = (iso: string, weekday = false) => {
  const text = utc(iso).toLocaleDateString("pt-BR", { timeZone: "UTC", day: "numeric", month: "long", weekday: weekday ? "long" : undefined });
  return text[0].toUpperCase() + text.slice(1);
};
export const shortDate = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}`;
const latest = (a: string, b: string) => (a > b ? a : b);
const earliest = (a: string, b: string) => (a < b ? a : b);
export const clampToYear = (iso: string, year: string) => earliest(latest(iso, `${year}-01-01`), `${year}-12-31`);

/** Período (dia, semana, mês...) do ritmo que contém a data. */
export function periodOf(rhythm: Rhythm, iso: string): Period {
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const lastDay = (m: number) => fromUtc(new Date(Date.UTC(year, m, 0)));
  switch (rhythm) {
    case "diaria":
      return { key: `d${iso}`, start: iso, end: iso };
    case "semanal": {
      const s = mondayOf(iso);
      return { key: `s${s}`, start: s, end: addDays(s, 6) };
    }
    case "mensal":
      return { key: `m${iso.slice(0, 7)}`, start: `${iso.slice(0, 7)}-01`, end: lastDay(month) };
    case "trimestral": {
      const t = Math.ceil(month / 3);
      return { key: `t${year}-${t}`, start: `${year}-${String(t * 3 - 2).padStart(2, "0")}-01`, end: lastDay(t * 3) };
    }
    case "unica":
      return { key: "u", start: `${year}-01-01`, end: `${year}-12-31` };
  }
}

/** Todos os períodos da ação dentro do ano, cortados em "a partir de" e "até". */
export function periods(a: Step, year: string): Period[] {
  if (a.rhythm === "unica") return [{ key: "u", start: `${year}-01-01`, end: clampToYear(a.end || `${year}-12-31`, year) }];
  const end = earliest(a.end || `${year}-12-31`, `${year}-12-31`);
  const list: Period[] = [];
  for (let day = latest(a.start, `${year}-01-01`); day <= end; ) {
    const p = periodOf(a.rhythm, day);
    list.push({ key: p.key, start: day, end: earliest(p.end, end) });
    day = addDays(p.end, 1);
  }
  return list;
}

const countDone = (a: Step, p: Period, isChecked: IsChecked) =>
  Array.from({ length: a.times }, (_, n) => isChecked(`${p.key}.${n}`)).filter(Boolean).length;

/** `expected` conta só períodos já encerrados: a semana em curso não é atraso. */
export function progress(a: Step, year: string, today: string, isChecked: IsChecked) {
  const ps = periods(a, year);
  return {
    done: ps.reduce((t, p) => t + countDone(a, p, isChecked), 0),
    total: ps.length * a.times,
    expected: ps.filter((p) => p.end < today).length * a.times,
  };
}

/** Passos de todo dia e de toda semana, só na semana que contém a data. */
export function inWeek(a: Step, year: string, day: string, isChecked: IsChecked) {
  const start = mondayOf(day);
  const ps = a.rhythm === "diaria" || a.rhythm === "semanal" ? periods(a, year).filter((p) => p.end >= start && p.start <= addDays(start, 6)) : [];
  return { done: ps.reduce((t, p) => t + countDone(a, p, isChecked), 0), total: ps.length * a.times };
}

/** Cada período entra no mês em que termina. */
export function byMonth(a: Step, year: string, isChecked: IsChecked) {
  const months = Array.from({ length: 12 }, () => ({ done: 0, total: 0 }));
  for (const p of periods(a, year)) {
    const m = months[Number(p.end.slice(5, 7)) - 1];
    m.done += countDone(a, p, isChecked);
    m.total += a.times;
  }
  return months;
}
