// La fuente del día de la página Início. Sin DOM, para probarlo con node.
import { escrituraDeNombre } from "./escrituras.js";

/** Sirven las que pueden escribir su propio nombre: ni símbolos, ni otras escrituras, ni rotas. */
export const puede = (f) => f.estilos.length > 0 && !f.error && f.categoria !== "symbols" && f.categoria !== "otros" && !escrituraDeNombre(f.nombre);

/** La misma todo el día. salto: cuántas veces se ha pedido otra. */
export function delDia(lista, fecha, salto = 0) {
  const sirven = lista.filter(puede);
  if (!sirven.length) return null;
  const dia = Math.floor((fecha.getTime() - fecha.getTimezoneOffset() * 60000) / 86400000);
  // Un salto coprimo con el total recorre toda la biblioteca antes de repetir.
  const n = sirven.length, mcd = (a, b) => (b ? mcd(b, a % b) : a);
  let paso = Math.max(1, Math.round(n * 0.618));
  while (mcd(paso, n) !== 1) paso++;
  return sirven[((dia + salto) * paso) % n];
}

/** Lo que se escribe en grande: el nombre, o su primera palabra si es largo. */
export function rotulo(nombre) {
  const primera = nombre.split(/\s+/)[0];
  return nombre.length > 11 && primera.length > 3 ? primera : nombre;
}
