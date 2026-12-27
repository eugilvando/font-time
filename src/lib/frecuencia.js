// Cada cuánto se busca una versión nueva. Sin DOM ni Tauri, para probarlo con node.
export const FRECUENCIAS = ["abrir", "dia", "semana", "mes", "nunca"];
const DIA = 86400000;
const DIAS = { dia: 1, semana: 7, mes: 30 };

/** ¿Toca buscar? ultima: cuándo se buscó por última vez (ms). alAbrir: es el arranque. */
export function toca(frecuencia, ultima, ahora, alAbrir) {
  if (frecuencia === "abrir") return alAbrir;
  if (!DIAS[frecuencia]) return false;
  // Una fecha del futuro (reloj cambiado) no debe dejar la app sin buscar.
  return !(ultima > 0) || ultima > ahora || ahora - ultima >= DIAS[frecuencia] * DIA;
}

/** Lo que había en la 0.6: solo «buscar al abrir» sí o no. */
export function frecuenciaDe(guardados) {
  if (FRECUENCIAS.includes(guardados.actFrecuencia)) return guardados.actFrecuencia;
  return guardados.buscarActualizaciones === false && !guardados.autoInstalar ? "nunca" : "abrir";
}
