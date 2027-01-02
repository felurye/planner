// Autoteste do plano de ação: node scripts/plan.test.mjs
import assert from "node:assert/strict";
const { inWeek, periodOf, periods, byMonth, progress, mondayOf, addDays, isDate, datesBetween, longDate } = await import("../src/planners/anual/plan.ts");
const step = (x) => ({ id: "a", title: "", rhythm: "semanal", times: 1, start: "2027-01-01", end: "", ...x });
const noop = () => false;

assert.equal(mondayOf("2027-01-01"), "2026-12-28"); // 1/1/2027 é sexta
assert.equal(addDays("2028-02-28", 1), "2028-02-29");
assert.equal(periodOf("mensal", "2028-02-10").end, "2028-02-29");
assert.deepEqual(periodOf("trimestral", "2027-05-20"), { key: "t2027-2", start: "2027-04-01", end: "2027-06-30" });

assert.equal(periods(step({ rhythm: "diaria" }), "2027").length, 365);
assert.equal(periods(step({ rhythm: "diaria", start: "" }), "2028").length, 366);
assert.equal(periods(step({ rhythm: "mensal" }), "2027").length, 12);
assert.equal(periods(step({ rhythm: "trimestral", start: "2027-05-10" }), "2027").length, 3);
assert.equal(periods(step({ rhythm: "unica", end: "2027-06-15" }), "2027")[0].end, "2027-06-15");
assert.equal(periods(step({ start: "2027-06-01", end: "2027-05-01" }), "2027").length, 0);

// Semanas das pontas são cortadas no ano, sem buracos nem sobreposição.
const weeks = periods(step({}), "2027");
assert.deepEqual(weeks[0], { key: "s2026-12-28", start: "2027-01-01", end: "2027-01-03" });
assert.equal(weeks.at(-1).end, "2027-12-31");
weeks.slice(1).forEach((p, i) => assert.equal(p.start, addDays(weeks[i].end, 1)));

// 3x por semana, marcada 2x na primeira; a semana em curso (4 a 10/1) não é atraso.
const marks = new Set(["s2026-12-28.0", "s2026-12-28.2", "s2026-12-28.5"]); // .5 está fora das 3 vezes
const p = progress(step({ times: 3 }), "2027", "2027-01-06", (k) => marks.has(k));
assert.equal(p.done, 2);
assert.equal(p.expected, 3);
assert.equal(p.total, weeks.length * 3);

assert.deepEqual(byMonth(step({ rhythm: "trimestral" }), "2027", noop).map((m) => m.total), [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
assert.equal(byMonth(step({}), "2027", noop).reduce((t, m) => t + m.total, 0), weeks.length);
// Semana de 28/12/2026: a parte de 2026 tem 4 dias; ritmos mais longos não entram.
assert.deepEqual(inWeek(step({ rhythm: "diaria", start: "" }), "2026", "2026-12-30", (k) => k === "d2026-12-29.0"), { done: 1, total: 4 });
assert.deepEqual(inWeek(step({ times: 3 }), "2027", "2027-01-06", () => true), { done: 3, total: 3 });
assert.equal(inWeek(step({ rhythm: "mensal" }), "2027", "2027-01-06", noop).total, 0);

// Virada de ano: vêm as áreas e só as metas escolhidas, sem marcações nem prazos, e sem passar por cima do que já existe.
const { plannerYears, carryEntries, isYearInUse, readRecords, countDiaryDays } = await import("../src/planners/anual/year-turn.ts");
const old = {
  "2026.areas": "saude,x1", "2026.areas.minhas": "x1", "2026.area.x1.nome": "Ateliê", "2026.area.saude.nome": "Corpo",
  "2026.meta.ids": "m1,m2", "2026.meta.m1.titulo": "Correr", "2026.meta.m1.area": "x1", "2026.meta.m1.acoes": "a1", "2026.meta.m2.titulo": "Outra",
  "2026.acao.a1.titulo": "Treino", "2026.acao.a1.ritmo": "diaria", "2026.acao.a1.fim": "2026-06-01", "2026.acao.a1.d2026-01-02.0": "1",
  "2027.area.saude.nome": "Saúde nova", "2027.meta.ids": "m9",
};
const brought = Object.fromEntries(carryEntries(old, "2026", "2027", ["m1"]));
assert.deepEqual(brought, {
  "2027.areas": "saude,x1", "2027.areas.minhas": "x1", "2027.area.x1.nome": "Ateliê", "2027.meta.ids": "m9,m1",
  "2027.meta.m1.titulo": "Correr", "2027.meta.m1.area": "x1", "2027.meta.m1.acoes": "a1",
  "2027.acao.a1.titulo": "Treino", "2027.acao.a1.ritmo": "diaria", "2027.acao.a1.inicio": "2027-01-01",
});

// Hábitos e registros escolhidos também vêm, sem as marcações.
const tracked = {
  "2026.rotina.ids": "h1,h2", "2026.acao.h1.titulo": "Ler", "2026.acao.h1.ritmo": "diaria", "2026.acao.h1.estampa": "onda", "2026.acao.h1.d2026-01-02.0": "1",
  "2026.registro.ids": "r1", "2026.registro.r1.titulo": "Remédio", "2026.registro.r1.d2026-03-05.b": "22:40", "2026.registro.r1.d2026-03-05.a": "1",
  "2026.registro.r1.d2026-03-01.c": "23:10", "2026.registro.r10.d2026-03-01.c": "1", "2025.registro.r1.d2025-03-01.c": "1",
};
assert.deepEqual(Object.fromEntries(carryEntries(tracked, "2026", "2027", [], ["h1"], ["r1"])), {
  "2027.acao.h1.titulo": "Ler", "2027.acao.h1.ritmo": "diaria", "2027.acao.h1.estampa": "onda", "2027.acao.h1.inicio": "2027-01-01",
  "2027.rotina.ids": "h1", "2027.registro.r1.titulo": "Remédio", "2027.registro.ids": "r1",
});
assert.ok(isYearInUse({ "2026.registro.ids": "r1" }, "2026"));
// Cada vez entra no registro e no ano certos, em ordem; "1" é uma vez sem hora.
assert.deepEqual(readRecords(tracked, "2026"), [{ id: "r1", title: "Remédio", pattern: "sol", entries: [
  { id: "c", date: "2026-03-01", time: "23:10" }, { id: "a", date: "2026-03-05", time: "" }, { id: "b", date: "2026-03-05", time: "22:40" },
] }]);

// Em dezembro o ano atual só aparece se tiver algo; campos soltos de itens removidos não contam.
const leftovers = { "2026.visao.x.imagem": "f", "2025.palavra": "calma" };
assert.deepEqual(plannerYears(leftovers, new Date(2026, 11, 26)), ["2027", "2025"]);
assert.deepEqual(plannerYears({ ...leftovers, "2026.meta.ids": "m" }, new Date(2026, 11, 26)), ["2026", "2027", "2025"]);
// O ano seguinte só abre em dezembro, a menos que já tenha algo.
assert.deepEqual(plannerYears({}, new Date(2027, 0, 5)), ["2027"]);
assert.deepEqual(plannerYears({}, new Date(2027, 10, 30)), ["2027"]);
assert.deepEqual(plannerYears({}, new Date(2027, 11, 1)), ["2028"]);
assert.deepEqual(plannerYears({ "2028.palavra": "calma" }, new Date(2027, 0, 5)), ["2027", "2028"]);

// Diário: um dia com humor ou texto já põe o ano em uso.
assert.ok(isYearInUse({ "2027.dia.2027-01-05.humor": "calma" }, "2027"));
assert.equal(countDiaryDays({ "2027.dia.2027-01-05.humor": "calma", "2027.dia.2027-01-05.texto": "a", "2027.dia.2027-01-06.texto": "b", "2026.dia.2026-01-01.texto": "c" }, "2027"), 2);
assert.equal(countDiaryDays({ "2027.dia.2027-01-05.texto": " \n" }, "2027"), 0);
assert.ok(isYearInUse({ "2028.area.saude.nome": "Corpo" }, "2028"));
assert.ok(isDate("2028-02-29"));
for (const d of ["2027-02-29", "2027-2-9", "2027-13-01", "", "x"]) assert.ok(!isDate(d), d);
assert.equal(datesBetween("2027-02-27", "2027-03-01").length, 3);
assert.equal(longDate("2027-01-02", true), "Sábado, 2 de janeiro");

const { EMOTIONS, FAMILIES, emotionsOf, splitMoods, toggleMood, readDay, countByDay } = await import("../src/planners/anual/emotions.ts");
// Os ids ficam gravados na pasta das pessoas: mudar um apaga humores já anotados.
assert.equal(Object.keys(EMOTIONS).join(), "alegria,animacao,orgulho,surpresa,amor,carinho,gratidao,saudade,calma,alivio,satisfacao,esperanca,cansaco,tedio,apatia,confusao,tristeza,solidao,decepcao,culpa,ansiedade,estresse,medo,vergonha,irritacao,raiva,frustracao,inveja");
for (const f of Object.keys(FAMILIES)) assert.equal(emotionsOf(f).length, 4, f);
for (const e of Object.values(EMOTIONS)) assert.doesNotMatch(e.art, /undefined|NaN/);
assert.deepEqual(splitMoods("calma,constructor,,calma,amor"), ["calma", "amor"]);
assert.equal(toggleMood("", "calma"), "calma");
assert.equal(toggleMood("calma,amor", "calma"), "amor"); // a segunda passa a pintar o dia
assert.equal(toggleMood("calma,amor,medo", "raiva"), "calma,amor,medo");
assert.deepEqual(readDay({ "2026.dia.2026-12-31.humor": "amor", "2026.dia.2026-12-31.texto": " " }, "2026-12-31"), { date: "2026-12-31", moods: ["amor"], hasText: false });
assert.deepEqual(countByDay([["up", "up"], ["down", "up"], []]), [["up", 2], ["down", 1]]);

// Colagem
const { fitPlace, placeToText, readOutline, outlineToText, readPieces, dayPicture, SHAPES } = await import("../src/planners/anual/pieces.ts");
assert.deepEqual(fitPlace({ x: -20, y: 130, width: 2, turn: 190 }), { x: 0, y: 100, width: 8, turn: -170 });
assert.equal(placeToText({ x: 12.345, y: 50, width: 40, turn: -5 }), "12.3 50 40 -5");
// Traço longo encolhe sem perder a forma; rabisco pequeno não vira recorte.
const side = (f) => Array.from({ length: 100 }, (_, i) => f(i * 5));
const square = [...side((n) => [n, 0]), ...side((n) => [500, n]), ...side((n) => [500 - n, 500]), ...side((n) => [0, 500 - n])];
const outline = outlineToText(square, 750);
assert.ok(outline.split(" ").length < 10, outline);
assert.equal(readOutline(outline).height, 750);
assert.equal(outlineToText([[0, 0], [5, 5], [9, 2]], 750), "");
assert.equal(outlineToText([[0, 0], [500, 500], [1000, 1000]], 1000), ""); // uma linha não tem miolo
for (const s of Object.values(SHAPES)) assert.ok(readOutline(outlineToText(s.points(600), 600)).points.every(([x, y]) => x >= 0 && x <= 1000 && y >= 0 && y <= 600));
for (const t of ["", "1000,750 1,1 2,2", "1000,750 1,1 2,2 x,3", "1000,0 1,1 2,2 3,3"]) assert.equal(readOutline(t), undefined, t);
const collage = {
  "2027.dia.2027-01-05.pecas": "t,s,removida,f,f", "2027.peca.t.texto": "Oi", "2027.peca.t.lugar": "estragado",
  "2027.peca.s.imagem": "a", "2027.peca.s.recorte": outline, "2027.peca.f.imagem": "b", "2027.peca.f.moldura": "constructor",
};
const pieces = readPieces(collage, "2027-01-05");
assert.deepEqual(pieces.map((p) => p.kind), ["strip", "sticker", "photo"]);
assert.deepEqual([pieces[0].place.width, pieces[2].frame], [40, "papel"]);
assert.equal(dayPicture(pieces).image, "b"); // foto inteira antes de sticker
assert.equal(dayPicture(pieces.slice(0, 2)).image, "a");
assert.equal(dayPicture([]), undefined);
console.log("plano ok");
