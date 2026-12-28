<script>
  import { tick } from "svelte";
  import { t } from "../lib/i18n.svelte.js";
  import { ajustes, esWindows } from "../lib/ajustes.svelte.js";
  import { llamar, actualizarFuentes, mostrarEnExplorador } from "../lib/fuentes.svelte.js";
  import { biblioteca, alternarFavorita, aFavoritas, sacarDeColeccion } from "../lib/biblioteca.svelte.js";
  import { configurar, grupoDe } from "../lib/organizacion.svelte.js";
  import { coloresDe } from "../lib/colores.js";
  import { avisar } from "../lib/avisos.svelte.js";
  import CampoGrupo from "./CampoGrupo.svelte";
  import Icono from "./Icono.svelte";
  import Dialogo from "./Dialogo.svelte";
  import Organizacion from "./Organizacion.svelte";
  let { lista, seleccion, bloqueada, onalternar, onabrir, oncoleccion } = $props();
  let menu;
  let filas=$state.raw([]), foco=$state(null), modo=$state(""), grupo=$state(""), tagFamilia=$state("");
  let rutas=$state.raw([]), ocupado=$state(false);
  const familias=$derived([...new Set(filas.map(f=>f.nombre))]);
  const editables=$derived(filas.filter(f=>!bloqueada(f)));
  const encender=$derived(editables.filter(f=>!f.activa));
  const apagar=$derived(editables.filter(f=>f.activa));
  const clave=f=>f.claveVista||f.nombre;
  const todasFavoritas=$derived(familias.length>0 && familias.every(n=>biblioteca.favoritas.includes(n)));
  // Lo encendido no se borra: se avisa de qué se queda fuera.
  const encendidas=$derived([...new Set(filas.filter(f=>f.activa).map(f=>f.nombre))]);
  const ruta=$derived(foco?.estiloVista?.archivo || foco?.archivo);
  function favoritas() {
    menu.hidePopover();
    if(todasFavoritas) for(const n of familias) alternarFavorita(n);
    else aFavoritas(familias);
  }
  // El menú tiene una segunda hoja con las colecciones; la marcada ya las tiene todas.
  let enColecciones=$state(false), punto={x:0,y:0};
  const colores=$derived(coloresDe(biblioteca.colecciones.map(c=>c.id)));
  const tiene=c=>familias.length>0 && familias.every(n=>c.fuentes.includes(n));
  async function hoja(colecciones) {
    enColecciones=colecciones;
    await tick(); colocar();
    menu.querySelector("button:not(:disabled)")?.focus();
  }
  function enColeccion(c) {
    menu.hidePopover();
    if(!c) return oncoleccion(null,familias);
    if(!tiene(c)) return oncoleccion(c.id,familias);
    sacarDeColeccion(c.id,familias);
    avisar("ok",t("ok.deColeccion",{n:familias.length===1?familias[0]:t("fuentesN",{n:familias.length}),c:c.nombre}),"");
  }
  function colocar() {
    const z=(ajustes.escala || 100)/100, rect=menu.getBoundingClientRect();
    menu.style.left=Math.max(2,Math.min(punto.x,innerWidth-rect.width-4))/z+"px";
    menu.style.top=Math.max(2,Math.min(punto.y,innerHeight-rect.height-4))/z+"px";
  }
  const args=()=>({familias:filas.filter(f=>!f.estiloVista).map(f=>f.nombre),estilos:filas.filter(f=>f.estiloVista).map(f=>({
    familia:f.nombre,nombre:f.estiloVista.nombre,peso:f.estiloVista.peso,cursiva:f.estiloVista.cursiva
  }))});
  async function abrir(e) {
    if(modo || ocupado || document.querySelector("dialog[open]")) return;
    const row=e.target.closest?.("[data-fila]");
    const f=row && lista.find(x=>!x.google && !x.grupo && clave(x)===row.dataset.fila);
    if(!f) return;
    e.preventDefault();
    foco=f; filas=seleccion.some(x=>clave(x)===clave(f))?[...seleccion]:[f];
    enColecciones=false; menu.showPopover();
    await tick();
    const caja=row.getBoundingClientRect();
    punto={x:e.clientX || caja.left,y:e.clientY || caja.bottom};
    colocar();
    menu.querySelector("button:not(:disabled)")?.focus();
  }
  function teclado(e) {
    if(!menu.matches(":popover-open")) return;
    if(enColecciones && e.key==="ArrowLeft") { e.preventDefault(); return hoja(false); }
    if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){
      e.preventDefault();
      const items=[...menu.querySelectorAll("button:not(:disabled)")], i=items.indexOf(document.activeElement);
      const n=e.key==="Home"?0:e.key==="End"?items.length-1:(i+(e.key==="ArrowDown"?1:-1)+items.length)%items.length;
      items[n]?.focus();
    }
  }
  function alternar(items, valor){ menu.hidePopover(); onalternar(items,valor); }
  function gestionar(accion) {
    menu.hidePopover(); modo=accion; tagFamilia=foco.nombre;
    grupo=familias.every(n=>grupoDe(n)===grupoDe(foco.nombre))?grupoDe(foco.nombre):"";
  }
  async function prepararBorrado() {
    gestionar("trash"); rutas=[];ocupado=true;
    try {rutas=(await llamar("papelera",{...args(),confirmadas:null})).rutas;}
    catch(e){avisar("err",t("err.una"),String(e));modo="";}
    finally{ocupado=false;}
  }
  async function borrar() {
    if(ocupado || !rutas.length) return;
    ocupado=true;
    try {
      const r=await llamar("papelera",{...args(),confirmadas:rutas});
      await actualizarFuentes();ocupado=false;modo="";
      if(r.errores.length) avisar("err",t("err.una"),r.errores.join("\n"));
      else avisar("ok",t("ctx.trashed",{n:r.rutas.length}),"");
    } catch(e){avisar("err",t("err.una"),String(e));}
    finally{ocupado=false;}
  }
</script>
<svelte:window oncontextmenu={abrir} onkeydown={teclado}/>
{#snippet accion(icono, texto, onclick, disabled = false, clase = "")}
  <button type="button" role="menuitem" class={clase} {disabled} {onclick}><Icono n={icono} />{texto}</button>
{/snippet}

<div class="menu" popover="auto" bind:this={menu} role="menu" aria-label={t("ctx.actions")}>
  {#if enColecciones}
    {@render accion("arrow_back", t("ctx.coleccion"), () => hoja(false), false, "vuelta")}
    <hr />
    <div class="colecciones">
      {#each biblioteca.colecciones as c (c.id)}
        <button type="button" role="menuitemcheckbox" aria-checked={tiene(c)} title={t(tiene(c) ? "ctx.sacar" : "ctx.meter", { c: c.nombre })} onclick={() => enColeccion(c)}><i style:background="var(--vivo-{colores[c.id]})"></i><span>{c.nombre}</span>{#if tiene(c)}<Icono n="check" />{/if}</button>
      {/each}
    </div>
    {@render accion("add", t("col.nueva"), () => enColeccion(null))}
  {:else}
  {@render accion("toggle_on", t("ctx.activate", { n: encender.length }), () => alternar(encender, true), !encender.length)}
  {@render accion("toggle_off", t("ctx.deactivate", { n: apagar.length }), () => alternar(apagar, false), !apagar.length)}
  <hr />
  {@render accion("visibility", t("ctx.view"), () => (menu.hidePopover(), onabrir(foco)))}
  {@render accion("favorite", t(todasFavoritas ? "fav.quitar" : "fav.poner") + (familias.length > 1 ? ` (${familias.length})` : ""), favoritas)}
  <button type="button" role="menuitem" aria-haspopup="menu" onclick={() => hoja(true)}><Icono n="create_new_folder" />{t("ctx.coleccion")}<span class="flecha"><Icono n="chevron_right" /></span></button>
  {@render accion("folder_open", t(esWindows ? "ruta.mostrar" : "ruta.mostrarOtro"), () => (menu.hidePopover(), mostrarEnExplorador(ruta)), !ruta)}
  {@render accion("label", t("ctx.tags"), () => gestionar("tags"))}
  {@render accion("workspaces", t("org.editGroup"), () => gestionar("group"))}
  <hr />
  {@render accion("delete", t("ctx.delete"), prepararBorrado, false, "peligro")}
  {/if}
</div>

{#if modo === "group"}
  <Dialogo titulo={t("org.editGroup")} oncerrar={() => (modo = "")} onenviar={() => { for (const n of familias) configurar("grupos", n, grupo.trim()); modo = ""; }}>
    <p>{familias.join(" · ")}</p>
    <CampoGrupo bind:valor={grupo} />
    {#snippet botones(cerrar)}<button type="button" class="btn" onclick={cerrar}>{t("cancelar")}</button><button class="btn principal">{t("org.save")}</button>{/snippet}
  </Dialogo>
{:else if modo === "tags"}
  <Dialogo titulo={t("ctx.tags")} oncerrar={() => (modo = "")}>
    {#if familias.length > 1}<select bind:value={tagFamilia} aria-label={t("ctx.familia")}>{#each familias as n (n)}<option value={n}>{n}</option>{/each}</select>{:else}<p>{tagFamilia}</p>{/if}
    {#key tagFamilia}<Organizacion f={filas.find((f) => f.nombre === tagFamilia) || foco} soloTags />{/key}
    {#snippet botones(cerrar)}<button type="button" class="btn" onclick={cerrar}>{t("close")}</button>{/snippet}
  </Dialogo>
{:else if modo === "trash"}
  <Dialogo firme {ocupado} titulo={rutas.length ? t(rutas.length === 1 ? "ctx.titulo1" : "ctx.tituloN", { n: rutas.length }) : t("ctx.trash")} oncerrar={() => (modo = "")} onenviar={borrar}>
    <p role="status">{ocupado ? t("ctx.loading") : rutas.length ? t("ctx.aviso") : t("ctx.none")}</p>
    {#if rutas.length}
      <ul>{#each rutas as p (p)}<li>{p}</li>{/each}</ul>
      {#if encendidas.length}<div class="nota"><Icono n="info" /><span>{t("ctx.fuera", { n: encendidas.join(", ") })}</span></div>{/if}
    {/if}
    {#snippet botones(cerrar)}<button type="button" class="btn" data-foco disabled={ocupado} onclick={cerrar}>{t("cancelar")}</button><button class="btn peligro" disabled={ocupado || !rutas.length}>{t("ctx.trash")}</button>{/snippet}
  </Dialogo>
{/if}

<style>
  .menu { position: fixed; inset: auto; margin: 0; padding: 10px; min-width: 290px; border: 1px solid var(--line); border-radius: 26px; background: var(--card); color: var(--ink); }
  .menu button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 40px; padding: 0 14px 0 10px; border: 0; border-radius: 14px; background: transparent; font: 500 var(--fs-body) var(--sans); text-align: left; white-space: nowrap; }
  .menu button:enabled:hover, .menu button:focus-visible { background: var(--track); }
  .menu button:disabled { opacity: 0.5; cursor: default; }
  .flecha { margin-left: auto; display: grid; color: var(--ink2); }
  .menu .vuelta { font-weight: 600; }
  .colecciones { max-height: min(320px, 50vh); overflow-y: auto; }
  .colecciones span { flex: 1; min-width: 0; max-width: 260px; overflow: hidden; text-overflow: ellipsis; }
  .colecciones i { flex: none; width: 14px; height: 14px; margin: 0 5px; border-radius: 50%; }
  .menu .peligro { color: var(--danger); }
  :global([data-theme="dark"]) .menu .peligro { color: #ff8a80; }
  hr { margin: 6px 8px; border: 0; border-top: 1px solid var(--line); }
  p { margin: 0 0 14px; color: var(--ink2); overflow-wrap: anywhere; }
  select { width: 100%; height: 44px; margin-bottom: 16px; padding: 0 16px; border: 1px solid var(--line2); border-radius: 22px; background: var(--card); color: var(--ink); font: 600 var(--fs-body) var(--sans); }
  ul { max-height: 32vh; margin: 0; padding: 0; overflow: auto; list-style: none; user-select: text; }
  li { padding: 12px 0; border-top: 1px solid var(--line); font-size: var(--fs-small); overflow-wrap: anywhere; }
  .nota { display: flex; gap: 12px; padding: 14px 16px; border-radius: 18px; background: var(--track); font-size: var(--fs-small); line-height: 1.45; }
</style>
