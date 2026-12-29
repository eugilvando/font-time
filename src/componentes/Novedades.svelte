<script>
  // Lo nuevo de esta versión: sale una vez después de actualizar, y desde «Sobre».
  import Dialogo from "./Dialogo.svelte";
  import Icono from "./Icono.svelte";
  import { version } from "../lib/ajustes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { oncerrar, onweb } = $props();
  // Al cambiar de serie (1.2 → 1.3), poner aquí lo que cuenta: el número sale solo.
  const LISTA = [["upload_file", "zip"], ["search", "busca"], ["home", "inicio"], ["favorite", "apoyo"]];
  const serie = version.split(".").slice(0, 2).join(".");
</script>

<Dialogo titulo={t("nov.titulo")} ancho={600} {oncerrar} onenviar={oncerrar}>
  <div class="portada" aria-hidden="true"><span>Font Time {serie}</span><b>{serie}</b></div>
  <ul>{#each LISTA as [icono, k] (k)}<li><Icono n={icono} tam={22} /><div><b>{t("nov." + k)}</b><span>{t("nov." + k + "Texto")}</span></div></li>{/each}</ul>
  {#snippet botones(cerrar)}<button type="button" class="btn todas" onclick={() => onweb("novedades")}><Icono n="open_in_new" />{t("nov.notas")}</button><button type="button" class="btn principal" data-foco onclick={cerrar}>{t("act.entendido")}</button>{/snippet}
</Dialogo>

<style>
  .portada { position: relative; overflow: hidden; height: 130px; margin-bottom: 8px; padding: 24px 28px; border-radius: 28px; background: var(--vivo-violeta); color: var(--vivo-violeta-ink); font-weight: 600; }
  .portada b { position: absolute; right: 8px; bottom: -34px; color: var(--vivo-violeta-ghost); font: 800 170px/1 var(--titulos); letter-spacing: -0.07em; }
  .portada span { position: relative; }
  ul { margin: 0; padding: 0; list-style: none; }
  li { display: flex; gap: 16px; padding: 14px 4px; }
  li + li { border-top: 1px solid var(--line); }
  li > :global(svg) { color: var(--accent-text); }
  li b, li span { display: block; }
  li b { font-weight: 600; }
  li span { margin-top: 2px; color: var(--ink2); }
  .todas { margin-right: auto; }
</style>
