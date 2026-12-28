<script>
  // Buscador grande de la página Início: enseña a la vez lo de la biblioteca, las colecciones
  // y Google Fonts. Con las flechas se recorre; Intro abre la lista entera.
  import Icono from "./Icono.svelte";
  import { buscarTodo, partir } from "../lib/busqueda.js";
  import { descubrir, cargarCatalogo, pedirVistas } from "../lib/descubrir.svelte.js";
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { estiloDe } from "../lib/fuentes.svelte.js";
  import { muestraDe } from "../lib/escrituras.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  let { campo = $bindable(), familias, colecciones, colores, muestra, onfamilia, oncoleccion, ongoogle, oninstalar, ontodos } = $props();
  let texto = $state(""), abierto = $state(false), caja;
  const hallado = $derived(buscarTodo(texto, { familias, colecciones, google: descubrir.lista }));
  const total = $derived(hallado ? hallado.familias.total + hallado.colecciones.total + hallado.google.total : 0);
  $effect(() => {
    if (abierto && hallado?.google.lista.length) pedirVistas(hallado.google.lista.map((g) => g.nombre), muestra);
  });

  function cerrar() {
    abierto = false;
    campo?.focus();
  }
  function borrar() {
    texto = "";
    campo?.focus();
  }
  function todos() {
    if (!total) return;
    // A la lista donde haya algo que ver.
    ontodos(hallado.familias.total ? "instaladas" : hallado.google.total ? "descubrir" : "colecciones", texto);
  }
  function tecla(e) {
    if (e.key === "Escape" && (texto || abierto)) {
      e.preventDefault();
      e.stopPropagation();
      if (abierto && e.target !== campo) cerrar();
      else borrar();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const paradas = [campo, ...caja.querySelectorAll("[data-resultado]")];
      const i = paradas.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      paradas[(i + (e.key === "ArrowDown" ? 1 : -1) + paradas.length) % paradas.length].focus();
    }
  }
  const rotulo = $derived(ajustes.atajos.buscar.replaceAll("+", " + "));
</script>

{#snippet nombre(n)}{@const [a, b, c] = partir(n, texto)}<b>{a}{#if b}<mark>{b}</mark>{/if}{c}</b>{/snippet}
{#snippet cabeza(titulo, n)}<h3>{titulo}<span class="num">{n.toLocaleString(ajustes.idioma)}</span></h3>{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="busca" role="search" bind:this={caja} onkeydown={tecla} onfocusout={(e) => !caja.contains(e.relatedTarget) && (abierto = false)}>
  <label class:abierto={abierto && hallado}>
    <Icono n="search" tam={26} />
    <input bind:this={campo} bind:value={texto} type="text" placeholder={t("home.buscar")} aria-label={t("home.buscar")} autocomplete="off" spellcheck="false"
      onfocus={() => { abierto = true; cargarCatalogo(); }} oninput={() => (abierto = true)} onclick={() => (abierto = true)} onkeydown={(e) => e.key === "Enter" && todos()} />
    {#if texto}<button type="button" class="borrar" aria-label={t("vacio.borrar")} title={t("vacio.borrar")} onclick={borrar}><Icono n="close" tam={20} /></button>
    {:else}<kbd>{rotulo}</kbd>{/if}
  </label>
  <span class="oculto" role="status">{hallado ? (total ? cuantas("home.halladas", total) : t("home.nada")) : ""}</span>

  {#if abierto && hallado}
    <div class="panel" tabindex="-1">
      {#if hallado.familias.total}
        {@render cabeza(t("home.enBiblioteca"), hallado.familias.total)}
        <ul>
          {#each hallado.familias.lista as f (f.nombre)}
            {@const css = estiloDe(f)}
            <li>
              <button type="button" class="res" data-resultado onclick={() => onfamilia(f)}>
                <span class="quien">{@render nombre(f.nombre)}<span>{t("cat." + (f.categoria || "unknown"))} · {f.estilos.length} {t(f.estilos.length === 1 ? "estilo" : "estilos")}</span></span>
                <span class="muestra" aria-hidden="true" style:font-family={css.familia} style:font-weight={css.peso} style:font-style={css.cursiva ? "italic" : "normal"}>{muestraDe(f.escritura) || muestra}</span>
                <span class="estado" class:si={f.activa}>{t(f.activa ? "home.activa" : "home.inactiva")}</span>
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      {#if hallado.colecciones.total}
        {@render cabeza(t("nav.collections"), hallado.colecciones.total)}
        <ul>
          {#each hallado.colecciones.lista as c (c.id)}
            <li><button type="button" class="res col" data-resultado onclick={() => oncoleccion(c)}><span class="simbolo" style="background:var(--vivo-{colores[c.id]});color:var(--vivo-{colores[c.id]}-ink)"><Icono n="folder_special" tam={22} /></span><span class="quien">{@render nombre(c.nombre)}<span>{cuantas("familias", c.fuentes.length)}</span></span></button></li>
          {/each}
        </ul>
      {/if}
      {#if hallado.google.total}
        {@render cabeza(t("home.enGoogle"), hallado.google.total)}
        <ul>
          {#each hallado.google.lista as g (g.nombre)}
            {@const pct = descubrir.descargas[g.nombre]}
            <li class="con-boton">
              <button type="button" class="res" data-resultado onclick={() => ongoogle(g)}>
                <span class="quien">{@render nombre(g.nombre)}<span>{t("cat." + g.categoria)}</span></span>
                <span class="muestra" aria-hidden="true" style:font-family={`"${g.nombre}", var(--sans)`}>{muestraDe(g.escritura) || muestra}</span>
              </button>
              {#if pct != null}<span class="pct num">{Math.round(pct)} %</span>
              {:else}<button type="button" class="btn principal" aria-label={t("g.instalar") + ": " + g.nombre} onclick={() => oninstalar(g)}>{t("g.instalar")}</button>{/if}
            </li>
          {/each}
        </ul>
      {/if}
      {#if total}<div class="pie"><button type="button" class="todos" onclick={todos}>{t("home.todosResultados")}</button></div>
      {:else}<p>{t(descubrir.cargando ? "home.buscando" : "home.nada")}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .busca { position: relative; z-index: 6; margin-bottom: 20px; }
  label { display: flex; align-items: center; gap: 16px; height: 68px; padding: 0 12px 0 26px; border-radius: 34px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line2); }
  label:focus-within, label.abierto { box-shadow: inset 0 0 0 2px var(--ink); }
  input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font: 500 19px var(--sans); text-overflow: ellipsis; }
  kbd { flex: none; padding: 6px 12px; border-radius: 10px; background: var(--track); color: var(--ink2); font: 600 var(--fs-small) var(--sans); }
  .borrar { flex: none; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: var(--track); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .panel { position: absolute; left: 0; right: 0; top: 78px; max-height: min(560px, 62vh); overflow-y: auto; padding: 6px 12px 12px; border-radius: 32px; background: var(--card); box-shadow: 0 0 0 1px var(--line), 0 30px 60px -20px rgba(0, 0, 0, 0.5); outline: 0; animation: tf-fade 0.12s ease-out; }
  h3 { display: flex; justify-content: space-between; margin: 0; padding: 14px 14px 6px; color: var(--ink2); font: 600 var(--fs-small) var(--sans); letter-spacing: 0; }
  ul { margin: 0; padding: 0; list-style: none; }
  .res { display: grid; grid-template-columns: clamp(150px, 24%, 240px) minmax(0, 1fr) auto; align-items: center; gap: 20px; width: 100%; min-height: 60px; padding: 4px 14px; border: 0; border-radius: 18px; background: transparent; color: var(--ink); text-align: left; }
  .res:hover { background: var(--hov); }
  .res:focus-visible { outline-offset: -2px; background: var(--hov); }
  .col { display: flex; gap: 14px; }
  .con-boton { display: flex; align-items: center; gap: 8px; padding-right: 14px; }
  .con-boton .res { flex: 1; min-width: 0; grid-template-columns: clamp(150px, 26%, 240px) minmax(0, 1fr); }
  .con-boton .btn { min-height: 36px; }
  .quien { min-width: 0; }
  .quien b, .quien span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .quien b { font-size: 15px; font-weight: 600; }
  .quien span { margin-top: 1px; color: var(--ink2); font-size: var(--fs-small); }
  mark { border-radius: 4px; background: var(--primary-container); color: inherit; }
  .muestra { min-width: 0; font-size: 26px; line-height: 1.7; white-space: nowrap; overflow-x: clip; }
  .estado { padding: 6px 14px; border-radius: 999px; background: var(--track); font-size: var(--fs-small); font-weight: 600; }
  .estado.si { background: var(--vivo-verde); color: var(--vivo-verde-ink); }
  .simbolo { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 15px; }
  .pct { flex: none; min-width: 60px; font-weight: 600; text-align: right; }
  .pie { display: flex; justify-content: flex-end; padding: 8px 14px 0; }
  .todos { padding: 6px 0; border: 0; background: transparent; color: var(--accent-text); font-weight: 600; }
  .todos:hover { text-decoration: underline; text-underline-offset: 3px; }
  p { margin: 0; padding: 18px 14px; color: var(--ink2); }
</style>
