// Colores del aspecto «Papel e coral»: el color de destaque y los tonos de las
// tarjetas vivas. Funciones puras, sin DOM, para poder probarlas con node.

export const TINTA = "#16140f";
export const ACENTOS = {
  coral: "#ff5b4a",
  laranja: "#ff8a1f",
  rosa: "#ff4f8b",
  violeta: "#8b5cf6",
  azul: "#2f7bff",
  verde: "#1fc46a",
  turquesa: "#12c2b0",
};
export const ACENTO_INICIAL = "coral";

const FIJOS = {
  rosa: ["#ffb3d1", "#3d0b24", "#f08fb8"],
  violeta: ["#5b3fc4", "#f2edff", "#7a60dc"],
  ambar: ["#f2c14e", "#2e1d02", "#d99b1e"],
  verde: ["#1f7a6d", "#eafbf6", "#2f9384"],
  azul: ["#214e9c", "#f0f5ff", "#3a6bc2"],
  lima: ["#b7e07a", "#17300b", "#9acb55"],
  ameixa: ["#8a2f5e", "#ffffff", "#a9497b"],
  terra: ["#7a3e12", "#fff1e2", "#9a5a2a"],
};
export const VIVOS = Object.keys(FIJOS);

/** Un color fijo por tipo de fuente. Sin clasificar no lleva color, para no fingir que se sabe. */
export const COLOR_CATEGORIA = { sans: "azul", serif: "violeta", slab: "terra", script: "rosa", display: "ambar", mono: "verde", symbols: "lima", otros: "ameixa", blackletter: "tinta" };
/** Variables para pintar con el color de una categoría: --cat y --cat-ink. */
export function pintarCategoria(categoria) {
  const c = COLOR_CATEGORIA[categoria];
  if (!c) return "--cat:var(--track);--cat-ink:var(--ink2)";
  return c === "tinta" ? "--cat:var(--ink);--cat-ink:var(--surface)" : `--cat:var(--vivo-${c});--cat-ink:var(--vivo-${c}-ink)`;
}

/** Los filtros de estado, con el color de su tarjeta en Início. */
const COLOR_FILTRO = { favoritas: "rosa", duplicada: "ambar", variable: "azul", color: "lima" };
export function pintarFiltro(k) {
  if (k === "activas") return "--cat:var(--primary);--cat-ink:var(--on-primary)";
  const c = COLOR_FILTRO[k];
  return c ? `--cat:var(--vivo-${c});--cat-ink:var(--vivo-${c}-ink)` : "--cat:var(--ink);--cat-ink:var(--surface)";
}

/** Color de cada colección. Sale de su id (no se guarda: el diario de sincronización
    solo lleva nombre y fuentes), sin repetir mientras queden colores libres. */
export function coloresDe(ids) {
  const orden = ["violeta", "rosa", "verde", "ambar", "azul", "ameixa", "lima", "terra"];
  const mapa = {};
  let libres = [...orden];
  for (const id of ids) {
    if (!libres.length) libres = [...orden];
    let n = 0;
    for (const c of id) n = (n * 31 + c.codePointAt(0)) >>> 0;
    [mapa[id]] = libres.splice(n % libres.length, 1);
  }
  return mapa;
}

export const esColor = (c) => /^#[0-9a-f]{6}$/i.test(c ?? "");
const canales = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Mezcla de a hacia b; k = 0 es a, k = 1 es b. */
export function mezclar(a, b, k) {
  const x = canales(a), y = canales(b);
  return "#" + x.map((v, i) => Math.round(v * (1 - k) + y[i] * k).toString(16).padStart(2, "0")).join("");
}

function luminancia(c) {
  const [r, g, b] = canales(c).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre dos colores, de 1 a 21. */
export function contraste(a, b) {
  const [alto, bajo] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (alto + 0.05) / (bajo + 0.05);
}

/** Acerca un color a negro o blanco hasta que se lea sobre el fondo. */
function legible(color, fondo, hacia, minimo = 4.5) {
  let k = 0;
  while (k < 1 && contraste(mezclar(color, hacia, k), fondo) < minimo) k += 0.02;
  return mezclar(color, hacia, Math.min(1, k));
}

/** «Dar o tchan» apagado: las tarjetas en tonos claros y oscuros del destaque. */
function tonosDe(a) {
  // Con destaques muy oscuros, los tonos claros se quedan antes para que se lea la tinta.
  const claro = (k) => {
    while (k > 0 && contraste(mezclar("#fbf8f2", a, k), TINTA) < 5) k -= 0.02;
    return mezclar("#fbf8f2", a, Math.max(0, k));
  };
  const oscuro = (k) => mezclar(TINTA, a, k), luz = mezclar("#ffffff", a, 0.1);
  let k = 0.8;
  while (k > 0.2 && contraste(oscuro(k), luz) < 4.8) k -= 0.02;
  return {
    rosa: [claro(0.17), TINTA, claro(0.34)],
    violeta: [oscuro(k * 0.7), luz, oscuro(k * 0.92)],
    ambar: [claro(0.34), TINTA, claro(0.54)],
    verde: [oscuro(k * 0.42), luz, oscuro(k * 0.64)],
    azul: [oscuro(k), luz, mezclar(oscuro(k), a, 0.5)],
    lima: [claro(0.5), TINTA, claro(0.7)],
    ameixa: [oscuro(k * 0.85), luz, mezclar(oscuro(k * 0.85), a, 0.4)],
    terra: [oscuro(k * 0.28), luz, oscuro(k * 0.48)],
  };
}

/** El color de destaque en uso: el de Windows si se sigue y se conoce, o el elegido. */
export function acentoEnUso({ destaque, corSistema }, delSistema) {
  if (corSistema && esColor(delSistema)) return delSistema.toLowerCase();
  return ACENTOS[destaque] ?? ACENTOS[ACENTO_INICIAL];
}

/** Variables CSS que dependen del destaque, del tema y de «dar o tchan». */
export function variables(elegido, oscuro, tchan) {
  // Hay tonos medios (el violeta, muchos de Windows) en los que ni el negro ni el
  // blanco llegan a 4,5:1: se aclaran lo justo para que el botón se lea.
  const acento = contraste("#ffffff", elegido) >= 4.5 ? elegido : legible(elegido, TINTA, "#ffffff");
  const tarjeta = oscuro ? "#222829" : "#ffffff", ventana = oscuro ? "#121617" : "#f4f0e8";
  const texto = oscuro ? legible(acento, tarjeta, "#ffffff") : legible(legible(acento, tarjeta, "#000000"), ventana, "#000000");
  const vars = {
    "--primary": acento,
    "--on-primary": contraste(TINTA, acento) >= contraste("#ffffff", acento) ? TINTA : "#ffffff",
    "--primary-ghost": mezclar(acento, TINTA, 0.14),
    "--primary-container": oscuro ? mezclar("#121617", acento, 0.26) : mezclar("#ffffff", acento, 0.2),
    "--accent-text": texto,
  };
  for (const [nombre, [fondo, tinta, fantasma]] of Object.entries(tchan ? FIJOS : tonosDe(acento))) {
    vars[`--vivo-${nombre}`] = fondo;
    vars[`--vivo-${nombre}-ink`] = tinta;
    vars[`--vivo-${nombre}-ghost`] = fantasma;
  }
  return vars;
}
