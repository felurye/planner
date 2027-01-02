import { AREAS, PATTERNS } from "./areas";
import { inWeek, progress, RHYTHMS, type Step, type Rhythm } from "./plan";
import { splitIds } from "./year-turn";

/** Ponto da foto que não pode ficar de fora do corte, em % ("30 70"); sem ajuste, o centro. */
export function parseFocalPoint(value: string): [number, number] {
  const m = /^(\d{1,3}) (\d{1,3})$/.exec(value);
  return m ? [Math.min(100, Number(m[1])), Math.min(100, Number(m[2]))] : [50, 50];
}

/** Lê um ano do planner a partir das entradas. Usado nas telas e no painel. */
export function readYear(year: string, today: string, get: (k: string) => string) {
  const ids = (list: string) => splitIds(get(`${year}.${list}`));

  // Área fora do ano ainda se resolve: metas e quadros antigos continuam com nome e cor.
  const area = (id: string) => {
    const base = Object.hasOwn(AREAS, id) ? AREAS[id] : undefined;
    const field = (c: string) => get(`${year}.area.${id}.${c}`);
    const pattern = field("estampa");
    return {
      id,
      custom: !base,
      name: field("nome").trim() || base?.name || "Área sem nome",
      question: base?.question ?? "Como está esta parte da vida em dezembro?",
      pattern: Object.hasOwn(PATTERNS, pattern) ? pattern : base ? id : "sol",
    };
  };
  const activeIds = ids("areas").length ? ids("areas") : Object.keys(AREAS);
  const areas = activeIds.map(area);
  const allAreas = [...Object.keys(AREAS), ...ids("areas.minhas")].map(area);

  const scenes = ids("visao.ids").map((id) => {
    const field = (c: string) => get(`${year}.visao.${id}.${c}`);
    return { id, phrase: field("frase"), area: area(field("area")), image: field("imagem"), focalPoint: parseFocalPoint(field("foco")).map((n) => `${n}%`).join(" ") };
  });
  const step = (a: string): Step => {
    const v = (c: string) => get(`${year}.acao.${a}.${c}`);
    const rhythm = Object.hasOwn(RHYTHMS, v("ritmo")) ? (v("ritmo") as Rhythm) : "semanal";
    const times = rhythm === "diaria" || rhythm === "unica" ? 1 : Math.min(10, Math.max(1, parseInt(v("vezes")) || 1));
    return { id: a, title: v("titulo"), rhythm, times, start: v("inicio"), end: v("fim") };
  };
  const goals = ids("meta.ids").map((id) => {
    const field = (c: string) => get(`${year}.meta.${id}.${c}`);
    const steps = ids(`meta.${id}.acoes`).map(step);
    return { id, title: field("titulo"), area: area(field("area")), done: field("feito") === "1", steps, scene: scenes.find((x) => x.id === field("visao")) };
  });
  // Um hábito é um passo sem meta: mesmas marcações e mesmas contas, mas fora do progresso das metas.
  const habits = ids("rotina.ids").map((a) => ({ ...step(a), pattern: get(`${year}.acao.${a}.estampa`) || "sol" }));

  const isChecked = (stepId: string) => (suffix: string) => get(`${year}.acao.${stepId}.${suffix}`) === "1";

  /** Progresso da meta de 0 a 1: média dos passos. */
  const summary = (m: (typeof goals)[number]) => {
    const ps = m.steps.map((a) => progress(a, year, today, isChecked(a.id))).filter((p) => p.total);
    const average = (c: "done" | "expected") => ps.reduce((t, p) => t + p[c] / p.total, 0) / (ps.length || 1);
    return { done: m.done ? 1 : average("done"), expected: average("expected") };
  };

  /** O que há para marcar todo dia e toda semana, na semana de hoje. */
  const week = () => [...goals.filter((m) => !m.done).flatMap((m) => m.steps), ...habits].map((a) => inWeek(a, year, today, isChecked(a.id)))
    .reduce((t, p) => ({ done: t.done + p.done, total: t.total + p.total }), { done: 0, total: 0 });

  /** Áreas para um seletor: as do ano e a que já está escolhida, mesmo guardada. */
  const areaOptions = (current?: { id: string; name: string }) =>
    [...areas, ...(current && !areas.some((a) => a.id === current.id) ? [current] : [])].map(({ id, name }) => ({ id, name }));

  return { areas, allAreas, scenes, goals, habits, isChecked, summary, week, areaOptions };
}
