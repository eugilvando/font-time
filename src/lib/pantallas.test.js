import test from "node:test";
import assert from "node:assert/strict";
import { pantallaDe, seccionAnterior, seccionInicial } from "./pantallas.js";
test("The app opens on the chosen screen, and on Home when there is no valid choice", () => {
  assert.equal(seccionInicial(pantallaDe(undefined), ""), "inicio");
  assert.equal(pantallaDe({ alAbrir: "instaladas" }), "inicio");
  assert.equal(pantallaDe({ alAbrir: "carpeta" }), "inicio");
  assert.equal(pantallaDe({ alAbrir: "favoritas" }), "favoritas");
  assert.equal(pantallaDe({ alAbrir: "favoritas", primeraPantalla: "instaladas" }), "instaladas");
  assert.equal(seccionInicial("carpeta", "C:\\Fontes"), "car:C:\\Fontes");
  assert.equal(seccionInicial("carpeta", ""), "inicio");
  assert.equal(seccionInicial("toString", ""), "inicio");
});
test("Back goes to the section above", () => {
  assert.equal(seccionAnterior("recientes", false), "inicio");
  assert.equal(seccionAnterior("col:1", true), "colecciones");
  assert.equal(seccionAnterior("car:C:\\F", false), "carpetas");
  assert.equal(seccionAnterior("car:C:\\F", true), null);
  assert.equal(seccionAnterior("inicio", false), null);
});
