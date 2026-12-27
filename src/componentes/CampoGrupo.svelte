<script>
  import { ajustes } from "../lib/ajustes.svelte.js";
  import { t } from "../lib/i18n.svelte.js";
  let { valor = $bindable(""), onguardar = () => {} } = $props();
  const id = $props.id();
  const grupos = $derived([...new Set(ajustes.grupos.map((g) => g.valor))].sort((a, b) => a.localeCompare(b)));
</script>

<label for={id}>{t("org.familyGroup")}</label>
<div class="campo-texto">
  <input {id} data-foco list={id + "-list"} bind:value={valor} placeholder={t("org.chooseGroup")} onchange={() => onguardar(valor.trim())} onkeydown={(e) => { if (e.key === "Enter" && !e.currentTarget.form) e.currentTarget.blur(); }} />
</div>
<datalist id={id + "-list"}>{#each grupos as grupo (grupo)}<option value={grupo}></option>{/each}</datalist>

<style>
  label { display: block; margin-bottom: 8px; font-weight: 600; }
  .campo-texto { height: 44px; border-radius: 22px; }
</style>
