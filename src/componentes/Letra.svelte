<script>
  // Contorno de una letra o de un nombre (src/lib/letras.js). alto: el tamaño de letra, en px.
  import letras from "../lib/letras.js";
  let { n, alto } = $props();
  const [caja, d] = $derived(letras[n]);
  const medidas = $derived(caja.split(" ").map((v) => (v * alto) / 1000));
</script>

<svg width={medidas[2]} height={medidas[3]} viewBox={caja} fill="currentColor" aria-hidden="true"><path {d} /></svg>

<style>
  svg { display: block; flex: none; }
</style>
