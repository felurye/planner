// Autoteste do plano de ação: node scripts/plano.test.mjs
import assert from "node:assert/strict";
const { periodoDe, periodos, porMes, progresso, segunda, soma } = await import("../src/planners/anual/plano.ts");
const acao = (x) => ({ id: "a", titulo: "", ritmo: "semanal", vezes: 1, inicio: "2027-01-01", fim: "", ...x });
const nada = () => false;

assert.equal(segunda("2027-01-01"), "2026-12-28"); // 1/1/2027 é sexta
assert.equal(soma("2028-02-28", 1), "2028-02-29");
assert.equal(periodoDe("mensal", "2028-02-10").fim, "2028-02-29");
assert.deepEqual(periodoDe("trimestral", "2027-05-20"), { chave: "t2027-2", inicio: "2027-04-01", fim: "2027-06-30" });

assert.equal(periodos(acao({ ritmo: "diaria" }), "2027").length, 365);
assert.equal(periodos(acao({ ritmo: "diaria", inicio: "" }), "2028").length, 366);
assert.equal(periodos(acao({ ritmo: "mensal" }), "2027").length, 12);
assert.equal(periodos(acao({ ritmo: "trimestral", inicio: "2027-05-10" }), "2027").length, 3);
assert.equal(periodos(acao({ ritmo: "unica", fim: "2027-06-15" }), "2027")[0].fim, "2027-06-15");
assert.equal(periodos(acao({ inicio: "2027-06-01", fim: "2027-05-01" }), "2027").length, 0);

// Semanas das pontas são cortadas no ano, sem buracos nem sobreposição.
const semanas = periodos(acao({}), "2027");
assert.deepEqual(semanas[0], { chave: "s2026-12-28", inicio: "2027-01-01", fim: "2027-01-03" });
assert.equal(semanas.at(-1).fim, "2027-12-31");
semanas.slice(1).forEach((p, i) => assert.equal(p.inicio, soma(semanas[i].fim, 1)));

// 3x por semana, marcada 2x na primeira; a semana em curso (4 a 10/1) não é atraso.
const marcas = new Set(["s2026-12-28.0", "s2026-12-28.2", "s2026-12-28.5"]); // .5 está fora das 3 vezes
const p = progresso(acao({ vezes: 3 }), "2027", "2027-01-06", (k) => marcas.has(k));
assert.equal(p.feito, 2);
assert.equal(p.esperado, 3);
assert.equal(p.total, semanas.length * 3);

assert.deepEqual(porMes(acao({ ritmo: "trimestral" }), "2027", nada).map((m) => m.total), [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]);
assert.equal(porMes(acao({}), "2027", nada).reduce((t, m) => t + m.total, 0), semanas.length);
console.log("plano ok");
