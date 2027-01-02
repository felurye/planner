// Sem imports: os testes leem este arquivo direto no Node.

const INK = "#32292A";
const LIGHT = "#FFF9ED";
const dot = (x: number, y: number, r: number, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const oval = (x: number, y: number, rx: number, ry: number, fill = INK) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const line = (d: string, width = 4, stroke = INK) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
/** Contorno com `points` pontas, em volta do centro do rosto. */
const spikes = (points: number, inner: number, outer: number) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 ? inner : outer;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    return `${i ? "L" : "M"}${(46 + radius * Math.cos(angle)).toFixed(1)} ${(47 + radius * Math.sin(angle)).toFixed(1)}`;
  }).join("") + "Z";

/** Cada família tem cor e forma próprias, para ninguém depender só da cor. `x` e `y` são o centro do rosto em 92×92. */
export const FAMILIES = {
  up: { name: "Para cima", background: "#F6D98B", color: "#EFA92F", x: 46, y: 45, body: shape(spikes(12, 31, 42), "#D9692F") + dot(46, 47, 30, "#F4B73B") },
  tender: { name: "Com afeto", background: "#F7D3D9", color: "#E8879C", x: 46, y: 38, body: shape("M46 84C-16 44 14 -4 46 20C78 -4 108 44 46 84Z", "#E8879C") },
  peace: { name: "Em paz", background: "#CFE5D3", color: "#6DB08A", x: 46, y: 50, body: shape("M46 22C44 10 52 3 64 4C64 16 56 22 46 22Z", "#285E54") + shape("M46 20C72 20 82 36 82 53C82 74 68 84 46 84S10 74 10 53C10 36 20 20 46 20Z", "#7DBB96") },
  tired: { name: "Sem energia", background: "#EBE0CE", color: "#B9A58A", x: 46, y: 47, body: shape("M8 82Q2 70 16 66Q20 58 20 46Q22 20 46 20T72 46Q72 58 78 66Q92 70 84 82Z", "#BFAC92") },
  down: { name: "Para baixo", background: "#CFE0F2", color: "#5F8FC4", x: 46, y: 54, body: shape("M46 5Q76 38 76 58A30 29 0 0 1 16 58Q16 38 46 5Z", "#6D9BCE") },
  alert: { name: "Em alerta", background: "#DDD2EC", color: "#8E74BD", x: 46, y: 45, body: shape(spikes(9, 31, 43), "#9A82C6") },
  angry: { name: "Com raiva", background: "#F6C9B8", color: "#CF4630", x: 46, y: 54, body: shape("M50 3Q60 18 68 28Q72 24 72 16Q86 36 82 58Q78 86 46 86T10 58Q10 42 22 28Q24 36 30 38Q32 16 50 3Z", "#DB5138") },
};
export type Family = keyof typeof FAMILIES;

const halfEye = (x: number, y: number, pupil: string) => shape(`M${x - 8} ${y}H${x + 8}A8 8 0 0 1 ${x - 8} ${y}Z`, LIGHT) + pupil + line(`M${x - 8} ${y}H${x + 8}`);
/** `side` é 1 no olho esquerdo e -1 no direito. */
const EYES = {
  dot: (x: number, y: number) => dot(x, y, 4.2),
  happy: (x: number, y: number) => line(`M${x - 6} ${y + 2}Q${x} ${y - 7} ${x + 6} ${y + 2}`),
  closed: (x: number, y: number) => line(`M${x - 6} ${y - 1}Q${x} ${y + 6} ${x + 6} ${y - 1}`),
  flat: (x: number, y: number) => line(`M${x - 6} ${y}H${x + 6}`),
  wide: (x: number, y: number) => dot(x, y, 8, LIGHT) + dot(x, y, 3),
  aside: (x: number, y: number) => dot(x, y, 7.5, LIGHT) + dot(x + 3.5, y + 1, 3.6),
  up: (x: number, y: number) => dot(x, y, 7.5, LIGHT) + dot(x + 1, y - 3.5, 3.6),
  down: (x: number, y: number) => dot(x, y, 7.5, LIGHT) + dot(x - 1, y + 3.8, 3.5),
  half: (x: number, y: number) => halfEye(x, y, dot(x, y + 3.5, 3.4)),
  halfAside: (x: number, y: number) => halfEye(x, y, dot(x + 4, y + 3.5, 3.2)),
  squeezed: (x: number, y: number, side: number) => line(`M${x - 5 * side} ${y - 5}L${x + 5 * side} ${y}L${x - 5 * side} ${y + 5}`),
  star: (x: number, y: number) => shape(`M${x} ${y - 9}L${x + 2.6} ${y - 2.6}L${x + 9} ${y}L${x + 2.6} ${y + 2.6}L${x} ${y + 9}L${x - 2.6} ${y + 2.6}L${x - 9} ${y}L${x - 2.6} ${y - 2.6}Z`, LIGHT),
  heart: (x: number, y: number) => shape(`M${x} ${y + 8}C${x - 15} ${y - 2} ${x - 6} ${y - 11} ${x} ${y - 4}C${x + 6} ${y - 11} ${x + 15} ${y - 2} ${x} ${y + 8}Z`, "#A3261B"),
  uneven: (x: number, y: number, side: number) => (side > 0 ? dot(x, y, 8, LIGHT) + dot(x, y, 3) : dot(x, y, 3.6)),
};
const MOUTHS = {
  smile: (x: number, y: number) => line(`M${x - 10} ${y}Q${x} ${y + 11} ${x + 10} ${y}`),
  laugh: (x: number, y: number) => shape(`M${x - 13} ${y - 2}H${x + 13}Q${x + 11} ${y + 14} ${x} ${y + 14}T${x - 13} ${y - 2}Z`, INK) + shape(`M${x - 7} ${y + 10}Q${x} ${y + 4} ${x + 7} ${y + 10}Q${x + 3} ${y + 14} ${x} ${y + 14}T${x - 7} ${y + 10}Z`, "#E2674A"),
  small: (x: number, y: number) => line(`M${x - 5} ${y + 1}Q${x} ${y + 6} ${x + 5} ${y + 1}`),
  smirk: (x: number, y: number) => line(`M${x - 8} ${y + 4}Q${x + 4} ${y + 6} ${x + 10} ${y - 2}`),
  flat: (x: number, y: number) => line(`M${x - 9} ${y + 4}H${x + 9}`),
  sad: (x: number, y: number) => line(`M${x - 9} ${y + 8}Q${x} ${y - 3} ${x + 9} ${y + 8}`),
  open: (x: number, y: number) => oval(x, y + 5, 5, 6.5),
  blow: (x: number, y: number) => dot(x + 2, y + 4, 3.6),
  yawn: (x: number, y: number) => oval(x, y + 6, 9, 10) + oval(x, y + 12, 5, 3.5, "#E2674A"),
  wavy: (x: number, y: number) => line(`M${x - 12} ${y + 5}q4 -7 8 0t8 0t8 0`),
  teeth: (x: number, y: number) => `<rect x="${x - 13}" y="${y - 2}" width="26" height="12" rx="3" fill="${LIGHT}" stroke="${INK}" stroke-width="3.5"/>` + line(`M${x - 5} ${y - 1}v10M${x + 4} ${y - 1}v10`, 2.5),
  crooked: (x: number, y: number) => line(`M${x - 9} ${y + 7}L${x + 9} ${y + 2}`),
  scream: (x: number, y: number) => shape(`M${x - 10} ${y + 13}Q${x} ${y - 10} ${x + 10} ${y + 13}Q${x} ${y + 8} ${x - 10} ${y + 13}Z`, INK),
};
const BROWS = {
  none: () => "",
  angry: (x: number, y: number) => line(`M${x - 19} ${y - 14}L${x - 5} ${y - 8}M${x + 19} ${y - 14}L${x + 5} ${y - 8}`),
  worried: (x: number, y: number) => line(`M${x - 18} ${y - 9}L${x - 7} ${y - 14}M${x + 18} ${y - 9}L${x + 7} ${y - 14}`, 3.5),
  raised: (x: number, y: number) => line(`M${x - 17} ${y - 13}Q${x - 11} ${y - 18} ${x - 5} ${y - 13}M${x + 5} ${y - 13}Q${x + 11} ${y - 18} ${x + 17} ${y - 13}`, 3.5),
};

const drop = (x: number, y: number, fill = "#304D73") => shape(`M${x} ${y}q6 8 0 12q-6 -4 0 -12Z`, fill);
const sparkle = (x: number, y: number, r: number, fill: string) => {
  const s = r * 0.28;
  return shape(`M${x} ${y - r}L${x + s} ${y - s}L${x + r} ${y}L${x + s} ${y + s}L${x} ${y + r}L${x - s} ${y + s}L${x - r} ${y}L${x - s} ${y - s}Z`, fill);
};
const blush = (x: number, y: number, fill: string) => oval(x - 20, y + 8, 6, 4, fill) + oval(x + 20, y + 8, 6, 4, fill);

const face = (name: string, family: Family, eyes: keyof typeof EYES, mouth: keyof typeof MOUTHS, brows: keyof typeof BROWS = "none", details = "", scale = 1) => {
  const { x, y, body, background } = FAMILIES[family];
  const figure = body + EYES[eyes](x - 12, y, 1) + EYES[eyes](x + 12, y, -1) + MOUTHS[mouth](x, y + 13) + BROWS[brows](x, y);
  const art = `<rect width="92" height="92" fill="${background}"/>${scale === 1 ? figure : `<g transform="translate(46 88) scale(${scale}) translate(-46 -88)">${figure}</g>`}${details}`;
  return { name, family, art };
};

/** As emoções, na ordem em que aparecem. As chaves ficam gravadas em `<ano>.dia.<data>.humor`: não mude nenhuma. */
export const EMOTIONS: Record<string, ReturnType<typeof face>> = {
  alegria: face("Alegria", "up", "happy", "laugh"),
  animacao: face("Animação", "up", "star", "laugh", "none", sparkle(10, 12, 9, "#A23F29") + sparkle(83, 80, 8, "#A23F29")),
  orgulho: face("Orgulho", "up", "closed", "smirk", "none", shape("M30 20L27 3L38 11L46 1L54 11L65 3L62 20Z", "#8D3046")),
  surpresa: face("Surpresa", "up", "wide", "open", "raised"),
  amor: face("Amor", "tender", "heart", "smile"),
  carinho: face("Carinho", "tender", "happy", "small", "none", blush(46, 38, "#C7516E")),
  gratidao: face("Gratidão", "tender", "closed", "smile", "none", sparkle(13, 76, 10, "#8D3046") + sparkle(80, 78, 8, "#8D3046") + blush(46, 38, "#C7516E")),
  saudade: face("Saudade", "tender", "up", "small", "worried", drop(30, 46)),
  calma: face("Calma", "peace", "closed", "smile"),
  alivio: face("Alívio", "peace", "closed", "blow", "raised", line("M62 68h12M64 76h16", 3.5, LIGHT) + drop(74, 26)),
  satisfacao: face("Satisfação", "peace", "happy", "smirk", "none", blush(46, 50, "#4E9470")),
  esperanca: face("Esperança", "peace", "up", "smile", "none", sparkle(15, 14, 10, "#E28B15") + sparkle(82, 16, 7, "#E28B15")),
  cansaco: face("Cansaço", "tired", "half", "yawn", "none", line("M64 20h9l-9 10h9M78 5h8l-8 9h8", 3.5) + line("M28 59q7 4 13 0M51 59q7 4 13 0", 2.5, "#7A6850")),
  tedio: face("Tédio", "tired", "halfAside", "crooked"),
  apatia: face("Apatia", "tired", "flat", "flat"),
  confusao: face("Confusão", "tired", "uneven", "wavy", "none", line("M72 12q1 -9 9 -8t6 10q-6 4 -6 9", 4, "#8D3046") + dot(81, 31, 2.6, "#8D3046")),
  tristeza: face("Tristeza", "down", "dot", "sad", "worried", drop(31, 60, LIGHT)),
  solidao: face("Solidão", "down", "down", "small", "worried", "", 0.62),
  decepcao: face("Decepção", "down", "closed", "sad", "worried"),
  culpa: face("Culpa", "down", "down", "wavy", "worried", drop(70, 26)),
  ansiedade: face("Ansiedade", "alert", "wide", "wavy", "worried", drop(12, 12) + drop(80, 70)),
  estresse: face("Estresse", "alert", "squeezed", "teeth", "none", shape("M10 3L2 17H9L6 28L17 12H10Z", "#E28B15") + shape("M84 64L76 78H83L80 89L91 73H84Z", "#E28B15")),
  medo: face("Medo", "alert", "wide", "scream", "raised"),
  vergonha: face("Vergonha", "alert", "aside", "small", "worried", blush(46, 45, "#E8879C")),
  irritacao: face("Irritação", "angry", "half", "flat", "angry"),
  raiva: face("Raiva", "angry", "dot", "teeth", "angry", line("M10 24q-6 -6 0 -11t0 -10M82 24q6 -6 0 -11t0 -10", 4, "#7A2A1C")),
  frustracao: face("Frustração", "angry", "squeezed", "sad"),
  inveja: face("Inveja", "angry", "halfAside", "crooked", "angry"),
};
export const emotionsOf = (family: Family) => Object.keys(EMOTIONS).filter((id) => EMOTIONS[id].family === family);

export const MAX_MOODS = 3;
/** As emoções de um dia, na ordem escolhida: a primeira pinta o dia. */
export const splitMoods = (value = "") => [...new Set(value.split(","))].filter((id) => Object.hasOwn(EMOTIONS, id)).slice(0, MAX_MOODS);
/** Põe ou tira uma emoção. Com o dia cheio, não entra mais nenhuma. */
export const toggleMood = (value: string, id: string) => {
  const moods = splitMoods(value);
  return (moods.includes(id) ? moods.filter((m) => m !== id) : [...moods, id].slice(0, MAX_MOODS)).join(",");
};

/** Onde fica um dia: sempre no ano da própria data, mesmo visto na semana que cruza a virada. */
export const dayKey = (date: string) => `${date.slice(0, 4)}.dia.${date}`;
export const readDay = (values: Record<string, string>, date: string) => ({
  date, moods: splitMoods(values[`${dayKey(date)}.humor`]), hasText: !!values[`${dayKey(date)}.texto`]?.trim(),
});
export type Day = ReturnType<typeof readDay>;

/** Em quantos dias cada item aparece, do mais ao menos frequente. */
export function countByDay<T extends string>(days: T[][]): [T, number][] {
  const counts = new Map<T, number>();
  for (const day of days) for (const item of new Set(day)) counts.set(item, (counts.get(item) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}
