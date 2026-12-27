<script>
  import Marca from "./componentes/Marca.svelte";
  // El menú del clic derecho en la bandeja (ver src-tauri/src/bandeja.rs).
  // No importa ajustes ni i18n: esos guardan ajustes al cargarse y pisarían los
  // de la ventana principal. Los textos y el tema los manda ella.
  import { invoke } from "@tauri-apps/api/core";
  import { listen } from "@tauri-apps/api/event";
  import Icono from "./componentes/Icono.svelte";
  import { textos, idiomaValido } from "./i18n/idiomas.js";

  let e = $state({ estado: "", carpetas: 0, tema: "", idioma: "" });
  const tr = (clave) => textos[idiomaValido(e.idioma)][clave] ?? textos.en[clave] ?? clave;
  let abierto = $state(0);

  const hacer = (accion) => invoke("accion_bandeja", { accion });

  $effect(() => {
    document.documentElement.style.background = document.body.style.background = "transparent";
    const aplicar = (x) => {
      e = x;
      if (x.tema) document.documentElement.dataset.theme = x.tema;
      document.documentElement.lang = idiomaValido(x.idioma);
    };
    invoke("estado_bandeja").then(aplicar);
    const quitar = [
      listen("menu-estado", ({ payload }) => aplicar(payload)),
      // Cada vez que se abre, la entrada vuelve a animarse.
      listen("menu-abierto", () => abierto++),
    ];
    const tecla = (ev) => ev.key === "Escape" && hacer("cerrar");
    window.addEventListener("keydown", tecla);
    return () => {
      quitar.forEach((q) => q.then((f) => f()));
      window.removeEventListener("keydown", tecla);
    };
  });

  const ITEMS = [
    { accion: "abrir", icono: "open_in_full", clave: "menu.abrir" },
    { accion: "buscar", icono: "search", clave: "menu.buscar" },
    { accion: "descubrir", icono: "explore", clave: "menu.descubrir" },
    { accion: "ajustes", icono: "tune", clave: "nav.settings" },
  ];
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="marco" onclick={(ev) => ev.target === ev.currentTarget && hacer("cerrar")}>
  {#key abierto}
    <div class="menu" role="menu">
      <div class="cabeza">

        <div class="textos">
          <Marca ancho={136} />
          <span class="estado num"><span class="punto" class:vivo={e.carpetas > 0}></span>{e.estado || "Font Time"}</span>
        </div>
      </div>
      <div class="sep"></div>
      {#each ITEMS as it (it.accion)}
        <button type="button" role="menuitem" class="item" onclick={() => hacer(it.accion)}>
          <Icono n={it.icono} />{tr(it.clave)}
        </button>
      {/each}
      <div class="sep"></div>
      <button type="button" role="menuitem" class="item salir" onclick={() => hacer("salir")}>
        <Icono n="power_settings_new" />{tr("menu.salir")}
      </button>
    </div>
  {/key}
</div>

<style>
  /* Pegado abajo a la derecha: ahí está el cursor al abrirlo. */
  .marco { height: 100vh; display: flex; align-items: flex-end; justify-content: flex-end; padding: 8px; }
  .menu {
    width: 100%; padding: 12px; border-radius: 28px; background: var(--card); color: var(--ink);
    /* Sin sombra difuminada: en una ventana transparente de Windows sale como
       un halo claro alrededor. Solo un borde fino y opaco. */
    border: 1px solid var(--line); animation: entra 0.16s cubic-bezier(0.2, 0.8, 0.2, 1); transform-origin: bottom right;
  }
  @keyframes entra { from { opacity: 0; transform: translateY(6px) scale(0.98); } }
  .cabeza { padding: 8px 12px 10px; }
  .textos { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
  .estado { display: flex; align-items: center; gap: 8px; font-size: var(--fs-small); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .punto { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--line2); }
  .punto.vivo { background: var(--active); }
  .sep { height: 1px; margin: 5px 12px; background: var(--line); }
  .item { display: flex; align-items: center; gap: 14px; width: 100%; height: 40px; padding: 0 12px; border: 0; border-radius: 16px; background: transparent; color: var(--ink); font: 500 var(--fs-body) var(--sans); text-align: left; transition: background-color 0.12s; }
  .item:hover, .item:focus-visible { background: var(--track); outline: none; }
</style>
