<script>
  // Barra flotante de la selección múltiple, abajo y centrada. En tinta, para que se
  // distinga de la lista en los dos temas.
  import Icono from "./Icono.svelte";
  import { t } from "../lib/i18n.svelte.js";

  let { n, colecciones, abierta = $bindable(), onactivar, ondesactivar, onfavoritas, oncoleccion, oncomparar, onlimpiar } = $props();
  const comparable = $derived(n >= 2 && n <= 4);
  const titCmp = $derived(n < 2 ? t("cmp.minimo") : n > 4 ? t("cmp.maximo") : t("compare"));
</script>

<div class="barra" role="toolbar" aria-label={t("ctx.actions")}>
  <span class="cuenta" aria-live="polite"><span class="num">{n}</span> {n === 1 ? t("seleccionada") : t("seleccionadas")}</span>
  <button type="button" class="principal" onclick={onactivar}>{t("activate")}</button>
  <button type="button" class="contorno" onclick={ondesactivar}>{t("deactivate")}</button>
  <button type="button" onclick={onfavoritas} title={t("favorites")}><Icono n="favorite" /><span class="largo">{t("favorites")}</span></button>
  <span class="pop">
    <button type="button" onclick={() => (abierta = !abierta)} aria-expanded={abierta} title={t("collection")}><Icono n="create_new_folder" /><span class="largo">{t("collection")}</span></button>
    {#if abierta}
      <span class="menu">
        <span class="tit">{t("addTo")}</span>
        <span class="lista">{#each colecciones as c (c.id)}<button type="button" onclick={() => oncoleccion(c.id)}><Icono n="folder" /><span>{c.nombre}</span></button>{/each}</span>
        <button type="button" onclick={() => oncoleccion(null)}><Icono n="add" /><span>{t("col.nueva")}</span></button>
      </span>
    {/if}
  </span>
  <button type="button" onclick={oncomparar} disabled={!comparable} title={titCmp}><Icono n="compare" /><span class="largo">{t("compare")}</span></button>
  <button type="button" class="limpiar" title={t("clearSel")} aria-label={t("clearSel")} onclick={onlimpiar}><Icono n="close" /></button>
</div>

<style>
  .barra {
    position: absolute; left: 50%; bottom: 24px; z-index: 6;
    /* translate y no transform: tf-up usa transform y la barra saltaba al centro al acabar. */
    translate: -50% 0;
    display: flex; align-items: center; gap: 6px; padding: 10px 12px 10px 24px; border-radius: 999px;
    background: var(--ink); color: var(--surface); white-space: nowrap; animation: tf-up 0.22s ease-out;
  }
  .cuenta { margin-right: 12px; font-weight: 600; }
  .barra > button, .pop > button { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 40px; padding: 0 15px; border: 0; border-radius: 999px; background: transparent; color: inherit; font: 600 var(--fs-body) var(--sans); }
  .barra > button:hover:not(:disabled), .pop > button:hover, .pop > button[aria-expanded="true"] { background: color-mix(in srgb, var(--surface) 20%, transparent); }
  .barra > .principal, .barra > .principal:hover:not(:disabled) { background: var(--primary); color: var(--on-primary); }
  .barra > .contorno { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--surface) 55%, transparent); }
  button:disabled { opacity: 0.45; cursor: default; }
  .barra button:focus-visible { outline-color: var(--surface); outline-offset: -3px; }
  .barra > .limpiar { width: 40px; padding: 0; }
  .pop { position: relative; }
  .menu { position: absolute; left: 0; bottom: 62px; min-width: 260px; max-width: 340px; display: flex; flex-direction: column; padding: 10px; border: 1px solid var(--line); border-radius: 24px; background: var(--card); color: var(--ink); animation: tf-up 0.15s ease-out; }
  .lista { display: flex; flex-direction: column; max-height: 40vh; overflow-y: auto; }
  .tit { padding: 8px 12px; color: var(--ink2); font: 600 var(--fs-meta) var(--sans); }
  .menu button { display: flex; align-items: center; gap: 12px; flex: none; min-height: 42px; padding: 0 12px; border: 0; border-radius: 14px; background: transparent; font: 500 var(--fs-body) var(--sans); text-align: left; }
  .menu button:hover { background: var(--hov); }
  .menu button:focus-visible { outline-color: var(--ink); }
  .menu button span { overflow: hidden; text-overflow: ellipsis; }
  @container (max-width: 860px) { .largo { display: none; } }
</style>
