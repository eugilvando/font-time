<script>
  // Instalar fontes: se ve qué hay en los archivos o carpetas antes de copiarlos.
  import Dialogo from "./Dialogo.svelte";
  import Icono from "./Icono.svelte";
  import Interruptor from "./Interruptor.svelte";
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { llamar } from "../lib/fuentes.svelte.js";
  import { traducirError } from "../lib/errores.svelte.js";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  // rutas: lo que se acaba de soltar en la ventana; al cambiar, se suma a la lista.
  let { rutas = [], soltando = false, destino, oncerrar, oncopiar } = $props();
  let lista = $state.raw([]);
  let leyendo = $state(false);
  let error = $state("");
  const visibles = $derived(lista.filter((x) => !x.licencia));
  const validas = $derived(visibles.filter((x) => !x.error));
  // Las licencias van con sus fuentes: solo a carpetas de las que se copia algo.
  const copias = $derived.by(() => {
    const van = validas.map((x) => x.destino), familias = new Set(validas.map((x) => x.familia));
    const con = lista.filter((x) => x.licencia && (x.de ? familias.has(x.de) : van.some((d) => d === x.destino || d.startsWith(x.destino + "/") || x.destino.startsWith(d + "/"))));
    return [...validas, ...con].map(({ ruta, destino, nombre }) => ({ ruta, destino, nombre }));
  });
  const licencias = $derived(copias.length - validas.length);
  const tam = (b) => (b >= 1048576 ? (b / 1048576).toLocaleString(ajustes.idioma, { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");

  async function sumar(nuevas) {
    if (!nuevas.length) return;
    leyendo = true;
    error = "";
    try {
      const previa = await llamar("previa_importacion", { rutas: nuevas });
      const ya = new Set(lista.map((x) => x.ruta));
      lista = [...lista, ...previa.filter((x) => !ya.has(x.ruta))];
      if (!previa.some((x) => !x.licencia)) error = t("inst.nada");
    } catch (e) {
      error = traducirError(String(e));
    } finally {
      leyendo = false;
    }
  }
  $effect(() => {
    sumar(rutas);
  });
  const elegir = async (carpeta) => sumar(await llamar(carpeta ? "elegir_carpeta" : "elegir_fuentes").catch(() => []));
</script>

<Dialogo instalar titulo={t("home.instalar")} ancho={600} {oncerrar} onenviar={() => validas.length && !leyendo && oncopiar(copias, ajustes.activarAlCopiar)}>
  <p>{destino ? t("inst.destino", { c: destino }) : t("inst.interna")}</p>
  <div class="zona" class:soltando>
    <Icono n="upload_file" tam={34} />
    <b>{t(soltando ? "inst.suelta" : "inst.arrastra")}</b>
    <div class="fila"><button type="button" class="btn" data-foco onclick={() => elegir(false)}>{t("inst.archivos")}</button><button type="button" class="btn" onclick={() => elegir(true)}>{t("inst.carpeta")}</button></div>
    <span>{t("inst.pista")}</span>
    <span>TTF, OTF, TTC, OTC, ZIP</span>
  </div>
  <div role="status">{#if leyendo}<p class="estado">{t("inst.leyendo")}</p>{:else if error}<p class="estado">{error}</p>{/if}</div>
  {#if visibles.length}
    <ul>
      {#each visibles as x (x.ruta)}
        <li class:mala={x.error} title={x.ruta}>
          <Icono n={x.error ? "error" : "text_fields"} />
          <div><b>{x.archivo}</b><span>{#if x.zip}{traducirError(x.error)}{:else}{x.error ? t("err.ilegible") : x.familia + " · " + (x.caras > 1 ? x.caras + " " + t("estilos") : x.estilo)}{/if}</span>{#if x.destino}<span class="donde"><Icono n="folder" tam={14} /><bdi>{x.destino.replaceAll("/", " / ")}</bdi></span>{/if}</div>
          <span class="num">{tam(x.bytes)}</span>
          <button type="button" class="quitar" aria-label={t("inst.quitar", { n: x.archivo })} onclick={() => (lista = lista.filter((y) => y !== x))}><Icono n="close" tam={16} /></button>
        </li>
      {/each}
    </ul>
    {#if licencias}<p class="estado lic"><Icono n="verified_user" />{cuantas("inst.lic", licencias)}</p>{/if}
  {/if}
  {#snippet botones(cerrar)}
    <span class="activar"><Interruptor activa={ajustes.activarAlCopiar} titulo={t("inst.activar")} onclick={() => (ajustes.activarAlCopiar = !ajustes.activarAlCopiar)} /><span aria-hidden="true">{t("inst.activar")}</span></span>
    <button type="button" class="btn" onclick={cerrar}>{t("cancelar")}</button>
    <button class="btn principal" disabled={!validas.length || leyendo}>{validas.length === 1 ? t("inst.copiar1") : t("inst.copiarN", { n: validas.length })}</button>
  {/snippet}
</Dialogo>

<style>
  p { margin: 0 0 16px; color: var(--ink2); overflow-wrap: anywhere; }
  .zona { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 22px; border: 2px dashed var(--line2); border-radius: 26px; background: var(--primary-container); text-align: center; }
  .zona.soltando { border-color: var(--primary); }
  .zona > :global(svg) { color: var(--accent-text); }
  .zona b { font-weight: 600; }
  .zona span { font-size: var(--fs-small); }
  .fila { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
  .fila .btn { background: var(--card); }
  .estado { margin: 14px 0 0; }
  .lic { display: flex; align-items: center; gap: 8px; }
  ul { max-height: 30vh; margin: 16px 0 0; padding: 0; overflow-y: auto; list-style: none; }
  li { display: flex; align-items: center; gap: 14px; padding: 10px 0; border-top: 1px solid var(--line); }
  li div { flex: 1; min-width: 0; }
  li b, li div span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  li b { font-weight: 600; }
  li span { color: var(--ink2); font-size: var(--fs-small); }
  li div .donde { display: flex; align-items: center; gap: 6px; }
  .donde :global(svg) { flex: none; }
  .donde bdi { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .mala { color: var(--ink2); }
  .quitar { flex: none; width: 32px; height: 32px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; }
  .quitar:hover { background: var(--hov); }
  .activar { display: flex; align-items: center; gap: 12px; margin-right: auto; }
</style>
