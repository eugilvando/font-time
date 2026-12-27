<script>
  // Icono de Material Symbols Rounded, relleno. Los nombres están en scripts/iconos.mjs.
  import iconos from "../lib/iconos.js";
  let { n, tam = 18 } = $props();
</script>

<svg class="icono" width={tam} height={tam} viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d={iconos[n]} /></svg>
