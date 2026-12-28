<script>
  // Una tarjeta de la cuadrícula.
  import Interruptor from "./Interruptor.svelte";
  import Corazon from "./Corazon.svelte";
  import { t } from "../lib/i18n.svelte.js";
  import { letraDe } from "../lib/escrituras.js";
  import { encajar } from "../lib/encajar.js";

  let { f, estilo, sel, fav, bloqueada, motivo, icono, onsel, onabrir, onalternar, onfav, onarrastre } = $props();
  const aa = $derived(letraDe(f.nombre, f.categoria, f.escritura, "Aa Bb"));
  const activos = $derived(f.estilos.filter((s) => s.activa).length);
  const parcial = $derived(!f.estiloVista && f.activa && activos > 0 && activos < f.estilos.length);
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="tarjeta" class:sel onclick={onsel} ondblclick={onabrir} onpointerdown={onarrastre} data-familia={f.nombre} data-fila={f.claveVista || f.nombre}>
  <div class="aa" class:off={!f.activa} style:font-family={estilo.familia} style:font-weight={estilo.peso} style:font-style={estilo.cursiva ? "italic" : "normal"}>
    <span use:encajar={{ texto: aa, familia: estilo.familia, peso: estilo.peso, cursiva: estilo.cursiva, base: 48, margen: 4 }}>{aa}</span>
  </div>
  <button type="button" class="nombre" onclick={(e) => (e.stopPropagation(), onabrir())} ondblclick={(e) => e.stopPropagation()}>{f.tituloVista ?? f.nombre}</button>
  <div class="pie">
    <span>{f.estilos.length} {t(f.estilos.length === 1 ? "estilo" : "estilos")}</span>
    <button type="button" class="corazon" class:fav title={t(fav ? "fav.quitar" : "fav.poner")} aria-label={t(fav ? "fav.quitar" : "fav.poner")} aria-pressed={fav} onclick={(e) => (e.stopPropagation(), onfav())} ondblclick={(e) => e.stopPropagation()}><Corazon lleno={fav} /></button>
    <Interruptor {parcial} activa={f.activa} {bloqueada} {icono} titulo={bloqueada ? motivo : t(f.activa && !parcial ? "deactivate" : "activate") + " · " + f.nombre} onclick={onalternar} />
  </div>
</div>

<style>
  .tarjeta { display: flex; flex-direction: column; min-width: 0; padding: 18px 16px 12px 20px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); transition: background-color 0.12s; }
  .tarjeta:hover { border-color: var(--line2); }
  .tarjeta.sel { background: var(--primary-container); border-color: var(--primary); }
  .aa { flex: 1; min-height: 0; display: flex; align-items: center; font-size: 48px; line-height: 1; overflow: hidden; white-space: nowrap; }
  .aa.off { color: var(--ink2); }
  .aa span { display: block; line-height: 1; }
  .nombre { max-width: 100%; align-self: flex-start; padding: 0; border: 0; background: transparent; color: var(--ink); font: 600 var(--fs-body)/1.4 var(--sans); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nombre:hover { text-decoration: underline; text-underline-offset: 3px; }
  .pie { display: flex; align-items: center; gap: 4px; min-height: 36px; font-size: var(--fs-small); color: var(--ink2); }
  .pie span:first-child { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .corazon { width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .corazon:hover { background: var(--hov); }
  .fav { color: var(--primary); }
</style>
