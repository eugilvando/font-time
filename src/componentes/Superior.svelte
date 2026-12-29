<script>
  // Navegación arriba, en pastilla. Es lo normal; en Ajustes se puede cambiar por la barra lateral.
  // sinBusca: en Início, que tiene su propio buscador.
  import Marca from "./Marca.svelte";
  import Icono from "./Icono.svelte";
  import Buscador from "./Buscador.svelte";
  import Controles from "./Controles.svelte";
  import { esWindows } from "../lib/ajustes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { sinBusca = false, seccion, q = $bindable(), buscador = $bindable(), onseccion, onapoyar, onajustes, onbuscar } = $props();
  const enColecciones = $derived(seccion === "colecciones" || seccion.startsWith("col:"));
  const enCarpetas = $derived(seccion === "carpetas" || seccion.startsWith("car:"));
  // Ativas, Favoritas, Recentes… se abren desde el inicio y cuelgan de él.
  const sitios = $derived([
    ["inicio", "nav.home", "home", seccion !== "instaladas" && seccion !== "descubrir" && !enColecciones && !enCarpetas],
    ["instaladas", "nav.library", "library_books", seccion === "instaladas"],
    ["descubrir", "nav.explore", "explore", seccion === "descubrir"],
    ["colecciones", "nav.collections", "folder_special", enColecciones],
    ["carpetas", "nav.folders", "folder", enCarpetas],
  ]);
</script>

<div class="ancho"><header data-tauri-drag-region>
  <div class="marca" data-tauri-drag-region><Marca ancho={148} /></div>
  <nav aria-label={t("nav.main")}>
    {#each sitios as [id, clave, icono, activo] (id)}
      <button type="button" class:activo aria-current={activo ? "page" : undefined} title={t(clave)} aria-label={t(clave)} onclick={() => onseccion(id)}><Icono n={icono} /><span>{t(clave)}</span></button>
    {/each}
  </nav>
  <div class="lado">
    {#if !sinBusca}<Buscador bind:q bind:campo={buscador} google={seccion === "descubrir"} oninput={onbuscar} />{/if}
    <button type="button" class="btn redondo apoyo" aria-label={t("apoyo.abrir")} title={t("apoyo.abrir")} onclick={onapoyar}><Icono n="favorite" /></button>
    <button type="button" class="btn redondo" aria-label={t("nav.settings")} title={t("nav.settings")} onclick={onajustes}><Icono n="settings" /></button>
    {#if esWindows}<Controles />{/if}
  </div>
</header></div>

<style>
  .ancho { flex: none; container-type: inline-size; }
  header { flex: none; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 16px; height: 72px; padding: 0 12px 0 40px; }
  nav { display: flex; gap: 2px; padding: 4px; background: var(--card); border: 1px solid var(--line); border-radius: 24px; }
  nav button { display: flex; align-items: center; gap: 9px; height: 40px; padding: 0 17px; border: 0; border-radius: 20px; background: transparent; color: var(--ink2); font: 500 var(--fs-body) var(--sans); transition: background-color 0.15s; }
  nav button:hover { background: var(--hov); }
  nav button.activo { background: var(--primary); color: var(--on-primary); font-weight: 600; }
  .lado { display: flex; align-items: center; justify-content: flex-end; gap: 8px; min-width: 0; }
  .lado :global(label) { flex: 0 1 200px; background: var(--card); }
  /* Más estrecha: el menú deja de ir centrado para que quepa la búsqueda. */
  @container (max-width: 1420px) { header { grid-template-columns: auto auto minmax(0, 1fr); } }
  /* Del logo queda el símbolo. */
  @container (max-width: 1120px) {
    .marca { width: 38px; overflow: hidden; }
    .marca :global(img) { max-width: none; }
  }
  /* Muy estrecha o muy ampliada: del menú, solo el nombre de donde estás. */
  @container (max-width: 1060px) {
    header { padding-left: 20px; gap: 12px; }
    nav button:not(.activo) span { display: none; }
  }
  .lado .btn { background: var(--card); box-shadow: inset 0 0 0 1px var(--line); }
  .lado .apoyo { color: var(--accent-text); }
</style>
