<script>
  // Árbol de carpetas vigiladas: en la barra lateral y, con el menú arriba, al lado de la lista.
  import { SvelteMap } from "svelte/reactivity";
  import Icono from "./Icono.svelte";
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { contarCarpetas, dentro, filtrarCarpetas } from "../lib/carpetas.js";
  import { t } from "../lib/i18n.svelte.js";

  // todas: cuántas familias suman; si viene, la primera fila las abre juntas (onir("")).
  let { carpetas, actual, onir, todas = null } = $props();
  const MUCHAS = 15;
  let q = $state("");
  // Lo que se abre o se cierra a mano manda sobre cómo sale cada carpeta.
  const elegidas = new SvelteMap();
  const conFiltro = $derived(contarCarpetas(carpetas) > MUCHAS);
  const buscando = $derived(conFiltro && !!q.trim());
  const visibles = $derived(buscando ? filtrarCarpetas(carpetas, q) : carpetas);
  const abierta = (c, id, nivel) =>
    buscando || (elegidas.get(id) ?? ((nivel === 0 && (c.hijos.length <= MUCHAS || (todas != null && actual === c.ruta))) || (!!actual && dentro(actual, c.ruta))));
</script>

{#snippet rama(c, raiz, nivel)}
  {@const id = raiz + "|" + c.ruta}
  {@const ver = abierta(c, id, nivel)}
  {@const estado = c.activas === 0 ? "nada" : c.activas === c.totalEstilos ? "todo" : "parte"}
  <div class="rama" style:padding-left="{Math.min(nivel, 6) * 14}px">
    {#if c.hijos.length}
      <button class="desplegar" type="button" aria-label={c.ruta} aria-expanded={ver} disabled={buscando} onclick={() => elegidas.set(id, !ver)}>
        <Icono n={ver ? "keyboard_arrow_down" : "chevron_right"} />
      </button>
    {:else}<span class="hueco"></span>{/if}
    <button
      type="button"
      class="item"
      class:activo={c.ruta === actual}
      aria-current={c.ruta === actual ? "page" : undefined}
      title={c.ruta + " · " + t(estado === "nada" ? "sec.inactivas" : estado === "todo" ? "nav.active" : "nav.partial")}
      onclick={() => onir(c.ruta)}
    >
      <span class="punto {estado}"></span>
      <span class="texto">{c.nombre}</span>
      <span class="cuenta num">{c.cuenta.toLocaleString(ajustes.idioma)}</span>
    </button>
  </div>
  {#if ver}{#each c.hijos as hijo (hijo.ruta)}{@render rama(hijo, raiz, nivel + 1)}{/each}{/if}
{/snippet}

{#if conFiltro}
  <div class="campo-texto filtro">
    <Icono n="search" />
    <input
      bind:value={q}
      placeholder={t("car.filtrar")}
      aria-label={t("car.filtrar")}
      autocomplete="off"
      spellcheck="false"
      onkeydown={(e) => {
        if (e.key === "Escape" && q) (e.stopPropagation(), (q = ""));
      }}
    />
    {#if q}<button type="button" class="borrar" aria-label={t("car.verTodas")} title={t("car.verTodas")} onclick={() => (q = "")}><Icono n="close" tam={16} /></button>{/if}
  </div>
{/if}
<div class="ramas">
  {#if todas != null}
    <div class="rama">
      <button type="button" class="item todas" class:activo={!actual} aria-current={actual ? undefined : "page"} onclick={() => onir("")}>
        <Icono n="library_books" />
        <span class="texto">{t("car.todas")}</span>
        <span class="cuenta num">{todas.toLocaleString(ajustes.idioma)}</span>
      </button>
    </div>
  {/if}
  {#each visibles as c (c.ruta)}{@render rama(c, c.ruta, 0)}{:else}{#if buscando}<p>{t("car.ninguna", { q: q.trim() })}</p>{/if}{/each}
</div>

<style>
  .filtro { flex: none; margin: 2px 0 6px; }
  .borrar { flex: none; width: 28px; height: 28px; margin-right: -8px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .borrar:hover { background: var(--hov); }
  .ramas { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .rama { flex: none; display: flex; align-items: center; min-width: 0; }
  .item {
    flex: 1; display: flex; align-items: center; gap: 8px; min-width: 0; height: 38px; padding: 0 14px 0 6px;
    border: 0; border-radius: 19px; background: transparent; color: var(--ink2);
    font: 500 var(--fs-body) var(--sans); text-align: left; transition: background-color 0.15s, color 0.15s;
  }
  .item:hover { background: var(--hov); color: var(--ink); }
  .item.activo { background: var(--primary-container); color: var(--ink); font-weight: 600; }
  .item.todas { gap: 10px; padding-left: 12px; color: var(--ink); font-weight: 600; }
  .texto { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cuenta { font-size: var(--fs-meta); }
  .desplegar, .hueco { flex: 0 0 26px; height: 38px; }
  .desplegar { display: grid; place-items: center; padding: 0; border: 0; border-radius: 13px; background: transparent; color: var(--ink2); }
  .desplegar:hover:enabled { background: var(--hov); }
  p { margin: 8px 14px; color: var(--ink2); font-size: var(--fs-small); overflow-wrap: anywhere; }
</style>
