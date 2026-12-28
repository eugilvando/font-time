// Buscador de la página Início: biblioteca, colecciones y Google Fonts a la vez. Sin DOM,
// para probarlo con node.
const llano = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** 0: empieza así; 1: empieza así alguna palabra; 2: lo contiene; -1: no está. */
export function encaje(nombre, q) {
  const n = llano(nombre), i = n.indexOf(q);
  if (i <= 0) return i;
  return n.split(/[\s\-_]+/).some((p) => p.startsWith(q)) ? 1 : 2;
}

function grupo(lista, q, tope, peso) {
  const van = [];
  for (const x of lista) {
    const e = encaje(x.nombre, q);
    if (e >= 0) van.push([e, x]);
  }
  van.sort((a, b) => a[0] - b[0] || peso(a[1], b[1]));
  return { total: van.length, lista: van.slice(0, tope).map(([, x]) => x) };
}

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre);
/** null si no hay nada escrito. De Google, solo lo que no está ya en la biblioteca. */
export function buscarTodo(texto, { familias, colecciones, google }) {
  const q = llano(texto.trim());
  if (!q) return null;
  const hay = new Set(familias.map((f) => f.nombre.toLowerCase()));
  return {
    familias: grupo(familias, q, 4, porNombre),
    colecciones: grupo(colecciones, q, 3, porNombre),
    google: grupo(google.filter((g) => !hay.has(g.nombre.toLowerCase())), q, 3, (a, b) => a.popularidad - b.popularidad),
  };
}

/** El nombre en trozos, para resaltar lo buscado: [antes, igual, después]. */
export function partir(nombre, texto) {
  const q = llano(texto.trim());
  // Letra a letra: quitar los acentos no debe mover el resaltado.
  const letras = [...nombre], planas = letras.map(llano);
  for (let i = 0; q && i < letras.length; i++) {
    let junto = "";
    for (let j = i; j < letras.length; j++) {
      junto += planas[j];
      if (junto.length >= q.length) {
        if (junto.startsWith(q)) return [letras.slice(0, i).join(""), letras.slice(i, j + 1).join(""), letras.slice(j + 1).join("")];
        break;
      }
    }
  }
  return [nombre, "", ""];
}
