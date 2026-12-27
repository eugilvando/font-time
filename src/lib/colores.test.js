import test from "node:test";
import assert from "node:assert/strict";
import { ACENTOS, VIVOS, TINTA, acentoEnUso, contraste, esColor, mezclar, variables, coloresDe } from "./colores.js";

const PRUEBA = [...Object.values(ACENTOS), "#0078d4", "#000000", "#ffffff", "#808080", "#ffff00", "#00007f"];

test("mezclar y contraste", () => {
  assert.equal(mezclar("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(Math.round(contraste("#000000", "#ffffff")), 21);
  assert.ok(esColor("#FF5b4a") && !esColor("ff5b4a") && !esColor(null));
});

test("el texto se lee con cualquier destaque, tema y tchan", () => {
  for (const acento of PRUEBA) for (const oscuro of [false, true]) for (const tchan of [false, true]) {
    const v = variables(acento, oscuro, tchan), caso = `${acento} oscuro=${oscuro} tchan=${tchan}`;
    assert.ok(contraste(v["--on-primary"], v["--primary"]) >= 4.5, "botón " + caso);
    for (const fondo of oscuro ? ["#222829"] : ["#ffffff", "#f4f0e8"])
      assert.ok(contraste(v["--accent-text"], fondo) >= 4.5, `texto sobre ${fondo} ${caso}`);
    for (const n of VIVOS)
      assert.ok(contraste(v[`--vivo-${n}`], v[`--vivo-${n}-ink`]) >= 4.5, `tarjeta ${n} ${caso}`);
  }
});

test("con el tchan las tarjetas no cambian con el destaque; sin él, sí", () => {
  const de = (a, tchan) => VIVOS.map((n) => variables(a, false, tchan)[`--vivo-${n}`]).join();
  assert.equal(de(ACENTOS.coral, true), de(ACENTOS.azul, true));
  assert.notEqual(de(ACENTOS.coral, false), de(ACENTOS.azul, false));
});

test("color de Windows, con vuelta al elegido si falta", () => {
  assert.equal(acentoEnUso({ destaque: "azul", corSistema: true }, "#0078D4"), "#0078d4");
  assert.equal(acentoEnUso({ destaque: "azul", corSistema: true }, null), ACENTOS.azul);
  assert.equal(acentoEnUso({ destaque: "azul", corSistema: false }, "#0078D4"), ACENTOS.azul);
  assert.equal(acentoEnUso({ destaque: "inventado" }, null), ACENTOS.coral);
  assert.equal(TINTA, "#16140f");
});

test("cada colección conserva su color al añadir otras, sin repetir hasta agotarlos", () => {
  const ids = Array.from({ length: 9 }, (_, i) => "col-" + i);
  const todos = coloresDe(ids);
  assert.equal(new Set(ids.slice(0, 8).map((i) => todos[i])).size, 8);
  assert.ok(Object.values(todos).every((c) => VIVOS.includes(c)));
  assert.deepEqual(coloresDe(ids.slice(0, 5)), Object.fromEntries(ids.slice(0, 5).map((i) => [i, todos[i]])));
});
