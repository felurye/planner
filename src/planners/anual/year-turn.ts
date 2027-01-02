type Entries = Record<string, string>;

/** Listas são guardadas como ids separados por vírgula. */
export const splitIds = (list = "") => list.split(",").filter(Boolean);

/** Quantos dias do ano têm algo no diário. */
export const countDiaryDays = (v: Entries, year: string) =>
  new Set(Object.keys(v).filter((k) => k.startsWith(`${year}.dia.`) && v[k].trim()).map((k) => k.split(".")[2])).size;

/** Itens removidos em versões antigas deixaram campos soltos; só conta o que ainda aparece em alguma tela. */
export const isYearInUse = (v: Entries, year: string) =>
  ["palavra", "intencao", "deixar", "visao.ids", "meta.ids", "areas", "areas.minhas", "fechamento", "rotina.ids", "registro.ids"].some((c) => v[`${year}.${c}`])
  || Object.keys(v).some((k) => k.startsWith(`${year}.area.`) && v[k]) // só renomear uma área já é usar o ano
  || countDiaryDays(v, year) > 0;

/**
 * O ano atual e depois os que passaram, do mais recente ao mais antigo.
 * O ano seguinte só abre em dezembro, e aí o atual só aparece se tiver algo. Ano com algo escrito nunca some.
 */
export function plannerYears(v: Entries, today = new Date()) {
  const current = today.getFullYear();
  const used = [...new Set(Object.keys(v).map((k) => k.slice(0, 4)))].filter((a) => isYearInUse(v, a));
  const years = [...new Set([...used, String(today.getMonth() === 11 ? current + 1 : current)])].sort();
  return [...years.filter((a) => Number(a) >= current), ...years.filter((a) => Number(a) < current).reverse()];
}

/** Uma vez em que algo aconteceu; `time` fica vazio se a pessoa não disse a hora. */
export type Entry = { id: string; date: string; time: string };

/** Registros do ano: sem ritmo nem meta, só quantas vezes e quando. Cada vez é um campo, para dois aparelhos não se sobreporem. */
export function readRecords(values: Entries, year: string) {
  const entries: Record<string, Entry[]> = {};
  for (const [k, v] of Object.entries(values)) {
    const m = /^(\d{4})\.registro\.([^.]+)\.d(\d{4}-\d\d-\d\d)\.(.+)$/.exec(k);
    if (m && m[1] === year) (entries[m[2]] ??= []).push({ id: m[4], date: m[3], time: v === "1" ? "" : v });
  }
  return splitIds(values[`${year}.registro.ids`]).map((id) => ({
    id,
    title: values[`${year}.registro.${id}.titulo`] ?? "",
    pattern: values[`${year}.registro.${id}.estampa`] ?? "sol",
    entries: (entries[id] ?? []).sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
  }));
}
export type TrackedRecord = ReturnType<typeof readRecords>[number];

/** Campos para continuar um ano em outro: todas as áreas e, das metas, dos hábitos e dos registros escolhidos, o texto e os passos, sem marcações nem prazos. */
export function carryEntries(v: Entries, from: string, to: string, goals: string[], habits: string[] = [], records: string[] = []): [string, string][] {
  const entries: [string, string][] = [];
  const copyField = (field: string) => { if (v[`${from}.${field}`] && !v[`${to}.${field}`]) entries.push([`${to}.${field}`, v[`${from}.${field}`]]); };
  const addIds = (list: string, ids: string[]) => {
    const joined = [...new Set([...splitIds(v[`${to}.${list}`]), ...ids])].join(",");
    if (joined) entries.push([`${to}.${list}`, joined]);
  };
  // Lista de áreas vazia quer dizer "as sugeridas".
  if (v[`${from}.areas`]) addIds("areas", splitIds(v[`${from}.areas`]));
  addIds("areas.minhas", splitIds(v[`${from}.areas.minhas`]));
  for (const k of Object.keys(v)) if (k.startsWith(`${from}.area.`)) copyField(k.slice(from.length + 1));
  const copyStep = (a: string) => {
    for (const c of ["titulo", "ritmo", "vezes", "estampa"]) copyField(`acao.${a}.${c}`);
    entries.push([`${to}.acao.${a}.inicio`, `${to}-01-01`]);
  };
  // Os mesmos ids: trazer em dois computadores não duplica.
  for (const m of goals) {
    for (const c of ["titulo", "area", "porque", "acoes"]) copyField(`meta.${m}.${c}`);
    for (const a of splitIds(v[`${from}.meta.${m}.acoes`])) copyStep(a);
  }
  if (goals.length) addIds("meta.ids", goals);
  habits.forEach(copyStep);
  if (habits.length) addIds("rotina.ids", habits);
  for (const r of records) for (const c of ["titulo", "estampa"]) copyField(`registro.${r}.${c}`);
  if (records.length) addIds("registro.ids", records);
  return entries;
}
