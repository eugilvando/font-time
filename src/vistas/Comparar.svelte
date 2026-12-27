<script>
  // De 2 a 4 fuentes, una al lado de otra, con el mismo texto.
  import Icono from "../componentes/Icono.svelte";
  import Segmentado from "../componentes/Segmentado.svelte";
  import { estiloDe } from "../lib/fuentes.svelte.js";
  import { temaActual } from "../lib/ajustes.svelte.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  // texto: el de prueba que se comparte con la biblioteca; muestra: el que se ve si está vacío.
  let { familias, texto = $bindable(), muestra, volver, onvolver, onquitar } = $props();
  let tamano = $state(32);
  let fondo = $state(temaActual());
</script>

<div class="cmp">
  <button type="button" class="volver" onclick={onvolver}><Icono n="arrow_back" />{volver}</button>
  <div class="encabezado">
    <div><h1>{t("cmp.titulo")}</h1><p>{t("cmp.sub", { n: cuantas("familias", familias.length) })}</p></div>
    <button type="button" class="btn" onclick={onvolver}><Icono n="close" />{t("filter.limpiar")}</button>
  </div>
  <div class="barra">
    <label class="campo-texto"><Icono n="edit" /><input bind:value={texto} placeholder={muestra} aria-label={t("typeSomething")} spellcheck="false" /></label>
    <Segmentado etiqueta={t("tamano")} opciones={[32, 64].map((v) => ({ valor: v, etiqueta: v + " px" }))} valor={tamano} onelegir={(v) => (tamano = v)} />
    <Segmentado etiqueta={t("cmp.fondo")} opciones={[{ valor: "light", etiqueta: t("cmp.claro") }, { valor: "dark", etiqueta: t("cmp.oscuro") }]} valor={fondo} onelegir={(v) => (fondo = v)} />
  </div>
  <div class="rejilla" class:pares={familias.length === 4}>
    {#each familias as f (f.nombre)}
      {@const e = estiloDe(f)}
      <article class={fondo}>
        <header><h2>{f.nombre}</h2><button type="button" title={t("removeCmp")} aria-label={t("removeCmp") + " · " + f.nombre} onclick={() => onquitar(f.nombre)}><Icono n="close" /></button></header>
        <div class="linea" style:font-family={e.familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"} style:font-size="{tamano}px">{muestra}</div>
        <p style:font-family={e.familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"}>{t("paragraph")}</p>
        <dl>
          <dt>{t("cmp.categoria")}</dt><dd>{t("cat." + f.categoria)}</dd>
          <dt>{t("sheet.styles")}</dt><dd>{f.estilos.length}</dd>
          <dt>{t("cmp.tipo")}</dt><dd>{t(f.estilos.some((s) => s.propiedades?.variable) ? "cmp.variable" : "cmp.estatica")}</dd>
          <dt>{t("fam.origen")}</dt><dd>{t("origen." + f.origen)}</dd>
        </dl>
      </article>
    {/each}
  </div>
</div>

<style>
  .cmp { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 60px; animation: tf-fade 0.2s ease-out; }
  .barra { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
  .barra .campo-texto { flex: 1 1 280px; }
  .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 20px; }
  .pares { grid-template-columns: repeat(auto-fit, minmax(max(270px, 40%), 1fr)); }
  /* El fondo se elige aparte del tema de la app. */
  article { display: flex; flex-direction: column; min-width: 0; padding: 26px; border: 1px solid; border-radius: 36px; }
  .light { --f: #ffffff; --t: #16140f; --t2: #5a5548; --l: #d6cfbf; }
  .dark { --f: #222829; --t: #f2f4f3; --t2: #b5bbba; --l: #333b3c; }
  article { background: var(--f); color: var(--t); border-color: var(--l); }
  header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  h2 { min-width: 0; margin: 0; font-size: 22px; font-weight: 800; overflow-wrap: anywhere; }
  header button { flex: none; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; }
  header button:hover { background: color-mix(in srgb, var(--t) 10%, transparent); }
  .linea { margin: 18px 0 14px; line-height: 1.3; overflow-wrap: anywhere; }
  p { margin: 0; }
  article p { margin-bottom: 20px; color: var(--t2); font-size: 16px; line-height: 1.5; }
  dl { display: grid; grid-template-columns: auto 1fr; margin: auto 0 0; }
  dt, dd { margin: 0; padding: 11px 0; border-top: 1px solid var(--l); }
  dt { color: var(--t2); }
  dd { font-weight: 600; text-align: right; }
</style>
