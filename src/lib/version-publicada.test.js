import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { poner } from "../../scripts/version-publicada.mjs";
test("A published version updates every README download and nothing else", () => {
  const antes = readFileSync(new URL("../../README.md", import.meta.url), "utf8"), ahora = poner(antes, "9.8.7");
  assert.equal(ahora.match(/releases\/download\/v9\.8\.7\/font-time_9\.8\.7_/g).length, 4);
  assert.match(ahora, /Novidades da versão 9\.8\.7\].*tag\/v9\.8\.7/);
  assert.match(ahora, /Download da versão 9\.8\.7 \|/);
  assert.equal(ahora.length, antes.length);
  assert.equal(poner("  versao: '1.0.0'", "9.8.7"), "  versao: '9.8.7'");
  assert.equal(poner("Ubuntu 24.04, Tauri 2.1.0", "9.8.7"), "Ubuntu 24.04, Tauri 2.1.0");
});
