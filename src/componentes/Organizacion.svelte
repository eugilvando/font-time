<script>
  import Icono from "./Icono.svelte";
  import { configurar, etiquetasDe, grupoDe } from "../lib/organizacion.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  import CampoGrupo from "./CampoGrupo.svelte";
  let { f, soloTags = false } = $props();
  const id = $props.id();
  const tags = $derived(etiquetasDe(f));
  let entrada = $state("");
  let grupo = $derived(grupoDe(f.nombre));
  function agregar() {
    const nuevas = entrada.split(",").map(x => x.trim()).filter(Boolean);
    if (nuevas.length) configurar("etiquetas", f.nombre, [...new Set([...tags.personal, ...nuevas])]);
    entrada = "";
  }
</script>
<section class:panel={!soloTags} aria-label={t("org.organize")}>
  {#if !soloTags}<h2>{t("org.organize")}</h2>{/if}
  <div class="campos">
    {#if !soloTags}<div><CampoGrupo bind:valor={grupo} onguardar={(g) => configurar("grupos", f.nombre, g)} /></div>{/if}
    <div>
      <label for={id}>{t("org.tagLabel")}</label>
      <div class="campo-texto">
        <input {id} data-foco bind:value={entrada} placeholder={t("org.addTag")} onblur={agregar} onkeydown={(e) => {
          if (!e.isComposing && (e.key === "Enter" || e.key === ",")) { e.preventDefault(); agregar(); }
        }} />
      </div>
      {#if tags.personal.length}
        <ul>{#each tags.personal as tag (tag)}<li class="personal">{tag}<button type="button" title={t("org.removeTag", { tag })} aria-label={t("org.removeTag", { tag })} onclick={() => configurar("etiquetas", f.nombre, tags.personal.filter((x) => x !== tag))}><Icono n="close" tam={16} /></button></li>{/each}</ul>
      {/if}
    </div>
  </div>
  {#each [[t("org.attributes"), tags.sistema], [t("org.googleTags"), tags.comunidad]] as [titulo, items] (titulo)}
    {#if items.length}
      <details>
        <summary><Icono n="chevron_right" /><span>{titulo}</span><span class="count num">{items.length}</span></summary>
        <ul>{#each items as item (item)}<li>{item}</li>{/each}</ul>
      </details>
    {/if}
  {/each}
</section>

<style>
  .panel { padding: 24px 24px 10px; border: 1px solid var(--line); border-radius: 30px; background: var(--card); }
  h2 { margin: 0 0 18px; font-size: 22px; font-weight: 800; }
  .campos { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 16px 24px; padding-bottom: 16px; }
  label { display: block; margin-bottom: 8px; font-weight: 600; }
  .campo-texto { height: 44px; border-radius: 22px; }
  details { border-top: 1px solid var(--line); }
  summary { display: flex; align-items: center; gap: 8px; min-height: 44px; cursor: pointer; font-weight: 500; list-style: none; }
  summary::-webkit-details-marker { display: none; }
  summary:focus-visible { outline: 2px solid var(--ink); border-radius: 8px; }
  details[open] summary :global(svg) { rotate: 90deg; }
  .count { margin-left: auto; color: var(--ink2); font-size: var(--fs-meta); }
  ul { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 12px 0 0; padding: 0; }
  details ul { margin: 0 0 16px; }
  li { max-width: 100%; padding: 5px 12px; border-radius: 999px; background: var(--track); font: 500 var(--fs-small)/1.4 var(--sans); overflow-wrap: anywhere; }
  .personal { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px 2px 14px; background: var(--primary-container); font-weight: 600; }
  li button { width: 28px; height: 28px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; }
  li button:hover { background: var(--hov); }
</style>
