<script>
  import Icono from "../componentes/Icono.svelte";
  import { traducirError } from "../lib/errores.svelte.js";
  import { llamar, estiloDe } from "../lib/fuentes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { cargarSignos, nombreDe } from "../lib/nombres/nombres.js";
  import bloquesTxt from "../lib/Blocks.txt?raw";
  let { f, estilo } = $props();
  const bloques = bloquesTxt.split(/\r?\n/).flatMap(line => {
    const m = /^([0-9A-F]+)\.\.([0-9A-F]+); (.+)$/.exec(line);
    return m ? [{min:parseInt(m[1],16),max:parseInt(m[2],16),name:m[3]}] : [];
  });
  const traducciones = {"Basic Latin":"latin","Currency Symbols":"currency","Latin-1 Supplement":"latin1","Private Use Area":"private"};
  const titulo = name => name === "gid" ? t("gl.unencoded") : traducciones[name] ? t("gl."+traducciones[name]) : name;
  const hex = cp => "U+" + cp.toString(16).toUpperCase().padStart(4,"0");
  // El nombre en el idioma de la app; el del archivo («Atilde») queda debajo.
  let signos = $state.raw(null);
  $effect(() => {
    const idioma = ajustes.idioma;
    let vivo = true;
    cargarSignos(idioma).then((s) => vivo && (signos = s)).catch(() => {});
    return () => (vivo = false);
  });
  const nombreEn = (g) => (g.cps.length ? nombreDe(g.cps[0], signos, ajustes.idioma) : "");
  const llano = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const PAGE = 90;
  let buscar = $state(""), abierto = $state(""), pagina = $state(0);
  let elegido = $state.raw(null);
  let mapa = $state.raw(null), error = $state(""), trazos = $state.raw({});
  const fuente = $derived(estilo && {familia:f.nombre,archivo:estilo.archivo,nombre:estilo.nombre,peso:estilo.peso,cursiva:estilo.cursiva});
  const css = $derived(estilo && estiloDe(f,estilo));
  $effect(() => {
    const actual=fuente;
    let vivo=true;
    mapa=null; error=""; abierto=""; pagina=0; elegido=null;
    if (actual) llamar("mapa_glifos",{fuente:actual}).then(r => {if(vivo) mapa=r;}).catch(e => {if(vivo) error=traducirError(String(e));});
    return () => { vivo=false; };
  });
  const grupos = $derived.by(() => {
    if (!mapa) return [];
    const porId=mapa.nombres.map((nombre,id) => ({id,nombre,cps:[],bloque:"gid"}));
    let pos=0;
    for (const [cp,id] of mapa.codigos) {
      while(pos+1<bloques.length && cp>bloques[pos].max) pos++;
      const g=porId[id];
      if (!g) continue;
      if (!g.cps.length) g.bloque=cp>=bloques[pos].min && cp<=bloques[pos].max ? bloques[pos].name : "Unicode";
      g.cps.push(cp);
    }
    porId.sort((a,b)=>(a.cps[0]??Infinity)-(b.cps[0]??Infinity));
    const grupos=new Map();
    for(const glifo of porId) {
      if(!grupos.has(glifo.bloque)) grupos.set(glifo.bloque,[]);
      grupos.get(glifo.bloque).push(glifo);
    }
    return [...grupos];
  });
  const visibles = $derived.by(() => {
    const q=buscar.trim().toLowerCase(), ql=llano(q);
    if(!q) return grupos;
    return grupos.map(([b,gs]) => [b,titulo(b).toLowerCase().includes(q) || b.toLowerCase().includes(q) ? gs : gs.filter(g =>
      g.nombre.toLowerCase().includes(q) || (ql.length>1 && llano(nombreEn(g)).includes(ql)) || ("gid "+g.id)===q || g.cps.some(c => String.fromCodePoint(c).toLowerCase()===q || hex(c).toLowerCase().includes(q))) ]).filter(([,gs])=>gs.length);
  });
  // abierto: el bloque elegido, o "" para todos.
  const lista = $derived(abierto && visibles.some(([b]) => b===abierto) ? visibles.find(([b]) => b===abierto)[1] : visibles.flatMap(([,gs]) => gs));
  const paginas = $derived(Math.max(1,Math.ceil(lista.length/PAGE)));
  const visto = $derived(elegido ?? ventana[0]);
  // Los trazos se piden por página: el del elegido se guarda para cuando se pasa de página.
  let trazoElegido = $state.raw(null);
  const trazo = $derived(visto && (trazos[visto.id] ?? (visto===elegido ? trazoElegido : null)));
  const ventana = $derived(lista.slice(pagina*PAGE,(pagina+1)*PAGE));
  $effect(() => {
    const target=fuente, ids=ventana.map(g => g.id);
    let vivo=true; trazos={};
    if(target && ids.length) llamar("trazos_glifos",{fuente:target,ids}).then(r=>{if(vivo) trazos=r;}).catch(e=>{if(vivo) error=traducirError(String(e));});
    return () => {vivo=false;};
  });
  function etiqueta(g) {return [nombreEn(g) || g.nombre,...g.cps.map(hex),"GID "+g.id].filter(Boolean).join(" · ");}
  // El dibujo como SVG, ajustado a lo que ocupa. Las unidades de la fuente (1000 o 2048)
  // serían un tamaño enorme al pegarlo: el lado mayor queda en 256 px.
  let grande = $state();
  function svgDe(path) {
    const b=grande?.querySelector("path")?.getBBox();
    const [x,y,w,h]=b?.width && b?.height ? [b.x,b.y,b.width,b.height].map(n => +n.toFixed(2)) : path[0].split(" ").map(Number);
    const escala=256/Math.max(w,h);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${+(w*escala).toFixed(2)}" height="${+(h*escala).toFixed(2)}" viewBox="${x} ${y} ${w} ${h}"><path d="${path[1]}"/></svg>`;
  }
  async function copiarSvg(path) {
    if (!path) return;
    try { await navigator.clipboard.writeText(svgDe(path)); avisar("ok",t("ok.copiado",{c:"SVG"}),t("gl.svgTexto")); }
    catch(e) { avisar("err",t("err.una"),String(e)); }
  }
  async function copiar(g, path=trazos[g.id]) {
    const texto=g.cps.length ? String.fromCodePoint(g.cps[0]) : path && `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${path[0]}"><path d="${path[1]}"/></svg>`;
    if (!texto) return;
    try { await navigator.clipboard.writeText(texto); avisar("ok",t("ok.copiado",{c:g.cps.length ? hex(g.cps[0]) : "SVG"}),""); }
    catch(e) { avisar("err",t("err.una"),String(e)); }
  }
</script>

{#snippet dibujo(g, path, css)}
  {#if path}<svg viewBox={path[0]} aria-hidden="true"><path d={path[1]} fill="currentColor" /></svg>
  {:else if g.cps.length}<span style:font-family={css.familia} style:font-weight={css.peso} style:font-style={css.cursiva ? "italic" : "normal"}>{String.fromCodePoint(g.cps[0])}</span>
  {:else}<small>GID {g.id}</small>{/if}
{/snippet}

<div class="tools">
  <label class="campo-texto"><Icono n="search" /><input type="search" aria-label={t("gl.search")} placeholder={t("gl.search")} bind:value={buscar} oninput={() => { abierto = ""; pagina = 0; }} /></label>
  <span aria-live="polite">{t("gl.count", { n: lista.length, total: mapa?.nombres.length ?? 0 })}</span>
</div>
{#if error}<p role="status">{error}</p>{/if}
{#if visibles.length > 1}
  <div class="bloques" role="group" aria-label={t("gl.bloques")}>
    <button type="button" class="btn chip" aria-pressed={!abierto} onclick={() => ((abierto = ""), (pagina = 0))}>{t("gl.todos")}</button>
    {#each visibles as [b, gs] (b)}<button type="button" class="btn chip" aria-pressed={abierto === b} title={titulo(b) + " · " + gs.length} onclick={() => ((abierto = b), (pagina = 0))}>{titulo(b)}</button>{/each}
  </div>
{/if}
{#if ventana.length}
  <div class="mesa">
    <div>
      <div class="rejilla">
        {#each ventana as g (g.id)}
          <button type="button" class="glifo" class:elegido={g === visto} aria-pressed={g === visto} title={etiqueta(g)} aria-label={etiqueta(g)} disabled={!g.cps.length && !trazos[g.id]} onclick={() => ((elegido = g), (trazoElegido = trazos[g.id]), copiar(g))}>{@render dibujo(g, trazos[g.id], css)}</button>
        {/each}
      </div>
      {#if paginas > 1}
        <nav>
          <button type="button" class="btn redondo" aria-label={t("gl.prev")} disabled={!pagina} onclick={() => pagina--}><Icono n="chevron_left" /></button>
          <span class="num">{t("gl.pagina", { a: pagina + 1, b: paginas })}</span>
          <button type="button" class="btn redondo" aria-label={t("gl.next")} disabled={pagina + 1 >= paginas} onclick={() => pagina++}><Icono n="chevron_right" /></button>
        </nav>
      {/if}
    </div>
    {#if visto}
      <aside>
        <div class="grande" bind:this={grande}>{@render dibujo(visto, trazo, css)}</div>
        {#if nombreEn(visto)}<b class="nombre">{nombreEn(visto)}</b>{/if}
        <b>{visto.cps.length ? visto.cps.slice(0, 3).map(hex).join(", ") : "GID " + visto.id}</b>
        <span>{visto.nombre || t("gl.pista")}</span>
        <div class="copias">
          {#if visto.cps.length}<button type="button" class="btn" onclick={() => copiar(visto, trazo)}><Icono n="content_copy" />{t("gl.copiar")}</button>{/if}
          <button type="button" class="btn" class:segundo={visto.cps.length} disabled={!trazo} title={t(trazo ? "gl.svgTexto" : "gl.sinSvg")} onclick={() => copiarSvg(trazo)}><Icono n="content_copy" />{t("gl.copiarSvg")}</button>
        </div>
      </aside>
    {/if}
  </div>
{/if}

<style>
  .tools { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; margin-bottom: 14px; color: var(--ink2); }
  .tools .campo-texto { width: 340px; max-width: 100%; }
  .bloques { display: flex; flex-wrap: wrap; gap: 6px; max-height: 122px; margin-bottom: 20px; padding: 1px; overflow-y: auto; }
  .mesa { display: grid; grid-template-columns: minmax(0, 1fr) 280px; align-items: start; gap: 20px; }
  .rejilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(58px, 1fr)); gap: 8px; padding: 20px; border: 1px solid var(--line); border-radius: 30px; background: var(--card); }
  .glifo { display: grid; place-items: center; height: 58px; padding: 0; border: 1px solid var(--line); border-radius: 16px; background: transparent; font-size: 26px; overflow: hidden; }
  .glifo svg { width: 76%; height: 36px; }
  .glifo small { font-size: 11px; color: var(--ink2); }
  .glifo:hover:not(:disabled) { background: var(--track); }
  .glifo.elegido, .glifo.elegido:hover { border-color: var(--primary); background: var(--primary); color: var(--on-primary); }
  .glifo:disabled { cursor: default; }
  nav { display: flex; align-items: center; gap: 14px; margin-top: 18px; font-weight: 600; }
  aside { position: sticky; top: 0; display: flex; flex-direction: column; align-items: flex-start; padding: 26px; border-radius: 36px; background: var(--vivo-violeta); color: var(--vivo-violeta-ink); overflow-wrap: anywhere; }
  .grande { align-self: stretch; height: 150px; display: flex; align-items: center; margin-bottom: 18px; font-size: 120px; line-height: 1; overflow: hidden; }
  .grande svg { max-width: 100%; height: 100%; }
  aside b { font-weight: 600; }
  aside .nombre { margin-bottom: 8px; font: 800 22px/1.15 var(--titulos); letter-spacing: -0.02em; }
  aside .nombre::first-letter { text-transform: uppercase; }
  aside span { margin-top: 4px; }
  .copias { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
  aside .btn { background: var(--vivo-violeta-ink); color: var(--vivo-violeta); box-shadow: none; }
  aside .btn.segundo, aside .btn.segundo:hover { background: transparent; color: var(--vivo-violeta-ink); box-shadow: inset 0 0 0 1px var(--vivo-violeta-ink); }
  aside .btn:hover { background: var(--vivo-violeta-ink); }
  aside .btn:focus-visible { outline-color: var(--vivo-violeta-ink); }
  @container (max-width: 760px) { .mesa { grid-template-columns: minmax(0, 1fr); } aside { position: static; order: -1; } }
</style>
