// Pone una versión publicada en los enlaces del README o en el sitio.
//   node scripts/version-publicada.mjs 1.1.0 README.md
//   node scripts/version-publicada.mjs 1.1.0 js/config.js index.html en/index.html
//   Con --mac X.Y.Z, la descarga de macOS se queda en esa versión: el archivo de Mac puede
//   llegar después que los demás.
// Solo toca los sitios conocidos: enlaces a la release, nombres de archivo y rótulos.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const V = "\\d+\\.\\d+\\.\\d+";
export function poner(texto, version, mac = version) {
  const puesta = [
    [`(/releases/(?:tag|download)/v)${V}`, "g"],
    [`(font-time_)${V}(?=_)`, "g"],
    [`(vers[aã]o )${V}(?=[\\]\\s|])`, "gi"],
    [`(<span data-versao>)${V}`, "g"],
    [`(versao:\\s*['"])${V}`, "g"],
  ].reduce((t, [patron, m]) => t.replace(new RegExp(patron, m), (_, antes) => antes + version), texto);
  return puesta
    .replace(new RegExp(`/releases/download/v${V}/font-time_${V}_macos-universal\\.dmg`, "g"), `/releases/download/v${mac}/font-time_${mac}_macos-universal.dmg`)
    .replace(new RegExp(`\\(\\.dmg\\)(?: · ${V})?\\]`, "g"), mac === version ? "(.dmg)]" : `(.dmg) · ${mac}]`)
    .replace(new RegExp(`(versaoMac:\\s*['"])${V}`, "g"), (_, antes) => antes + mac);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf("--mac");
  const mac = i < 0 ? undefined : args.splice(i, 2)[1];
  const [version, ...archivos] = args;
  if (i >= 0 && !new RegExp(`^${V}$`).test(mac ?? "")) throw new Error("--mac necesita una versión X.Y.Z");
  if (!new RegExp(`^${V}$`).test(version ?? "") || !archivos.length) throw new Error("uso: version-publicada.mjs X.Y.Z archivo…");
  for (const a of archivos) {
    const antes = readFileSync(a, "utf8"), ahora = poner(antes, version, mac);
    if (!ahora.includes(version)) throw new Error(`${a}: no hay dónde poner la versión`);
    if (ahora !== antes) writeFileSync(a, ahora);
    console.log(a, ahora === antes ? "ya estaba" : "actualizado");
  }
}
