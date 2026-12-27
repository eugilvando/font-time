<script>
  // Todas las colecciones, cada una con su color.
  import Icono from "../componentes/Icono.svelte";
  import TarjetaViva from "../componentes/TarjetaViva.svelte";
  import Segmentado from "../componentes/Segmentado.svelte";
  import { biblioteca } from "../lib/biblioteca.svelte.js";
  import { coloresDe } from "../lib/colores.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  import { importarColecciones, exportarColecciones } from "../lib/intercambio.svelte.js";
  const id = $props.id();
  let menu = $state();
  let { onabrir, onnueva, oncarpetas } = $props();
  const lista = $derived(biblioteca.colecciones);
  const colores = $derived(coloresDe(lista.map((c) => c.id)));
  const organizadas = $derived(new Set(lista.flatMap((c) => c.fuentes)).size);
</script>

<div class="caja">
  <div class="encabezado">
    <div>
      <h1>{t("nav.collections")}</h1>
      <p>{cuantas("colecciones", lista.length)} · {cuantas("familias", organizadas)}</p>
    </div>
    <div class="acciones">
      <Segmentado etiqueta={t("nav.collections")} opciones={[{ valor: "col", etiqueta: t("nav.collections") }, { valor: "car", etiqueta: t("nav.folders") }]} valor="col" onelegir={oncarpetas} />
      <button type="button" class="btn" onclick={importarColecciones}><Icono n="file_open" />{t("imp.boton")}</button>
      {#if lista.length}
        <button type="button" class="btn" popovertarget={id} style:anchor-name="--exportar"><Icono n="keyboard_arrow_down" />{t("exp.boton")}</button>
        <div {id} popover="auto" class="menu" bind:this={menu}>
          <button type="button" onclick={() => (menu.hidePopover(), exportarColecciones(false))}><b>{t("exp.json")}</b><span>{t("exp.jsonTexto")}</span></button>
          <button type="button" onclick={() => (menu.hidePopover(), exportarColecciones(true))}><b>{t("exp.zip")}</b><span>{t("exp.zipTexto")}</span></button>
        </div>
      {/if}
      <button type="button" class="btn principal" onclick={onnueva}><Icono n="add" />{t("col.nueva")}</button>
    </div>
  </div>
  {#if lista.length}
    <div class="rejilla">
      {#each lista as c (c.id)}
        <TarjetaViva grande color={colores[c.id]} titulo={c.nombre} texto={cuantas("familias", c.fuentes.length)} numero={c.fuentes.length} boton={t("col.abrir")} onclick={() => onabrir(c.id)} />
      {/each}
    </div>
  {:else}
    <div class="nada">
      <span class="disco"><Icono n="folder_special" tam={44} /></span>
      <h2>{t("col.vacioTitulo")}</h2>
      <p>{t("col.vacioTexto")}</p>
      <button type="button" class="btn principal" onclick={onnueva}>{t("col.nueva")}</button>
    </div>
  {/if}
</div>

<style>
  .caja { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 60px; }
  .menu { position: fixed; position-anchor: --exportar; inset: auto; top: calc(anchor(bottom) + 6px); right: anchor(right); margin: 0; padding: 10px; width: 300px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--ink); }
  .menu button { display: flex; flex-direction: column; gap: 2px; width: 100%; padding: 10px 14px; border: 0; border-radius: 14px; background: transparent; text-align: left; }
  .menu button:hover, .menu button:focus-visible { background: var(--track); }
  .menu b { font-weight: 600; }
  .menu span { color: var(--ink2); font-size: var(--fs-small); }
  .rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); grid-auto-rows: 252px; gap: 20px; }
  .nada { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 60px 20px; text-align: center; }
  .nada h2 { margin: 8px 0 0; font-size: 26px; font-weight: 800; }
  .nada p { margin: 0 0 12px; max-width: 42ch; color: var(--ink2); }
  .disco { width: 96px; height: 96px; display: grid; place-items: center; border-radius: 50%; background: var(--vivo-violeta); color: var(--vivo-violeta-ink); }
</style>
