<script>
  // Aviso de versión nueva, en la esquina. «Depois» lo esconde; sigue en Ajustes.
  import Icono from "./Icono.svelte";
  import { nueva, bajarApp, cancelarBajada, programar, instalarApp, reintentar } from "../lib/actualizador.svelte.js";
  import { version } from "../lib/ajustes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { onweb } = $props();
  const cerrar = () => (nueva.visible = false);
  const v = $derived({ v: nueva.version, a: version });
  // icono, color de la tarjeta (null = blanca), título, texto y botones [texto, acción, principal]
  const ficha = $derived(
    {
      disponible: nueva.portable
        ? ["open_in_new", null, t("act.hay", v), t("act.portable"), [[t("act.despues"), cerrar], [t("act.abrirDescarga"), bajarApp, true]]]
        : ["arrow_downward", null, t("act.hay", v), t("act.usas", v), [[t("act.despues"), cerrar], [t("act.novedades"), () => onweb("novedades")], [t("act.actualizar"), bajarApp, true]]],
      bajando: ["arrow_downward", null, t("act.bajandoV", v), t("act.sigue"), [[t("act.esconder"), cerrar], [t("cancelar"), cancelarBajada]]],
      lista: ["restart_alt", "violeta", t("act.lista", v), t("act.listaTexto"), [[t("act.alCerrar"), () => programar(true)], [t("act.reiniciar"), instalarApp, true]]],
      programada: ["schedule", null, t("act.programada", v), t("act.programadaTexto"), [[t("act.deshacer"), () => programar(false)], [t("act.entendido"), cerrar, true]]],
      error: ["error", null, t("act.fallo"), t(nueva.fallo === "buscar" ? "act.sinRespuesta" : "act.nada"), [[t("close"), cerrar], [t("act.navegador"), () => onweb("release")], [t("act.reintentar"), reintentar, true]]],
      firma: ["gpp_maybe", "ambar", t("act.firma"), t("act.firmaTexto"), [[t("close"), cerrar], [t("act.reintentar"), reintentar, true]]],
    }[nueva.estado],
  );
</script>

{#if nueva.visible && ficha}
  {@const [icono, color, titulo, texto, botones] = ficha}
  <section class:color={color} role="status" style:--fondo={color ? `var(--vivo-${color})` : "var(--card)"} style:--tinta={color ? `var(--vivo-${color}-ink)` : "var(--ink)"}>
    <span class="disco"><Icono n={icono} tam={22} /></span>
    <div class="txt"><h2>{titulo}</h2><p>{texto}</p></div>
    {#if nueva.estado === "bajando"}
      <div class="progreso">
        <div class="carril" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={nueva.pct ?? undefined} aria-label={titulo}><i class:sin={nueva.pct == null} style:width="{nueva.pct ?? 100}%"></i></div>
        {#if nueva.pct != null}<b class="num">{nueva.pct}%</b>{/if}
      </div>
    {/if}
    <div class="botones">{#each botones as [nombre, hacer, principal] (nombre)}<button type="button" class="btn" class:principal onclick={hacer}>{nombre}</button>{/each}</div>
  </section>
{/if}

<style>
  section { pointer-events: auto; display: grid; grid-template-columns: 44px minmax(0, 1fr); gap: 4px 16px; width: 400px; max-width: calc(100vw - 48px); padding: 22px; border: 1px solid var(--line); border-radius: 30px; background: var(--fondo); color: var(--tinta); animation: tf-up 0.25s ease-out; }
  .color { border-color: transparent; }
  .disco { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; background: var(--primary); color: var(--on-primary); }
  .color .disco { background: var(--tinta); color: var(--fondo); }
  h2 { margin: 0; font-size: 20px; font-weight: 800; line-height: 1.15; }
  p { margin: 6px 0 0; }
  section:not(.color) p { color: var(--ink2); }
  .progreso { grid-column: 1 / -1; display: flex; align-items: center; gap: 12px; margin-top: 12px; }
  .carril { flex: 1; height: 10px; border-radius: 5px; background: var(--track); overflow: hidden; }
  .carril i { display: block; height: 100%; background: var(--primary); transition: width 0.25s linear; }
  .carril .sin { animation: late 1.2s ease-in-out infinite; }
  @keyframes late { 50% { opacity: 0.35; } }
  .botones { grid-column: 1 / -1; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 18px; }
  .color .btn { color: var(--tinta); box-shadow: inset 0 0 0 1px var(--tinta); }
  .color .btn.principal { background: var(--tinta); color: var(--fondo); }
  .color .btn:focus-visible { outline-color: var(--tinta); }
</style>
