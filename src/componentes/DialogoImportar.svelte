<script>
  // Qué trae el archivo de colecciones antes de juntarlo con las tuyas.
  import Dialogo from "./Dialogo.svelte";
  import Icono from "./Icono.svelte";
  import { biblioteca } from "../lib/biblioteca.svelte.js";
  import { fuentes } from "../lib/fuentes.svelte.js";
  import { intercambio, mezclarEntrada } from "../lib/intercambio.svelte.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  const entrada = $derived(intercambio.entrada ?? []);
  const canon = (s) => s.trim().toLowerCase();
  const mias = $derived(new Set(biblioteca.colecciones.map((c) => canon(c.nombre))));
  const faltan = $derived.by(() => {
    const catalogo = new Set(fuentes.lista.map((f) => canon(f.nombre)));
    return [...new Set(entrada.flatMap((c) => c.fuentes).filter((f) => !catalogo.has(canon(f))))];
  });
</script>

<Dialogo titulo={t(entrada.length === 1 ? "imp.titulo1" : "imp.tituloN", { n: entrada.length })} oncerrar={() => (intercambio.entrada = null)} onenviar={mezclarEntrada}>
  <p>{t("imp.texto")}</p>
  <ul>
    {#each entrada as c, i (i)}<li><b>{c.nombre}</b><span>{cuantas("familias", c.fuentes.length)}{mias.has(canon(c.nombre)) ? ", " + t("imp.yaExiste") : ""}</span></li>{/each}
  </ul>
  {#if faltan.length}<div class="nota"><Icono n="info" /><span>{t(faltan.length === 1 ? "imp.faltan1" : "imp.faltanN", { n: faltan.length, l: faltan.join(", ") })}</span></div>{/if}
  {#snippet botones(cerrar)}<button type="button" class="btn" onclick={cerrar}>{t("cancelar")}</button><button class="btn principal" data-foco disabled={!entrada.length}>{t("imp.mezclar")}</button>{/snippet}
</Dialogo>

<style>
  p { margin: 0 0 14px; color: var(--ink2); }
  ul { max-height: 36vh; margin: 0; padding: 0; overflow-y: auto; list-style: none; }
  li { display: flex; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid var(--line); }
  li b { min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
  li span { flex: none; color: var(--ink2); }
  .nota { display: flex; gap: 12px; max-height: 120px; padding: 14px 16px; overflow-y: auto; border-radius: 18px; background: var(--track); font-size: var(--fs-small); line-height: 1.45; }
</style>
