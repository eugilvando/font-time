// Estilos de una familia de Google Fonts y la dirección para verlos sin instalarla.
// Sin DOM ni Tauri, para probarlo con node.
const PESOS = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };

/** El catálogo da «400», «400i», «700»… */
export function leerEstilos(variantes) {
  const lista = (variantes ?? []).map((v) => /^(\d{1,4})(i?)$/.exec(v)).filter(Boolean).map((m) => ({ peso: +m[1], cursiva: !!m[2] }));
  if (!lista.length) lista.push({ peso: 400, cursiva: false });
  return lista
    .sort((a, b) => a.cursiva - b.cursiva || a.peso - b.peso)
    .map((e) => ({ ...e, nombre: [PESOS[e.peso] ?? String(e.peso), e.cursiva && "Italic"].filter(Boolean).join(" ").replace("Regular Italic", "Italic") }));
}

export function urlFamilia(nombre, estilos, texto) {
  const conCursiva = estilos.some((e) => e.cursiva);
  // Google pide las combinaciones en orden: primero las rectas, de menos a más peso.
  const ejes = conCursiva ? "ital,wght@" + estilos.map((e) => `${+e.cursiva},${e.peso}`).join(";") : "wght@" + estilos.map((e) => e.peso).join(";");
  return `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nombre).replace(/%20/g, "+")}:${ejes}&display=swap&text=${encodeURIComponent(texto)}`;
}
