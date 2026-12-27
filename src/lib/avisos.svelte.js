// Toasts: abajo a la derecha, como mucho tres a la vez, se van solos.
// tipo: ok | warn | err
import { traducirError } from "./errores.svelte.js";

export const avisos = $state([]);

let siguiente = 0;

export function avisar(tipo, titulo, texto = "") {
  const id = ++siguiente;
  avisos.push({ id, tipo, titulo, texto: tipo === "err" ? traducirError(texto) : texto });
  while (avisos.length > 3) avisos.shift();
  // Los errores hay que poder leerlos.
  setTimeout(() => quitarAviso(id), tipo === "ok" ? 3600 : 9000);
}

export function quitarAviso(id) {
  const i = avisos.findIndex((a) => a.id === id);
  if (i >= 0) avisos.splice(i, 1);
}
