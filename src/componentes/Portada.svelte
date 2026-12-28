<script>
  // Cabecera de color de una colección o una carpeta: título grande y sus botones.
  import Icono from "./Icono.svelte";
  let { color, sobre = "", titulo, texto = "", numero = null, icono = null, letra = null, baja = false, nivel = 1, children } = $props();
</script>

<section class:baja style:background="var(--vivo-{color})" style:--fondo="var(--vivo-{color})" style:--tinta="var(--vivo-{color}-ink)" style:--fantasma="var(--vivo-{color}-ghost)">
  <span class="fantasma" aria-hidden="true">{#if letra}<span class="letra" style:font-family={letra.familia} style:font-weight={letra.peso} style:font-style={letra.cursiva ? "italic" : "normal"}>{letra.texto}</span>{:else if icono}<Icono n={icono} tam={baja ? 150 : 210} />{:else}<span class="num">{numero}</span>{/if}</span>
  {#if sobre}<div class="sobre">{sobre}</div>{/if}
  <svelte:element this={"h" + nivel} class="titulo" title={titulo}>{titulo}</svelte:element>
  {#if texto}<div class="texto">{texto}</div>{/if}
  <div class="botones">{@render children?.()}</div>
</section>

<style>
  section { position: relative; overflow: hidden; padding: 32px; border-radius: 36px; color: var(--tinta); }
  section > :not(.fantasma) { position: relative; }
  .sobre { font-weight: 600; }
  .titulo { margin: 8px 0 0; font-size: clamp(34px, 5vw, 60px); font-weight: 800; line-height: 1.06; overflow-wrap: anywhere; }
  .texto { max-width: 52ch; margin-top: 8px; overflow-wrap: anywhere; user-select: text; }
  .botones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
  .botones :global(.btn) { min-height: 48px; padding: 0 22px; color: var(--tinta); box-shadow: inset 0 0 0 1px var(--tinta); background: var(--fondo); }
  .botones :global(.btn.principal) { background: var(--tinta); color: var(--fondo); box-shadow: none; }
  .botones :global(.btn:focus-visible) { outline-color: var(--tinta); }
  /* Más baja: en las carpetas lo que importa es la lista. */
  .baja { padding: 22px 28px 24px; border-radius: 30px; }
  .baja .titulo { margin: 0; font-size: clamp(28px, 3.4vw, 42px); }
  .baja .texto { margin-top: 6px; }
  .baja .botones { margin-top: 16px; }
  .baja .botones :global(.btn) { min-height: 42px; }
  .baja .fantasma { bottom: -20px; }
  .fantasma { position: absolute; right: 8px; bottom: -30px; color: var(--fantasma); pointer-events: none; }
  .fantasma .letra { display: block; font-size: 230px; line-height: 1; white-space: nowrap; }
  .fantasma .num { display: block; margin-bottom: -14px; font: 800 250px/1 var(--titulos); letter-spacing: -0.07em; }
</style>
