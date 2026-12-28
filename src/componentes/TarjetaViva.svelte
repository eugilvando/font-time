<script>
  // Tarjeta de color de los atajos. Con «dar o tchan» cada una tiene su color; sin él,
  // salen en tonos del destaque (src/lib/colores.js).
  import Icono from "./Icono.svelte";
  let { color = null, titulo, texto, numero = null, icono = null, boton = null, grande = false, activa = false, onclick } = $props();
</script>

<button
  type="button"
  class="viva"
  class:grande
  aria-pressed={activa}
  {onclick}
  style:background={color ? `var(--vivo-${color})` : "var(--primary)"}
  style:color={color ? `var(--vivo-${color}-ink)` : "var(--on-primary)"}
  style:--fantasma={color ? `var(--vivo-${color}-ghost)` : "var(--primary-ghost)"}
>
  <span class="fantasma" aria-hidden="true">{#if icono}<Icono n={icono} tam={150} />{:else}<span class="num cifra">{numero}</span>{/if}</span>
  <span class="titulo">{titulo}</span>
  {#if texto}<span class="texto">{texto}</span>{/if}
  {#if boton}<span class="boton" style:background={color ? `var(--vivo-${color}-ink)` : "var(--on-primary)"} style:color={color ? `var(--vivo-${color})` : "var(--primary)"}>{boton}</span>{/if}
</button>

<style>
  .viva { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; width: 100%; min-width: 0; height: 100%; padding: 22px; border: 0; border-radius: 30px; text-align: left; }
  .viva > span:not(.fantasma) { position: relative; max-width: 100%; }
  .grande { padding: 26px 28px 24px; border-radius: 36px; }
  .titulo { font: 800 22px/1.05 var(--titulos); letter-spacing: -0.025em; }
  .grande .titulo { font-size: 34px; }
  .texto { margin-top: 8px; font-size: var(--fs-body); }
  .fantasma { position: absolute; right: -9px; bottom: -22px; color: var(--fantasma); pointer-events: none; }
  .cifra { display: block; margin-bottom: 8px; font: 800 104px/1 var(--titulos); letter-spacing: -0.07em; }
  .fantasma:has(.cifra) { right: 12px; }
  .grande .fantasma { right: 6px; }
  .grande .cifra { margin-bottom: -4px; font-size: 150px; }
  .boton { display: inline-flex; align-items: center; min-height: 46px; margin-top: auto; padding: 0 24px; border-radius: 999px; font: 600 15px var(--sans); }
  .viva:focus-visible { outline-offset: 3px; }
  .viva:hover .titulo { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
</style>
