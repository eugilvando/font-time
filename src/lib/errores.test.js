import test from "node:test";
import assert from "node:assert/strict";
import { FRASES, traducirCon } from "./errores.js";
import en from "../i18n/en.js";
import es from "../i18n/es.js";
import pt from "../i18n/pt-BR.js";

test("Every translated error has text in the three languages", () => {
  for (const clave of [...FRASES.map(([, k]) => k), "errR.noDisponible"])
    for (const idioma of [en, es, pt]) assert.ok(idioma[clave], clave);
});
test("Known messages are translated and paths are preserved", () => {
  const t = (k) => pt[k];
  assert.equal(traducirCon(t, "C:\\a$&.ttf: Unsupported font format"), "C:\\a$&.ttf: " + pt["errR.noFuente"]);
  assert.equal(traducirCon(t, "x.ttf: unavailable"), "x.ttf: " + pt["errR.noDisponible"]);
  assert.equal(traducirCon(t, "Acesso negado. (os error 5)"), "Acesso negado. (os error 5)");
});
