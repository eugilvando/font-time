<script>
  // Selector segmentado: opciones unidas en una pastilla con contorno. Es el único de la app.
  //
  // opciones: [{ valor, etiqueta?, icono?, titulo? }]; icono es un nombre de src/lib/iconos.js.
  import Icono from "./Icono.svelte";
  let { opciones, valor, onelegir, etiqueta = "" } = $props();

  // Con las flechas se pasa de una a otra, como en cualquier grupo de opciones.
  function flechas(e) {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    e.stopPropagation();
    const i = (opciones.findIndex((o) => o.valor === valor) + paso + opciones.length) % opciones.length;
    onelegir(opciones[i].valor);
    e.currentTarget.children[i].focus();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div class="seg" role="radiogroup" aria-label={etiqueta} onkeydown={flechas}>
  {#each opciones as o (o.valor)}
    {@const elegida = o.valor === valor}
    <button
      type="button"
      role="radio"
      aria-checked={elegida}
      aria-label={o.titulo ?? o.etiqueta}
      title={o.titulo}
      tabindex={elegida || !opciones.some((x) => x.valor === valor) ? 0 : -1}
      onclick={() => !elegida && onelegir(o.valor)}
    >{#if o.icono}<Icono n={o.icono} />{/if}{#if o.etiqueta}{o.etiqueta}{/if}</button>
  {/each}
</div>

<style>
  .seg { flex: none; display: inline-flex; border: 1px solid var(--line2); border-radius: 999px; overflow: clip; }
  button { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 38px; padding: 0 16px; border: 0; background: transparent; color: var(--ink); font: 500 var(--fs-body) var(--sans); white-space: nowrap; transition: background-color 0.15s; }
  button + button { border-left: 1px solid var(--line2); }
  button:hover { background: var(--hov); }
  button[aria-checked="true"], button[aria-checked="true"]:hover { background: var(--primary-container); }
  button:focus-visible { outline-offset: -4px; border-radius: 999px; }
</style>
