<script>
  // Tarjeta de una favorita de Google Fonts que aún no está instalada.
  import Corazon from "./Corazon.svelte";
  import { t } from "../lib/i18n.svelte.js";
  import { letraDe } from "../lib/escrituras.js";
  import { encajar } from "../lib/encajar.js";

  let { g, pct, fav, onabrir, onfav, oninstalar } = $props();
  const familia = $derived(`"${g.nombre}", var(--sans)`);
  const aa = $derived(letraDe(g.nombre, g.categoria, g.escritura, "Aa Bb"));
</script>

<div class="tarjeta">
  <div class="aa" style:font-family={familia}><span use:encajar={{ texto: aa, familia, base: 48, margen: 4 }}>{aa}</span></div>
  <button type="button" class="nombre" onclick={onabrir}>{g.nombre}</button>
  <div class="pie">
    <span>{t("g.noInstalada")}</span>
    <button type="button" class="corazon" class:fav title={fav ? t("fav.quitar") : t("fav.deseo")} aria-label={(fav ? t("fav.quitar") : t("fav.deseo")) + " · " + g.nombre} aria-pressed={fav} onclick={onfav}><Corazon lleno={fav} /></button>
    {#if pct != null}<b class="num">{Math.round(pct)} %</b>{:else}<button type="button" class="btn" onclick={oninstalar}>{t("g.instalar")}</button>{/if}
  </div>
</div>

<style>
  /* Discontinua: es una favorita que aún no está en el equipo. */
  .tarjeta { position: relative; display: flex; flex-direction: column; min-width: 0; padding: 18px 16px 12px 20px; border: 1px dashed var(--line2); border-radius: 26px; }
  .aa { flex: 1; min-height: 0; display: flex; align-items: center; font-size: 48px; line-height: 1; color: var(--ink2); overflow: hidden; white-space: nowrap; }
  .aa span { display: block; line-height: 1; }
  .nombre::after { content: ""; position: absolute; inset: 0; border-radius: 26px; }
  .nombre:focus-visible { outline: 0; }
  .nombre:focus-visible::after { outline: 2px solid var(--primary); }
  .pie .btn, .corazon { position: relative; z-index: 1; }
  .nombre { padding: 0; border: 0; background: none; color: inherit; font-size: inherit; font-family: var(--sans); text-align: left; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pie { display: flex; align-items: center; gap: 4px; min-height: 36px; font-size: var(--fs-small); color: var(--ink2); }
  .pie span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pie .btn { min-height: 32px; padding: 0 14px; font-size: var(--fs-small); }
  .corazon { width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .corazon:hover { background: var(--hov); }
  .fav { color: var(--primary); }
</style>
