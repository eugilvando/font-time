<script>
  // Boas-vindas: idioma, colores, pantallas y lo esencial del comportamiento, una vez por
  // equipo. Cada elección se guarda al momento; saltar deja lo que haya.
  import Icono from "../componentes/Icono.svelte";
  import Letra from "../componentes/Letra.svelte";
  import Marca from "../componentes/Marca.svelte";
  import Controles from "../componentes/Controles.svelte";
  import { ajustes, ponerTema, ponerIdioma, enTauri, esWindows, hayAcentoSistema } from "../lib/ajustes.svelte.js";
  import { ACENTOS } from "../lib/colores.js";
  import { PANTALLAS } from "../lib/pantallas.js";
  import { llamar } from "../lib/fuentes.svelte.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { oncerrar } = $props();
  let caja, titulo = $state();
  let paso = $state(0);
  const PASOS = ["cores", "telas", "comp"];

  $effect(() => { caja.showModal(); });
  function ir(n) {
    paso = n;
    // El lector de pantalla anuncia el paso nuevo.
    requestAnimationFrame(() => titulo?.focus());
  }

  let inicioWin = $state(false);
  if (enTauri && esWindows) llamar("inicio_windows").then((v) => (inicioWin = v)).catch(() => {});
  async function ponerInicio(v) {
    if (!enTauri) return void (inicioWin = v);
    try {
      inicioWin = await llamar("poner_inicio_windows", { activar: v });
      if (inicioWin !== v) avisar("err", t("err.inicio"), "");
    } catch (e) {
      avisar("err", t("err.inicio"), String(e));
    }
  }
  const solo = $derived(ajustes.actFrecuencia !== "nunca" && ajustes.actBajar && ajustes.actAlSalir);
  function ponerSolo(v) {
    if (v && ajustes.actFrecuencia === "nunca") ajustes.actFrecuencia = "abrir";
    ajustes.actBajar = ajustes.actAlSalir = v;
  }

  const arriba = $derived(ajustes.navegacion === "superior");
  const TELAS = ["inicio", "instaladas", "descubrir", "colecciones", "carpetas"];
  // La vista previa enseña la primera pantalla elegida (en Cores, siempre la página Início).
  const vista = $derived(paso !== 1 && TELAS.includes(ajustes.primeraPantalla) ? ajustes.primeraPantalla : "inicio");
  const colorNombre = $derived(ajustes.corSistema && hayAcentoSistema() ? t("aj.corSistema") : t("color." + ajustes.destaque));
  const minuscula = (s) => s.toLocaleLowerCase(ajustes.idioma);
  const resumen = $derived([
    ["palette", "rosa", t("bv.cores"), t("bv.rCores", { tema: minuscula(t(ajustes.tema === "dark" ? "aj.oscuro" : ajustes.tema === "light" ? "aj.claro" : "aj.temaSistema")), cor: minuscula(colorNombre) }) + ", " + t(ajustes.tchan ? "bv.conTchan" : "bv.sinTchan")],
    ["dashboard", "violeta", t("bv.telas"), t(arriba ? "bv.rTopo" : "bv.rLado", { tela: t(PANTALLAS[ajustes.primeraPantalla] ?? "mainFolder") })],
    ["tune", "verde", t("bv.comp"), [esWindows && t(ajustes.alCerrar === "bandeja" ? "bv.rBandeja" : "bv.rSair"), esWindows && inicioWin && t("bv.rInicio"), t(solo ? "bv.rSolo" : "bv.rManual")].filter(Boolean).join(", ")],
  ]);

  const MURAL = [["playfair:A", 0], ["fraunces:g", 1], ["bebas:R", 2], ["vibes:&", 1], ["syne:a", 3], ["dm:Q", 1], ["pacifico:k", 4], ["lora:e", 0], ["abril:B", 1], ["rubik:S", 5], ["vibes:f", 1], ["grotesk:M", 3], ["fraunces:?", 2], ["mono:W", 1], ["playfair:Z", 1], ["pacifico:y", 0], ["abril:&", 2], ["lora:j", 1], ["bebas:H", 4], ["fraunces:ç", 3]];
  const REDONDAS = [1, 8, 12, 17];
  const TONOS = ["--f:var(--on-primary);--t:var(--primary)", "--f:var(--primary-ghost);--t:var(--on-primary)", ...["rosa", "ambar", "violeta", "verde"].map((c) => `--f:var(--vivo-${c});--t:var(--vivo-${c}-ink)`)];
  const MUESTRAS = [["Fraunces", "fraunces:Aa"], ["Space Grotesk", "grotesk:Aa"], ["Playfair Display", "playfair:Aa"], ["Pacifico", "pacifico:Aa"], ["Lora", "lora:Aa"], ["Bebas Neue", "bebas:Aa"]];
  const vivo = (c) => `--f:var(--vivo-${c});--t:var(--vivo-${c}-ink);--s:var(--vivo-${c}-ghost)`;
</script>

{#snippet texto(nombre, pista)}<div class="texto"><b>{nombre}</b><span>{pista}</span></div>{/snippet}
{#snippet grupo(nombre, valor, elegir, lista)}
  <div class="opciones" role="group" aria-label={nombre}>
    {#each lista as [v, etiqueta] (v)}<button type="button" class="op" aria-pressed={valor === v} onclick={() => elegir(v)}>{etiqueta}</button>{/each}
  </div>
{/snippet}
{#snippet llave(nombre, pista, valor, poner)}
  <div class="linea">{@render texto(nombre, pista)}<button type="button" class="llave" role="switch" aria-checked={valor} aria-label={nombre} onclick={() => poner(!valor)}><i></i></button></div>
{/snippet}
{#snippet cabeza(nombre, pista)}<h1 id="bv-titulo" tabindex="-1" bind:this={titulo}>{nombre}</h1><p>{pista}</p>{/snippet}

<!-- Esc no la cierra: para eso está «Pular». -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog bind:this={caja} aria-labelledby="bv-titulo" oncancel={(e) => e.preventDefault()} onkeydown={(e) => e.key === "Escape" && e.preventDefault()}>
  <main>
    <header data-tauri-drag-region>
      <Marca ancho={148} />
      <ol aria-label={t("bv.pasos")}>
        {#each PASOS as p, i (p)}<li class:actual={paso === i + 1} aria-current={paso === i + 1 ? "step" : undefined}>{#if paso > i + 1}<Icono n="check" tam={14} />{:else}{i + 1}{/if} {t("bv." + p)}</li>{/each}
      </ol>
    </header>

    <div class="medio">
      {#key paso}
        <div class="paso">
          {#if paso === 0}
            {@render cabeza(t("bv.titulo"), t("bv.intro"))}
            <div class="bloque">{@render texto(t("aj.idioma"), t("bv.idiomaPista"))}{@render grupo(t("aj.idioma"), ajustes.idioma, ponerIdioma, [["pt-BR", "Português"], ["en", "English"], ["es", "Español"]])}</div>
            <div class="nota"><Icono n="verified_user" tam={22} /><span>{t("bv.igual")}</span></div>
          {:else if paso === 1}
            {@render cabeza(t("bv.coresTitulo"), t("bv.coresPista"))}
            <div class="bloque">{@render texto(t("aj.tema"), t("aj.temaPista"))}{@render grupo(t("aj.tema"), ajustes.tema, ponerTema, [[null, t("aj.temaSistema")], ["light", t("aj.claro")], ["dark", t("aj.oscuro")]])}</div>
            <div class="bloque">
              {@render texto(t("aj.destaque"), colorNombre)}
              <div class="colores" role="group" aria-label={t("aj.destaque")}>
                {#each Object.entries(ACENTOS) as [nombre, c] (nombre)}
                  {@const elegido = ajustes.destaque === nombre && !(ajustes.corSistema && hayAcentoSistema())}
                  <button type="button" aria-pressed={elegido} aria-label={t("color." + nombre)} title={t("color." + nombre)} style:background={c} onclick={() => ((ajustes.destaque = nombre), (ajustes.corSistema = false))}>{#if elegido}<Icono n="check" />{/if}</button>
                {/each}
              </div>
            </div>
            {#if hayAcentoSistema()}{@render llave(t("aj.corSistema"), t("bv.corSistema"), ajustes.corSistema, (v) => (ajustes.corSistema = v))}{/if}
            {@render llave(t("aj.tchan"), t("aj.tchanPista"), ajustes.tchan, (v) => (ajustes.tchan = v))}
          {:else if paso === 2}
            {@render cabeza(t("bv.telasTitulo"), t("bv.telasPista"))}
            <div class="bloque">
              {@render texto(t("bv.menu"), t("bv.menuPista"))}
              <div class="menus" role="group" aria-label={t("bv.menu")}>
                {#each [["superior", "bv.topo"], ["lateral", "bv.lado"]] as [v, clave] (v)}
                  <button type="button" class="menu" aria-pressed={ajustes.navegacion === v} onclick={() => (ajustes.navegacion = v)}>
                    <span class="croquis {v}" aria-hidden="true"><i class="m"></i><i class="a"></i><i class="b"></i></span>
                    <span class="pie">{t(clave)}{#if ajustes.navegacion === v}<Icono n="check_circle" tam={20} />{/if}</span>
                  </button>
                {/each}
              </div>
            </div>
            <div class="bloque">{@render texto(t("bv.primera"), t("bv.primeraPista"))}{@render grupo(t("bv.primera"), ajustes.primeraPantalla, (v) => (ajustes.primeraPantalla = v), TELAS.map((k) => [k, t(PANTALLAS[k])]))}</div>
            <div class="linea">{@render texto(t("bv.lista"), t("bv.listaPista"))}{@render grupo(t("bv.lista"), ajustes.vista, (v) => (ajustes.vista = v), [["lista", t("list")], ["cuadricula", t("grid")]])}</div>
          {:else if paso === 3}
            {@render cabeza(t("bv.compTitulo"), t("bv.compPista"))}
            {#if esWindows}
              <div class="linea">{@render texto(t("aj.cerrar"), t("bv.cerrarPista"))}{@render grupo(t("aj.cerrar"), ajustes.alCerrar, (v) => (ajustes.alCerrar = v), [["bandeja", t("aj.bandeja")], ["salir", t("aj.salir")]])}</div>
              {@render llave(t("aj.inicio"), t("bv.inicioPista"), inicioWin, ponerInicio)}
            {:else}
              {@render llave(t("aj.desactivarSalir"), t("aj.desactivarSalirHint"), ajustes.desactivarAlSalir, (v) => (ajustes.desactivarAlSalir = v))}
            {/if}
            {@render llave(t("bv.solo"), t("bv.soloPista"), solo, ponerSolo)}
          {:else}
            {@render cabeza(t("bv.listoTitulo"), t("bv.listoPista"))}
            {#each resumen as [icono, c, nombre, dato], i (icono)}
              <div class="linea"><span class="simbolo" style={vivo(c)}><Icono n={icono} tam={24} /></span><div class="texto crece"><b>{nombre}</b><span>{dato}</span></div><button type="button" class="mudar" aria-label={t("bv.mudar") + ": " + nombre} onclick={() => ir(i + 1)}>{t("bv.mudar")}</button></div>
            {/each}
          {/if}
        </div>
      {/key}
    </div>

    <footer>
      {#if paso}<button type="button" class="btn atras" onclick={() => ir(paso - 1)}>{t("atajos.volver")}</button>{/if}
      {#if paso < 4}<button type="button" class="saltar" onclick={oncerrar}>{t("bv.pular")}</button>{/if}
      <button type="button" class="btn seguir" onclick={() => (paso === 4 ? oncerrar() : ir(paso + 1))}>{t(paso === 0 ? "bv.comecar" : paso === 4 ? "bv.abrir" : "bv.continuar")}<Icono n="arrow_forward" tam={20} /></button>
    </footer>
  </main>

  <div class="panel" data-tauri-drag-region>
    {#if esWindows}<div class="ventana"><Controles /></div>{/if}
    {#if paso === 0}
      <div class="mural" aria-hidden="true">{#each MURAL as [n, c], i (n)}<span class:redonda={REDONDAS.includes(i)} style={TONOS[c]}><Letra {n} alto={n.startsWith("bebas") ? 96 : 80} /></span>{/each}</div>
    {:else}
      <div class="previa" aria-hidden="true">
        <div class="app" class:lado={!arriba}>
          <div class="barra"><Marca ancho={84} /><div class="items">{#each TELAS as k (k)}<span class:aqui={k === vista}>{t(PANTALLAS[k])}</span>{/each}</div></div>
          <div class="hoja">
            <strong>{vista === "inicio" ? t("home.titulo") : t(PANTALLAS[vista])}</strong>
            {#if vista === "inicio"}
              <div class="cartel"><Letra n="playfair:Playfair" alto={arriba ? 104 : 86} /></div>
              <div class="cuatro">{#each [["rosa", "nav.library", "abril:R"], ["verde", "nav.explore", "pacifico:k"], ["violeta", "nav.collections", "dm:Q"], ["ambar", "nav.folders", "grotesk:Rg"]] as [c, clave, n] (c)}<div style={vivo(c)}><b>{t(clave)}</b><span><Letra {n} alto={n.length > 9 ? 58 : 82} /></span></div>{/each}</div>
            {:else if vista === "colecciones"}
              <div class="tres">{#each ["rosa", "azul", "violeta", "verde", "ambar", "lima"] as c, i (c)}<div class="col" style={vivo(c)}><span><Letra n={MUESTRAS[i][1]} alto={70} /></span></div>{/each}</div>
            {:else if vista === "descubrir" || (vista === "instaladas" && ajustes.vista === "cuadricula")}
              <div class="tres">{#each MUESTRAS as [nombre, n] (nombre)}<div class="ficha"><Letra {n} alto={56} /><b>{nombre}</b></div>{/each}</div>
            {:else}
              <div class="filas">{#each MUESTRAS.slice(0, 5) as [nombre, n], i (nombre)}<div><b>{nombre}</b><Letra {n} alto={26} /><i class:si={i % 3 !== 2}></i></div>{/each}</div>
            {/if}
          </div>
        </div>
        {#if paso === 3 && esWindows}
          <div class="tareas"><span>{t(ajustes.alCerrar === "bandeja" ? "bv.siguienBandeja" : "bv.encierra")}</span>{#if ajustes.alCerrar === "bandeja"}<img src="/icon.svg" width="28" height="28" alt="" />{/if}<Icono n="wifi" /><Icono n="volume_up" /></div>
        {/if}
      </div>
    {/if}
  </div>
</dialog>

<style>
  dialog { --ink2: #3f3b32; --line2: #6b6455; position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; background: var(--surface); color: var(--ink); overflow: hidden; }
  :global([data-theme="dark"]) dialog { --ink2: #d3d8d6; --line2: #98a09f; }
  dialog[open] { display: grid; grid-template-columns: minmax(520px, 5fr) 6fr; animation: tf-fade 0.25s ease-out; }
  main { display: flex; flex-direction: column; min-width: 0; min-height: 0; padding: 30px 52px 28px; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  ol { display: flex; gap: 4px; margin: 0; padding: 0; list-style: none; }
  li { display: flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 999px; color: var(--ink2); font-size: var(--fs-small); font-weight: 600; white-space: nowrap; }
  .actual { background: var(--ink); color: var(--surface); }
  .medio { flex: 1; min-height: 0; display: flex; margin: 0 -12px; padding: 20px 12px; overflow-y: auto; }
  .paso { width: 100%; margin: auto 0; animation: tf-up 0.25s ease-out; }
  h1 { margin: 0; font-size: 44px; font-weight: 800; line-height: 1.05; outline: none; }
  p { max-width: 470px; margin: 12px 0 22px; color: var(--ink2); font-size: 16px; line-height: 1.5; }

  .bloque, .linea { padding: 17px 0; border-top: 1px solid var(--line); }
  .bloque > .texto { margin-bottom: 12px; }
  .linea { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
  .texto { min-width: 0; }
  .texto b, .texto span { display: block; }
  .texto b { font-size: 15px; font-weight: 600; }
  .texto span { margin-top: 2px; color: var(--ink2); }
  .crece { flex: 1; }
  .opciones { display: flex; flex-wrap: wrap; gap: 6px; flex: none; }
  .bloque .opciones { flex: initial; }
  .op { min-height: 42px; padding: 0 18px; border: 0; border-radius: 999px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line2); color: var(--ink); font-weight: 600; white-space: nowrap; }
  .op[aria-pressed="true"] { background: var(--ink); box-shadow: none; color: var(--surface); }
  .llave { position: relative; flex: none; width: 54px; height: 32px; padding: 0; border: 0; border-radius: 999px; background: var(--card); box-shadow: inset 0 0 0 2px var(--ink2); }
  .llave i { position: absolute; top: 6px; left: 6px; width: 20px; height: 20px; border-radius: 50%; background: var(--ink2); transition: left 0.18s; }
  .llave[aria-checked="true"] { background: var(--ink); box-shadow: none; }
  .llave[aria-checked="true"] i { left: 28px; background: var(--surface); }
  .nota { display: flex; gap: 12px; padding: 16px 18px; border-radius: 22px; background: var(--primary-container); }
  .colores { display: flex; flex-wrap: wrap; gap: 12px; }
  .colores button { display: grid; place-items: center; width: 42px; height: 42px; padding: 0; border: 0; border-radius: 50%; color: #16140f; }
  .colores button[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--surface), 0 0 0 6px var(--ink); }
  .menus { display: flex; gap: 14px; }
  .menu { flex: 1; min-width: 0; padding: 12px 12px 10px; border: 0; border-radius: 26px; background: var(--card); box-shadow: inset 0 0 0 1px var(--line2); color: var(--ink); font-weight: 600; text-align: left; }
  .menu[aria-pressed="true"] { box-shadow: inset 0 0 0 3px var(--ink); }
  .pie { display: flex; align-items: center; justify-content: space-between; min-height: 24px; margin: 8px 4px 0; }
  .croquis { position: relative; display: block; height: 84px; border-radius: 16px; background: var(--surface); overflow: hidden; }
  .croquis i { position: absolute; border-radius: 10px; }
  .m { background: var(--primary); }
  .a { background: var(--vivo-rosa); }
  .b { background: var(--vivo-violeta); }
  .superior .m { left: 26%; right: 26%; top: 9px; height: 12px; }
  .superior .a { left: 10px; right: calc(50% + 4px); top: 30px; bottom: 10px; }
  .superior .b { left: calc(50% + 4px); right: 10px; top: 30px; bottom: 10px; }
  .lateral .m { left: 10px; width: 22%; top: 10px; bottom: 10px; }
  .lateral .a { left: calc(22% + 20px); width: calc(39% - 19px); top: 10px; bottom: 10px; }
  .lateral .b { right: 10px; width: calc(39% - 19px); top: 10px; bottom: 10px; }
  .simbolo { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 18px; background: var(--f); color: var(--t); }
  .linea:has(.simbolo) { gap: 16px; }
  .mudar, .saltar { min-height: 44px; padding: 0 12px; border: 0; background: transparent; color: var(--ink2); font-weight: 500; text-decoration: underline; text-underline-offset: 4px; }
  .mudar:hover, .saltar:hover { color: var(--ink); }

  footer { display: flex; align-items: center; gap: 8px; }
  .atras { min-height: 50px; padding: 0 24px; background: var(--card); box-shadow: inset 0 0 0 1.5px var(--line2); }
  .seguir, .seguir:hover:not(:disabled) { min-height: 50px; margin-left: auto; padding: 0 28px; background: var(--ink); box-shadow: none; color: var(--surface); font-size: 16px; }

  .panel { position: relative; min-width: 0; min-height: 0; display: grid; place-items: center; padding: 56px 32px 40px; background: var(--primary); color: var(--on-primary); overflow: hidden; }
  .ventana { position: absolute; top: 14px; right: 16px; }
  .ventana :global(button) { color: var(--on-primary); }
  .ventana :global(button:hover) { background: var(--primary-ghost); color: var(--on-primary); }
  .mural { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(5, 1fr); gap: 14px; width: min(100%, 624px, (100vh - 96px) * 0.8); aspect-ratio: 4 / 5; }
  .mural span { display: grid; place-items: center; min-height: 0; border-radius: 24%; background: var(--f); color: var(--t); overflow: hidden; }
  .mural span :global(svg) { max-width: 68%; max-height: 68%; }
  .mural .redonda { border-radius: 50%; }

  .previa { width: 100%; max-width: 600px; }
  .app { display: flex; flex-direction: column; aspect-ratio: 29 / 21; border-radius: 26px; background: var(--surface); color: var(--ink); box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.45); overflow: hidden; font-size: 11px; }
  .barra { display: flex; align-items: center; gap: 14px; padding: 14px 20px 0; }
  .items { display: flex; padding: 3px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); }
  .items span { padding: 5px 9px; border-radius: 999px; color: var(--ink2); font-weight: 600; white-space: nowrap; }
  .items .aqui { background: var(--primary); color: var(--on-primary); }
  .lado { flex-direction: row; }
  .lado .barra { flex: none; flex-direction: column; align-items: stretch; width: 128px; padding: 18px 10px; border-right: 1px solid var(--line); background: var(--card); }
  .lado .items { flex-direction: column; gap: 3px; padding: 0; border: 0; }
  .app .hoja { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; padding: 12px 20px 20px; }
  .app strong { margin-bottom: 10px; font: 800 26px/1.1 var(--titulos); letter-spacing: -0.025em; }
  .cartel { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: flex-end; padding: 0 18px; border-radius: 20px; background: var(--primary); color: var(--on-primary); overflow: hidden; }
  .cuatro { flex: 1.1; min-height: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
  .cuatro div, .col { position: relative; overflow: hidden; border-radius: 18px; background: var(--f); color: var(--t); }
  .cuatro b { position: absolute; left: 12px; top: 12px; font: 800 13px/1 var(--titulos); }
  .cuatro span, .col span { position: absolute; right: 10px; bottom: 10px; color: var(--s); }
  .tres { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .ficha { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; padding: 18px 14px 12px; border: 1px solid var(--line); border-radius: 18px; background: var(--card); }
  .ficha b { font-weight: 600; white-space: nowrap; }
  .filas { flex: 1; min-height: 0; display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 16px; background: var(--card); overflow: hidden; }
  .filas div { flex: 1; display: flex; align-items: center; gap: 12px; padding: 0 14px; }
  .filas div + div { border-top: 1px solid var(--line); }
  .filas b { width: 100px; font-weight: 600; }
  .filas i { width: 26px; height: 15px; margin-left: auto; border-radius: 9px; background: var(--line); }
  .filas .si { background: var(--primary); }
  .tareas { display: flex; align-items: center; gap: 14px; height: 54px; margin-top: 20px; padding: 0 20px; border-radius: 18px; background: #16140f; color: #ffffff; font-size: 15px; font-weight: 600; }
  .tareas span { margin-right: auto; }

  @media (max-width: 1100px) {
    dialog[open] { grid-template-columns: minmax(0, 1fr) 36%; }
    main { padding: 24px 32px; }
    .panel { padding: 56px 20px 24px; }
    .app { zoom: 0.62; }
    .tareas { height: auto; padding: 12px 14px; font-size: 13px; }
    .tareas > :global(svg) { display: none; }
  }
  @media (max-height: 720px) {
    h1 { font-size: 34px; }
    p { margin: 8px 0 14px; }
    .bloque, .linea { padding: 11px 0; }
    .bloque > .texto { margin-bottom: 8px; }
    .croquis { height: 60px; }
  }
</style>
