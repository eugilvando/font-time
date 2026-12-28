<script>
  // Diálogo modal de la app: título, contenido y botones. Se cierra con Esc, con la X
  // o pulsando fuera. Es un <dialog>, así que el foco no se escapa de él.
  import { onMount } from "svelte";
  import Icono from "./Icono.svelte";
  import { t } from "../lib/i18n.svelte.js";
  // firme: pulsar fuera no lo cierra (borrados). ocupado: no se puede cerrar todavía.
  let { titulo, ancho = 560, firme = false, ocupado = false, instalar = false, oncerrar, onenviar, children, botones } = $props();
  const id = $props.id();
  let caja = $state();
  onMount(() => {
    caja.showModal();
    const foco = caja.querySelector("[data-foco]");
    foco?.focus();
    foco?.select?.();
  });
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
  bind:this={caja}
  aria-labelledby={id}
  data-instalar={instalar || undefined}
  style:width="min({ancho}px, calc(100% - 48px))"
  onclose={oncerrar}
  oncancel={(e) => ocupado && e.preventDefault()}
  onpointerdown={(e) => {
    if (e.target !== caja || firme || ocupado) return;
    const r = caja.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) caja.close();
  }}
>
  <form onsubmit={(e) => (e.preventDefault(), onenviar?.())}>
    <header>
      <h2 {id}>{titulo}</h2>
      <button type="button" class="cerrar" disabled={ocupado} aria-label={t("close")} title={t("close")} onclick={() => caja.close()}><Icono n="close" /></button>
    </header>
    {@render children?.()}
    <footer>{@render botones?.(() => caja.close())}</footer>
  </form>
</dialog>

<style>
  dialog { max-height: calc(100% - 48px); padding: 28px; border: 1px solid var(--line); border-radius: 36px; background: var(--card); color: var(--ink); overflow-y: auto; }
  dialog[open] { animation: tf-up 0.2s ease-out; }
  dialog::backdrop { background: var(--velo); }
  header { display: flex; align-items: flex-start; gap: 16px; }
  h2 { flex: 1; min-width: 0; margin: 2px 0 12px; font-size: var(--fs-title); font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
  .cerrar { flex: none; width: 36px; height: 36px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; }
  .cerrar:hover { background: var(--hov); }
  /* Los botones siguen a la vista aunque el contenido no quepa. */
  footer { position: sticky; bottom: -28px; z-index: 1; display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 10px; margin: 10px -28px -28px; padding: 14px 28px 28px; background: var(--card); }
</style>
