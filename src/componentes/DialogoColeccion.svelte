<script>
  // Crear, renombrar o eliminar una colección. que: { tipo: "nueva" | "renombrar" | "eliminar", coleccion?, nombres? }
  import Dialogo from "./Dialogo.svelte";
  import { t, cuantas } from "../lib/i18n.svelte.js";
  let { que, oncerrar, oncrear, onrenombrar, oneliminar } = $props();
  const id = $props.id();
  // svelte-ignore state_referenced_locally
  let nombre = $state(que.tipo === "renombrar" ? que.coleccion.nombre : "");
  const listo = $derived(que.tipo === "eliminar" || !!nombre.trim());
  function enviar() {
    if (!listo) return;
    const { tipo, coleccion, nombres = [] } = que;
    oncerrar();
    if (tipo === "nueva") oncrear(nombre.trim(), nombres);
    else if (tipo === "renombrar") onrenombrar(coleccion.id, nombre);
    else oneliminar(coleccion.id);
  }
</script>

<Dialogo titulo={que.tipo === "nueva" ? t("col.nueva") : que.tipo === "renombrar" ? t("col.renombrarTitulo") : t("col.eliminarTitulo", { c: que.coleccion.nombre })} firme={que.tipo === "eliminar"} {oncerrar} onenviar={enviar}>
  {#if que.tipo === "eliminar"}
    <p>{t("col.eliminarTexto")}</p>
  {:else}
    <label for={id}>{t("col.campo")}</label>
    <input {id} data-foco bind:value={nombre} placeholder={t("col.nuevaNombre")} maxlength="80" autocomplete="off" spellcheck="false" />
    {#if que.nombres?.length}<p>{que.nombres.length === 1 ? t("col.entran1", { n: que.nombres[0] }) : t("col.entranN", { n: que.nombres.length })}</p>{/if}
  {/if}
  {#snippet botones(cerrar)}
    <button type="button" class="btn" onclick={cerrar}>{t("cancelar")}</button>
    {#if que.tipo === "eliminar"}<button type="submit" class="btn peligro">{t("col.eliminarBoton")}</button>
    {:else}<button type="submit" class="btn principal" disabled={!listo}>{t(que.tipo === "nueva" ? "col.crear" : "org.save")}</button>{/if}
  {/snippet}
</Dialogo>

<style>
  label { display: block; margin: 4px 0 8px; font-weight: 600; }
  input { width: 100%; height: 48px; padding: 0 20px; border: 1px solid var(--line2); border-radius: 24px; background: var(--card); font-size: 15px; }
  input:focus { border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary); }
  p { margin: 12px 0 0; color: var(--ink2); }
</style>
