<script>
  // El campo de búsqueda; está en la barra lateral o en la de arriba según la navegación.
  import Icono from "./Icono.svelte";
  import { t } from "../lib/i18n.svelte.js";
  let { q = $bindable(), campo = $bindable(), google = false, oninput = () => {} } = $props();
</script>

<label class="campo-texto">
  <Icono n="search" />
  <input bind:this={campo} bind:value={q} {oninput} placeholder={google ? t("searchGoogle") : t("nav.search")} aria-label={google ? t("searchGoogle") : t("nav.search")} spellcheck="false" />
  {#if q}<button type="button" aria-label={t("vacio.borrar")} title={t("vacio.borrar")} onclick={() => ((q = ""), campo?.focus())}><Icono n="close" tam={16} /></button>{/if}
</label>

<style>
  label { flex: none; background: var(--surface); }
  button { flex: none; width: 28px; height: 28px; margin-right: -8px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  button:hover { background: var(--hov); color: var(--ink); }
</style>
