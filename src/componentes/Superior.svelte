<script>
  // Navegación arriba, en pastilla. Se elige en Ajustes; lo normal es la barra lateral.
  import Marca from "./Marca.svelte";
  import Icono from "./Icono.svelte";
  import Buscador from "./Buscador.svelte";
  import Controles from "./Controles.svelte";
  import { esWindows } from "../lib/ajustes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { seccion, q = $bindable(), buscador = $bindable(), onseccion, onajustes, onbuscar } = $props();
  const enColecciones = $derived(["colecciones", "carpetas"].includes(seccion) || /^(col|car):/.test(seccion));
  const sitios = $derived([
    ["instaladas", "nav.library", "library_books", seccion !== "descubrir" && !enColecciones],
    ["descubrir", "nav.explore", "explore", seccion === "descubrir"],
    ["colecciones", "nav.collections", "folder", enColecciones],
  ]);
</script>

<header data-tauri-drag-region>
  <div class="marca" data-tauri-drag-region><Marca ancho={148} /></div>
  <nav aria-label={t("nav.main")}>
    {#each sitios as [id, clave, icono, activo] (id)}
      <button type="button" class:activo aria-current={activo ? "page" : undefined} onclick={() => onseccion(id)}><Icono n={icono} />{t(clave)}</button>
    {/each}
  </nav>
  <div class="lado">
    <Buscador bind:q bind:campo={buscador} google={seccion === "descubrir"} oninput={onbuscar} />
    <button type="button" class="btn redondo" aria-label={t("nav.settings")} title={t("nav.settings")} onclick={onajustes}><Icono n="settings" /></button>
    {#if esWindows}<Controles />{/if}
  </div>
</header>

<style>
  header { flex: none; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 16px; height: 72px; padding: 0 12px 0 40px; }
  nav { display: flex; gap: 2px; padding: 4px; background: var(--card); border: 1px solid var(--line); border-radius: 24px; }
  nav button { display: flex; align-items: center; gap: 9px; height: 40px; padding: 0 17px; border: 0; border-radius: 20px; background: transparent; color: var(--ink2); font: 500 var(--fs-body) var(--sans); transition: background-color 0.15s; }
  nav button:hover { background: var(--hov); }
  nav button.activo { background: var(--primary); color: var(--on-primary); font-weight: 600; }
  .lado { display: flex; align-items: center; justify-content: flex-end; gap: 8px; min-width: 0; }
  .lado :global(label) { flex: 0 1 200px; background: var(--card); }
  .lado .btn { background: var(--card); box-shadow: inset 0 0 0 1px var(--line); }
</style>
