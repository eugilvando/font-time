<script>
  // Una fila de la lista: nombre y etiquetas, la muestra en su propia fuente y las acciones.
  import { etiquetasDe } from "../lib/organizacion.svelte.js";
  import Interruptor from "./Interruptor.svelte";
  import Icono from "./Icono.svelte";
  import Corazon from "./Corazon.svelte";
  import { pintarCategoria } from "../lib/colores.js";
  import { t } from "../lib/i18n.svelte.js";

  let { f, estilo, muestra, tamano, sel, fav, bloqueada, motivo, icono, onsel, onetiqueta, onabrir, onalternar, onfav, onarrastre } = $props();

  // Las tuyas primero y la categoría; los nombres de estilo ya se ven al abrirla.
  const etiquetas = $derived.by(() => {
    const { personal, sistema } = etiquetasDe(f);
    return [...new Set([...personal, ...sistema.slice(0, 1)])].slice(0, 2);
  });
  const categoria = $derived(t("cat." + f.categoria));
  const activos = $derived(f.estilos.filter((s) => s.activa).length);
  const parcial = $derived(!f.estiloVista && f.activa && activos > 0 && activos < f.estilos.length);
  const estilos = $derived(f.estilos.length + " " + t(f.estilos.length === 1 ? "estilo" : "estilos"));
  // «Más acciones» abre el mismo menú que el botón derecho.
  function mas(e) {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.right, clientY: r.bottom }));
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="fila" class:sel onclick={onsel} ondblclick={onabrir} onpointerdown={onarrastre} data-familia={f.nombre} data-fila={f.claveVista || f.nombre}>
  <div class="datos">
    <button type="button" class="nombre" onclick={(e) => (e.stopPropagation(), onabrir())} ondblclick={(e) => e.stopPropagation()}>{f.tituloVista ?? f.nombre}</button>
    <div class="meta">
      {#each etiquetas as tag (tag)}<button type="button" class="tag" class:cat={tag === categoria} style={tag === categoria ? pintarCategoria(f.categoria) : undefined} title={t("filter.tag") + " · " + tag} onclick={(e) => (e.stopPropagation(), onetiqueta(tag))} ondblclick={(e) => e.stopPropagation()}>{tag}</button>{/each}
      <span class="cuantos" class:roto={f.error && f.error !== "cloud-only"}>{f.error ? t(f.error === "cloud-only" ? "cloudOnly" : "err.ilegible") : f.externa ? t("externalFont") : parcial ? estilos + " · " + t("fila.activos", { n: activos }) : estilos}</span>
    </div>
  </div>
  <span class="muestra" class:off={!f.activa} style:font-family={estilo.familia} style:font-weight={estilo.peso} style:font-style={estilo.cursiva ? "italic" : "normal"} style:font-size="{tamano}px">{muestra}</span>
  <div class="acciones">
    <button type="button" class="ico" class:fav title={t(fav ? "fav.quitar" : "fav.poner")} aria-label={t(fav ? "fav.quitar" : "fav.poner")} aria-pressed={fav} onclick={(e) => (e.stopPropagation(), onfav())} ondblclick={(e) => e.stopPropagation()}><Corazon lleno={fav} /></button>
    <Interruptor {parcial} activa={f.activa} {bloqueada} {icono} titulo={bloqueada ? motivo : t(f.activa && !parcial ? "deactivate" : "activate") + " · " + f.nombre} onclick={onalternar} />
    <button type="button" class="ico" title={t("fila.mas")} aria-label={t("fila.mas") + " · " + f.nombre} onclick={mas} ondblclick={(e) => e.stopPropagation()}><Icono n="more_horiz" tam={20} /></button>
  </div>
</div>

<style>
  .fila { display: grid; grid-template-columns: clamp(150px, 26%, 240px) minmax(0, 1fr) auto; align-items: center; gap: 24px; padding: 0 20px 0 24px; border-top: 1px solid var(--line); min-width: 0; transition: background-color 0.12s; }
  .fila:hover { background: var(--hov); }
  .fila.sel, .fila.sel:hover { background: var(--primary-container); }
  .datos { min-width: 0; }
  .nombre { display: block; max-width: 100%; padding: 0; border: 0; background: transparent; color: var(--ink); font: 600 15px/1.4 var(--sans); text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nombre:hover { text-decoration: underline; text-underline-offset: 3px; }
  .meta { display: flex; align-items: center; gap: 6px; margin-top: 4px; min-width: 0; overflow: hidden; }
  .tag { flex: 0 1 auto; min-width: 0; padding: 2px 10px; border: 0; border-radius: 999px; background: var(--primary-container); color: var(--ink); font: 600 var(--fs-meta)/1.4 var(--sans); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tag + .tag { background: var(--track); font-weight: 500; }
  .fila.sel .tag { background: var(--card); }
  .fila .tag.cat { background: var(--cat); color: var(--cat-ink); font-weight: 600; }
  .cuantos { flex: none; font-size: var(--fs-meta); color: var(--ink2); white-space: nowrap; }
  .roto { color: var(--accent-text); font-weight: 600; }
  /* Recorta solo a lo ancho: los adornos de las caligráficas suben y bajan mucho. */
  .muestra { min-width: 0; line-height: 1.38; white-space: nowrap; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; color: var(--ink); }
  .muestra.off { color: var(--ink2); }
  .acciones { display: flex; align-items: center; gap: 6px; }
  .ico { width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); transition: background-color 0.15s; }
  .ico:hover { background: var(--hov); color: var(--ink); }
  .fav, .fav:hover { color: var(--primary); }
</style>
