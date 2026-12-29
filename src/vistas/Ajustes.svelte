<script>
  // Ajustes, en un diálogo con sus apartados a la izquierda. «Sobre» es el último.
  import { onMount } from "svelte";
  import Icono from "../componentes/Icono.svelte";
  import Interruptor from "../componentes/Interruptor.svelte";
  import Segmentado from "../componentes/Segmentado.svelte";
  import TarjetaViva from "../componentes/TarjetaViva.svelte";
  import { ajustes, ponerTema, ponerIdioma, version, ATAJOS, enTauri, esWindows, plataforma, hayAcentoSistema } from "../lib/ajustes.svelte.js";
  import { ACENTOS } from "../lib/colores.js";
  import { t } from "../lib/i18n.svelte.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import { respaldadas, restaurarSistema, fuentes, llamar } from "../lib/fuentes.svelte.js";
  import { comboDe } from "../lib/atajos.js";
  import { PANTALLAS } from "../lib/pantallas.js";
  import { nueva, buscarApp, actualizadorDisponible } from "../lib/actualizador.svelte.js";
  import { FRECUENCIAS } from "../lib/frecuencia.js";
  import { muestrasActuales } from "../lib/organizacion.svelte.js";
  import { importarColecciones, exportarColecciones } from "../lib/intercambio.svelte.js";
  import { biblioteca } from "../lib/biblioteca.svelte.js";
  import { sync, configurar, sincronizar } from "../lib/sync.svelte.js";
  import { adobe } from "../lib/adobe.svelte.js";

  let { pestana = $bindable(), oncerrar, carpetas, onanadirCarpeta, onquitarCarpeta, onelegirCarpeta, onweb, onnovedades } = $props();

  const conBridge = esWindows || plataforma === "macos";
  const PESTANAS = [
    ["aspecto", "palette"], ["comportamiento", "tune"], ["sistema", "lock"], ["carpetas", "folder_open"], ["exhibicion", "text_fields"],
    ["colecciones", "folder_special"], ...(conBridge ? [["bridge", "link"]] : []), ["atajos", "keyboard"], ["acerca", "info"],
  ];

  let caja = $state();
  onMount(() => {
    caja.showModal();
    document.getElementById("aj-" + pestana)?.focus();
  });
  $effect(() => {
    pestana;
    grabando = null;
    caja?.querySelector(".contenido")?.scrollTo(0, 0);
  });

  // Abrir al iniciar Windows: lo que diga el registro, no un ajuste guardado
  // (se puede apagar desde el Administrador de tareas).
  let inicioWin = $state(false);
  if (enTauri && esWindows) llamar("inicio_windows").then((v) => (inicioWin = v)).catch(() => {});
  async function ponerInicio(v) {
    if (!enTauri) return;
    try {
      inicioWin = await llamar("poner_inicio_windows", { activar: v });
      if (inicioWin !== v) avisar("err", t("err.inicio"), "");
    } catch (e) {
      avisar("err", t("err.inicio"), String(e));
    }
  }

  let nRespaldo = $state(0);
  if (esWindows) respaldadas().then((n) => (nRespaldo = n)).catch(() => {});
  function desbloquear(v) {
    ajustes.desbloqueadas = v;
    if (v) avisar("warn", t("aviso.desbloqueadas"), t("aviso.desbloqueadasTexto"));
    else avisar("ok", t("ok.bloqueadas"), t("ok.bloqueadasTexto"));
  }
  async function restaurar() {
    const r = await restaurarSistema();
    nRespaldo = await respaldadas().catch(() => 0);
    if (r && r.cambiadas) avisar("ok", t("ok.restauradas"), r.reiniciar ? t("aviso.reiniciarTexto") : "");
  }

  const estadoAct = $derived(
    { buscando: t("act.buscando"), alDia: t("act.alDia"), error: t("act.sinRespuesta"), firma: t("act.firma") }[nueva.estado] ??
      (nueva.version ? t(nueva.estado === "lista" || nueva.estado === "programada" ? "act.lista" : "act.hay", { v: nueva.version }) : t("aj.actHint")),
  );
  const pendiente = $derived(["disponible", "bajando", "lista", "programada"].includes(nueva.estado));
  function verAviso() {
    nueva.visible = true;
    caja.close();
  }

  // ---- textos de muestra ----
  let borrador = $state(null);
  function guardarMuestras() {
    if (borrador !== null) ajustes.muestras = [...new Set(borrador.split(/\r?\n/).map((x) => x.trim()).filter(Boolean))];
    borrador = null;
  }

  // ---- bridge ----
  let guardado = $state(false);
  async function guardarScript() {
    try {
      if (await llamar("adobe_script")) guardado = true;
    } catch (e) {
      avisar("err", t("err.una"), String(e));
    }
  }

  // ---- atajos ----
  let grabando = $state(null);
  const FLECHAS = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓" };
  const bonita = (k) => (k === "Space" ? t("atajos.espacio") : FLECHAS[k] ?? k);
  const atajos = $derived([
    { grupo: t("atajos.g.app") },
    { id: "ajustes", que: t("atajos.ajustes") },
    { id: "buscar", que: t("atajos.buscar") },
    { id: "instalar", que: t("home.instalar") },
    { id: "nuevaColeccion", que: t("col.nueva") },
    { grupo: t("atajos.g.ir") },
    { id: "inicio", que: t("nav.home") },
    { id: "biblioteca", que: t("nav.library") },
    { id: "explorar", que: t("nav.explore") },
    { id: "colecciones", que: t("nav.collections") },
    { id: "carpetas", que: t("nav.folders") },
    { id: "volver", que: t("atajos.volver") },
    { grupo: t("atajos.g.lista") },
    { id: "filtros", que: t("atajos.filtros") },
    { id: "vista", que: t("atajos.vista") },
    { id: "todas", que: t("atajos.todas") },
    { id: "alternar", que: t("atajos.alternar") },
    { id: "favorita", que: t("atajos.favorita") },
    { id: "comparar", que: t("atajos.comparar") },
    { fijo: t("atajos.dobleClic"), que: t("atajos.doble") },
    { fijo: "Esc", que: t("atajos.esc") },
  ]);
  const cambiados = $derived(JSON.stringify(ajustes.atajos) !== JSON.stringify(ATAJOS));
  function tecla(e) {
    if (!grabando) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") return (grabando = null);
    const c = comboDe(e);
    if (!c) return;
    const choca = Object.keys(ajustes.atajos).find((k) => k !== grabando && ajustes.atajos[k] === c);
    const antes = ajustes.atajos[grabando];
    ajustes.atajos = { ...ajustes.atajos, [grabando]: c, ...(choca ? { [choca]: antes } : {}) };
    grabando = null;
    avisar("ok", t("ok.atajo", { c: c.split("+").map(bonita).join("+") }), choca ? t("ok.atajoCambio") : "");
  }
  function moverPestana(e, i) {
    const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    pestana = PESTANAS[(i + paso + PESTANAS.length) % PESTANAS.length][0];
    document.getElementById("aj-" + pestana)?.focus();
  }
</script>

<svelte:window onkeydowncapture={tecla} />

{#snippet texto(titulo, pista)}<div class="txt"><b>{titulo}</b>{#if pista}<span>{pista}</span>{/if}</div>{/snippet}
{#snippet opciones(titulo, pista, valor, elegir, lista)}
  <div class="fila">{@render texto(titulo, pista)}<Segmentado etiqueta={titulo} opciones={lista.map(([v, etiqueta]) => ({ valor: v, etiqueta }))} {valor} onelegir={elegir} /></div>
{/snippet}
{#snippet llave(titulo, pista, valor, poner, disabled = false)}
  <div class="fila" class:apagada={disabled}>{@render texto(titulo, pista)}<Interruptor activa={valor} titulo={titulo} {disabled} onclick={() => poner(!valor)} /></div>
{/snippet}
{#snippet enlace(titulo, pista, cual, nombre)}
  <div class="fila">{@render texto(titulo, pista)}<button type="button" class="btn" onclick={() => onweb(cual)}><Icono n="open_in_new" />{nombre}</button></div>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={caja} aria-labelledby="aj-titulo" onclose={oncerrar} oncancel={(e) => grabando && e.preventDefault()} onpointerdown={(e) => e.target === caja && caja.close()}>
  <div class="marco">
    <div class="lado">
      <h2>{t("nav.settings")}</h2>
      <div role="tablist" aria-orientation="vertical" aria-label={t("nav.settings")}>
        {#each PESTANAS as [id, icono], i (id)}
          <button type="button" role="tab" id="aj-{id}" aria-selected={pestana === id} aria-controls="aj-panel" tabindex={pestana === id ? 0 : -1} onclick={() => (pestana = id)} onkeydown={(e) => moverPestana(e, i)}><Icono n={icono} /><span>{t("aj.p." + id)}</span></button>
        {/each}
      </div>
    </div>

    <div class="cuerpo">
      <header><h1 id="aj-titulo">{t("aj.p." + pestana)}</h1><button type="button" class="cerrar" title={t("close")} aria-label={t("close")} onclick={() => caja.close()}><Icono n="close" /></button></header>
      <div class="contenido" role="tabpanel" id="aj-panel" aria-labelledby="aj-{pestana}">
        {#if pestana === "aspecto"}
          {@render opciones(t("aj.tema"), t("aj.temaPista"), ajustes.tema, ponerTema, [[null, t("aj.temaSistema")], ["light", t("aj.claro")], ["dark", t("aj.oscuro")]])}
          {#if hayAcentoSistema()}{@render llave(t("aj.corSistema"), t("aj.corSistemaPista"), ajustes.corSistema, (v) => (ajustes.corSistema = v))}{/if}
          <div class="fila" class:apagada={ajustes.corSistema && hayAcentoSistema()}>
            {@render texto(t("aj.destaque"), t("aj.destaquePista"))}
            <div class="colores" role="radiogroup" aria-label={t("aj.destaque")}>
              {#each Object.entries(ACENTOS) as [nombre, c] (nombre)}<button type="button" role="radio" aria-checked={ajustes.destaque === nombre} aria-label={t("color." + nombre)} title={t("color." + nombre)} style:background={c} onclick={() => ((ajustes.destaque = nombre), (ajustes.corSistema = false))}></button>{/each}
            </div>
          </div>
          {@render llave(t("aj.tchan"), t("aj.tchanPista"), ajustes.tchan, (v) => (ajustes.tchan = v))}
          {@render opciones(t("ui.scale"), t("ui.scaleHint"), ajustes.escala, (v) => (ajustes.escala = v), [90, 100, 110, 125, 150].map((v) => [v, v + "%"]))}
          {@render opciones(t("aj.navegacion"), t("aj.navegacionPista"), ajustes.navegacion, (v) => (ajustes.navegacion = v), [["superior", t("aj.superior")], ["lateral", t("aj.lateral")]])}
          {@render opciones(t("aj.idioma"), "", ajustes.idioma, ponerIdioma, [["pt-BR", "Português"], ["en", "English"], ["es", "Español"]])}
          <div class="fila columna">
            {@render texto(t("aj.asi"))}
            <div class="asi" inert>
              <TarjetaViva color="rosa" titulo={t("nav.favorites")} icono="favorite" />
              <TarjetaViva color="violeta" titulo={t("nav.system")} icono="lock" />
              <TarjetaViva color="ambar" titulo={t("filter.duplicada")} icono="content_copy" />
              <TarjetaViva color="verde" titulo={t("sec.recientes")} icono="schedule" />
            </div>
          </div>
        {:else if pestana === "comportamiento"}
          <div class="fila">
            {@render texto(t("aj.abrir"), t("aj.abrirHint"))}
            <select class="elegir" aria-label={t("aj.abrir")} bind:value={ajustes.primeraPantalla}>
              {#each Object.entries(PANTALLAS) as [id, clave] (id)}<option value={id}>{t(clave)}</option>{/each}
              {#if ajustes.carpetaPrincipal}<option value="carpeta">{t("mainFolder")}</option>{/if}
            </select>
          </div>
          {#if esWindows}
            {@render opciones(t("aj.cerrar"), t("aj.cerrarHint"), ajustes.alCerrar, (v) => (ajustes.alCerrar = v), [["bandeja", t("aj.bandeja")], ["salir", t("aj.salir")]])}
            {@render llave(t("aj.inicio"), t("aj.inicioHint"), inicioWin, ponerInicio)}
            {@render llave(t("aj.oculto"), t("aj.ocultoPista"), ajustes.inicioOculto, (v) => (ajustes.inicioOculto = v), !inicioWin)}
          {/if}
          {@render llave(t("aj.desactivarSalir"), t("aj.desactivarSalirHint"), ajustes.desactivarAlSalir, (v) => (ajustes.desactivarAlSalir = v))}
        {:else if pestana === "sistema"}
          {@render opciones(t("aj.ver"), t("aj.verHint"), ajustes.verBloqueadas, (v) => (ajustes.verBloqueadas = v), [[false, t("aj.ocultas")], [true, t("aj.visibles")]])}
          {#if esWindows}{@render llave(t("aj.desbloquearTitulo"), t("aj.sistemaHint"), ajustes.desbloqueadas, desbloquear)}{/if}
          {#if nRespaldo > 0}<div class="fila">{@render texto(t("aj.restaurar"), t("aj.restaurarHint", { n: nRespaldo }))}<button type="button" class="btn" disabled={fuentes.ocupado} onclick={restaurar}><Icono n="restart_alt" />{t("aj.restaurarBoton")}</button></div>{/if}
        {:else if pestana === "carpetas"}
          <div class="fila">{@render texto(t("mainFolder"), ajustes.carpetaPrincipal || t("mainFolderHint"))}<button type="button" class="btn" onclick={onelegirCarpeta}>{t(ajustes.carpetaPrincipal ? "aj.cambiar" : "chooseFolder")}</button></div>
          <div class="fila">{@render texto(t("org.importDest"), t("org.importHelp"))}</div>
          <div class="fila">{@render texto(t("grupo.carpetas"), t("car.vacioTexto"))}<button type="button" class="btn principal" onclick={onanadirCarpeta}><Icono n="create_new_folder" />{t("nav.add")}</button></div>
          {#each carpetas as c (c.ruta)}<div class="fila">{@render texto(c.ruta, c.ruta === ajustes.carpetaPrincipal ? t("aj.esPrincipal") : "")}<button type="button" class="btn" onclick={() => onquitarCarpeta(c.ruta)}>{t("car.parar")}</button></div>{/each}
        {:else if pestana === "exhibicion"}
          <div class="fila">{@render texto(t("aj.tamano"), t("aj.tamanoPista"))}<label class="campo-texto deslizar"><input type="range" min="10" max="96" bind:value={ajustes.tamano} aria-label={t("aj.tamano")} /><b class="num">{ajustes.tamano}</b></label></div>
          {@render opciones(t("org.scroll"), "", ajustes.velocidad, (v) => (ajustes.velocidad = v), [[0.5, t("org.slow")], [1, t("org.normal")], [2, t("org.fast")]])}
          {@render llave(t("org.group"), t("aj.agruparPista"), ajustes.agrupar, (v) => (ajustes.agrupar = v))}
          {#if ajustes.grupos.length}<div class="fila">{@render texto(t("aj.grupos"), t("aj.gruposPista"))}<button type="button" class="btn" onclick={() => (ajustes.grupos = [])}>{t("aj.gruposBoton")}</button></div>{/if}
          <div class="fila columna">
            <label for="aj-muestras" class="txt"><b>{t("aj.muestras")}</b><span>{t("aj.muestrasPista")}</span></label>
            <textarea id="aj-muestras" rows="5" value={borrador ?? muestrasActuales().join("\n")} oninput={(e) => (borrador = e.currentTarget.value)} onblur={guardarMuestras}></textarea>
          </div>
          <h2>{t("org.tags")}</h2>
          {@render llave(t("aj.tagsArchivo"), t("org.systemTags"), ajustes.tagsSistema, (v) => (ajustes.tagsSistema = v))}
          {@render llave(t("org.googleTags"), t("org.communityTags"), ajustes.tagsPublicos, (v) => (ajustes.tagsPublicos = v))}
        {:else if pestana === "colecciones"}
          <div class="fila">{@render texto(t("org.import"), t("imp.texto"))}<button type="button" class="btn" onclick={importarColecciones}><Icono n="file_open" />{t("imp.boton")}</button></div>
          <div class="fila">{@render texto(t("aj.exportar"), t("aj.exportarPista"))}<div class="varios"><button type="button" class="btn" disabled={!biblioteca.colecciones.length} onclick={() => exportarColecciones(false)}>JSON</button><button type="button" class="btn" disabled={!biblioteca.colecciones.length} onclick={() => exportarColecciones(true)}>ZIP</button></div></div>
          <h2>{t("org.sync")}</h2>
          <div class="fila">
            {@render texto(sync.carpeta || t("aj.syncSin"), t("org.syncHint"))}
            <div class="varios">
              {#if sync.carpeta}<button type="button" class="btn" disabled={sync.ocupado} onclick={() => configurar("off")}>{t("org.disconnect")}</button><button type="button" class="btn principal" disabled={sync.ocupado} onclick={sincronizar}><Icono n="sync" />{t("org.syncNow")}</button>
              {:else}<button type="button" class="btn" disabled={sync.ocupado} onclick={() => configurar("pick")}>{t("org.pick")}</button>{/if}
            </div>
          </div>
          {#if sync.carpeta}<div class="fila">{@render texto(t("aj.syncOtra"))}<button type="button" class="btn" disabled={sync.ocupado} onclick={() => configurar("pick")}>{t("aj.cambiar")}</button></div>{/if}
          {#if sync.error}<p class="nota" role="alert"><Icono n="error" />{sync.error}</p>{/if}
        {:else if pestana === "bridge"}
          <section class="viva" style:background="var(--vivo-verde)" style:color="var(--vivo-verde-ink)">
            <span class="fantasma" aria-hidden="true"><Icono n={ajustes.adobe && adobe.connected ? "link" : "link_off"} tam={170} /></span>
            <span>{t("org.experimental")}</span>
            <h2 role="status">{t(!ajustes.adobe ? "aj.bridgeApagado" : adobe.connected ? "org.adobeReady" : "org.adobeWait")}</h2>
            <p>{t("org.adobeHint")}</p>
          </section>
          {@render llave(t("org.adobeOpen"), "", ajustes.adobe, (v) => (ajustes.adobe = v))}
          {@render llave(t("org.adobeClose"), "", ajustes.adobeCerrar, (v) => (ajustes.adobeCerrar = v), !ajustes.adobe)}
          <div class="fila">{@render texto(t("aj.complemento"), t("org.adobeInstall"))}<button type="button" class="btn principal" onclick={guardarScript}><Icono n={guardado ? "check" : "download"} />{t(guardado ? "aj.complementoHecho" : "aj.complementoBoton")}</button></div>
          {#if ajustes.adobe && adobe.error}<p class="nota" role="alert"><Icono n="error" />{adobe.error}</p>{/if}
        {:else if pestana === "atajos"}
          {#each atajos as a (a.id ?? a.grupo ?? a.que)}
            {#if a.grupo}<h2>{a.grupo}</h2>{:else}<div class="fila">
              {@render texto(a.que, a.id ? "" : t("atajos.fijo"))}
              {#if a.id}
                <button type="button" class="teclas" class:grabando={grabando === a.id} title={t("atajos.cambiar")} aria-label={a.que + ": " + ajustes.atajos[a.id].split("+").map(bonita).join("+") + ". " + t("atajos.cambiar")} onclick={() => (grabando = grabando === a.id ? null : a.id)}>
                  {#if grabando === a.id}{t("atajos.pulsa")}{:else}{#each ajustes.atajos[a.id].split("+") as k (k)}<kbd>{bonita(k)}</kbd>{/each}{/if}
                </button>
              {:else}<span class="teclas"><kbd>{a.fijo}</kbd></span>{/if}
            </div>{/if}
          {/each}
          <div class="fila">{@render texto("", t("atajos.hint"))}{#if cambiados}<button type="button" class="btn" onclick={() => ((ajustes.atajos = { ...ATAJOS }), (grabando = null), avisar("ok", t("ok.atajosRestaurados")))}>{t("atajos.reset")}</button>{/if}</div>
        {:else}
          <section class="viva principal" style:background="var(--vivo-violeta)" style:color="var(--vivo-violeta-ink)" style:--fondo="var(--vivo-violeta)" style:--tinta="var(--vivo-violeta-ink)">
            <span class="fantasma letras" style:color="var(--vivo-violeta-ghost)" aria-hidden="true">Aa</span>
            <div class="nombre"><img src="/icon.svg" width="64" height="64" alt="" draggable="false" /><div><h2>Font Time</h2><b class="num">{version} · {esWindows ? "Windows" : plataforma === "macos" ? "macOS" : "Ubuntu"}</b></div></div>
            <p>{t("tagline")}</p>
            <div class="varios"><button type="button" class="btn principal" onclick={() => onweb("sitio")}><Icono n="open_in_new" />{t("acerca.abrir")}</button><button type="button" class="btn" onclick={() => onweb("repo")}>{t("acerca.codigo")}</button></div>
          </section>
          <section class="viva apoyo" style:background="var(--vivo-rosa)" style:color="var(--vivo-rosa-ink)" style:--fondo="var(--vivo-rosa)" style:--tinta="var(--vivo-rosa-ink)">
            <span class="fantasma" style:color="var(--vivo-rosa-ghost)" aria-hidden="true"><Icono n="favorite" tam={190} /></span>
            <div><h2>{t("apoyo.titulo")}</h2><p>{t("apoyo.texto")}</p></div>
            <button type="button" class="btn principal" onclick={() => onweb("apoyar")}><Icono n="open_in_new" />{t("apoyo.boton")}</button>
          </section>
          {#if actualizadorDisponible}
            <h2>{t("aj.act")}</h2>
            {@render opciones(t("aj.frecuencia"), t("aj.frecuenciaPista"), ajustes.actFrecuencia, (v) => (ajustes.actFrecuencia = v), FRECUENCIAS.map((f) => [f, t("aj.f." + f)]))}
            {@render llave(t("aj.bajar"), t("aj.bajarPista"), ajustes.actBajar, (v) => (ajustes.actBajar = v))}
            {@render llave(t("aj.alSalir"), t("aj.alSalirPista"), ajustes.actAlSalir, (v) => (ajustes.actAlSalir = v))}
            <div class="fila">
              <div role="status">{@render texto(t("aj.version", { v: version }), estadoAct)}</div>
              {#if pendiente}<button type="button" class="btn" onclick={verAviso}>{t("act.verAviso")}</button>
              {:else}<button type="button" class="btn" disabled={nueva.estado === "buscando" || !enTauri} onclick={() => buscarApp(true)}><Icono n="sync" />{t("act.buscarAhora")}</button>{/if}
            </div>
          {/if}
          <h2>{t("acerca.proyecto")}</h2>
          <div class="fila">{@render texto(t("nov.titulo"), t("acerca.novedadesPista"))}<button type="button" class="btn" onclick={onnovedades}>{t("acerca.verNovedades")}</button></div>
          {@render enlace(t("acerca.todas"), t("acerca.versionesPista"), "novedades", t("act.novedades"))}
          {@render enlace(t("acerca.fallo"), t("acerca.falloPista"), "fallo", t("acerca.abrirFallo"))}
          <div class="fila">{@render texto(t("acerca.original"), t("acerca.originalTexto"))}<div class="varios"><button type="button" class="btn" onclick={() => onweb("original")}><Icono n="open_in_new" />{t("acerca.verOriginal")}</button><button type="button" class="btn" onclick={() => onweb("licencia")}>{t("acerca.licencia")}</button></div></div>
          {@render enlace(t("acerca.terceros"), t("acerca.tercerosPista"), "terceros", t("acerca.verAvisos"))}
        {/if}
      </div>
    </div>
  </div>
</dialog>

<style>
  dialog { width: min(1000px, calc(100% - 48px)); height: min(820px, calc(100% - 48px)); max-width: none; max-height: none; padding: 0; border: 1px solid var(--line); border-radius: 36px; background: var(--card); color: var(--ink); overflow: hidden; }
  dialog[open] { animation: tf-up 0.2s ease-out; }
  dialog::backdrop { background: var(--velo); }
  .marco { height: 100%; display: grid; grid-template-columns: 236px minmax(0, 1fr); }
  .lado { min-height: 0; padding: 30px 16px; overflow-y: auto; border-right: 1px solid var(--line); background: var(--surface); }
  .lado h2 { margin: 0 12px 16px; font-size: 26px; font-weight: 800; }
  .lado button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 42px; margin-bottom: 3px; padding: 0 14px; border: 0; border-radius: 21px; background: transparent; color: var(--ink2); font: 500 var(--fs-body) var(--sans); text-align: left; }
  .lado button:hover { background: var(--hov); color: var(--ink); }
  .lado button[aria-selected="true"] { background: var(--primary); color: var(--on-primary); font-weight: 600; }
  .cuerpo { min-width: 0; min-height: 0; display: flex; flex-direction: column; container-type: inline-size; }
  header { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 26px 28px 10px 32px; }
  h1 { margin: 0; font-size: 26px; font-weight: 800; }
  .cerrar { width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; }
  .cerrar:hover { background: var(--hov); }
  .contenido { flex: 1; min-height: 0; padding: 0 32px 32px; overflow-y: auto; }
  .contenido > h2 { margin: 30px 0 4px; font-size: 20px; font-weight: 800; }
  .fila { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px 24px; padding: 16px 0; }
  .fila + .fila { border-top: 1px solid var(--line); }
  .fila > :global(.txt) { flex: 1 1 220px; }
  .columna { flex-direction: column; align-items: stretch; flex-wrap: nowrap; }
  .columna > :global(.txt) { flex: none; }
  .txt { min-width: 0; }
  .txt b, .txt span { display: block; overflow-wrap: anywhere; }
  .txt b { font-weight: 600; }
  .txt span { margin-top: 3px; color: var(--ink2); font-size: var(--fs-small); line-height: 1.45; }
  .apagada .txt { opacity: 0.6; }
  .colores { display: flex; gap: 10px; padding: 4px; }
  .colores button { width: 34px; height: 34px; padding: 0; border: 0; border-radius: 50%; }
  .colores button[aria-checked="true"] { box-shadow: 0 0 0 3px var(--card), 0 0 0 5px var(--ink); }
  .apagada .colores button { opacity: 0.55; box-shadow: none; }
  .asi { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 100px; gap: 10px; }
  .asi :global(.viva) { padding: 16px; border-radius: 24px; }
  .asi :global(.titulo) { font-size: 16px; }
  .asi :global(.fantasma) { right: -6px; bottom: -14px; }
  .asi :global(.fantasma svg) { width: 74px; height: 74px; }
  .varios { display: flex; flex-wrap: wrap; gap: 8px; }
  .deslizar input { width: 140px; flex: none; }
  .deslizar b { min-width: 20px; color: var(--ink); }
  textarea { width: 100%; padding: 14px 18px; border: 1px solid var(--line2); border-radius: 20px; background: var(--surface); line-height: 1.6; resize: vertical; }
  textarea:focus { outline: 0; border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
  .nota { display: flex; gap: 12px; margin: 8px 0; padding: 14px 16px; border-radius: 18px; background: var(--track); font-size: var(--fs-small); }
  .viva { position: relative; overflow: hidden; margin: 6px 0 12px; padding: 26px 28px; border-radius: 30px; }
  .viva > :not(.fantasma) { position: relative; }
  .viva > span:not(.fantasma) { font-weight: 600; }
  .viva h2 { margin: 6px 0 8px; font-size: 30px; font-weight: 800; }
  .viva p { max-width: 46ch; margin: 0; line-height: 1.5; }
  .viva .varios { margin-top: 20px; }
  .viva .btn { color: var(--tinta); box-shadow: inset 0 0 0 1px var(--tinta); }
  .viva .btn.principal { background: var(--tinta); color: var(--fondo); }
  .viva .btn:focus-visible { outline-color: var(--tinta); }
  .fantasma { position: absolute; right: 4px; bottom: -30px; color: var(--vivo-verde-ghost); pointer-events: none; }
  .apoyo { display: flex; align-items: center; flex-wrap: wrap; gap: 16px 24px; padding: 22px 28px; }
  .apoyo div { flex: 1 1 300px; }
  .apoyo h2 { margin: 0 0 6px; font-size: 24px; }
  .apoyo .fantasma { right: -26px; bottom: -70px; }
  .nombre { display: flex; align-items: center; gap: 18px; margin-bottom: 16px; }
  .nombre img { flex: none; border-radius: 16px; }
  .viva .nombre h2 { margin: 0 0 4px; font-size: 38px; line-height: 1; }
  .nombre b { font-weight: 600; }
  .letras { right: 14px; bottom: -34px; font: 800 210px/1 var(--titulos); letter-spacing: -0.06em; }
  .elegir { min-width: 200px; height: 44px; padding: 0 16px; border: 1px solid var(--line2); border-radius: 22px; background: var(--card); color: var(--ink); font: 500 var(--fs-body) var(--sans); }
  .teclas { display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 4px; border: 0; border-radius: 20px; background: transparent; font: 600 var(--fs-body) var(--sans); }
  button.teclas:hover { background: var(--hov); }
  .teclas.grabando, .teclas.grabando:hover { padding: 0 18px; background: var(--primary-container); box-shadow: 0 0 0 2px var(--primary); }
  kbd { min-width: 34px; padding: 6px 12px; border: 1px solid var(--line2); border-radius: 10px; background: var(--track); font: 600 var(--fs-small)/1.3 var(--sans); text-align: center; }
  @media (max-width: 860px) { .marco { grid-template-columns: 74px minmax(0, 1fr); } .lado h2, .lado button span { display: none; } .lado button { justify-content: center; padding: 0; } }
</style>
