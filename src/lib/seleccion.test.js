import test from "node:test";
import assert from "node:assert/strict";
import { tramo } from "./seleccion.js";

test("Shift selects the visible range in both directions", () => {
  const claves = ["a", "b", "c", "d"];
  assert.deepEqual(tramo(claves, "b", "d"), ["b", "c", "d"]);
  assert.deepEqual(tramo(claves, "c", "a"), ["a", "b", "c"]);
});
test("A missing or filtered-out anchor falls back to a plain click", () => {
  assert.equal(tramo(["a", "b"], null, "b"), null);
  assert.equal(tramo(["a", "b"], "z", "b"), null);
});
