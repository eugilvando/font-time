// Importar y exportar colecciones: lo usan la pantalla Colecciones y Ajustes.
import { biblioteca } from "./biblioteca.svelte.js";
import { exportar, fusionar, leerColecciones } from "./colecciones.js";
import { llamar } from "./fuentes.svelte.js";
import { avisar } from "./avisos.svelte.js";
import { t } from "./i18n.svelte.js";

// entrada: lo leído del archivo, a la espera de confirmar (ver DialogoImportar.svelte).
export const intercambio = $state({ entrada: null });

export async function importarColecciones() {
  try {
    const texto = await llamar("importar_colecciones");
    if (texto != null) intercambio.entrada = leerColecciones(texto);
  } catch (e) {
    avisar("err", t("imp.error"), String(e));
  }
}

export function mezclarEntrada() {
  const n = intercambio.entrada.length;
  biblioteca.colecciones = fusionar(biblioteca.colecciones, intercambio.entrada);
  intercambio.entrada = null;
  avisar("ok", t(n === 1 ? "imp.hecho1" : "imp.hechoN", { n }));
}

/** conFuentes: un ZIP con los archivos; si no, un JSON con los nombres. */
export async function exportarColecciones(conFuentes) {
  try {
    const lista = $state.snapshot(biblioteca.colecciones);
    const ok = await llamar("exportar_colecciones", { contenido: exportar(lista), archivo: conFuentes, familias: [...new Set(lista.flatMap((c) => c.fuentes))] });
    if (ok) avisar("ok", t("exp.hecho"));
  } catch (e) {
    avisar("err", t("exp.error"), String(e));
  }
}
