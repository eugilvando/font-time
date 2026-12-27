<script>
  import Actualizacion from "./Actualizacion.svelte";
  import Icono from "./Icono.svelte";
  import { avisos, quitarAviso } from "../lib/avisos.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  // elevados: hay algo abajo (la barra de selección o la faja de colecciones) que no deben tapar.
  let { elevados = false, onweb } = $props();
  // Con un diálogo abierto, los avisos tienen que ir por encima: el popover se vuelve a
  // enseñar para quedar el último en la capa superior.
  let pila = $state();
  $effect(() => {
    const hay = avisos.length;
    if (pila.matches(":popover-open")) pila.hidePopover();
    if (hay && document.querySelector("dialog[open]")) pila.showPopover();
  });
  const TIPO = { ok: ["check", "var(--ok)", "#fff"], warn: ["restart_alt", "var(--warn)", "#16140f"], err: ["error", "var(--danger)", "var(--on-danger)"] };
</script>

<div class="pila" class:elevados aria-live="polite" popover="manual" bind:this={pila}>
  <Actualizacion {onweb} />
  {#each avisos as a (a.id)}
    {@const [icono, fondo, tinta] = TIPO[a.tipo]}
    <div class="aviso" role={a.tipo === "err" ? "alert" : undefined}>
      <span class="disco" style:background={fondo} style:color={tinta}><Icono n={icono} /></span>
      <div class="txt"><b>{a.titulo}</b>{#if a.texto}<span>{a.texto}</span>{/if}</div>
      <button type="button" aria-label={t("close")} onclick={() => quitarAviso(a.id)}><Icono n="close" /></button>
    </div>
  {/each}
</div>

<style>
  .pila { position: fixed; inset: auto 24px 24px auto; margin: 0; padding: 0; border: 0; background: none; color: inherit; overflow: visible; z-index: 30; display: flex; flex-direction: column; gap: 8px; align-items: flex-end; pointer-events: none; transition: bottom 0.2s ease-out; }
  .pila.elevados { bottom: 100px; }
  .aviso { pointer-events: auto; width: 400px; max-width: calc(100vw - 48px); display: flex; align-items: center; gap: 12px; padding: 12px 10px 12px 16px; border: 1px solid var(--line); border-radius: 24px; background: var(--card); animation: tf-up 0.2s ease-out; }
  .disco { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: 50%; }
  .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; font-size: var(--fs-small); line-height: 1.35; overflow-wrap: anywhere; white-space: pre-line; }
  .txt b { font-size: var(--fs-body); font-weight: 600; }
  .txt span { color: var(--ink2); }
  button { flex: none; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  button:hover { background: var(--hov); color: var(--ink); }
</style>
