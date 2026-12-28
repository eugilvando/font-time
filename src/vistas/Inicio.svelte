<script>
  // Página de inicio: la fuente del día, una tarjeta por cada sección del menú, los atajos
  // y lo último que se abrió. La lista entera está en Biblioteca.
  import Icono from "../componentes/Icono.svelte";
  import BuscaInicio from "../componentes/BuscaInicio.svelte";
  import Letra from "../componentes/Letra.svelte";
  import { delDia, rotulo } from "../lib/delDia.js";
  import { estiloDe } from "../lib/fuentes.svelte.js";
  import { letraDe } from "../lib/escrituras.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  let { resumen, total, activas, favoritas, recientes, sistema, duplicadas, colecciones, carpetas, candidatas, listaColecciones, colores, muestra, campo = $bindable(), ongoogle, oninstalar, ontodos, invitar, acciones, onir, onabrir, onanadir, onahorano } = $props();

  let salto = $state(0);
  const dia = $derived(delDia(candidatas, new Date(), salto));
  const css = $derived(dia && estiloDe(dia));
  // El nombre llena el cartel: se mide a 100 px y se escala a lo que quepa.
  let ancho = $state(0), a100 = $state(0);
  const cuerpo = $derived(a100 ? Math.max(72, Math.min(250, (ancho / a100) * 100)) : 0);

  const ultimas = $derived(recientes.slice(0, 6));
  const atajos = $derived([
    ["activas", "toggle_on", t("nav.active"), cuantas("familias", activas), ""],
    ["favoritas", "favorite", t("nav.favorites"), cuantas("familias", favoritas), "rosa"],
    ["recientes", "schedule", t("sec.recientes"), cuantas("familias", recientes.length), "verde"],
    ["sistema", "lock", t("nav.system"), cuantas("familias", sistema), "violeta"],
    ["duplicadas", "content_copy", t("filter.duplicada"), t("home.revisar", { n: duplicadas }), "ambar"],
  ]);
  const color = (c) => (c ? `--f:var(--vivo-${c});--t:var(--vivo-${c}-ink);--s:var(--vivo-${c}-ghost)` : "--f:var(--primary);--t:var(--on-primary)");
</script>

{#snippet seccion(id, c, titulo, texto, dibujo)}
  <button type="button" class="carta" style={color(c)} onclick={() => onir(id)}>
    <span class="dibujo" aria-hidden="true">{@render dibujo()}</span>
    <span class="nombre">{titulo}</span>
    <span class="dato">{texto}</span>
  </button>
{/snippet}
{#snippet letras()}
  <span style="left:-1%;bottom:-34px;color:var(--s)"><Letra n="fraunces:g" alto={230} /></span>
  <span style="left:37%;bottom:44px;transform:rotate(-8deg)"><Letra n="abril:R" alto={158} /></span>
  <span style="right:9%;bottom:36px;color:var(--s);transform:rotate(8deg)"><Letra n="pacifico:a" alto={120} /></span>
{/snippet}
{#snippet nombres()}
  {#each [["syne:Syne", 28, "left:10%;top:0", -6, 0], ["bebas:Bebas Neue", 38, "right:-3%;top:16px", 5, 1], ["pacifico:Pacifico", 34, "left:-4%;top:72px", 4, 1], ["rubik:Rubik", 30, "right:2%;top:104px", -7, 0], ["lora:Lora", 34, "left:21%;top:140px", -3, 0]] as [n, alto, sitio, giro, claro] (n)}
    <span class="pildora" class:claro style="{sitio};transform:rotate({giro}deg)"><Letra {n} {alto} /></span>
  {/each}
{/snippet}
{#snippet fichas()}
  <span class="ficha" style="left:calc(50% - 118px);top:22px;background:var(--s);transform:rotate(-14deg)"><Letra n="vibes:S" alto={82} /></span>
  <span class="ficha" style="left:calc(50% - 50px);top:2px;background:var(--primary);color:var(--on-primary);transform:rotate(-2deg)"><Letra n="bebas:B" alto={92} /></span>
  <span class="ficha" style="left:calc(50% + 26px);top:28px;background:var(--t);color:var(--f);transform:rotate(12deg)"><Letra n="dm:Q" alto={78} /></span>
{/snippet}
{#snippet carpeta()}
  <span class="carpeta">
    <span class="lengua"></span><span class="fondo"></span>
    <span class="hoja" style="left:24px;top:6px;transform:rotate(-7deg)"><Letra n="playfair:Aa" alto={50} /></span>
    <span class="hoja" style="left:118px;top:0;transform:rotate(6deg)"><Letra n="grotesk:Rg" alto={50} /></span>
    <span class="tapa"></span>
  </span>
{/snippet}

<div class="caja">
  <div class="encabezado">
    <div>
      <h1>{t("home.titulo")}</h1>
      <p>{resumen}</p>
    </div>
    <div class="acciones">{@render acciones()}</div>
  </div>

  <BuscaInicio bind:campo familias={candidatas} colecciones={listaColecciones} {colores} {muestra} onfamilia={onabrir} oncoleccion={(c) => onir("col:" + c.id)} {ongoogle} {oninstalar} {ontodos} />

  {#if invitar}
    <section class="convite" aria-labelledby="convite">
      <span class="simbolo" style={color("ambar")}><Icono n="create_new_folder" tam={26} /></span>
      <div><h2 id="convite">{t("home.convite")}</h2><p>{t("home.conviteTexto")}</p></div>
      <button type="button" class="ahorano" onclick={onahorano}>{t("home.conviteNao")}</button>
      <button type="button" class="btn fuerte" onclick={onanadir}><Icono n="add" />{t("nav.add")}</button>
    </section>
  {/if}

  {#if dia}
    <section class="cartel" aria-label={t("home.dia")}>
      <div class="ficha-dia">
        <span class="sobre">{t("home.dia")}</span>
        <h2>{dia.nombre}</h2>
        <span>{dia.categoria && dia.categoria !== "unknown" ? t("cat." + dia.categoria) + " · " : ""}{dia.estilos.length} {t(dia.estilos.length === 1 ? "estilo" : "estilos")}</span>
        <div class="botones">
          <button type="button" class="btn lleno" onclick={() => onabrir(dia)}>{t("home.abrirFamilia")}</button>
          {#if candidatas.length > 1}<button type="button" class="btn borde" onclick={() => salto++}><Icono n="shuffle" />{t("home.otra")}</button>{/if}
        </div>
      </div>
      <div class="rotulo" aria-hidden="true" bind:clientWidth={ancho} style:font-family={css.familia} style:font-weight={css.peso} style:font-style={css.cursiva ? "italic" : "normal"}>
        <span class="medir" bind:clientWidth={a100}>{rotulo(dia.nombre)}</span>
        <span class="grande" style:font-size="{cuerpo}px">{rotulo(dia.nombre)}</span>
      </div>
    </section>
  {/if}

  <nav class="secciones" aria-label={t("home.secciones")}>
    {@render seccion("instaladas", "rosa", t("nav.library"), cuantas("familias", total), letras)}
    {@render seccion("descubrir", "verde", t("nav.explore"), "Google Fonts", nombres)}
    {@render seccion("colecciones", "violeta", t("nav.collections"), colecciones ? cuantas("home.col", colecciones) : t("home.colVacio"), fichas)}
    {@render seccion("carpetas", "ambar", t("nav.folders"), carpetas ? cuantas("home.car", carpetas) : t("home.carVacio"), carpeta)}
  </nav>

  <section class="atajos" aria-label={t("home.atajos")}>
    {#each atajos as [id, icono, nombre, dato, c] (id)}
      <button type="button" class="atajo" style={color(c)} onclick={() => onir(id)}><span class="simbolo"><Icono n={icono} tam={24} /></span><span class="txt"><b>{nombre}</b><span>{dato}</span></span></button>
    {/each}
  </section>

  {#if ultimas.length}
    <div class="subtitulo"><h2>{t("home.ultimas")}</h2><button type="button" class="enlace" onclick={() => onir("recientes")}>{t("home.verTodas")}</button></div>
    <div class="ultimas">
      {#each ultimas as f (f.nombre)}
        {@const e = estiloDe(f)}
        <button type="button" class="reciente" onclick={() => onabrir(f)}>
          <span class="aa" aria-hidden="true" style:font-family={e.familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"}>{letraDe(f.nombre, f.categoria, f.escritura)}</span>
          <b>{f.nombre}</b>
          <span class="meta">{f.estilos.length} {t(f.estilos.length === 1 ? "estilo" : "estilos")}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .caja { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 48px; container-type: inline-size; animation: tf-fade 0.2s ease-out; }
  .encabezado { margin-bottom: 24px; }

  .convite { display: flex; align-items: center; gap: 18px; margin-bottom: 20px; padding: 18px 20px; border: 1px solid var(--line); border-radius: 32px; background: var(--card); }
  .convite div { flex: 1; min-width: 0; }
  .convite h2 { margin: 0; font-size: 20px; line-height: 1.2; }
  .convite p { margin: 4px 0 0; color: var(--ink2); line-height: 1.45; }
  .convite .simbolo { width: 56px; height: 56px; border-radius: 20px; }
  .ahorano { flex: none; min-height: 40px; padding: 0 8px; border: 0; background: transparent; color: var(--ink2); font-weight: 500; text-decoration: underline; text-underline-offset: 4px; }
  .ahorano:hover { color: var(--ink); }
  .fuerte, .fuerte:hover:not(:disabled) { background: var(--ink); box-shadow: none; color: var(--surface); }

  .cartel { position: relative; display: flex; align-items: stretch; gap: 24px; height: 272px; overflow: hidden; border-radius: 40px; background: var(--primary); color: var(--on-primary); }
  .ficha-dia { position: relative; flex: none; display: flex; flex-direction: column; align-items: flex-start; width: 270px; padding: 34px 0 30px 36px; }
  .sobre { font-weight: 600; }
  .ficha-dia h2 { max-width: 100%; margin: 6px 0 8px; font-size: 32px; font-weight: 800; line-height: 1.05; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; overflow-wrap: anywhere; }
  .botones { display: flex; gap: 10px; margin-top: auto; }
  .lleno, .lleno:hover:not(:disabled) { background: var(--on-primary); box-shadow: none; color: var(--primary); }
  .borde { box-shadow: inset 0 0 0 1.5px var(--on-primary); color: inherit; }
  .cartel button:focus-visible { outline-color: var(--on-primary); }
  .rotulo { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; justify-content: flex-end; margin-right: 34px; white-space: nowrap; }
  .medir { position: absolute; visibility: hidden; font-size: 100px; }
  .grande { line-height: 1.2; }

  .secciones { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; margin-top: 20px; }
  .carta { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; height: 300px; padding: 26px 28px; border: 0; border-radius: 36px; background: var(--f); color: var(--t); text-align: left; }
  .nombre { position: relative; font: 800 30px/1 var(--titulos); letter-spacing: -0.025em; }
  .dato { position: relative; margin-top: 8px; }
  .carta:hover .nombre { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
  .carta:focus-visible, .atajo:focus-visible, .reciente:focus-visible { outline-offset: 3px; }
  .dibujo { position: absolute; inset: 106px 0 0; pointer-events: none; }
  .dibujo > span { position: absolute; }
  .pildora { padding: 12px 20px; border-radius: 999px; background: var(--s); }
  .pildora.claro { background: var(--t); color: var(--f); }
  .ficha { display: grid; place-items: center; width: 112px; height: 150px; border-radius: 20px; }
  .carpeta { left: 50%; top: 2px; width: 240px; height: 190px; margin-left: -120px; }
  .carpeta > span { position: absolute; }
  .lengua { left: 0; top: 26px; width: 100px; height: 40px; border-radius: 16px 16px 0 0; background: var(--s); }
  .fondo { inset: 46px 0 0; border-radius: 0 22px 22px; background: var(--s); }
  .hoja { display: flex; justify-content: center; align-items: flex-end; width: 92px; height: 110px; padding-bottom: 52px; border-radius: 14px; background: #fffaf0; color: #2e1d02; }
  .tapa { inset: 82px 0 0; border-radius: 22px; background: color-mix(in srgb, var(--s) 55%, var(--f)); }

  .atajos { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; margin-top: 20px; }
  .atajo { display: flex; align-items: center; gap: 14px; min-width: 0; padding: 14px 16px; border: 1px solid var(--line); border-radius: 28px; background: var(--card); color: var(--ink); text-align: left; }
  .simbolo { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 18px; background: var(--f); color: var(--t); }
  .txt { min-width: 0; }
  .txt b, .txt span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .txt b { font-size: 15px; font-weight: 600; }
  .txt span { margin-top: 1px; color: var(--ink2); font-size: var(--fs-small); }

  .subtitulo { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 24px; margin: 36px 0 14px; }
  .subtitulo h2 { margin: 0; font-size: 28px; line-height: 1.15; }
  .enlace { padding: 6px 4px; border: 0; background: transparent; color: var(--accent-text); font-weight: 600; }
  .enlace:hover { text-decoration: underline; text-underline-offset: 3px; }
  /* Una sola fila: las que no caben están en Recentes. */
  .ultimas { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); grid-template-rows: 152px; grid-auto-rows: 152px; gap: 14px; height: 158px; overflow: hidden; padding: 3px; margin: -3px; }
  .reciente { display: flex; flex-direction: column; align-items: flex-start; min-width: 0; min-height: 0; padding: 12px 18px 14px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--ink); text-align: left; overflow: hidden; }
  .atajo:hover, .reciente:hover { border-color: var(--line2); }
  .aa { flex: 1; min-height: 0; font-size: 50px; line-height: 1.35; white-space: nowrap; }
  .reciente b { max-width: 100%; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .meta { color: var(--ink2); font-size: var(--fs-small); }

  @container (max-width: 1020px) {
    .atajos { grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); }
    .secciones { gap: 14px; }
    .carta { padding: 24px 22px; }
    .nombre { font-size: 26px; }
  }
  @container (max-width: 860px) {
    .secciones { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
