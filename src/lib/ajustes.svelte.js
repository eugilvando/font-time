// Ajustes de la app. Se guardan con tauri-plugin-store en ajustes.json; Rust
// lee ese mismo archivo al arrancar y lo inyecta en window.__TUNA__ (ver
// src-tauri/src/lib.rs), así que el primer fotograma ya sale con el tema y el
// idioma buenos, sin esperar a nada.
import { LazyStore } from "@tauri-apps/plugin-store";
import { version as versionPaquete } from "../../package.json";
import { pantallaDe } from "./pantallas.js";
import { frecuenciaDe } from "./frecuencia.js";
import { ACENTO_INICIAL, acentoEnUso, variables } from "./colores.js";

// Fuera de Tauri (vista previa en el navegador) la versión sale de package.json.
const inicio = window.__TUNA__ ?? { ajustes: {}, version: versionPaquete };

export const plataforma = inicio.plataforma ?? "windows";
export const esWindows = plataforma === "windows";
const idiomaNavegador = navigator.language?.split("-")[0].toLowerCase();
const idiomaSistema = inicio.idiomaSistema ?? ({ pt: "pt-BR", es: "es" }[idiomaNavegador] ?? "en");
export const enTauri = "__TAURI_INTERNALS__" in window;
export const version = inicio.version;

export const ATAJOS = {
  buscar: "Ctrl+F", todas: "Ctrl+A", alternar: "Space", favorita: "Ctrl+D", comparar: "Ctrl+Shift+C",
  filtros: "Ctrl+Shift+F", vista: "Ctrl+G",
  inicio: "Ctrl+1", biblioteca: "Ctrl+2", explorar: "Ctrl+3", colecciones: "Ctrl+4", carpetas: "Ctrl+5", volver: "Alt+ArrowLeft",
  instalar: "Ctrl+O", nuevaColeccion: "Ctrl+N", ajustes: "Ctrl+.",
};

const POR_DEFECTO = {
  // null = el de Windows la primera vez; luego, el que elijas.
  tema: null,
  // Color de destaque (ver ACENTOS en colores.js), o el de Windows si corSistema.
  destaque: ACENTO_INICIAL,
  corSistema: false,
  // «Dar o tchan»: tarjetas de colores. Apagado, en tonos del destaque.
  tchan: true,
  // El de Windows la primera vez (es si está en español, en para lo demás); luego, el que elijas.
  idioma: idiomaSistema,
  // true en cuanto se elige el idioma a mano en ajustes (desde la 0.2.1).
  idiomaElegido: false,
  // usuario | todos (pide permisos)
  desactivarAlSalir: false,
  // Una de PANTALLAS (pantallas.js), o «carpeta»: la principal.
  primeraPantalla: pantallaDe(inicio.ajustes),
  carpetaPrincipal: "",
  // bandeja | salir: qué hace la X (en la bandeja, las carpetas vigiladas siguen disponibles)
  alCerrar: "bandeja",
  // Fuentes del sistema desbloqueadas (las imprescindibles, nunca).
  desbloqueadas: false,
  // Ver en la lista las del sistema que llevan candado (por defecto, ocultas).
  verBloqueadas: false,
  // Actualizaciones: cada cuánto se consulta GitHub (ver frecuencia.js), si se baja
  // sola y si se instala al salir. actUltima: cuándo se miró por última vez.
  actFrecuencia: frecuenciaDe(inicio.ajustes),
  actBajar: true,
  actAlSalir: true,
  actUltima: 0,
  // Última versión cuyas novedades se han enseñado.
  versionVista: "",
  // Ya se pasó por las boas-vindas (desde la 1.1.0, una vez por equipo).
  bienvenida: false,
  // «Agora não» en la invitación a añadir la primera carpeta (página Início).
  sinInvitar: false,
  // Texto de prueba por defecto ("" = el de siempre del idioma).
  textoPrueba: "",
  muestras: null,
  velocidad: 1,
  escala: 100,
  filtrosGuardados: [],
  agrupar: true,
  grupos: [],
  etiquetas: [],
  tagsSistema: true,
  tagsPublicos: false,
  inicioOculto: true,
  adobe: false,
  adobeCerrar: false,
  atajos: { ...ATAJOS },
  vista: "lista",
  tamano: 28,
  // lateral | superior: dónde va la navegación.
  navegacion: "superior",
  vistaExplorar: "cuadricula",
  // Último valor del diálogo Instalar fontes.
  activarAlCopiar: false,
};

export const ajustes = $state({ ...POR_DEFECTO, ...inicio.ajustes });
// La 1.1.0 sube el menú arriba para todos; en las boas-vindas se puede dejar al lado.
if (!ajustes.bienvenida) ajustes.navegacion = "superior";
ajustes.atajos = { ...ATAJOS, ...(ajustes.atajos || {}) };

if (!ajustes.idiomaElegido) ajustes.idioma = idiomaSistema;

/** Recién actualizada: hay ajustes de antes y son de otra versión. Solo una vez. */
export function estrenaVersion() {
  const antes = ajustes.versionVista;
  ajustes.versionVista = version;
  const habia = Object.keys(inicio.ajustes ?? {}).length > 0;
  // Las correcciones (1.0.1) no traen novedades que contar.
  const serie = (v) => v.split(".").slice(0, 2).join(".");
  return habia && serie(antes) !== serie(version);
}

export function ponerIdioma(idioma) {
  ajustes.idioma = idioma;
  ajustes.idiomaElegido = true;
}

// Tema que se ve ahora mismo (resuelve el null con el de Windows).
const oscuroSistema = matchMedia("(prefers-color-scheme: dark)");
let temaSistema = $state(oscuroSistema.matches ? "dark" : "light");
oscuroSistema.addEventListener("change", (e) => { temaSistema = e.matches ? "dark" : "light"; });
export const temaActual = () => ajustes.tema ?? temaSistema;

// Color de destaque de Windows; null si no se conoce (o no es Windows).
let acentoSistema = $state(inicio.acento ?? null);
export const hayAcentoSistema = () => acentoSistema !== null;
export const acentoActual = () => acentoEnUso(ajustes, acentoSistema);
if (enTauri && esWindows) {
  // Se puede cambiar con la app abierta: se vuelve a mirar al volver a la ventana.
  window.addEventListener("focus", async () => {
    const { invoke } = await import("@tauri-apps/api/core");
    acentoSistema = await invoke("acento_windows").catch(() => acentoSistema);
  });
}

const store = enTauri ? new LazyStore("ajustes.json", { autoSave: 150 }) : null;

$effect.root(() => {
  // Al cambiar de tema, sin transiciones durante un par de fotogramas: con
  // miles de casillas en el mapa de caracteres del espécimen, animar el color
  // de todas a la vez atascaba el cambio (y se veía a medias).
  let primera = true;
  $effect(() => {document.documentElement.style.setProperty("--ui-scale", String(([90,100,110,125,150].includes(ajustes.escala) ? ajustes.escala : 100)/100));});
  $effect(() => {
    const raiz = document.documentElement.style;
    for (const [k, v] of Object.entries(variables(acentoActual(), temaActual() === "dark", ajustes.tchan))) raiz.setProperty(k, v);
  });
  $effect(() => {
    const tema = temaActual();
    if (enTauri) import("@tauri-apps/api/window").then(({ getCurrentWindow }) =>
      getCurrentWindow().setBackgroundColor(tema === "dark" ? [0x12, 0x16, 0x17, 255] : [0xf4, 0xf0, 0xe8, 255]));
    const html = document.documentElement;
    if (primera || html.dataset.theme === tema) {
      html.dataset.theme = tema;
      primera = false;
      return;
    }
    html.classList.add("cambiando-tema");
    html.dataset.theme = tema;
    requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("cambiando-tema")));
  });
  // Cada ajuste que cambia se guarda; el plugin agrupa las escrituras seguidas.
  for (const clave of Object.keys(POR_DEFECTO)) {
    $effect(() => {
      const valor = $state.snapshot(ajustes[clave]);
      store?.set(clave, valor);
    });
  }
});

export function ponerTema(tema) {
  ajustes.tema = tema;
}
