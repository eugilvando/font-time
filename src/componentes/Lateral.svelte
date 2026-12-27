<script>
  // Barra lateral, el modo de navegación de siempre. El otro es Superior.svelte.
  import { SvelteSet } from "svelte/reactivity";
  import Marca from "./Marca.svelte";
  import Icono from "./Icono.svelte";
  import Buscador from "./Buscador.svelte";
  import Actualizacion from "./Actualizacion.svelte";
  import { ajustes, version } from "../lib/ajustes.svelte.js";
  import { arrastre } from "../lib/arrastre.svelte.js";
  import { t } from "../lib/i18n.svelte.js";

  // seccion: instaladas | activas | favoritas | … | descubrir | colecciones | carpetas | col:<id> | car:<ruta>
  let {
    seccion, cuentas, guardados, onguardado, colecciones, carpetas, q = $bindable(), buscador = $bindable(), renombrando = $bindable(),
    onseccion, onnueva, onrenombrar, onanadirCarpeta, onajustes, onacerca, onbuscar,
  } = $props();

  // Carpetas abiertas o cerradas al revés de como salen: raíces abiertas, el resto cerrado.
  const excepciones = new SvelteSet();
  const alternar = (id) => (excepciones.has(id) ? excepciones.delete(id) : excepciones.add(id));

  let borrador = $state("");
  let campo = $state();
  $effect(() => {
    if (renombrando && campo) {
      borrador = colecciones.find((c) => c.id === renombrando)?.nombre ?? "";
      campo.focus();
      campo.select();
    }
  });
  function terminar(guardar) {
    if (guardar) onrenombrar(renombrando, borrador);
    renombrando = null;
  }
</script>

{#snippet item(texto, activo, ir, { icono, cuenta, sub, titulo, coleccion, doble, estado } = {})}
  <button
    type="button"
    class="item"
    class:activo
    class:sub
    class:diana={coleccion && arrastre.activo && arrastre.sobre === coleccion}
    onclick={ir}
    ondblclick={doble}
    title={titulo}
    data-coleccion={coleccion}
    aria-current={activo ? "page" : undefined}
  >
    {#if icono}<Icono n={icono} />{/if}
    {#if estado}<span class="punto {estado}"></span>{/if}
    <span class="texto">{texto}</span>
    {#if cuenta != null && cuenta !== ""}<span class="cuenta num">{cuenta.toLocaleString(ajustes.idioma)}</span>{/if}
  </button>
{/snippet}

{#snippet rama(c, raiz, nivel)}
  {@const id = raiz + "|" + c.ruta}
  {@const abierta = nivel === 0 ? !excepciones.has(id) : excepciones.has(id)}
  {@const estado = c.activas === 0 ? "nada" : c.activas === c.totalEstilos ? "todo" : "parte"}
  <div class="rama" style:padding-left="{Math.min(nivel, 6) * 14}px">
    {#if c.hijos.length}
      <button class="desplegar" type="button" aria-label={c.ruta} aria-expanded={abierta} onclick={() => alternar(id)}>
        <Icono n={abierta ? "keyboard_arrow_down" : "chevron_right"} />
      </button>
    {:else}<span class="hueco"></span>{/if}
    {@render item(c.nombre, seccion === "car:" + c.ruta, () => onseccion("car:" + c.ruta), {
      cuenta: c.cuenta, estado, titulo: c.ruta + " · " + t(estado === "nada" ? "sec.inactivas" : estado === "todo" ? "nav.active" : "nav.partial"),
    })}
  </div>
  {#if abierta}{#each c.hijos as hijo (hijo.ruta)}{@render rama(hijo, raiz, nivel + 1)}{/each}{/if}
{/snippet}

<aside>
  <div class="cabeza" data-tauri-drag-region><Marca ancho={148} /></div>
  <Buscador bind:q bind:campo={buscador} google={seccion === "descubrir"} oninput={onbuscar} />

  <nav aria-label={t("nav.main")}>
    {@render item(t("nav.all"), seccion === "instaladas", () => onseccion("instaladas"), { icono: "library_books", cuenta: cuentas.instaladas })}
    {@render item(t("nav.active"), seccion === "activas", () => onseccion("activas"), { icono: "toggle_on", cuenta: cuentas.activas })}
    {@render item(t("nav.favorites"), seccion === "favoritas", () => onseccion("favoritas"), { icono: "favorite", cuenta: cuentas.favoritas })}
    {@render item(t("sec.recientes"), seccion === "recientes", () => onseccion("recientes"), { icono: "schedule", cuenta: cuentas.recientes })}
    {@render item(t("sec.inactivas"), seccion === "inactivas", () => onseccion("inactivas"), { icono: "toggle_off", cuenta: cuentas.inactivas })}
    {@render item(t("nav.system"), seccion === "sistema", () => onseccion("sistema"), { icono: "lock", cuenta: cuentas.sistema })}
    {@render item(t("nav.explore"), seccion === "descubrir", () => onseccion("descubrir"), { icono: "explore" })}

    {@render item(t("nav.collections"), seccion === "colecciones", () => onseccion("colecciones"), { icono: "folder_special", cuenta: colecciones.length })}
    {#each colecciones as c (c.id)}
      {#if renombrando === c.id}
        <input
          class="renombrar"
          bind:this={campo}
          bind:value={borrador}
          aria-label={t("col.nuevaNombre")}
          onkeydown={(e) => {
            if (e.key === "Enter") terminar(true);
            if (e.key === "Escape") (e.stopPropagation(), terminar(false));
          }}
          onblur={() => terminar(true)}
        />
      {:else}
        {@render item(c.nombre, seccion === "col:" + c.id, () => onseccion("col:" + c.id), {
          cuenta: c.fuentes.length, sub: true, coleccion: c.id, titulo: t("col.pista"), doble: () => (renombrando = c.id),
        })}
      {/if}
    {/each}
    <button type="button" class="item sub suave" onclick={() => onnueva()}>{t("col.nueva")}</button>

    <h2>{t("nav.folders")}</h2>
    {#each carpetas as c (c.ruta)}{@render rama(c, c.ruta, 0)}{/each}
    <button type="button" class="item suave" onclick={() => onanadirCarpeta()}><Icono n="create_new_folder" />{t("nav.add")}</button>

    {#if guardados.length}
      <h2>{t("filter.smart")}</h2>
      {#each guardados as g (g.nombre)}
        <div class="guardado">
          {@render item(g.nombre, false, () => onguardado(g), { icono: "filter_list" })}
          <button type="button" class="quitar" aria-label={t("filter.removeSaved") + " · " + g.nombre} title={t("filter.removeSaved")} onclick={() => (ajustes.filtrosGuardados = guardados.filter((v) => v.nombre !== g.nombre))}><Icono n="close" tam={16} /></button>
        </div>
      {/each}
    {/if}
  </nav>

  <div class="pie">
    <Actualizacion />
    {@render item(t("nav.settings"), false, onajustes, { icono: "settings" })}
    <button type="button" class="item" onclick={onacerca}><Icono n="info" /><span class="texto">{t("nav.about")}</span><span class="cuenta num">{version}</span></button>
  </div>
</aside>

<style>
  aside { background: var(--card); border-right: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; padding: 0 14px 14px; }
  .cabeza { flex: none; height: 68px; display: flex; align-items: center; padding: 0 12px; }
  nav { flex: 1 1 auto; min-height: 0; overflow-y: auto; margin: 10px -14px 0; padding: 0 14px 12px; display: flex; flex-direction: column; gap: 2px; }
  nav > :global(*) { flex-shrink: 0; }
  h2 { margin: 12px 14px 4px; font: 600 var(--fs-meta) var(--sans); letter-spacing: 0; color: var(--ink2); }
  .item {
    display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; height: 38px; padding: 0 14px;
    border: 0; border-radius: 19px; background: transparent; color: var(--ink2);
    font: 500 var(--fs-body) var(--sans); text-align: left; transition: background-color 0.15s, color 0.15s;
  }
  .item:hover { background: var(--hov); color: var(--ink); }
  .item.activo { background: var(--primary); color: var(--on-primary); font-weight: 600; }
  .item.sub { height: 34px; padding-left: 42px; font-size: var(--fs-small); }
  .item.sub.activo, .rama .item.activo { background: var(--primary-container); color: var(--ink); }
  .item.diana { background: var(--primary); color: var(--on-primary); }
  .item.suave { color: var(--ink3); }
  .texto { flex: 1 1 auto; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cuenta { margin-left: auto; font-size: var(--fs-meta); }
  .rama { display: flex; align-items: center; min-width: 0; }
  .rama .item { flex: 1; padding-left: 6px; gap: 8px; }
  .desplegar, .hueco { flex: 0 0 26px; height: 38px; }
  .desplegar { display: grid; place-items: center; padding: 0; border: 0; border-radius: 13px; background: transparent; color: var(--ink2); }
  .desplegar:hover { background: var(--hov); }
  .punto { flex: none; width: 11px; height: 11px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line2); }
  .punto.todo { background: var(--active); box-shadow: none; }
  .punto.parte { background: linear-gradient(90deg, var(--active) 50%, transparent 50%); box-shadow: inset 0 0 0 2px var(--active); }
  .guardado { display: flex; align-items: center; }
  .guardado .item { flex: 1; }
  .quitar { flex: none; width: 32px; height: 32px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .quitar:hover { background: var(--hov); color: var(--ink); }
  .renombrar { height: 36px; margin-left: 28px; padding: 0 14px; border: 2px solid var(--primary); border-radius: 18px; background: var(--card); color: var(--ink); font: 600 var(--fs-small) var(--sans); outline: 0; min-width: 0; }
  .pie { flex: none; display: flex; flex-direction: column; gap: 2px; padding-top: 12px; border-top: 1px solid var(--line); }
</style>
