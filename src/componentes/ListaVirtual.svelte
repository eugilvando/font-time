<script>
  // Lista (o cuadrícula) virtualizada: solo existen en la página las filas que
  // se ven, más unas pocas de margen. Con 500 familias o 1.900 de Google Fonts
  // va igual de fluida.
  //
  // alto: px de cada fila. minAncho: si se da, cuadrícula con columnas de al menos ese ancho.
  // cabeza: lo que va encima y se desplaza con la lista. vacio: lo que sale si no hay nada.
  // hoja: las filas van sobre una tarjeta con borde. reinicio: al cambiar, la lista vuelve
  // a empezar (sin subir más allá de sus propios filtros). posicion: para volver donde estabas.
  let { items, alto, clave, fila, cabeza = null, vacio = null, hoja = false, reinicio = "", posicion = $bindable(0), minAncho = 0, gap = 0, padX = 40, padBottom = 90, alVer = null } = $props();

  import { onMount, untrack } from "svelte";
  import { ajustes } from "../lib/ajustes.svelte.js";
  function velocidadRueda(node) {
    function mover(e) {
      if (e.ctrlKey || e.shiftKey || e.deltaX || !e.deltaY || ajustes.velocidad === 1) return;
      const unidad = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? node.clientHeight : 1;
      e.preventDefault();
      node.scrollTop += e.deltaY * unidad * ajustes.velocidad;
    }
    node.addEventListener("wheel", mover, { passive: false });
    return { destroy: () => node.removeEventListener("wheel", mover) };
  }
  let caja = $state();
  let ancho = $state(0);
  let altoVista = $state(0);
  let altoCabeza = $state(0);
  let scroll = $state(0);

  const lado = $derived(ancho && ancho < 720 ? Math.min(padX, 20) : padX);
  const cols = $derived(minAncho ? Math.max(1, Math.floor((ancho - lado * 2 + gap) / (minAncho + gap))) : 1);
  const paso = $derived(alto + gap);
  const filas = $derived(Math.ceil(items.length / cols));
  const altoFilas = $derived(Math.max(0, filas * paso - gap));
  const desde = $derived(Math.min(filas, Math.max(0, Math.floor((scroll - altoCabeza) / paso) - 3)));
  const hasta = $derived(Math.max(desde, Math.min(filas, Math.ceil((scroll + altoVista - altoCabeza) / paso) + 3)));
  const visibles = $derived(items.slice(desde * cols, hasta * cols));

  onMount(() => {
    if (posicion) requestAnimationFrame(() => caja && (caja.scrollTop = posicion));
  });
  /** Lleva la vista a los filtros y la lista, por debajo de los atajos. */
  export function irALista(suave = true) {
    const barra = caja?.querySelector("[data-barra]");
    if (!barra) return;
    const y = caja.scrollTop + (barra.getBoundingClientRect().top - caja.getBoundingClientRect().top) / (ajustes.escala / 100) - 16;
    caja.scrollTo({ top: y, behavior: suave && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
  }
  let anterior = untrack(() => reinicio);
  $effect(() => {
    if (reinicio === anterior) return;
    anterior = reinicio;
    if (untrack(() => scroll > altoCabeza)) irALista(false);
  });

  // Para quien quiera saber qué se ve (Descubrir pide las vistas previas así).
  $effect(() => {
    alVer?.(items.slice(Math.max(0, desde + 3) * cols, Math.max(0, hasta - 3) * cols));
  });
</script>

<div class="caja" bind:this={caja} use:velocidadRueda bind:clientWidth={ancho} bind:clientHeight={altoVista} onscroll={(e) => (posicion = scroll = e.currentTarget.scrollTop)}>
  {#if cabeza}<div class="cabeza" bind:offsetHeight={altoCabeza} style:padding="0 {lado}px">{@render cabeza()}</div>{/if}
  {#if !items.length && vacio}
    {@render vacio()}
  {:else}
    <div class="filas" class:hoja style:height="{altoFilas + (hoja ? 2 : 0)}px" style:margin="0 {lado}px {padBottom}px">
      <div
        class="vista"
        style:top="{desde * paso}px"
        style:grid-template-columns="repeat({cols}, minmax(0, 1fr))"
        style:grid-auto-rows="{alto}px"
        style:gap="{gap}px"
      >
        {#each visibles as it (clave(it))}
          {@render fila(it)}
        {/each}
      </div>
    </div>
  {/if}
</div>

<style>
  .caja { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; overflow-anchor: none; display: flex; flex-direction: column; }
  .cabeza, .filas { flex: none; }
  .filas { position: relative; }
  .hoja { background: var(--card); border: 1px solid var(--line); border-radius: 24px; overflow: clip; }
  .vista { position: absolute; left: 0; right: 0; display: grid; }
  /* La primera línea la pone el borde de la hoja. */
  .hoja .vista { margin-top: -1px; }
</style>
