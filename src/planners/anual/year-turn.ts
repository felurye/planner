type Entries = Record<string, string>;

/** Listas são guardadas como ids separados por vírgula. */
export const splitIds = (list = "") => list.split(",").filter(Boolean);

/** Itens removidos em versões antigas deixaram campos soltos; só conta o que ainda aparece em alguma tela. */
export const isYearInUse = (v: Entries, year: string) =>
  ["palavra", "intencao", "deixar", "visao.ids", "meta.ids", "areas", "areas.minhas", "fechamento"].some((c) => v[`${year}.${c}`]);

/**
 * O ano atual, os próximos e depois os que passaram, do mais recente ao mais antigo.
 * Em dezembro já se planeja o ano seguinte: o atual só aparece se tiver algo.
 */
export function plannerYears(v: Entries, today = new Date()) {
  const current = today.getFullYear();
  const used = [...new Set(Object.keys(v).map((k) => k.slice(0, 4)))].filter((a) => isYearInUse(v, a));
  const years = [...new Set([...used, ...(today.getMonth() === 11 ? [] : [String(current)]), String(current + 1)])].sort();
  return [...years.filter((a) => Number(a) >= current), ...years.filter((a) => Number(a) < current).reverse()];
}

/** Campos para continuar um ano em outro: todas as áreas e, das metas escolhidas, o texto e os passos, sem marcações nem prazos. */
export function carryEntries(v: Entries, from: string, to: string, goals: string[]): [string, string][] {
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
  // Os mesmos ids: trazer em dois computadores não duplica.
  for (const m of goals) {
    for (const c of ["titulo", "area", "porque", "acoes"]) copyField(`meta.${m}.${c}`);
    for (const a of splitIds(v[`${from}.meta.${m}.acoes`])) {
      for (const c of ["titulo", "ritmo", "vezes"]) copyField(`acao.${a}.${c}`);
      entries.push([`${to}.acao.${a}.inicio`, `${to}-01-01`]);
    }
  }
  if (goals.length) addIds("meta.ids", goals);
  return entries;
}
