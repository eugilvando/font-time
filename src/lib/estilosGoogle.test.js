import test from "node:test";
import assert from "node:assert/strict";
import { leerEstilos, urlFamilia } from "./estilosGoogle.js";

test("Google styles are named and ordered as the CSS API asks", () => {
  const e = leerEstilos(["700i", "400", "700", "400i", "raro"]);
  assert.deepEqual(e.map((x) => x.nombre), ["Regular", "Bold", "Italic", "Bold Italic"]);
  assert.equal(urlFamilia("Open Sans", e, "A&ã"), "https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap&text=A%26%C3%A3");
  assert.equal(urlFamilia("Gruppo", leerEstilos(["400"]), "A"), "https://fonts.googleapis.com/css2?family=Gruppo:wght@400&display=swap&text=A");
  assert.deepEqual(leerEstilos(undefined).map((x) => x.nombre), ["Regular"]);
});
