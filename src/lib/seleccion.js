/** Claves entre el ancla y el destino (ambos incluidos), en el orden en que se ven.
 *  Sin ancla visible devuelve null: el clic se trata como uno normal. */
export function tramo(claves, ancla, destino) {
  const a = claves.indexOf(ancla), b = claves.indexOf(destino);
  if (a < 0 || b < 0) return null;
  return claves.slice(Math.min(a, b), Math.max(a, b) + 1);
}
