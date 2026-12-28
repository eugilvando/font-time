<script>
  // Una familia de Google Fonts en Explorar.
  import Icono from "./Icono.svelte";
  import Corazon from "./Corazon.svelte";
  import { letraDe } from "../lib/escrituras.js";
  import { t } from "../lib/i18n.svelte.js";
  let { g, color, muestra, instalada, pct, fav, onabrir, onfav, oninstalar } = $props();
</script>

<article style:background="var(--vivo-{color})" style:color="var(--vivo-{color}-ink)" style:--fondo="var(--vivo-{color})" style:--tinta="var(--vivo-{color}-ink)">
  <div class="muestra" class:propia={muestra} style:font-family={`"${g.nombre}", var(--sans)`}>{muestra || letraDe(g.nombre, g.categoria, g.escritura)}</div>
  <button type="button" class="corazon" title={fav ? t("fav.quitar") : t("fav.deseo")} aria-label={(fav ? t("fav.quitar") : t("fav.deseo")) + " · " + g.nombre} aria-pressed={fav} onclick={onfav}><Corazon lleno={fav} tam={22} /></button>
  <div><h3><button type="button" class="abrir" onclick={onabrir}>{g.nombre}</button></h3><div class="pie">
    <span>{g.estilos} {t(g.estilos === 1 ? "estilo" : "estilos")}</span>
    {#if pct != null}<b class="num">{Math.round(pct)}%</b>
    {:else if instalada}<b class="hecha"><Icono n="check" />{t("g.instalada")}</b>
    {:else}<button type="button" class="btn" onclick={oninstalar} aria-label={t("g.instalar") + " · " + g.nombre}>{t("g.instalar")}</button>{/if}
  </div></div>
  {#if pct != null}<i class="barra" style:width="{pct}%"></i>{/if}
</article>

<style>
  article { position: relative; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; padding: 24px; border-radius: 36px; overflow: hidden; }
  .muestra { padding-right: 40px; font-size: 54px; line-height: 1.15; white-space: nowrap; }
  .propia { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; font-size: 28px; line-height: 1.3; white-space: normal; overflow-wrap: anywhere; }
  .corazon { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; }
  .corazon:hover { background: color-mix(in srgb, var(--tinta) 14%, transparent); }
  /* Toda la tarjeta abre la fuente; el corazón e Instalar quedan por encima. */
  .abrir { padding: 0; border: 0; background: none; color: inherit; font: inherit; letter-spacing: inherit; text-align: left; }
  .abrir::after { content: ""; position: absolute; inset: 0; border-radius: 36px; }
  .abrir:focus-visible { outline: 0; }
  .abrir:focus-visible::after { outline: 3px solid var(--tinta); outline-offset: -6px; }
  article:hover .abrir { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  .corazon, .btn { z-index: 1; }
  .btn { position: relative; }
  .pie { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 40px; }
  h3 { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow: hidden; margin: 0 0 2px; overflow-wrap: anywhere; font-size: 21px; font-weight: 700; line-height: 1.1; }
  .pie span { font-size: var(--fs-small); }
  .btn { background: var(--tinta); color: var(--fondo); box-shadow: none; }
  .btn:hover:not(:disabled) { background: var(--tinta); text-decoration: underline; text-underline-offset: 3px; }
  article :global(button:focus-visible) { outline-color: var(--tinta); }
  .hecha { display: flex; align-items: center; gap: 6px; font-size: var(--fs-small); font-weight: 600; white-space: nowrap; }
  .barra { position: absolute; left: 0; bottom: 0; height: 8px; background: var(--tinta); transition: width 0.3s linear; }
</style>
