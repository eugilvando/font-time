<script>
  // Filtros de la biblioteca. Se aplican al momento; el botón principal dice cuántas quedan.
  import Icono from "./Icono.svelte";
  import Dialogo from "./Dialogo.svelte";
  import IconoCategoria from "./IconoCategoria.svelte";
  import { pintarCategoria, pintarFiltro } from "../lib/colores.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import { cantidad, categorias, medidas, distribucion } from "../lib/filtros.js";
  let { filtros = $bindable(), estilos, busqueda, estadoFijo = false, total, onlimpiar, oncerrar } = $props();
  const id = $props.id();
  let nombre = $state("");
  const datos = $derived(Object.fromEntries(medidas.map((k) => [k, distribucion(estilos, k)])));
  const etiquetas = $derived([...new Set(ajustes.etiquetas.flatMap((x) => x.valor))].sort((a, b) => a.localeCompare(b)));

  function categoria(c) {
    filtros.categorias = filtros.categorias.includes(c) ? filtros.categorias.filter((x) => x !== c) : [...filtros.categorias, c];
  }
  function rango(k, i, num, campo) {
    const d = datos[k], par = [...(filtros.rangos[k] || [d.min, d.max])];
    par[i] = i === 0 ? Math.min(num, par[1]) : Math.max(num, par[0]);
    campo.value = par[i];
    if (par[0] === d.min && par[1] === d.max) delete filtros.rangos[k];
    else filtros.rangos[k] = par;
  }
  function guardar() {
    const n = nombre.trim();
    if (!n) return;
    ajustes.filtrosGuardados = [...ajustes.filtrosGuardados.filter((g) => g.nombre !== n), { nombre: n, filtros: $state.snapshot(filtros), busqueda }];
    avisar("ok", t("filter.saved", { n }));
    nombre = "";
  }
</script>

{#snippet opcion(texto, activa, onclick, disabled = false, icono = "", k = "", cat = "")}
  <button type="button" class="btn chip tono" style={cat && cat !== "unknown" ? pintarCategoria(cat) : pintarFiltro(k)} aria-pressed={activa} {disabled} {onclick}>{#if cat}<IconoCategoria c={cat} />{:else}<span class="ico"><Icono n={icono} /></span>{/if}{texto}</button>
{/snippet}

<Dialogo titulo={t("filter.title")} ancho={720} {oncerrar} onenviar={oncerrar}>
  <div class="chips">
    {#each [["favoritas", "favorite"], ["variable", "tune"], ["color", "palette"], ["duplicada", "content_copy"]] as [k, icono] (k)}{@render opcion(t("filter." + k), filtros[k], () => (filtros[k] = !filtros[k]), false, icono, k)}{/each}
    {#each [["activas", "toggle_on"], ["inactivas", "toggle_off"]] as [k, icono] (k)}{@render opcion(t("vista." + k), filtros.estado === k, () => (filtros.estado = filtros.estado === k ? "todas" : k), estadoFijo, icono, k)}{/each}
  </div>

  <h3>{t("grupo.categorias")}</h3>
  <div class="chips">{#each categorias as c (c)}{@render opcion(t("cat." + c), filtros.categorias.includes(c), () => categoria(c), false, "", "", c)}{/each}</div>

  <h3><label for="{id}-e">{t("filter.etiqueta")}</label></h3>
  <div class="campo-texto"><Icono n="label" /><input id="{id}-e" list="{id}-l" bind:value={filtros.etiqueta} placeholder={t("filter.tag")} autocomplete="off" spellcheck="false" /></div>
  <datalist id="{id}-l">{#each etiquetas as e (e)}<option value={e}></option>{/each}</datalist>

  <h3 title={t("filter.explain")}>{t("filter.properties")}</h3>
  <div class="medidas">
    {#each medidas as k (k)}
      {@const d = datos[k]}
      {@const par = filtros.rangos[k] || [d.min, d.max]}
      {@const alto = Math.max(1, ...d.bins)}
      <div class="medida" role="group" aria-label={t("filter." + k)}>
        <div class="rotulo"><b>{t("filter." + k)}</b><span class="num">{d.count ? t("filter.rango", { a: par[0], b: par[1] }) : t("filter.noData")}</span></div>
        <div class="barras" aria-hidden="true">
          {#each d.bins as n, i (i)}<i class:dentro={d.count && d.min + ((i + 1) * (d.max - d.min)) / 24 >= par[0] && d.min + (i * (d.max - d.min)) / 24 <= par[1]} style:height="{n ? Math.max(6, (100 * n) / alto) : 3}%"></i>{/each}
        </div>
        {#if d.count}
          <div class="doble">
            {#each par as v, i (i)}<input type="range" min={d.min} max={d.max} value={v} aria-label="{t('filter.' + k)} {t(i ? 'filter.max' : 'filter.min')}" oninput={(e) => rango(k, i, e.currentTarget.valueAsNumber, e.currentTarget)} />{/each}
          </div>
        {/if}
      </div>
    {/each}
  </div>

  <!-- No es un <form>: el diálogo ya lo es. -->
  <div class="guardar">
    <div class="campo-texto"><input bind:value={nombre} aria-label={t("filter.name")} placeholder={t("filter.name")} maxlength="80" onkeydown={(e) => e.key === "Enter" && (e.preventDefault(), guardar())} /></div>
    <button type="button" class="btn" disabled={!nombre.trim()} onclick={guardar}>{t("filter.guardar")}</button>
  </div>

  {#snippet botones()}
    <button type="button" class="btn limpiar" disabled={cantidad(filtros) - (estadoFijo ? 1 : 0) <= 0} onclick={onlimpiar}>{t("filter.limpiar")}</button>
    <button class="btn principal" aria-live="polite">{total ? cuantas("filter.ver", total) : t("filter.cero")}</button>
  {/snippet}
</Dialogo>

<style>
  h3 { margin: 22px 0 10px; font: 600 var(--fs-body) var(--sans); letter-spacing: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .ico { margin-left: -4px; color: var(--ink2); }
  .tono[aria-pressed="true"] .ico { color: inherit; }
  .medidas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 28px; padding: 0 8px; }
  .rotulo { display: flex; justify-content: space-between; gap: 8px; font-size: var(--fs-small); }
  .rotulo b { font-weight: 600; }
  .rotulo span { color: var(--ink2); }
  .barras { display: flex; align-items: flex-end; gap: 1px; height: 52px; margin-top: 8px; border-bottom: 3px solid var(--line); }
  .barras i { flex: 1; border-radius: 2px 2px 0 0; background: var(--line2); }
  .barras i.dentro { background: var(--primary); }
  /* Dos deslizadores en el mismo carril: solo responden los tiradores. */
  .doble { position: relative; height: 20px; margin: -12px -9px 0; }
  .doble input { position: absolute; inset: 0; width: 100%; height: 20px; margin: 0; appearance: none; background: none; pointer-events: none; }
  .doble input::-webkit-slider-runnable-track { background: none; }
  .doble input::-webkit-slider-thumb { appearance: none; pointer-events: auto; width: 20px; height: 20px; border: 3px solid var(--card); border-radius: 50%; background: var(--primary); cursor: grab; }
  .doble input:focus-visible::-webkit-slider-thumb { outline: 2px solid var(--ink); }
  .guardar { display: flex; gap: 8px; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--line); }
  .guardar .campo-texto { flex: 1; }
  .limpiar { margin-right: auto; }
</style>
