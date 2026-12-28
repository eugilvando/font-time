<script>
  // Una familia: portada, estilos, cascada, mapa de glifos, ejes, licencia y archivos.
  import { traducirError } from "../lib/errores.svelte.js";
  import { ajustes, esWindows } from "../lib/ajustes.svelte.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import Icono from "../componentes/Icono.svelte";
  import Portada from "../componentes/Portada.svelte";
  import Interruptor from "../componentes/Interruptor.svelte";
  import Corazon from "../componentes/Corazon.svelte";
  import Organizacion from "../componentes/Organizacion.svelte";
  import { etiquetasDe } from "../lib/organizacion.svelte.js";
  import { adobe, mantener } from "../lib/adobe.svelte.js";
  import Glifos from "./Glifos.svelte";
  import Ejes from "./Ejes.svelte";
  import { estiloDe, mostrarEnExplorador, llamar } from "../lib/fuentes.svelte.js";
  import { pintarCategoria } from "../lib/colores.js";
  import { letraDe } from "../lib/escrituras.js";
  import { t } from "../lib/i18n.svelte.js";

  let { f, inicial, muestra, fav, bloqueada, motivo, volver, onvolver, onalternar, onestilo, onfav } = $props();

  let tab = $state("styles");
  const id = $props.id();
  let elegida = $derived(Math.max(0, f.estilos.findIndex((s) => s.nombre === inicial?.nombre && s.peso === inicial?.peso && s.cursiva === inicial?.cursiva)));
  const estilo = $derived(f.estilos[elegida] || f.estilos[0]);
  const e = $derived(estiloDe(f, estilo));
  const variable = $derived(f.estilos.some((s) => s.propiedades?.variable));
  const tabs = $derived(["styles", "waterfall", "glyphs", ...(variable ? ["axes"] : []), "licenses", "details"]);
  const compacta = $derived(tab === "glyphs" || tab === "axes");

  let licencia = $state(null), fallo = $state("");
  $effect(() => {
    let vivo = true;
    licencia = null;
    fallo = "";
    if (estilo && !f.error) llamar("licencia_fuente", { fuente: fuenteDe(estilo) }).then((v) => vivo && (licencia = v)).catch((err) => vivo && (fallo = traducirError(String(err))));
    return () => (vivo = false);
  });
  const fuenteDe = (s) => ({ ...$state.snapshot(s), familia: f.nombre });
  const nombreLicencia = $derived.by(() => {
    if (!licencia) return "—";
    const todo = licencia.terms + " " + licencia.url;
    if (/open font licen|\bOFL\b|scripts\.sil\.org/i.test(todo)) return "SIL Open Font";
    if (/apache/i.test(todo)) return "Apache";
    if (/ubuntu font/i.test(todo)) return "Ubuntu Font";
    return t(licencia.terms || licencia.url ? "fam.licPropia" : "fam.licSin");
  });
  const abrirLicencia = () => llamar("abrir_licencia", { fuente: fuenteDe(estilo) }).catch((err) => avisar("err", t("err.una"), String(err)));
  const esWeb = (u) => /^https?:\/\/\S+$/i.test(u?.trim() ?? "");

  function moverTab(ev, i) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) return;
    ev.preventDefault();
    const n = ev.key === "Home" ? 0 : ev.key === "End" ? tabs.length - 1 : (i + (ev.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tab = tabs[n];
    document.getElementById(id + "-" + tab)?.focus();
  }
  const otros = $derived(f.categoria === "otros");
  const carpetaDe = (ruta) => ruta.replace(/[\\/][^\\/]*$/, "");
  // Al activar se usa una copia en la carpeta «activas» de la app: interesa la de verdad.
  const original = $derived(f.archivos.find((a) => !/fonttime[\\/]activas[\\/]/i.test(a)) ?? f.archivo ?? "");
  const activos = $derived(f.estilos.filter((s) => s.activa).length);
  const rango = (clave) => {
    const v = f.estilos.map((s) => (clave === "peso" ? s.peso : s.propiedades?.[clave])).filter(Number.isFinite);
    if (!v.length) return "—";
    const [a, b] = [Math.min(...v), Math.max(...v)];
    return a === b ? String(a) : t("filter.rango", { a, b });
  };
  const etiquetas = $derived([...etiquetasDe(f).sistema.slice(0, 1), ...etiquetasDe(f).personal].slice(0, 6));
  const datos = $derived([
    [t("fam.origen"), t("origen." + f.origen)],
    [t("fam.licencia"), nombreLicencia],
    [t("filter.peso"), rango("peso")],
    [t("filter.contraste"), rango("contraste")],
    [t("fam.archivos"), f.archivos.length.toLocaleString(ajustes.idioma)],
  ]);
  const juegos = $derived(
    otros
      ? [{ titulo: t("muestra.titulo"), chars: muestra }, { titulo: t("numeros.solo"), chars: "0123456789" }]
      : [
          { titulo: t("mayusculas"), chars: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ" },
          { titulo: t("minusculas"), chars: "abcdefghijklmnñopqrstuvwxyz" },
          { titulo: t("numeros"), chars: "0123456789 ¿?¡!@#€%&()«»" },
        ],
  );
</script>

{#snippet archivo(ruta)}
  <button type="button" class="archivo" title={t(esWindows ? "ruta.mostrar" : "ruta.mostrarOtro")} onclick={() => mostrarEnExplorador(ruta)}><span>{ruta}</span><Icono n="folder_open" /></button>
{/snippet}

<div class="esp">
  <button type="button" class="volver" onclick={onvolver}><Icono n="arrow_back" />{volver}</button>

  {#if compacta}
    <div class="encabezado"><div><h1>{t("sheet." + tab)}</h1><p>{f.nombre}{estilo ? " · " + estilo.nombre : ""}</p></div></div>
  {:else}
    <div class="arriba">
      <Portada
        color="violeta"
        sobre={[t("cat." + f.categoria), f.estilos.length + " " + t(f.estilos.length === 1 ? "estilo" : "estilos"), variable && t("fam.variable")].filter(Boolean).join(" · ")}
        titulo={f.nombre}
        texto={t(f.activa ? (activos < f.estilos.length ? "fam.enParte" : "fam.enActiva") : "fam.enInactiva", { c: carpetaDe(original), n: activos })}
        letra={{ texto: letraDe(f.nombre, f.categoria, f.escritura), familia: e.familia, peso: e.peso, cursiva: e.cursiva }}
      >
        {#if bloqueada}<span class="btn principal fijo" title={motivo}><Icono n="lock" />{t(f.activa ? "alwaysOn" : "fam.bloqueada")}</span>
        {:else}<button type="button" class="btn principal" onclick={onalternar}>{t(f.activa ? "sheet.deactivateFamily" : "sheet.activateFamily")}</button>{/if}
        <button type="button" class="btn" aria-pressed={fav} onclick={onfav}><Corazon lleno={fav} tam={18} />{t(fav ? "fav.es" : "fam.favoritar")}</button>
      </Portada>
      <section class="ficha">
        <h2>{t("sheet.details")}</h2>
        <dl>{#each datos as [k, v] (k)}<dt>{k}</dt><dd>{v}</dd>{/each}</dl>
        <div class="etiquetas">{#each etiquetas as x (x)}<span class:cat={x === t("cat." + f.categoria)} style={x === t("cat." + f.categoria) ? pintarCategoria(f.categoria) : undefined}>{x}</span>{/each}</div>
      </section>
    </div>
  {/if}

  <div class="barra">
    <div class="tabs" role="tablist" aria-label={f.nombre}>
      {#each tabs as nombre, i (nombre)}
        <button type="button" class="btn chip" role="tab" id="{id}-{nombre}" aria-selected={tab === nombre} aria-controls="{id}-panel" tabindex={tab === nombre ? 0 : -1} onclick={() => (tab = nombre)} onkeydown={(ev) => moverTab(ev, i)}>{t("sheet." + nombre)}</button>
      {/each}
    </div>
    {#if f.estilos.length > 1 && tab !== "styles"}
      <label class="elegir"><span>{t("fam.estilo")}</span><select bind:value={elegida}>{#each f.estilos as s, i (i)}<option value={i}>{s.nombre}</option>{/each}</select></label>
    {/if}
  </div>

  <div class="contenido" role="tabpanel" id="{id}-panel" aria-labelledby="{id}-{tab}">
    {#if tab === "styles"}
      <div class="hoja">
        {#each f.estilos as s (s.nombre + s.peso + s.cursiva)}
          {@const es = estiloDe(f, s)}
          <div class="estilo">
            <div><b>{s.nombre}</b><span>{t("filter.peso")} {s.peso}</span></div>
            <span class="linea" class:off={!s.activa} style:font-family={es.familia} style:font-weight={es.peso} style:font-style={es.cursiva ? "italic" : "normal"}>{muestra}</span>
            <Interruptor activa={s.activa} bloqueada={!s.editable} titulo={s.editable ? t(s.activa ? "deactivate" : "activate") + " · " + s.nombre : t("org.styleLock")} onclick={() => onestilo(s)} />
          </div>
        {/each}
      </div>
    {:else if tab === "waterfall"}
      <div class="hoja cascada">
        {#each [12, 18, 24, 36, 48, 72] as n (n)}<div class="paso"><span class="num">{n}</span><span class="linea" style:font-family={e.familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"} style:font-size="{n}px">{muestra}</span></div>{/each}
      </div>
      <div class="juegos">
        {#each juegos as j (j.titulo)}<section class="ficha"><h3>{j.titulo}</h3><span class="chars" style:font-family={e.familia} style:font-weight={e.peso} style:font-style={e.cursiva ? "italic" : "normal"}>{j.chars}</span></section>{/each}
      </div>
    {:else if tab === "glyphs"}
      <Glifos {f} {estilo} />
    {:else if tab === "axes"}
      <Ejes f={{ ...f, archivo: estilo?.archivo ?? f.archivo }} {muestra} estilo={e} />
    {:else if tab === "licenses"}
      <section class="ficha licencia">
        {#if fallo}<p role="status">{fallo}</p>
        {:else if licencia && (licencia.terms || licencia.url || licencia.copyright)}
          <h2>{nombreLicencia}</h2>
          {#if licencia.terms}<p>{licencia.terms}</p>{/if}
          {#if licencia.copyright}<p class="menor">{licencia.copyright}</p>{/if}
          {#if licencia.url}<p class="menor">{licencia.url}</p>{/if}
          {#if esWeb(licencia.url)}<button type="button" class="btn" onclick={abrirLicencia}><Icono n="open_in_new" />{t("fam.abrirLic")}</button>{/if}
        {:else if licencia || !estilo}<p>{t("sheet.noLicense")}</p>{/if}
      </section>
    {:else}
      <div class="dos">
        <Organizacion {f} />
        <div class="lado">
          <section class="ficha">
            <h2>{t("sheet.styleFiles")}</h2>
            {#if estilo}<p class="menor">{estilo.nombre} · {t("filter.peso")} {estilo.peso}. {t("fam.clicMostrar")}</p>{/if}
            {#each estilo?.fuentes?.length ? estilo.fuentes : estilo ? [estilo.archivo] : f.archivos as a (a)}{@render archivo(a)}{/each}
            {#if estilo?.identicos?.length}<h3>{t("filter.fileMatches")} · {estilo.identicos.length}</h3>{#each estilo.identicos as a (a)}{@render archivo(a)}{/each}{/if}
          </section>
          {#if ajustes.adobe && adobe.owned.includes(f.nombre)}
            <section class="ficha bridge"><div><b>{t("fam.bridge")}</b><span>{t("fam.bridgeTexto")}</span></div><button type="button" class="btn" onclick={() => mantener(f.nombre)}><Icono n="keep" />{t("org.pin")}</button></section>
          {/if}
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .esp { flex: 1; min-height: 0; overflow-y: auto; padding: 0 40px 60px; animation: tf-fade 0.2s ease-out; }
  .arriba { display: grid; grid-template-columns: minmax(0, 2fr) minmax(260px, 1fr); gap: 20px; }
  .arriba > :global(section) { min-height: 300px; }
  .fijo { cursor: default; }
  .ficha { padding: 26px 28px; border: 1px solid var(--line); border-radius: 36px; background: var(--card); }
  .ficha h2 { margin: 0 0 16px; font-size: 22px; font-weight: 800; }
  .ficha h3 { margin: 18px 0 10px; font: 600 var(--fs-body) var(--sans); letter-spacing: 0; }
  dl { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 11px 20px; margin: 0; }
  dt { color: var(--ink2); }
  dd { margin: 0; font-weight: 500; overflow-wrap: anywhere; }
  .etiquetas { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 18px; }
  .etiquetas span { padding: 4px 12px; border-radius: 999px; box-shadow: inset 0 0 0 1px var(--line); font: 600 var(--fs-meta)/1.4 var(--sans); }
  .etiquetas .cat { background: var(--cat); color: var(--cat-ink); box-shadow: none; }

  .barra { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin: 28px 0 20px; }
  .encabezado + .barra { margin-top: 0; }
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; }
  .tabs .chip[aria-selected="true"], .tabs .chip[aria-selected="true"]:hover { background: var(--ink); color: var(--surface); box-shadow: none; }
  .elegir { display: flex; align-items: center; gap: 10px; font-weight: 600; }
  select { height: 40px; max-width: 260px; padding: 0 14px; border: 1px solid var(--line2); border-radius: 20px; background: var(--card); color: var(--ink); font: 600 var(--fs-body) var(--sans); }

  .hoja { border: 1px solid var(--line); border-radius: 24px; background: var(--card); overflow: clip; }
  .estilo { display: grid; grid-template-columns: clamp(130px, 22%, 200px) minmax(0, 1fr) auto; align-items: center; gap: 24px; min-height: 76px; padding: 8px 24px; }
  .estilo + .estilo { border-top: 1px solid var(--line); }
  .estilo b, .estilo div span { display: block; }
  .estilo b { font-weight: 600; }
  .estilo div span { margin-top: 3px; color: var(--ink2); font-size: var(--fs-meta); }
  /* Recorta solo a lo ancho: los adornos de las caligráficas suben y bajan mucho. */
  .linea { min-width: 0; font-size: 30px; line-height: 1.38; white-space: nowrap; overflow-x: clip; overflow-y: visible; text-overflow: ellipsis; }
  .off { color: var(--ink2); }
  .cascada { padding: 8px 28px; }
  .paso { display: grid; grid-template-columns: 40px minmax(0, 1fr); align-items: baseline; gap: 16px; padding: 10px 0; }
  .paso + .paso { border-top: 1px solid var(--line); }
  .paso .num { color: var(--ink2); font-size: var(--fs-small); }
  /* La cascada no se corta: lo que no cabe pasa a la línea siguiente. */
  .paso .linea { white-space: normal; overflow: visible; overflow-wrap: anywhere; line-height: 1.3; }
  .juegos { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin-top: 20px; }
  .juegos h3 { margin-top: 0; color: var(--ink2); }
  .chars { font-size: 26px; line-height: 1.5; word-break: break-all; }

  .licencia p { margin: 0 0 14px; white-space: pre-wrap; overflow-wrap: anywhere; user-select: text; font-size: 15px; line-height: 1.55; }
  .licencia p:last-child { margin: 0; }
  .menor, .licencia .menor { margin: 0 0 14px; color: var(--ink2); font-size: var(--fs-small); }
  .dos { display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); align-items: start; gap: 20px; }
  .lado { display: grid; gap: 20px; min-width: 0; }
  .archivo { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 44px; margin-top: 8px; padding: 6px 16px 6px 20px; border: 1px solid var(--line); border-radius: 22px; background: transparent; font: 400 var(--fs-small) var(--sans); text-align: left; }
  .archivo span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .archivo:hover { background: var(--hov); }
  .bridge { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; }
  .bridge b, .bridge span { display: block; }
  .bridge div { flex: 1 1 200px; }
  .bridge div span { margin-top: 3px; color: var(--ink2); font-size: var(--fs-small); }
  @container (max-width: 860px) { .arriba { grid-template-columns: minmax(0, 1fr); } .arriba > :global(section) { min-height: 0; } }
  @container (max-width: 719px) { .esp { padding-inline: 20px; } }
</style>
