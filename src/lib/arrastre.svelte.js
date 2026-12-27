// Arrastrar fuentes a una colección de la barra lateral. Va con eventos de
// puntero y no con el arrastre del navegador: así nunca sale la capa de
// «suéltalas» (que es solo para archivos de fuera) al arrastrar algo de dentro.
/** Destino «Nova coleção»: se pide el nombre al soltar. */
export const NUEVA = "nueva";
export const arrastre = $state({ activo: false, x: 0, y: 0, nombres: [], sobre: null });

/**
 * e: el pointerdown. nombres(): qué se arrastra (la fila o toda la selección).
 * alSoltar(idColeccion, nombres).
 */
export function empezarArrastre(e, nombres, alSoltar) {
  if (e.button !== 0 || e.target.closest("button, input")) return;
  const x0 = e.clientX;
  const y0 = e.clientY;
  let vivo = false;

  const mover = (ev) => {
    if (!vivo && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) {
      vivo = true;
      arrastre.nombres = nombres();
      arrastre.activo = true;
      document.body.style.cursor = "grabbing";
    }
    if (!vivo) return;
    arrastre.x = ev.clientX;
    arrastre.y = ev.clientY;
    const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-coleccion]");
    arrastre.sobre = el?.dataset.coleccion ?? null;
  };
  const cancelar = (ev) => {
    if (!vivo || ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    arrastre.sobre = null;
    fin();
    // Al soltar el botón más tarde, ese clic tampoco cuenta.
    addEventListener("pointerup", pararClic, { once: true });
  };
  const fin = () => {
    removeEventListener("keydown", cancelar, true);
    removeEventListener("pointermove", mover);
    removeEventListener("pointerup", fin);
    removeEventListener("pointercancel", fin);
    if (!vivo) return;
    document.body.style.cursor = "";
    const id = arrastre.sobre;
    const n = arrastre.nombres;
    arrastre.activo = false;
    arrastre.sobre = null;
    if (id) alSoltar(id, n);
    pararClic();
  };
  addEventListener("pointermove", mover);
  addEventListener("pointerup", fin);
  addEventListener("pointercancel", fin);
  addEventListener("keydown", cancelar, true);
}

/** El clic que viene detrás del arrastre no debe (de)seleccionar la fila. */
function pararClic() {
  const parar = (ev) => ev.stopPropagation();
  addEventListener("click", parar, { capture: true, once: true });
  setTimeout(() => removeEventListener("click", parar, { capture: true }), 0);
}
