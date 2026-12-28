<script>
  // Una familia de Google Fonts que aún no está en la biblioteca: se ve entera antes de instalarla.
  import Icono from "../componentes/Icono.svelte";
  import Portada from "../componentes/Portada.svelte";
  import Corazon from "../componentes/Corazon.svelte";
  import { pedirFamilia } from "../lib/descubrir.svelte.js";
  import { leerEstilos } from "../lib/estilosGoogle.js";
  import { pintarCategoria } from "../lib/colores.js";
  import { letraDe, muestraDe } from "../lib/escrituras.js";
  import { t } from "../lib/i18n.svelte.js";
  let { g, muestra, pct, fav, volver, onvolver, onfav, oninstalar } = $props();

  const estilos = $derived(leerEstilos(g.variantes));
  const familia = $derived(`"${g.nombre}", var(--sans)`);
  // La portada, con el estilo normal; si no hay, con el primero.
  const base = $derived(estilos.find((e) => e.peso === 400 && !e.cursiva) ?? estilos[0]);
  const letra = $derived(letraDe(g.nombre, g.categoria, g.escritura));
  const propia = $derived(g.categoria === "otros" ? muestraDe(g.escritura) : "");
  const JUEGOS = [["mayusculas", "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"], ["minusculas", "abcdefghijklmnñopqrstuvwxyz"], ["numeros", "0123456789 ¿?¡!@#€%&()«»"]];
  $effect(() => pedirFamilia(g.nombre, estilos, muestra + letra + propia + t("paragraph") + JUEGOS.map((j) => j[1]).join("")));
</script>

<div class="previa">
  <button type="button" class="volver" onclick={onvolver}><Icono n="arrow_back" />{volver}</button>
  <div class="arriba">
    <Portada color="violeta" sobre={t("cat." + g.categoria) + " · " + estilos.length + " " + t(estilos.length === 1 ? "estilo" : "estilos")} titulo={g.nombre} texto={t("g.previa")} letra={{ texto: letra, familia, peso: base.peso, cursiva: base.cursiva }}>
      <button type="button" class="btn principal" disabled={pct != null} onclick={oninstalar}>{#if pct != null}<span class="num">{Math.round(pct)}%</span>{:else}<Icono n="add" />{t("g.instalar")}{/if}</button>
      <button type="button" class="btn" aria-pressed={fav} onclick={onfav}><Corazon lleno={fav} tam={18} />{t(fav ? "fav.es" : "fam.favoritar")}</button>
    </Portada>
    <section class="ficha">
      <h2>{t("sheet.details")}</h2>
      <dl>
        <dt>{t("fam.origen")}</dt><dd>Google Fonts</dd>
        {#if g.autores?.length}<dt>{t("g.autoria")}</dt><dd>{g.autores.join(", ")}</dd>{/if}
        <dt>{t("cmp.categoria")}</dt><dd><span class="cat" style={pintarCategoria(g.categoria)}>{t("cat." + g.categoria)}</span></dd>
        <dt>{t("sheet.styles")}</dt><dd>{estilos.length}</dd>
      </dl>
    </section>
  </div>

  <h2 class="titulo">{t("sheet.styles")}</h2>
  <div class="hoja">
    {#each estilos as e (e.nombre)}
      <div class="estilo">
        <div><b>{e.nombre}</b><span>{t("filter.peso")} {e.peso}</span></div>
        <span class="linea" style:font-family={familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"}>{muestra}</span>
      </div>
    {/each}
  </div>
  <div class="juegos" style:--letra={familia} style:--peso={base.peso} style:--estilo={base.cursiva ? "italic" : "normal"}>
    {#if propia}<section class="ficha ancha"><h3>{t("cat.otros")}</h3><p class="chars">{propia}</p></section>{/if}
    <section class="ficha ancha"><h3>{t("muestra.titulo")}</h3><p>{t("paragraph")}</p></section>
    {#each JUEGOS as [k, chars] (k)}<section class="ficha"><h3>{t(k)}</h3><p class="chars">{chars}</p></section>{/each}
  </div>
</div>

<style>
  .previa { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 60px; animation: tf-fade 0.2s ease-out; }
  .arriba { display: grid; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr); gap: 20px; }
  .arriba > :global(section) { min-height: 300px; }
  .ficha { padding: 26px 28px; border: 1px solid var(--line); border-radius: 36px; background: var(--card); }
  .ficha h2 { margin: 0 0 16px; font-size: 22px; font-weight: 800; }
  .ficha h3 { margin: 0 0 10px; color: var(--ink2); font: 600 var(--fs-body) var(--sans); letter-spacing: 0; }
  dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 11px 20px; margin: 0; }
  dt { color: var(--ink2); }
  dd { margin: 0; font-weight: 500; overflow-wrap: anywhere; }
  .cat { padding: 3px 12px; border-radius: 999px; background: var(--cat); color: var(--cat-ink); font: 600 var(--fs-meta)/1.4 var(--sans); }
  .titulo { margin: 32px 0 16px; font-size: 30px; line-height: 1.15; }
  .hoja { border: 1px solid var(--line); border-radius: 24px; background: var(--card); overflow: clip; }
  .estilo { display: grid; grid-template-columns: clamp(130px, 22%, 200px) minmax(0, 1fr); align-items: center; gap: 24px; min-height: 76px; padding: 8px 24px; }
  .estilo + .estilo { border-top: 1px solid var(--line); }
  .estilo b, .estilo div span { display: block; }
  .estilo b { font-weight: 600; }
  .estilo div span { margin-top: 3px; color: var(--ink2); font-size: var(--fs-meta); }
  .linea { min-width: 0; font-size: 30px; line-height: 1.38; white-space: nowrap; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; }
  .juegos { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin-top: 20px; }
  .ancha { grid-column: 1 / -1; }
  .juegos p { margin: 0; font: var(--estilo) var(--peso) 24px/1.45 var(--letra); }
  .juegos .chars { font-size: 26px; line-height: 1.5; word-break: break-all; }
  @container (max-width: 860px) { .arriba { grid-template-columns: minmax(0, 1fr); } .arriba > :global(section) { min-height: 0; } }
  @container (max-width: 719px) { .previa { padding-inline: 20px; } }
</style>
