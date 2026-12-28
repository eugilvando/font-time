import test from "node:test";
import assert from "node:assert/strict";
import { letraDe, escrituraDeNombre } from "./escrituras.js";
test("Each script shows its own letter", () => {
  assert.equal(letraDe("Noto Sans KR", "otros", "Kore"), "가");
  assert.equal(letraDe("Noto Sans Hebrew", "otros"), "א");
  assert.equal(letraDe("IBM Plex Sans Thai", "otros"), "ก");
  assert.equal(letraDe("Malgun Gothic", "otros"), "가");
  assert.equal(letraDe("Yu Gothic", "otros"), "あ");
  assert.equal(letraDe("Noto Color Emoji", "otros", "Zsye"), "Aa");
  assert.equal(letraDe("Lora", "serif", "", "Aa Bb"), "Aa Bb");
  assert.equal(escrituraDeNombre("Scope One"), "");
});
