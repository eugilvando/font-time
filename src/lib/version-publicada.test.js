import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { poner } from "../../scripts/version-publicada.mjs";
test("A published version updates every README download and nothing else", () => {
  // El README puede estar esperando el archivo de Mac: se parte de uno al día.
  const antes = poner(readFileSync(new URL("../../README.md", import.meta.url), "utf8"), "1.0.0"), ahora = poner(antes, "9.8.7");
  assert.equal(ahora.match(/releases\/download\/v9\.8\.7\/font-time_9\.8\.7_/g).length, 4);
  assert.match(ahora, /Novidades da versão 9\.8\.7\].*tag\/v9\.8\.7/);
  assert.match(ahora, /Download da versão 9\.8\.7 \|/);
  assert.equal(ahora.length, antes.length);
  // Sin archivo de Mac todavía: su enlace se queda en la última que lo tiene, y luego se pone al día.
  const sinMac = poner(antes, "9.8.7", "1.0.1");
  assert.equal(sinMac.match(/releases\/download\/v9\.8\.7\/font-time_9\.8\.7_/g).length, 3);
  assert.ok(sinMac.includes("[Instalador universal (.dmg) · 1.0.1](https://github.com/eugilvando/font-time/releases/download/v1.0.1/font-time_1.0.1_macos-universal.dmg)"));
  assert.equal(poner(sinMac, "9.8.7"), ahora);
  assert.equal(poner("versao: '1.0.0', versaoMac: '1.0.0'", "9.8.7", "1.0.1"), "versao: '9.8.7', versaoMac: '1.0.1'");
  assert.equal(poner("  versao: '1.0.0'", "9.8.7"), "  versao: '9.8.7'");
  assert.equal(poner("Ubuntu 24.04, Tauri 2.1.0", "9.8.7"), "Ubuntu 24.04, Tauri 2.1.0");
});
