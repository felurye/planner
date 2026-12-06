// Autoteste do calendário: node --experimental-strip-types scripts/calendar.test.mjs
import assert from "node:assert/strict";
const { semanasDoMes } = await import("../src/planners/literario/calendar.ts");
const jan = semanasDoMes(2026, 1);
assert.deepEqual(jan[0], [null, null, null, 1, 2, 3, 4]); // 1/1/2026 é quinta
assert.equal(semanasDoMes(2026, 3).length, 6); // março/2026 ocupa 6 linhas, como no canvas
assert.equal(semanasDoMes(2026, 2).flat().filter(Boolean).length, 28);
assert.equal(semanasDoMes(2028, 2).flat().filter(Boolean).length, 29);
console.log("calendário ok");
