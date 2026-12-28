// Genera src/lib/iconos.js con solo los iconos que usa la app (la fuente
// completa de Material Symbols pesa más de 5 MB). Para añadir uno: ponerlo en
// la lista y ejecutar «npm run iconos».
import { readFileSync, writeFileSync } from "node:fs";

const RELLENOS = `add apps arrow_back arrow_downward campaign check chevron_left chevron_right close cloud_download
compare content_copy create_new_folder delete download drag_pan edit error keyboard_arrow_down explore favorite
file_open filter_list folder folder_open folder_special fork_right gpp_maybe grid_view home info keyboard label library_books
link link_off lock more_horiz open_in_full open_in_new palette power_settings_new keep restart_alt schedule search
settings sync text_fields toggle_off toggle_on tune upload_file view_list visibility wifi_off workspaces`.split(/\s+/);
const LINEA = ["favorite"];

const trazo = (n) => {
  const svg = readFileSync(`node_modules/@material-symbols/svg-400/rounded/${n}.svg`, "utf8");
  const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join("");
  if (!svg.includes('viewBox="0 -960 960 960"') || !d) throw new Error(`Icono inesperado: ${n}`);
  return d;
};
const mapa = {};
for (const n of RELLENOS) mapa[n] = trazo(n + "-fill");
for (const n of LINEA) mapa[n + "_linea"] = trazo(n);
writeFileSync(
  "src/lib/iconos.js",
  "// Generado por scripts/iconos.mjs. Material Symbols Rounded, Apache-2.0.\nexport default " + JSON.stringify(mapa, null, 1) + ";\n",
);
console.log(Object.keys(mapa).length + " iconos");
