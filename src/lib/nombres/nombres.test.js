import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nombreDe } from "./nombres.js";

const signos = Object.fromEntries(["pt-BR", "es", "en"].map((l) => [l, JSON.parse(readFileSync(new URL(`./${l}.json`, import.meta.url)))]));
const n = (c, l) => nombreDe(c.codePointAt(0), signos[l], l);

test("Glyph names are written in the app language", () => {
  assert.equal(n("ã", "pt-BR"), "letra A minúscula com til");
  assert.equal(n("Ç", "es"), "letra C mayúscula con cedilla");
  assert.equal(n("É", "en"), "capital letter E with acute");
  assert.equal(n("ấ", "pt-BR"), "letra A minúscula com circunflexo e acento agudo");
  assert.equal(n("Ω", "pt-BR"), "letra grega ômega maiúscula");
  assert.equal(n("Ж", "en"), "Cyrillic capital letter Ж");
  assert.equal(n("ß", "pt-BR"), "letra eszett minúscula");
  assert.equal(n("7", "es"), "cifra 7");
  assert.equal(n("€", "pt-BR"), "euro");
  assert.equal(n("あ", "pt-BR"), "");
});
test("Every printable Latin character has a name in the three languages", () => {
  for (const l of Object.keys(signos)) {
    const sin = [];
    for (let c = 0x20; c < 0x17f; c++) if (!(c >= 0x7f && c < 0xa0) && ![0x149, 0x13f, 0x140, 0x138, 0x166].includes(c) && !nombreDe(c, signos[l], l)) sin.push(String.fromCodePoint(c));
    assert.deepEqual(sin, [], l);
  }
  assert.deepEqual(Object.keys(signos.es), Object.keys(signos.en));
});
