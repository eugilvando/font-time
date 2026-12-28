// Descubrir: catálogo de Google Fonts y sus vistas previas.
// Las vistas previas usan la API CSS de Google Fonts con &text= (solo los
// caracteres de la muestra), por lotes de 15 y solo de lo que se ve.
import { traducirError } from "./errores.svelte.js";
import { enTauri } from "./ajustes.svelte.js";
import { avisar } from "./avisos.svelte.js";
import { t } from "./i18n.svelte.js";
import { letraDe } from "./escrituras.js";
import { urlFamilia } from "./estilosGoogle.js";

export const descubrir = $state({
  lista: [],
  cargando: false,
  error: "",
  // familia -> porcentaje de descarga
  descargas: {},
});

let pedido = null;
export function cargarCatalogo(forzar = false) {
  if (pedido && !forzar) return pedido;
  descubrir.cargando = true;
  descubrir.error = "";
  pedido = (enTauri ? import("@tauri-apps/api/core") : import("./demo.js").then(({ demo }) => ({ invoke: async (c, a) => demo(c, a) })))
    .then(({ invoke }) => invoke("google_catalogo", { forzar }))
    .then((l) => {
      descubrir.lista = l;
    })
    .catch((e) => {
      descubrir.error = traducirError(String(e));
      pedido = null;
    })
    .finally(() => (descubrir.cargando = false));
  return pedido;
}

// familia -> su letra, si no es latina
const letras = $derived.by(() => new Map(descubrir.lista.filter((g) => g.categoria === "otros").map((g) => [g.nombre, letraDe(g.nombre, g.categoria, g.escritura)])));
/** Lo que el dibujo no aclara (una manuscrita, por ejemplo) lo dice el catálogo de Google,
    si la familia está en él. También da la escritura de las que no son latinas. */
export function completarCategorias(familias) {
  const clave = (n) => n.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const catalogo = new Map(descubrir.lista.map((g) => [clave(g.nombre), g]));
  for (const f of familias) {
    if (f.categoria !== "unknown" && f.categoria !== "otros") continue;
    const g = catalogo.get(clave(f.nombre));
    if (!g) continue;
    if (f.categoria === "unknown") f.categoria = g.categoria;
    if (f.categoria === "otros" && g.escritura && f.escritura !== g.escritura) f.escritura = g.escritura;
  }
}

// familia -> caracteres ya pedidos
const pedidos = new Map();
const LOTE = 15;

/** Pide (si falta algo) la vista previa de estas familias con este texto. */
export function pedirVistas(familias, texto) {
  const chars = new Set([...(texto + "Aa")].filter((c) => c.trim()));
  const faltan = [];
  for (const f of familias) {
    const ya = pedidos.get(f) ?? new Set();
    const letra = letras.get(f);
    if ([...chars].some((c) => !ya.has(c)) || (letra && !ya.has(letra))) faltan.push(f);
  }
  for (let i = 0; i < faltan.length; i += LOTE) {
    const lote = faltan.slice(i, i + LOTE);
    // El texto del lote: la muestra más lo que ya se pidió antes (la nueva regla sustituye a la vieja).
    const todo = new Set(chars);
    for (const f of lote) if (letras.has(f)) todo.add(letras.get(f));
    for (const f of lote) for (const c of pedidos.get(f) ?? []) todo.add(c);
    for (const f of lote) pedidos.set(f, new Set(todo));
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href =
      "https://fonts.googleapis.com/css2?" +
      lote.map((f) => "family=" + encodeURIComponent(f).replace(/%20/g, "+")).join("&") +
      "&display=swap&text=" +
      encodeURIComponent([...todo].join(""));
    document.head.appendChild(l);
  }
}

// familia -> caracteres ya pedidos con todos sus estilos
const enteras = new Map();
/** La familia con todos sus estilos, para su página. */
export function pedirFamilia(familia, estilos, texto) {
  const ya = enteras.get(familia) ?? new Set();
  const chars = [...texto].filter((c) => c.trim());
  if (chars.every((c) => ya.has(c))) return;
  // Lo ya pedido va también: la regla nueva sustituye a la de las tarjetas.
  const todo = new Set([...(pedidos.get(familia) ?? []), ...ya, ...chars, "A", "a"]);
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = urlFamilia(familia, estilos, [...todo].join(""));
  // Sin red se vuelve a intentar la próxima vez.
  l.onerror = () => (l.remove(), enteras.delete(familia));
  enteras.set(familia, todo);
  if (estilos.some((e) => e.peso === 400 && !e.cursiva)) pedidos.set(familia, todo);
  document.head.appendChild(l);
}

/** En segundo plano tras abrir: el catálogo y las vistas de las más populares. */
export function precargar(texto) {
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 1200));
  idle(() =>
    cargarCatalogo().then(() => {
      const top = [...descubrir.lista].sort((a, b) => a.popularidad - b.popularidad).slice(0, 45).map((f) => f.nombre);
      pedirVistas(top, texto);
    }),
  );
}

let escuchando = false;
export async function instalarGoogle(familia, alTerminar) {
  if (!enTauri || descubrir.descargas[familia] != null) return;
  const { invoke } = await import("@tauri-apps/api/core");
  if (!escuchando) {
    escuchando = true;
    const { listen } = await import("@tauri-apps/api/event");
    listen("descarga", ({ payload }) => {
      if (payload.error || payload.pct >= 100) return;
      if (descubrir.descargas[payload.familia] != null) descubrir.descargas[payload.familia] = payload.pct;
    });
  }
  descubrir.descargas[familia] = 1;
  try {
    const r = await invoke("google_instalar", { familia });
    alTerminar(r);
    if (r.resultado.errores.length) avisar("err", t("err.instalar"), r.resultado.errores[0]);
    else avisar("ok", t("ok.instalada", { n: familia }), t("catalogHint"));
  } catch (e) {
    avisar("err", t("err.descargar", { n: familia }), String(e));
  } finally {
    delete descubrir.descargas[familia];
  }
}
