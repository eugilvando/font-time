// Pone una versión publicada en los enlaces del README o en el sitio.
//   node scripts/version-publicada.mjs 1.1.0 README.md
//   node scripts/version-publicada.mjs 1.1.0 js/config.js index.html en/index.html
// Solo toca los sitios conocidos: enlaces a la release, nombres de archivo y rótulos.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const V = "\\d+\\.\\d+\\.\\d+";
export function poner(texto, version) {
  return [
    [`(/releases/(?:tag|download)/v)${V}`, "g"],
    [`(font-time_)${V}(?=_)`, "g"],
    [`(vers[aã]o )${V}(?=[\\]\\s|])`, "gi"],
    [`(<span data-versao>)${V}`, "g"],
    [`(versao:\\s*['"])${V}`, "g"],
  ].reduce((t, [patron, m]) => t.replace(new RegExp(patron, m), (_, antes) => antes + version), texto);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [version, ...archivos] = process.argv.slice(2);
  if (!new RegExp(`^${V}$`).test(version ?? "") || !archivos.length) throw new Error("uso: version-publicada.mjs X.Y.Z archivo…");
  for (const a of archivos) {
    const antes = readFileSync(a, "utf8"), ahora = poner(antes, version);
    if (!ahora.includes(version)) throw new Error(`${a}: no hay dónde poner la versión`);
    if (ahora !== antes) writeFileSync(a, ahora);
    console.log(a, ahora === antes ? "ya estaba" : "actualizado");
  }
}
