import test from "node:test";
import assert from "node:assert/strict";
import { delDia, rotulo } from "./delDia.js";
const f = (nombre, x = {}) => ({ nombre, estilos: [{}], ...x });

test("la fuente del día no cambia en el día y «outra» recorre toda la biblioteca", () => {
  for (const n of [1, 2, 3, 6, 10, 97]) {
    const lista = Array.from({ length: n }, (_, i) => f("F" + i));
    assert.equal(delDia(lista, new Date(2026, 11, 28, 1)), delDia(lista, new Date(2026, 11, 28, 23)));
    assert.equal(new Set(Array.from({ length: n }, (_, i) => delDia(lista, new Date(), i))).size, n);
  }
  assert.equal(delDia([f("Wingdings", { categoria: "symbols" }), f("Malgun Gothic"), f("Rota", { error: "x" })], new Date()), null);
});
test("rótulo", () => {
  assert.equal(rotulo("Playfair Display"), "Playfair");
  assert.equal(rotulo("Bebas Neue"), "Bebas Neue");
  assert.equal(rotulo("DM Serif Display"), "DM Serif Display");
});
