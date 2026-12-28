<script>
  // Página de inicio: atajos, lo último que se abrió y las colecciones. La lista entera
  // está en Biblioteca.
  import Icono from "../componentes/Icono.svelte";
  import TarjetaViva from "../componentes/TarjetaViva.svelte";
  import { esWindows } from "../lib/ajustes.svelte.js";
  import { estiloDe } from "../lib/fuentes.svelte.js";
  import { letraDe } from "../lib/escrituras.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  let { resumen, activas, favoritas, recientes, sistema, duplicadas, colecciones, colores, acciones, onir, onabrir } = $props();
  const ultimas = $derived(recientes.slice(0, 6));
  const primeras = $derived(colecciones.slice(0, 4));
</script>

<div class="caja">
  <div class="encabezado">
    <div>
      <h1>{t("home.titulo")}</h1>
      <p>{resumen}</p>
    </div>
    <div class="acciones">{@render acciones()}</div>
  </div>

  <section class="atajos" aria-label={t("home.atajos")}>
    <div class="doble"><TarjetaViva grande titulo={t("home.activas")} texto={t(esWindows ? "home.activasTexto" : "home.activasTextoOtros")} numero={activas} boton={t("home.verActivas")} onclick={() => onir("activas")} /></div>
    <TarjetaViva color="rosa" titulo={t("nav.favorites")} texto={cuantas("familias", favoritas)} icono="favorite" onclick={() => onir("favoritas")} />
    <TarjetaViva color="verde" titulo={t("sec.recientes")} texto={cuantas("familias", recientes.length)} icono="schedule" onclick={() => onir("recientes")} />
    <TarjetaViva color="violeta" titulo={t("nav.system")} texto={cuantas("familias", sistema)} icono="lock" onclick={() => onir("sistema")} />
    <TarjetaViva color="ambar" titulo={t("filter.duplicada")} texto={t("home.revisar", { n: duplicadas })} icono="content_copy" onclick={() => onir("duplicadas")} />
  </section>

  {#if ultimas.length}
    <div class="subtitulo"><h2>{t("home.ultimas")}</h2><button type="button" class="enlace" onclick={() => onir("recientes")}>{t("home.verTodas")}</button></div>
    <div class="ultimas">
      {#each ultimas as f (f.nombre)}
        {@const css = estiloDe(f)}
        <button type="button" class="reciente" onclick={() => onabrir(f)}>
          <span class="aa" aria-hidden="true" style:font-family={css.familia} style:font-weight={css.peso} style:font-style={css.cursiva ? "italic" : "normal"}>{letraDe(f.nombre, f.categoria, f.escritura)}</span>
          <b>{f.nombre}</b>
          <span class="meta">{f.estilos.length} {t(f.estilos.length === 1 ? "estilo" : "estilos")}</span>
        </button>
      {/each}
    </div>
  {/if}

  <div class="subtitulo"><h2>{t("nav.collections")}</h2>{#if primeras.length}<button type="button" class="enlace" onclick={() => onir("colecciones")}>{t("home.verTodas")}</button>{/if}</div>
  {#if primeras.length}
    <div class="colecciones">
      {#each primeras as c (c.id)}<TarjetaViva color={colores[c.id]} titulo={c.nombre} texto={cuantas("familias", c.fuentes.length)} numero={c.fuentes.length} onclick={() => onir("col:" + c.id)} />{/each}
    </div>
  {:else}
    <button type="button" class="invita" onclick={() => onir("colecciones")}><Icono n="folder_special" tam={28} /><span><b>{t("col.vacioTitulo")}</b>{t("col.vacioTexto")}</span></button>
  {/if}
</div>

<style>
  .caja { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 60px; animation: tf-fade 0.2s ease-out; }
  .atajos { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: 190px; gap: 20px; }
  .doble { grid-column: span 2; }
  .subtitulo { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 24px; margin: 40px 0 16px; }
  .subtitulo h2 { margin: 0; font-size: 30px; line-height: 1.15; }
  .enlace { padding: 6px 4px; border: 0; background: transparent; color: var(--accent-text); font-weight: 600; }
  .enlace:hover { text-decoration: underline; text-underline-offset: 3px; }
  /* Una sola fila: las que no caben están en Recentes. */
  .ultimas { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); grid-template-rows: 172px; grid-auto-rows: 172px; gap: 16px; height: 178px; overflow: hidden; padding: 3px; margin: -3px; }
  .reciente { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; min-height: 0; padding: 18px 20px 16px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--ink); text-align: left; overflow: hidden; }
  .reciente:nth-child(n + 1):hover { border-color: var(--line2); }
  .aa { flex: 1; min-height: 0; font-size: 52px; line-height: 1.3; white-space: nowrap; }
  .reciente b { max-width: 100%; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta { margin-top: 2px; color: var(--ink2); font-size: var(--fs-small); }
  .colecciones { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); grid-auto-rows: 160px; gap: 20px; }
  .invita { display: flex; align-items: center; gap: 18px; width: 100%; padding: 22px 26px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--ink2); text-align: left; }
  .invita:hover { border-color: var(--line2); }
  .invita b { display: block; margin-bottom: 2px; color: var(--ink); font-weight: 600; }
  @container (max-width: 900px) { .atajos { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-auto-rows: 184px; } }
  @container (max-width: 719px) { .caja { padding-inline: 20px; } }
</style>
