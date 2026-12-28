<script>
  // Icono de un tipo de fuente: una «a» con su estilo, o un símbolo donde una letra no dice nada.
  // El color lo pone el botón (pintarCategoria).
  import Icono from "./Icono.svelte";
  import Letra from "./Letra.svelte";
  let { c } = $props();
  const LETRAS = { sans: ["rubik:a", 23], serif: ["playfair:Aa", 15], slab: ["bitter:a", 23], script: ["pacifico:a", 22], display: ["abril:a", 24], blackletter: ["fraktur:a", 23] };
  const SIMBOLOS = { mono: "code", symbols: "interests", otros: "language", unknown: "help" };
</script>

<i>{#if LETRAS[c]}<Letra n={LETRAS[c][0]} alto={LETRAS[c][1]} />{:else}<Icono n={SIMBOLOS[c]} tam={15} />{/if}</i>

<style>
  i { flex: none; width: 24px; height: 24px; margin-left: -8px; display: grid; place-items: center; border-radius: 50%; background: var(--cat); color: var(--cat-ink); }
  :global([aria-pressed="true"]) > i { background: var(--cat-ink); color: var(--cat); }
</style>
