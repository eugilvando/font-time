<script>
  // Los ejes de una fuente variable, con sus instancias con nombre.
  import Icono from "../componentes/Icono.svelte";
  import { llamar } from "../lib/fuentes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { f, muestra, estilo } = $props();
  let datos = $state.raw(null);
  let valores = $state({});
  $effect(() => {
    let actual = true;
    datos = null;
    valores = {};
    llamar("ejes_fuente", { ruta: f.archivo, familia: f.nombre }).then((r) => actual && (datos = r)).catch(() => actual && (datos = { ejes: [], instancias: [] }));
    return () => (actual = false);
  });
  const de = (e) => valores[e.tag] ?? e.value;
  const mostrar = (e) => (e.max - e.min <= 5 ? Math.round(de(e) * 100) / 100 : Math.round(de(e)));
  const css = $derived(Object.entries({ ...Object.fromEntries((datos?.ejes ?? []).map((e) => [e.tag, e.value])), ...valores }).map(([k, v]) => `"${k}" ${v}`).join(", "));
  const igual = (i) => datos.ejes.every((e) => Math.abs((i.valores[e.tag] ?? e.value) - de(e)) < 0.01);
</script>

{#if datos?.ejes.length}
  <div class="ejes">
    <section class="vista">
      <p style:font-family={estilo.familia} style:font-variation-settings={css}>{muestra}</p>
      <span>{datos.ejes.map((e) => e.label + " " + mostrar(e)).join(" · ")}</span>
    </section>
    <section class="mandos">
      {#each datos.ejes as e (e.tag)}
        <label>
          <span class="arriba"><b>{e.label}</b><span class="num">{mostrar(e)}</span></span>
          <input type="range" min={e.min} max={e.max} step={e.max - e.min <= 5 ? 0.01 : 1} value={de(e)} oninput={(ev) => (valores[e.tag] = ev.currentTarget.valueAsNumber)} />
          <span class="arriba num menor"><span>{e.min}</span><span>{e.max}</span></span>
        </label>
      {/each}
      <button type="button" class="btn" disabled={!Object.keys(valores).length} onclick={() => (valores = {})}><Icono n="restart_alt" />{t("ejes.redefinir")}</button>
    </section>
  </div>
  {#if datos.instancias.length}
    <div class="instancias" role="group" aria-label={t("ejes.instancias")}>
      {#each datos.instancias as i, n (n)}<button type="button" class="btn chip" aria-pressed={igual(i)} onclick={() => (valores = { ...i.valores })}>{i.nombre}</button>{/each}
    </div>
  {/if}
{:else if datos}<p>{t("ejes.sin")}</p>{/if}

<style>
  .ejes { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(280px, 1fr); gap: 20px; }
  .vista { display: flex; flex-direction: column; justify-content: space-between; gap: 24px; min-width: 0; min-height: 360px; padding: 32px; border-radius: 36px; background: var(--vivo-azul); color: var(--vivo-azul-ink); overflow: hidden; }
  .vista p { margin: 0; font-size: clamp(36px, 6cqi, 72px); line-height: 1.2; overflow-wrap: anywhere; }
  .mandos { display: flex; flex-direction: column; padding: 12px 28px 24px; border: 1px solid var(--line); border-radius: 36px; background: var(--card); }
  label { display: block; padding: 16px 0; border-bottom: 1px solid var(--line); }
  label b { font-weight: 600; }
  input { width: 100%; margin: 10px 0 6px; }
  .arriba { display: flex; justify-content: space-between; gap: 12px; }
  .menor { color: var(--ink2); font-size: var(--fs-meta); }
  .btn:not(.chip) { align-self: flex-start; margin-top: 20px; }
  .instancias { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 20px; }
  @container (max-width: 800px) { .ejes { grid-template-columns: minmax(0, 1fr); } .vista { min-height: 220px; } }
</style>
