<script>
  import Icono from "./Icono.svelte";
  let { lleno, tam = 20 } = $props();
</script>

<Icono n={lleno ? "favorite" : "favorite_linea"} {tam} />
