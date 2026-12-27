<script>
  // Estado vacío: un icono en su disco de color, el título, una frase y, si hace falta, un botón.
  import Icono from "./Icono.svelte";

  let { icono = "search", color = "violeta", titulo, texto, boton = "", onboton = null, girando = false } = $props();
</script>

<div class="vacio">
  <span class="icono" class:girando style:background="var(--vivo-{color})" style:color="var(--vivo-{color}-ink)"><Icono n={icono} tam={44} /></span>
  <div class="txt">
    <span class="titulo">{titulo}</span>
    {#if texto}<span class="texto">{texto}</span>{/if}
  </div>
  {#if boton}<button type="button" class="btn principal" onclick={onboton}>{boton}</button>{/if}
</div>

<style>
  .vacio { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; text-align: center; padding: 40px 24px 60px; animation: tf-up 0.3s ease-out; }
  .icono { width: 96px; height: 96px; display: grid; place-items: center; border-radius: 50%; }
  .girando { animation: girar 1.1s linear infinite; }
  @keyframes girar { to { rotate: 360deg; } }
  @media (prefers-reduced-motion: reduce) { .girando { animation: none; } }
  .txt { display: flex; flex-direction: column; gap: 6px; max-width: 460px; }
  .titulo { font: 800 26px/1.15 var(--titulos); letter-spacing: -0.025em; }
  .texto { font-size: var(--fs-body); line-height: 1.5; color: var(--ink2); text-wrap: pretty; }
</style>
