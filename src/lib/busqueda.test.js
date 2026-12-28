import test from "node:test";
import assert from "node:assert/strict";
import { buscarTodo, partir } from "./busqueda.js";
const n = (nombre, x = {}) => ({ nombre, ...x });

test("busca en los tres sitios, primero lo que empieza así", () => {
  const r = buscarTodo("PLA", {
    familias: [n("IBM Plex"), n("Display Pro"), n("DM Playful"), n("Playfair Display")],
    colecciones: [n("Plástico"), n("Verão")],
    google: [n("Playfair Display", { popularidad: 1 }), n("Playwrite", { popularidad: 9 }), n("Playpen", { popularidad: 3 })],
  });
  assert.deepEqual(r.familias.lista.map((x) => x.nombre), ["Playfair Display", "DM Playful", "Display Pro"]);
  assert.deepEqual(r.colecciones.lista.map((x) => x.nombre), ["Plástico"]);
  assert.deepEqual(r.google.lista.map((x) => x.nombre), ["Playpen", "Playwrite"]);
  assert.equal(buscarTodo("  ", { familias: [], colecciones: [], google: [] }), null);
});
test("resalta sin perder los acentos", () => {
  assert.deepEqual(partir("Coleção Verão", "verao"), ["Coleção ", "Verão", ""]);
  assert.deepEqual(partir("Lora", "x"), ["Lora", "", ""]);
});
