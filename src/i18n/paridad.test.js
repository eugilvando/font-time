import test from "node:test";
import assert from "node:assert/strict";
import pt from "./pt-BR.js";
import en from "./en.js";
import es from "./es.js";

const huecos = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();

test("los tres idiomas tienen las mismas claves y variables", () => {
  const claves = Object.keys(en).sort();
  assert.deepEqual(Object.keys(pt).sort(), claves);
  assert.deepEqual(Object.keys(es).sort(), claves);
  for (const k of claves) for (const [idioma, textos] of [["pt-BR", pt], ["es", es]])
    assert.equal(huecos(textos[k]), huecos(en[k]), `${idioma} ${k}`);
});
