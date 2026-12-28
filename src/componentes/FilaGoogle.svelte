<script>
  // Una familia de Google Fonts: en Descubrir y, si no está instalada, en favoritas.
  import Icono from "./Icono.svelte";
  import Corazon from "./Corazon.svelte";
  import { pintarCategoria } from "../lib/colores.js";
  import { t } from "../lib/i18n.svelte.js";

  let { g, muestra, tamano, instalada, pct, fav, onabrir, onfav, oninstalar, sinInstalar = false } = $props();
</script>

<div class="fila">
  <div class="datos">
    <button type="button" class="nombre" onclick={onabrir}>{g.nombre}</button>
    <div class="meta"><span class="tag" style={sinInstalar ? undefined : pintarCategoria(g.categoria)}>{sinInstalar ? t("g.noInstalada") : t("cat." + g.categoria)}</span><span>{g.estilos} {g.estilos === 1 ? t("estilo") : t("estilos")}</span></div>
  </div>
  <span class="muestra" style:font-family={`"${g.nombre}", var(--sans)`} style:font-size="{tamano}px">{muestra}</span>
  <div class="acciones">
    <button type="button" class="ico" class:fav title={fav ? t("fav.quitar") : t("fav.deseo")} aria-label={(fav ? t("fav.quitar") : t("fav.deseo")) + " · " + g.nombre} aria-pressed={fav} onclick={onfav}><Corazon lleno={fav} /></button>
    <div class="accion">
      {#if pct != null}<span class="pct num">{Math.round(pct)} %</span>
      {:else if instalada}<span class="hecha"><Icono n="check" />{t("g.instalada")}</span>
      {:else}<button type="button" class="btn" onclick={oninstalar}>{t("g.instalar")}</button>{/if}
    </div>
  </div>
  {#if pct != null}
    <span class="barra"><span style:width="{pct}%"></span></span>
  {/if}
</div>

<style>
  .fila { position: relative; display: grid; grid-template-columns: clamp(150px, 26%, 240px) minmax(0, 1fr) auto; align-items: center; gap: 24px; padding: 0 20px 0 24px; border-top: 1px solid var(--line); min-width: 0; transition: background-color 0.12s; }
  .fila:hover { background: var(--hov); }
  .datos { min-width: 0; }
  /* Toda la fila abre la fuente; el corazón e Instalar quedan por encima. */
  .nombre { display: block; max-width: 100%; padding: 0; border: 0; background: none; color: inherit; text-align: left; font-family: var(--sans); font-weight: 600; font-size: 15px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .nombre::after { content: ""; position: absolute; inset: 0; }
  .nombre:focus-visible { outline: 0; }
  .nombre:focus-visible::after { outline: 2px solid var(--primary); outline-offset: -4px; }
  .fila:hover .nombre { text-decoration: underline; text-underline-offset: 3px; }
  .meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: var(--fs-meta); color: var(--ink2); white-space: nowrap; overflow: hidden; }
  .tag { padding: 2px 10px; border-radius: 999px; background: var(--cat, var(--primary-container)); color: var(--cat-ink, var(--ink)); font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
  /* Recorta solo a lo ancho: los adornos de las caligráficas suben y bajan mucho. */
  .muestra { min-width: 0; line-height: 1.38; white-space: nowrap; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; }
  .acciones { position: relative; z-index: 1; display: flex; align-items: center; gap: 8px; }
  .accion { min-width: 118px; display: flex; justify-content: flex-end; }
  .ico { width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .ico:hover { background: var(--hov); }
  .fav { color: var(--primary); }
  .pct { font-weight: 600; }
  .hecha { display: flex; align-items: center; gap: 6px; font-size: var(--fs-small); font-weight: 600; color: var(--ink2); }
  .barra { position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: var(--track); }
  .barra span { display: block; height: 100%; background: var(--primary); transition: width 0.3s linear; }
</style>
