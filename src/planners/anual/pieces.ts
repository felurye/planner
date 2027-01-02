// Sem imports: os testes leem este arquivo direto no Node.

/** Lugar na página: centro e largura em % da folha, e giro em graus. Assim a colagem fica igual em qualquer tela. */
export type Place = { x: number; y: number; width: number; turn: number };
export type Point = [number, number];
type Values = Record<string, string>;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number) => Math.round(n * 10) / 10;
/** O centro nunca sai da folha: toda peça continua ao alcance. */
export const fitPlace = ({ x, y, width, turn }: Place): Place => ({
  x: round(clamp(x, 0, 100)), y: round(clamp(y, 0, 100)), width: round(clamp(width, 8, 100)), turn: Math.round(((turn % 360) + 540) % 360) - 180,
});
export const placeToText = (p: Place) => { const { x, y, width, turn } = fitPlace(p); return [x, y, width, turn].join(" "); };
const readPlace = (text = ""): Place => {
  const n = text.split(" ").map(Number);
  return n.length === 4 && n.every(Number.isFinite) ? fitPlace({ x: n[0], y: n[1], width: n[2], turn: n[3] }) : { x: 50, y: 50, width: 40, turn: 0 };
};

/** O contorno de um sticker é medido em uma foto de 1000 de largura; `height` é a altura dela nessa medida. */
export const OUTLINE_WIDTH = 1000;
export type Outline = { height: number; points: Point[] };
/** Gravado como "1000,<altura> x,y x,y…". Um contorno estragado vira nenhum: a foto aparece inteira. */
export function readOutline(text = ""): Outline | undefined {
  const [size, ...points] = text.split(" ").map((p) => p.split(",").map(Number) as Point);
  if (points.length < 3 || !(size[1] > 0) || ![size, ...points].every((p) => p.length === 2 && p.every(Number.isFinite))) return undefined;
  return { height: size[1], points };
}

const distanceToLine = ([x, y]: Point, [ax, ay]: Point, [bx, by]: Point) => {
  const length = Math.hypot(bx - ax, by - ay);
  return length ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length : Math.hypot(x - ax, y - ay);
};
/** Ramer-Douglas-Peucker: tira os pontos que quase não mudam o traço, para o arquivo não crescer à toa. */
function simplify(points: Point[], tolerance: number): Point[] {
  if (points.length < 3) return points;
  const [first, last] = [points[0], points[points.length - 1]];
  let farthest = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const d = distanceToLine(points[i], first, last);
    if (d > farthest) { farthest = d; index = i; }
  }
  return farthest <= tolerance ? [first, last] : [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}
export const outlineBox = (points: Point[]) => {
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
};
/** O traço da pessoa, pronto para gravar; vazio se for pequeno demais para ser um recorte. */
export function outlineToText(points: Point[], height: number) {
  const inside = points.map(([x, y]): Point => [clamp(x, 0, OUTLINE_WIDTH), clamp(y, 0, height)]);
  if (inside.length < 3) return "";
  const { width, height: h } = outlineBox(inside);
  const simple = simplify(inside, 3).map((p) => p.map(Math.round).join(","));
  return width < 40 || h < 40 || simple.length < 3 ? "" : [`${OUTLINE_WIDTH},${Math.round(height)}`, ...simple].join(" ");
}
export const outlinePath = (points: Point[]) => `M${points.map((p) => p.join(" ")).join("L")}Z`;

/** Recortes prontos, para quem não quer ou não consegue contornar com o dedo. */
const around = (height: number, at: (angle: number) => Point) => {
  const size = Math.min(OUTLINE_WIDTH, height) * 0.45;
  return Array.from({ length: 48 }, (_, i): Point => {
    const [x, y] = at((i / 48) * 2 * Math.PI);
    return [OUTLINE_WIDTH / 2 + x * size, height / 2 + y * size];
  });
};
export const SHAPES = {
  circle: { name: "Círculo", points: (height: number) => around(height, (a) => [Math.cos(a), Math.sin(a)]) },
  heart: { name: "Coração", points: (height: number) => around(height, (a) => [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]) },
};

export const FRAMES = { papel: "Papel branco", fita: "Fita adesiva", sem: "Sem moldura" };

const listKey = (date: string) => `${date.slice(0, 4)}.dia.${date}.pecas`;
/** As peças de um dia, da que está mais embaixo à que está por cima. */
export function readPieces(values: Values, date: string) {
  return [...new Set((values[listKey(date)] ?? "").split(","))].filter(Boolean).map((id) => {
    const field = (c: string) => values[`${date.slice(0, 4)}.peca.${id}.${c}`] ?? "";
    const image = field("imagem");
    const stamp = field("carimbo");
    const frame = field("moldura");
    const outline = readOutline(field("recorte"));
    return {
      id, image, stamp, place: readPlace(field("lugar")),
      kind: image ? (outline ? "sticker" : "photo") : stamp ? "stamp" : field("estilo") === "palavra" ? "word" : "strip",
      text: field("texto"),
      style: field("estilo"),
      outline,
      frame: Object.hasOwn(FRAMES, frame) ? (frame as keyof typeof FRAMES) : "papel",
    } as const;
  // Removida em um aparelho e ainda na lista de outro: sem nenhum conteúdo, não volta como faixa vazia.
  }).filter((p) => p.image || p.stamp || p.style || p.text);
}
export type Piece = ReturnType<typeof readPieces>[number];

/** A imagem do dia no mural: a primeira foto inteira ou, se não houver, o primeiro sticker. */
export function dayPicture(pieces: Piece[]) {
  const piece = pieces.find((p) => p.kind === "photo") ?? pieces.find((p) => p.kind === "sticker");
  return piece && { image: piece.image, outline: piece.outline };
}
