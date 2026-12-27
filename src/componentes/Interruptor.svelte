<script>
  // Interruptor de cada fuente: a la derecha = activa, en medio = solo algunos
  // estilos, candado = no se puede tocar (el motivo sale al pasar por encima).
  import Icono from "./Icono.svelte";
  let { activa, parcial = false, bloqueada = false, titulo, icono = "lock", disabled = false, onclick } = $props();
</script>

{#if bloqueada}
  <span class="candado" title={titulo} role="img" aria-label={titulo}><Icono n={icono} /></span>
{:else}
  <button
    type="button"
    role="switch"
    class:activa={activa && !parcial}
    class:parcial
    {disabled}
    title={titulo}
    aria-label={titulo}
    aria-checked={parcial ? "mixed" : activa}
    onclick={(e) => (e.stopPropagation(), onclick())}
    ondblclick={(e) => e.stopPropagation()}
  ><i></i></button>
{/if}

<style>
  button { position: relative; flex: none; width: 46px; height: 26px; padding: 0; border: 0; border-radius: 999px; background: var(--track); box-shadow: inset 0 0 0 1px var(--line2); transition: background-color 0.15s; }
  i { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: var(--ink2); transition: left 0.18s, background-color 0.15s; }
  .activa { background: var(--primary); box-shadow: none; }
  .activa i { left: 23px; background: var(--on-primary); }
  .parcial { background: var(--primary-container); }
  .parcial i { left: 13px; background: var(--accent-text); }
  button:disabled { opacity: 0.5; cursor: default; }
  .candado { flex: none; width: 46px; height: 26px; display: grid; place-items: center; color: var(--ink2); }
</style>
