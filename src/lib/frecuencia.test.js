import test from "node:test";
import assert from "node:assert/strict";
import { toca, frecuenciaDe } from "./frecuencia.js";
const DIA = 86400000, hoy = 100 * DIA;

test("cuándo toca buscar", () => {
  assert.ok(toca("abrir", hoy, hoy, true));
  assert.ok(!toca("abrir", 0, hoy, false));
  assert.ok(toca("semana", 0, hoy, false));
  assert.ok(!toca("semana", hoy - 6 * DIA, hoy, true));
  assert.ok(toca("semana", hoy - 7 * DIA, hoy, false));
  assert.ok(toca("dia", hoy + DIA, hoy, false));
  assert.ok(!toca("nunca", 0, hoy, true));
});
test("quien había apagado la búsqueda la sigue teniendo apagada", () => {
  assert.equal(frecuenciaDe({}), "abrir");
  assert.equal(frecuenciaDe({ buscarActualizaciones: false }), "nunca");
  assert.equal(frecuenciaDe({ buscarActualizaciones: false, autoInstalar: true }), "abrir");
  assert.equal(frecuenciaDe({ buscarActualizaciones: false, actFrecuencia: "mes" }), "mes");
});
