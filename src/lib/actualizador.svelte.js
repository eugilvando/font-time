// Actualizar la propia app. Lo hace Rust (src-tauri/src/actualizar.rs), que solo
// acepta paquetes firmados con nuestra clave; aquí se decide cuándo y se cuenta.
//
// La única consulta es a GitHub (latest.json de la última release), con la
// frecuencia elegida en Ajustes o al pulsar «verificar ahora».
import { ajustes, enTauri } from "./ajustes.svelte.js";
import { toca } from "./frecuencia.js";

// estado: quieta | buscando | alDia | disponible | bajando | lista | programada | error | firma
// fallo: qué se estaba haciendo al fallar (buscar | bajar | instalar).
export const nueva = $state({ estado: "quieta", version: "", pct: null, fallo: "", error: "", portable: false, visible: false });

export const actualizadorDisponible = Boolean(window.__TUNA__?.actualizador);

const llamar = async (cmd, args) => (await import("@tauri-apps/api/core")).invoke(cmd, args);

function fallar(que, e) {
  nueva.fallo = que;
  nueva.error = String(e);
  // El plugin dice "signature" si el paquete no está firmado con nuestra clave.
  nueva.estado = /signature/i.test(nueva.error) ? "firma" : "error";
}

export async function buscarApp(aMano = false) {
  if (!enTauri || !actualizadorDisponible || ["buscando", "bajando"].includes(nueva.estado)) return;
  const antes = nueva.estado;
  nueva.estado = "buscando";
  try {
    nueva.portable = await llamar("es_portable");
    const r = await llamar("act_buscar");
    ajustes.actUltima = Date.now();
    if (!r) return (nueva.estado = aMano ? "alDia" : "quieta");
    const otra = r.version !== nueva.version;
    nueva.version = r.version;
    if (r.lista) {
      nueva.estado = antes === "programada" ? "programada" : "lista";
      if (aMano || otra) nueva.visible = true;
      return;
    }
    nueva.estado = "disponible";
    if (ajustes.actBajar && !nueva.portable) {
      nueva.visible = aMano;
      await bajarApp();
    } else if (aMano || otra) nueva.visible = true;
  } catch (e) {
    // Sin internet, o la release aún no trae latest.json: al abrir no se molesta a nadie.
    if (aMano) fallar("buscar", e);
    else nueva.estado = "quieta";
  }
}

export async function bajarApp() {
  // La portátil no tiene instalador al lado: se baja a mano de la release.
  if (nueva.portable) return llamar("abrir_web", { cual: "release" });
  nueva.estado = "bajando";
  nueva.pct = null;
  const { listen } = await import("@tauri-apps/api/event");
  const callar = await listen("actualizacion", ({ payload }) => (nueva.pct = payload));
  try {
    await llamar("act_descargar");
    nueva.estado = "lista";
    // Lista para instalar al salir sin preguntar más; el aviso deja hacerlo ya.
    if (ajustes.actAlSalir) await llamar("act_al_salir", { valor: true });
    nueva.visible = true;
  } catch (e) {
    if (String(e) === "cancelled") {
      nueva.estado = "disponible";
      nueva.visible = false;
    } else {
      fallar("bajar", e);
      nueva.visible = true;
    }
  } finally {
    callar();
  }
}
export const cancelarBajada = () => llamar("act_cancelar");

/** Instalar al salir del todo de la app (cerrar a la bandeja no cuenta). */
export async function programar(si) {
  await llamar("act_al_salir", { valor: si });
  nueva.estado = si ? "programada" : "lista";
  nueva.visible = true;
}

export async function instalarApp() {
  try {
    await llamar("act_instalar");
  } catch (e) {
    fallar("instalar", e);
    nueva.visible = true;
  }
}

/** «Intentar de nuevo»: desde donde se quedó. */
export const reintentar = () => (nueva.fallo === "bajar" || nueva.estado === "firma" ? bajarApp() : nueva.fallo === "instalar" ? instalarApp() : buscarApp(true));

export function iniciarActualizador() {
  if (!actualizadorDisponible || !enTauri) return () => {};
  const mirar = (alAbrir) => toca(ajustes.actFrecuencia, ajustes.actUltima, Date.now(), alAbrir) && !["lista", "programada"].includes(nueva.estado) && buscarApp(false);
  // Un poco después de abrir, para no competir con la lista de fuentes. Y cada hora:
  // en la bandeja la app puede pasar semanas abierta.
  const primera = setTimeout(() => mirar(true), 2500);
  const cada = setInterval(() => mirar(false), 3600000);
  return () => (clearTimeout(primera), clearInterval(cada));
}
