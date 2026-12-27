<script>
  // Mientras se arrastran fuentes: las colecciones donde soltarlas, abajo y grandes.
  // arrastre.svelte.js encuentra el destino por data-coleccion, igual que en la barra lateral.
  import Icono from "./Icono.svelte";
  import { arrastre, NUEVA } from "../lib/arrastre.svelte.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  let { colecciones } = $props();
  const destino = $derived(arrastre.sobre === NUEVA ? t("col.nueva") : colecciones.find((c) => c.id === arrastre.sobre)?.nombre);
</script>

<section aria-hidden="true">
  <header><h2>{destino ? t("arr.en", { c: destino }) : t("arr.elige")}</h2><span>{t("arr.pista")}</span></header>
  <div class="sitios">
    {#each colecciones as c (c.id)}
      {@const nuevas = arrastre.nombres.filter((n) => !c.fuentes.includes(n)).length}
      <div class="sitio" class:sobre={arrastre.sobre === c.id} data-coleccion={c.id}>
        <Icono n="folder_special" /><b>{c.nombre}</b><span>{cuantas("familias", c.fuentes.length)}{arrastre.sobre === c.id ? ", " + (nuevas ? t("arr.mas", { n: nuevas }) : t("arr.yaEstan")) : ""}</span>
      </div>
    {/each}
    <div class="sitio nueva" class:sobre={arrastre.sobre === NUEVA} data-coleccion={NUEVA}><Icono n="add" /><b>{t("col.nueva")}</b><span>{t("arr.nombre")}</span></div>
  </div>
</section>

<style>
  section { position: absolute; left: 24px; right: 24px; bottom: 24px; z-index: 8; padding: 20px 24px 24px; border: 1px solid var(--line); border-radius: 36px; background: var(--card); animation: tf-up 0.18s ease-out; }
  header { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 4px 20px; margin-bottom: 14px; }
  h2 { margin: 0; font-size: 22px; font-weight: 800; }
  header span { color: var(--ink2); font-size: var(--fs-small); }
  .sitios { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; max-height: 40vh; overflow-y: auto; }
  .sitio { display: flex; flex-direction: column; gap: 3px; min-width: 0; padding: 16px; border: 2px solid var(--line); border-radius: 24px; background: var(--surface); }
  .sitio > * { pointer-events: none; }
  .sitio b { margin-top: 6px; font-weight: 600; }
  .sitio b, .sitio span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sitio span { font-size: var(--fs-meta); }
  .nueva { border-style: dashed; border-color: var(--line2); background: transparent; }
  .sobre { border-color: var(--primary); background: var(--primary); color: var(--on-primary); }
</style>
