// Con qué pantalla se abre la app. Sin DOM, para probarlo con node.
export const PANTALLAS = { inicio: "nav.home", instaladas: "nav.library", descubrir: "nav.explore", colecciones: "nav.collections", carpetas: "nav.folders", favoritas: "nav.favorites" };

/** Sección inicial. principal: la carpeta principal, si hay. */
export function seccionInicial(elegida, principal) {
  if (elegida === "carpeta") return principal ? "car:" + principal : "inicio";
  return Object.hasOwn(PANTALLAS, elegida) ? elegida : "inicio";
}
/** Antes de la 1.1.0 se guardaba en alAbrir, y añadir una carpeta la ponía sola: de aquello
    solo se respeta lo que nadie más que tú pudo elegir. */
export const pantallaDe = (guardados) => guardados?.primeraPantalla ?? (guardados?.alAbrir === "favoritas" ? "favoritas" : "inicio");

/** Adónde lleva «volver» desde una sección; null si ya es una de las principales. */
export function seccionAnterior(seccion, lateral) {
  if (seccion.startsWith("col:")) return "colecciones";
  if (seccion.startsWith("car:")) return lateral ? null : "carpetas";
  return ["activas", "inactivas", "favoritas", "recientes", "sistema", "duplicadas"].includes(seccion) ? "inicio" : null;
}
