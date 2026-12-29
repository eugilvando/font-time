<script>
  import { iniciarAdobe } from "./lib/adobe.svelte.js";
  import { iniciarSync } from "./lib/sync.svelte.js";
  import Marca from "./componentes/Marca.svelte";
  import { onMount } from "svelte";
  import { SvelteSet } from "svelte/reactivity";

  import Filtros from "./componentes/Filtros.svelte";
  import Arbol from "./componentes/Arbol.svelte";
  import { vacios,cantidad,coincideEstilo,puestos } from "./lib/filtros.js";
  import FajaColecciones from "./componentes/FajaColecciones.svelte";
  import DialogoInstalar from "./componentes/DialogoInstalar.svelte";
  import DialogoImportar from "./componentes/DialogoImportar.svelte";
  import TarjetaExplorar from "./componentes/TarjetaExplorar.svelte";
  import { intercambio } from "./lib/intercambio.svelte.js";
  import Icono from "./componentes/Icono.svelte";
  import Superior from "./componentes/Superior.svelte";
  import Novedades from "./componentes/Novedades.svelte";
  import IconoCategoria from "./componentes/IconoCategoria.svelte";
  import TarjetaViva from "./componentes/TarjetaViva.svelte";
  import Portada from "./componentes/Portada.svelte";
  import DialogoColeccion from "./componentes/DialogoColeccion.svelte";
  import Colecciones from "./vistas/Colecciones.svelte";
  import { pintarCategoria, pintarFiltro, coloresDe, VIVOS } from "./lib/colores.js";
  import Lateral from "./componentes/Lateral.svelte";
  import Controles from "./componentes/Controles.svelte";
  import Avisos from "./componentes/Avisos.svelte";
  import Segmentado from "./componentes/Segmentado.svelte";
  import ListaVirtual from "./componentes/ListaVirtual.svelte";
  import Fila from "./componentes/Fila.svelte";
  import Tarjeta from "./componentes/Tarjeta.svelte";
  import { iniciarActualizador } from "./lib/actualizador.svelte.js";
  import TarjetaGoogle from "./componentes/TarjetaGoogle.svelte";
  import FilaGoogle from "./componentes/FilaGoogle.svelte";
  import Vacio from "./componentes/Vacio.svelte";
  import Esqueleto from "./componentes/Esqueleto.svelte";
  import MenuFuentes from "./componentes/MenuFuentes.svelte";
  import BarraSeleccion from "./componentes/BarraSeleccion.svelte";
  import Ajustes from "./vistas/Ajustes.svelte";
  import Inicio from "./vistas/Inicio.svelte";
  import BoasVindas from "./vistas/BoasVindas.svelte";
  import Especimen from "./vistas/Especimen.svelte";
  import PreviaGoogle from "./vistas/PreviaGoogle.svelte";
  import Comparar from "./vistas/Comparar.svelte";

  import { ajustes, esWindows, enTauri, temaActual, estrenaVersion } from "./lib/ajustes.svelte.js";
  import { arbolCarpetas, dentro, enCarpeta } from "./lib/carpetas.js";
  import { t, cuantas } from "./lib/i18n.svelte.js";
  import { avisar } from "./lib/avisos.svelte.js";
  import { fuentes, iniciarFuentes, actualizarFuentes, alternar, agregarArchivos, estiloDe, ponerLista, llamar } from "./lib/fuentes.svelte.js";
  import { biblioteca, iniciarBiblioteca, alternarFavorita, aFavoritas, nuevaColeccion, renombrar, eliminarColeccion, aColeccion } from "./lib/biblioteca.svelte.js";
  import { completarCategorias, descubrir, cargarCatalogo, pedirVistas, precargar, instalarGoogle } from "./lib/descubrir.svelte.js";
  import { arrastre, empezarArrastre } from "./lib/arrastre.svelte.js";
  import { comboDe } from "./lib/atajos.js";
  import { seccionAnterior, seccionInicial } from "./lib/pantallas.js";
  import { tramo } from "./lib/seleccion.js";

  // ---- estado de la vista ----
  // instaladas | activas | inactivas | sistema | recientes | favoritas | descubrir
  // | colecciones | carpetas (solo si no hay ninguna) | col:<id> | car:<ruta>
  let seccion = $state(seccionInicial(ajustes.primeraPantalla, ajustes.carpetaPrincipal));
  let filtros = $state(vacios());
  let q = $state("");
  let muestraPropia = $state("");

  let orden = $state("popularidad");
  const sel = new SvelteSet();
  let detalle = $state(null);
  let estiloInicial = $state(null);
  let comparar = $state([]);
  let ajustesEn = $state(null);
  let colAbierta = $state(false);
  let renombrando = $state(null);
  // Diálogo de colección abierto (ver DialogoColeccion.svelte).
  let dialogoCol = $state(null);
  let posicion = $state(0);
  let panelFiltros = $state(false);
  // Diálogo Instalar fontes: null si está cerrado; si no, las rutas recién soltadas.
  let bienvenida = $state(!ajustes.bienvenida);
  // En la primera apertura tras la 1.1.0, las boas-vindas ya cuentan lo nuevo.
  let novedades = $state(estrenaVersion() && ajustes.bienvenida);
  function cerrarBienvenida() {
    ajustes.bienvenida = true;
    bienvenida = false;
    irA(seccionInicial(ajustes.primeraPantalla, ajustes.carpetaPrincipal));
  }
  // El sitio está en portugués y en inglés.
  const direccion = (cual) => (["novedades", "apoyar"].includes(cual) && ajustes.idioma !== "pt-BR" ? cual + "-en" : cual);
  const abrirWeb = (cual) => llamar("abrir_web", { cual: direccion(cual) }).catch((e) => avisar("err", t("err.una"), String(e)));
  let instalando = $state.raw(null);
  let soltando = $state(false);
  let carpetas = $state([]);
  // Hasta saber qué carpetas hay, no se da por hecho que no hay ninguna.
  let sinCarpetas = $state(false);
  $effect(() => { if (carpetas.length) sinCarpetas = false; });
  let leyendo = $state(null);
  let buscador = $state();
  // El buscador grande de la página Início, mientras está a la vista.
  let buscaInicio = $state();

  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let splash = $state(!sinMovimiento);
  if (!sinMovimiento) setTimeout(() => (splash = false), 800);

  import { muestrasActuales, filasDeFamilias, palabrasDe, grupoDe } from "./lib/organizacion.svelte.js";
  const muestras = $derived(muestrasActuales());
  const muestraDefecto = $derived(muestras[0] || t("defaultSample"));
  const muestra = $derived(muestraPropia || muestraDefecto);
  const tamano = $derived(ajustes.tamano);

  const enDescubrir = $derived(seccion === "descubrir");
  const coleccion = $derived(seccion.startsWith("col:") ? biblioteca.colecciones.find((c) => "col:" + c.id === seccion) : null);
  const carpeta = $derived(seccion.startsWith("car:") ? seccion.slice(4) : null);
  // deGoogle: se abrió desde Explorar. Si no está en la biblioteca se ve su previa, y al
  // instalarla la misma página pasa a ser la de la familia.
  let deGoogle = $state(false);
  const detalleF = $derived(detalle ? fuentes.lista.find((f) => f.nombre === detalle || (deGoogle && f.nombre.toLowerCase() === detalle.toLowerCase())) : null);
  const detalleG = $derived(detalle && deGoogle && !detalleF ? descubrir.lista.find((g) => g.nombre === detalle) : null);
  const comparadas = $derived(comparar.map((n) => fuentes.lista.find((f) => f.nombre === n)).filter(Boolean));

  const bloqueada = (f) => f.estiloVista ? !f.estiloVista.editable : f.externa || f.error === "cloud-only" || f.origen === "sis" && (!ajustes.desbloqueadas || f.imprescindible);
  const motivo = (f) => f.estiloVista && !f.estiloVista.editable ? t("org.styleLock") : f.error === "cloud-only" ? t("cloudOnly") : f.externa ? t("externalFont") : (f.imprescindible ? t("candado.imprescindible") : t("candado.sistema"));
  // Las del sistema con candado no se enseñan salvo que se pida en ajustes
  // (en favoritas y colecciones sí: ahí las has puesto tú).
  // Sin ninguna carpeta configurada, las del sistema son lo que hay que enseñar.
  const visible = (f) => ajustes.verBloqueadas || sinCarpetas || f.origen !== "sis" || !bloqueada(f);
  // Por archivo, no por origen: si la familia también está instalada, cuenta como instalada.
  const favs = $derived(new Set(biblioteca.favoritas));

  // ---- listas ----
  // Páginas de la portada que reúnen estilos con algo en común, vengan de donde vengan.
  const PAGINAS = { duplicadas: (s) => s.duplicada };
  const base = $derived.by(() => {
    const l = fuentes.lista;
    if (seccion === "activas") return ajustes.agrupar ? instaladas.filter((f) => f.activa) : instaladas;
    if (seccion === "inactivas") return ajustes.agrupar ? instaladas.filter((f) => !f.activa) : instaladas;
    if (seccion === "sistema") return l.filter(f=>f.origen==="sis");
    if (seccion === "recientes") return recientes;
    if (seccion === "favoritas") return l.filter((f) => favs.has(f.nombre));
    if (coleccion) return l.filter((f) => coleccion.fuentes.includes(f.nombre));
    if (carpeta) return l.filter((f) => enCarpeta(f, carpeta));
    if (seccion === "carpetas") return enVigiladas;
    if (PAGINAS[seccion]) return instaladas.filter((f) => f.estilos.some(PAGINAS[seccion]));
    return instaladas;
  });
  const ql = $derived(q.trim().toLowerCase());
  function enOrigen(s) {
    if (PAGINAS[seccion]) return !!PAGINAS[seccion](s);
    const raices = carpeta ? [carpeta] : seccion === "carpetas" ? carpetas.map((c) => c.ruta) : null;
    return !raices || (s.fuentes?.length?s.fuentes:[s.archivo]).some(r=>r && raices.some((c) => dentro(r, c)));
  }
  const estilosBase=$derived(base.flatMap(f=>f.estilos.filter(enOrigen)));
  const lista=$derived(base.filter(f=>{
    if(filtros.favoritas && !favs.has(f.nombre) || filtros.categorias.length && !filtros.categorias.includes(f.categoria)) return false;
    if(ql || filtros.etiqueta) {
      const tags=palabrasDe(f);
      if(filtros.etiqueta && !tags.some(s=>s.toLowerCase()===filtros.etiqueta.toLowerCase())) return false;
      if(ql && ![f.nombre,grupoDe(f.nombre),...tags].some(s=>s.toLowerCase().includes(ql))) return false;
    }
    if(!f.estilos.length) return coincideEstilo(f,filtros);
    return f.estilos.some(s=>enOrigen(s) && coincideEstilo(s,filtros));
  }));
  $effect(() => {
    if (descubrir.lista.length && fuentes.lista.length) completarCategorias(fuentes.lista);
  });
  const instaladasNombres = $derived(new Set(fuentes.lista.map((f) => f.nombre.toLowerCase())));
  // Favoritas de Google Fonts sin instalar (marcarlas no instala nada: es una lista de deseos).
  const favGoogle = $derived(
    seccion === "favoritas"
      ? descubrir.lista.filter(
          (g) =>
            favs.has(g.nombre) &&
            !instaladasNombres.has(g.nombre.toLowerCase()) &&
            (!filtros.categorias.length || filtros.categorias.includes(g.categoria)) &&
            (!ql || g.nombre.toLowerCase().includes(ql)) &&
            filtros.estado !== "activas" && !filtros.variable && !filtros.color && !filtros.duplicada && !filtros.etiqueta && !Object.keys(filtros.rangos).length,
        )
      : [],
  );
  // Lo que se pinta: en favoritas, las instaladas y las de Google por orden alfabético.
  const familiasVista = $derived(
    favGoogle.length
      ? [...lista, ...favGoogle.map((g) => ({ google: g, nombre: g.nombre }))].sort((a, b) => a.nombre.localeCompare(b.nombre))
      : lista,
  );
  const gruposAbiertos = new SvelteSet();
  const listaVista=$derived(filasDeFamilias(familiasVista,gruposAbiertos).filter(f=>
    !f.estiloVista || enOrigen(f.estiloVista) && coincideEstilo(f.estiloVista,filtros)));
  const claveUnica = (f) => f.claveVista ?? JSON.stringify([!!f.google, f.nombre]);
  // Lo que pide la muestra (las caligráficas suben y bajan mucho), sin bajar de dos líneas de datos.
  const altoFila = $derived(Math.max(76, Math.ceil(tamano * 1.58) + 24));
  // En «ativas» e «inativas» el estado lo pone la sección.
  const estadoFijo = $derived(seccion === "activas" || seccion === "inactivas");
  function limpiarFiltros() {
    const estado = filtros.estado;
    filtros = vacios();
    if (estadoFijo) filtros.estado = estado;
  }
  const claveFila = f => f.claveVista || f.nombre;
  const seleccionadas = $derived(listaVista.filter(f => !f.google && !f.grupo && sel.has(claveFila(f))));
  const familiasSeleccionadas = $derived([...new Set(seleccionadas.map(f => f.nombre))]);
  const idEstilo = f => ({familia:f.nombre, nombre:f.estiloVista.nombre, peso:f.estiloVista.peso, cursiva:f.estiloVista.cursiva});
  // El catálogo solo hace falta si hay favoritas que no están instaladas.
  $effect(() => {
    if (seccion === "favoritas" && biblioteca.favoritas.some((n) => !instaladasNombres.has(n.toLowerCase()))) cargarCatalogo();
  });
  // El color de cada familia va con su puesto en el catálogo: no cambia al filtrar, y en
  // el orden normal no se repite al lado.
  const puestoGoogle = $derived(new Map([...descubrir.lista].sort((a, b) => a.popularidad - b.popularidad).map((g, i) => [g.nombre, i])));
  const listaGoogle = $derived.by(() => {
    const l = descubrir.lista.filter((g) => (!filtros.categorias.length || filtros.categorias.includes(g.categoria)) && (!ql || g.nombre.toLowerCase().includes(ql)));
    if (orden === "popularidad") return [...l].sort((a, b) => a.popularidad - b.popularidad);
    if (orden === "recientes") return [...l].sort((a, b) => (b.fecha > a.fecha ? 1 : b.fecha < a.fecha ? -1 : 0));
    return [...l].sort((a, b) => a.nombre.localeCompare(b.nombre));
  });

  const instaladas = $derived(fuentes.lista.filter((f) => visible(f) || carpetas.some((c) => enCarpeta(f, c.ruta))));
  const activasN = $derived(instaladas.filter((f) => f.activa).length);
  const recientes = $derived.by(() => {
    const porNombre = new Map(instaladas.map((f) => [f.nombre, f]));
    return biblioteca.recientes.map((n) => porNombre.get(n)).filter(Boolean);
  });
  const estadosInventario = $derived(ajustes.agrupar ? null : instaladas.flatMap(f => f.estilos.length ? f.estilos : [f]));
  const totalVista = $derived(estadosInventario?.length ?? instaladas.length);
  const activasVista = $derived(estadosInventario?.filter(s => s.activa).length ?? activasN);
  const cuentas = $derived({ sistema:fuentes.lista.filter(f=>f.origen==="sis").length, instaladas: totalVista, activas: activasVista, recientes: recientes.length,
    inactivas: totalVista - activasVista, descubrir: descubrir.lista.length || "", favoritas: biblioteca.favoritas.length });
  const carpetasCuenta = $derived(arbolCarpetas(carpetas, fuentes.directorios, fuentes.lista));

  // «Todas as fontes» de la página Pastas: las de todas las carpetas vigiladas.
  const enVigiladas = $derived(fuentes.lista.filter((f) => carpetas.some((c) => enCarpeta(f, c.ruta))));

  const enBiblioteca = $derived(seccion === "instaladas");
  const lateral = $derived(ajustes.navegacion !== "superior");
  const titulo = $derived(
    t({ inicio: "nav.home", activas: "nav.active", inactivas: "sec.inactivas", sistema: "sec.sistema", recientes: "sec.recientes", favoritas: "nav.favorites", descubrir: "nav.explore", carpetas: "nav.folders", duplicadas: "filter.duplicada" }[seccion] ?? "nav.library"),
  );
  const volverA = $derived(coleccion ? coleccion.nombre : carpeta ? nombreDe(carpeta) : titulo);
  const colorColeccion = $derived(coloresDe(biblioteca.colecciones.map((c) => c.id)));
  const raizElegida = $derived(carpeta ? carpetas.find((c) => c.ruta === carpeta) : null);
  const duplicadasN = $derived(instaladas.filter((f) => f.estilos.some(PAGINAS.duplicadas)).length);
  // Escribir en el buscador siempre lleva a una lista, estés donde estés.
  function alBuscar() {
    if (detalle || comparar.length) {
      detalle = null;
      comparar = [];
    }
    if (seccion === "inicio" || seccion === "colecciones" || (seccion === "carpetas" && !carpetas.length)) seccion = "instaladas";
  }
  // Importar desde Ajustes: el resumen ocupa su sitio (nunca un diálogo sobre otro).
  $effect(() => {
    if (intercambio.entrada) ajustesEn = null;
  });
  // Con el menú arriba no hay barra lateral: el árbol va al lado de la lista.
  const arbolAlLado = $derived(!lateral && (!!carpeta || (seccion === "carpetas" && carpetas.length > 0)));
  const vistaNormal = $derived(!detalleF && !detalleG && !comparadas.length);

  // Vistas previas de Descubrir: solo lo que se ve.
  let vistasGoogle = [];
  function alVerGoogle(items) {
    vistasGoogle = items;
    pedirVistas(items.map((g) => g.nombre), muestra);
  }
  function alVerFav(items) {
    vistasGoogle = items.filter((it) => it.google).map((it) => it.google);
    if (vistasGoogle.length) pedirVistas(vistasGoogle.map((g) => g.nombre), muestra);
  }
  $effect(() => {
    // Si cambia el texto de prueba, se pide solo lo que falte de lo que se ve.
    const m = muestra;
    if (enDescubrir || seccion === "favoritas") pedirVistas(vistasGoogle.map((g) => g.nombre), m);
  });

  // ---- acciones ----
  function irA(s) {
    seccion = s;
    posicion = 0;
    q = "";
    filtros = vacios();
    if (s==="activas" || s==="inactivas") filtros.estado=s;
    detalle = null;
    comparar = [];
    sel.clear();
    colAbierta = false;
    if (s === "descubrir") cargarCatalogo();
  }

  function aplicarGuardado(g) {
    irA("instaladas");
    filtros=structuredClone($state.snapshot(g.filtros));
    q=g.busqueda||"";
  }

  function abrirFamilia(f) {
    estiloInicial = f.estiloVista ?? null;
    deGoogle = false;
    detalle = f.nombre;
    sel.clear();
    biblioteca.recientes = [f.nombre, ...biblioteca.recientes.filter((n) => n !== f.nombre)].slice(0, 100);
  }

  function abrirGoogle(g) {
    estiloInicial = null;
    deGoogle = true;
    detalle = g.nombre;
    sel.clear();
  }

  async function alternarUna(f) {
    const activar = !f.activa;
    const r = await alternar(f.estiloVista ? [] : [f.nombre], activar, ajustes.desbloqueadas, f.estiloVista ? [idEstilo(f)] : []);
    if (r?.cambiadas) avisar("ok", t(activar ? "ok.activada" : "ok.desactivada", { n: f.nombre }), activar ? t("ok.yaSale") : "");
  }

  async function alternarVarias(fs, activar, limpiar = true) {
    const tocar = fs.filter(f => !bloqueada(f) && f.activa !== activar);
    if (limpiar) sel.clear();
    colAbierta = false;
    if (!tocar.length) return;
    const familias = tocar.filter(f => !f.estiloVista).map(f => f.nombre);
    const estilos = tocar.filter(f => f.estiloVista).map(idEstilo);
    const r = await alternar(familias, activar, ajustes.desbloqueadas, estilos);
    if (r?.cambiadas) {
      const base = activar ? "ok.activadas" : "ok.desactivadas";
      avisar("ok", t(r.cambiadas === 1 ? base + "1" : base, { n: r.cambiadas }), "");
    }
  }

  function aCol(id, nombres) {
    const c = biblioteca.colecciones.find((x) => x.id === id);
    if (!c) return (dialogoCol = { tipo: "nueva", nombres });
    aColeccion(id, nombres);
    avisar("ok", t("ok.aColeccion", { n: nombres.length === 1 ? nombres[0] : t("fuentesN", { n: nombres.length }), c: c.nombre }), "");
  }

  function crearColeccion(nombre, nombres = []) {
    const id = nuevaColeccion(nombre);
    if (nombres.length) {
      aCol(id, nombres);
      sel.clear();
    } else irA("col:" + id);
  }

  function borrarColeccion(id) {
    eliminarColeccion(id);
    if (seccion === "col:" + id) irA("colecciones");
    avisar("ok", t("ok.colEliminada"), t("ok.siguenInstaladas"));
  }

  async function activarColeccion(activar) {
    if (!coleccion) return;
    const n = coleccion.fuentes;
    const fs = n.map((x) => fuentes.lista.find((f) => f.nombre === x)).filter((f) => f && !bloqueada(f) && f.activa !== activar);
    if (fs.length) await alternar(fs.map((f) => f.nombre), activar, ajustes.desbloqueadas);
    if (activar) avisar("ok", t("ok.colActivada"), t("ok.colListas", { n: n.length }));
    else avisar("ok", t("ok.colDesactivada"), "");
  }

  async function anadirCarpeta(principal = false) {
    if (!enTauri) return;
    const seleccion = await llamar("anadir_carpeta");
    if (!seleccion) return;
    carpetas = seleccion.carpetas;
    if (principal === true || !ajustes.carpetaPrincipal) {
      ajustes.carpetaPrincipal = seleccion.ruta;
    }
    ajustesEn = null;
    irA("car:" + seleccion.ruta);
    leyendo = seleccion.ruta;
    try {
      await actualizarFuentes();
    } finally {
      leyendo = null;
    }
    avisar("ok", t("ok.carpeta"), t("ok.carpetaTexto"));
  }

  // Lo que se sacó de los ZIP para la vista previa, si no lo está usando otro diálogo.
  const limpiarImportacion = () => { if (!instalando) llamar("limpiar_importacion").catch(() => {}); };

  async function instalarArchivos(copias, activar) {
    const destino = ajustes.carpetaPrincipal;
    instalando = null;
    const r = await agregarArchivos(copias);
    limpiarImportacion();
    if (!r || !r.instaladas.length) return;
    const titulo = r.instaladas.length === 1 ? t("ok.instalada", { n: r.instaladas[0] }) : t("ok.instaladas", { n: r.instaladas.length });
    const hechas = activar ? await alternar(r.instaladas, true, ajustes.desbloqueadas) : null;
    avisar("ok", titulo, hechas ? t("ok.yaSale") : destino ? t("drop.copiado", { c: nombreDe(destino) }) : t("drop.interna"));
  }

  async function quitarCarpeta(ruta) {
    carpetas = await llamar("quitar_carpeta", { ruta });
    sinCarpetas = !carpetas.length;
    if (ajustes.carpetaPrincipal === ruta) {
      ajustes.carpetaPrincipal = "";
      if (ajustes.primeraPantalla === "carpeta") ajustes.primeraPantalla = "inicio";
    }
    await actualizarFuentes();
    if (carpeta && (carpeta === ruta || dentro(carpeta, ruta)) && !carpetas.some((c) => carpeta === c.ruta || dentro(carpeta, c.ruta))) irA(lateral ? "instaladas" : "carpetas");
    avisar("ok", t("ok.carpetaQuitada"), t("ok.carpetaQuitadaTexto"));
  }

  // Shift+clic: añade todo lo que hay entre el último clic normal y este.
  let ancla = null;
  function seleccionar(f, e) {
    const clave = claveFila(f);
    const claves = e?.shiftKey ? tramo(listaVista.filter((x) => !x.google && !x.grupo).map(claveFila), ancla, clave) : null;
    if (claves) for (const k of claves) sel.add(k);
    else {
      if (sel.has(clave)) sel.delete(clave);
      else sel.add(clave);
      ancla = clave;
    }
    colAbierta = false;
  }

  function arrastrar(e, f) {
    empezarArrastre(
      e,
      () => (sel.has(claveFila(f)) ? familiasSeleccionadas : [f.nombre]),
      (id, nombres) => {
        aCol(id, nombres);
        sel.clear();
      },
    );
  }

  /** Último tramo de una ruta, para nombrar la carpeta principal en avisos. */
  const nombreDe = (ruta) => ruta.split(/[\\/]/).filter(Boolean).pop() ?? ruta;

  // ---- Ctrl + rueda: tamaño de las muestras, no zoom de la ventana ----
  // Con addEventListener porque hace falta passive: false para poder cancelar el zoom.
  $effect(() => {
    const rueda = (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const paso = e.deltaY < 0 ? 2 : -2;
      ajustes.tamano = Math.min(96, Math.max(10, Math.round(ajustes.tamano) + paso));
    };
    window.addEventListener("wheel", rueda, { passive: false });
    return () => window.removeEventListener("wheel", rueda);
  });

  // ---- teclado ----
  const conLista = $derived(vistaNormal && !["inicio", "colecciones"].includes(seccion) && !(seccion === "carpetas" && !carpetas.length));
  function favoritasDeSeleccion() {
    const n = familiasSeleccionadas;
    aFavoritas(n);
    sel.clear();
    avisar("ok", t("ok.aFavoritas", { n: n.length }), "");
  }
  function compararSeleccion() {
    if (familiasSeleccionadas.length < 2 || familiasSeleccionadas.length > 4) return;
    comparar = familiasSeleccionadas;
    sel.clear();
  }
  // Lo que hace cada atajo de Ajustes, aparte de buscar y de los de la selección.
  const ACCIONES = {
    ajustes: () => (ajustesEn = "aspecto"),
    inicio: () => irA("inicio"),
    biblioteca: () => irA("instaladas"),
    explorar: () => irA("descubrir"),
    colecciones: () => irA("colecciones"),
    carpetas: () => irA(lateral && carpetas.length ? "car:" + carpetas[0].ruta : "carpetas"),
    volver() {
      if (comparar.length) return (comparar = []);
      if (detalle) return (detalle = null);
      const antes = seccionAnterior(seccion, lateral);
      if (antes) irA(antes);
    },
    filtros: () => conLista && !enDescubrir && (panelFiltros = true),
    vista() {
      if (!conLista) return;
      const clave = enDescubrir ? "vistaExplorar" : "vista";
      ajustes[clave] = ajustes[clave] === "lista" ? "cuadricula" : "lista";
    },
    favorita() {
      if (detalleF || detalleG) alternarFavorita((detalleF ?? detalleG).nombre);
      else if (conLista && familiasSeleccionadas.length) favoritasDeSeleccion();
    },
    comparar: () => conLista && compararSeleccion(),
    instalar: () => fuentes.ocupado || (instalando = []),
    nuevaColeccion: () => (dialogoCol = { tipo: "nueva" }),
  };
  function tecla(e) {
    if (document.querySelector('dialog[open], [popover="auto"]:popover-open')) return;
    if (ajustesEn || splash) return;
    const combo = comboDe(e) ?? "";
    const tag = e.target?.tagName ?? "";
    const escribiendo = tag === "TEXTAREA" || (tag === "INPUT" && e.target.type !== "range");
    if (combo === ajustes.atajos.buscar) {
      e.preventDefault();
      const campo = buscaInicio ?? buscador;
      campo?.focus();
      campo?.select();
      return;
    }
    if (e.key === "Escape") {
      if (escribiendo) return e.target.blur();
      if (colAbierta) colAbierta = false;
      else if (comparar.length) comparar = [];
      else if (detalle) detalle = null;
      else sel.clear();
      return;
    }
    // El resto: los que van solos (espacio, por ejemplo) no se tocan mientras se escribe.
    const accion = (!escribiendo || /^(Ctrl|Alt)\+/.test(combo)) && Object.keys(ACCIONES).find((k) => ajustes.atajos[k] === combo);
    if (accion && !(escribiendo && ["favorita", "volver"].includes(accion))) {
      e.preventDefault();
      return ACCIONES[accion]();
    }
    if (escribiendo || !vistaNormal || enDescubrir || ["inicio", "colecciones"].includes(seccion)) return;
    // Con el foco en un botón, espacio lo pulsa.
    if (tag === "BUTTON" && e.key === " ") return;
    if (combo === ajustes.atajos.todas) {
      e.preventDefault();
      for (const f of listaVista) if (!f.google && !f.grupo) sel.add(claveFila(f));
      return;
    }
    if (combo === ajustes.atajos.alternar && sel.size) {
      e.preventDefault();
      const algunaApagada = seleccionadas.some(f => !bloqueada(f) && !f.activa);
      alternarVarias(seleccionadas, algunaApagada, false);
    }
  }

  // ---- bandeja ----
  // El menú de la bandeja enseña cómo están las fuentes, con el tema y el idioma de la app.
  $effect(() => {
    if (!enTauri || !esWindows) return;
    const n = carpetas.length;
    const estado = n === 1 ? t("menu.carpeta") : n ? t("menu.carpetas", { n }) : t("menu.activas", { a: activasN, n: instaladas.length });
    const datos = { estado, carpetas: n, tema: temaActual(), idioma: ajustes.idioma };
    const id = setTimeout(() => llamar("poner_bandeja", datos).catch(() => {}), 300);
    return () => clearTimeout(id);
  });

  // ---- arranque ----
  onMount(() => {
    let dejarSync;
    let montada = true;
    iniciarBiblioteca().then(() => { if (montada) dejarSync = iniciarSync(); });
    const dejarAdobe = iniciarAdobe();
    const dejarActualizador = iniciarActualizador();
    iniciarFuentes();
    precargar(muestra);
    if (seccion === "descubrir") cargarCatalogo();
    llamar("carpetas").then((l) => ((carpetas = l), (sinCarpetas = !l.length)));
    if (!enTauri) return dejarActualizador;
    // Fuentes instaladas o quitadas con otros programas: se comprueban al volver a
    // la ventana, como mucho cada 15 s (solo se releen los archivos que cambian).
    let ultimaVuelta = Date.now();
    const alVolver = () => {
      if (fuentes.ocupado || leyendo || Date.now() - ultimaVuelta < 15000) return;
      ultimaVuelta = Date.now();
      actualizarFuentes();
    };
    window.addEventListener("focus", alVolver);
    // Lo que se pide desde el menú de la bandeja (la ventana ya está a la vista).
    let quitarBandeja;
    import("@tauri-apps/api/event").then(async ({ listen }) => {
      quitarBandeja = await listen("bandeja", ({ payload }) => {
        if (payload === "buscar") {
          ajustesEn = null;
          if (seccion !== "instaladas") irA("instaladas");
          setTimeout(() => buscador?.focus(), 50);
        } else if (payload === "descubrir") {
          ajustesEn = null;
          irA("descubrir");
        } else if (payload === "ajustes") ajustesEn = "aspecto";
      });
    });
    let quitar;
    import("@tauri-apps/api/webview").then(async ({ getCurrentWebview }) => {
      // Archivos arrastrados desde fuera (el explorador). Lo de dentro de la
      // app no usa el arrastre del navegador, así que aquí nunca llega.
      quitar = await getCurrentWebview().onDragDropEvent(({ payload: p }) => {
        if (p.type === "enter") soltando = (p.paths ?? []).length > 0;
        else if (p.type === "leave") soltando = false;
        else if (p.type === "drop") {
          soltando = false;
          // Archivos o carpetas: qué son de verdad lo mira Rust (ver DialogoInstalar).
          if (p.paths?.length && !document.querySelector("dialog[open]:not([data-instalar])")) instalando = p.paths;
        }
      });
    });
    return () => {
      montada = false;
      dejarSync?.();
      dejarAdobe();
      dejarActualizador();
      window.removeEventListener("focus", alVolver);
      quitar?.();
      quitarBandeja?.();
    };
  });
</script>

<svelte:window onkeydown={tecla} />
<MenuFuentes lista={listaVista} seleccion={seleccionadas} {bloqueada} onalternar={alternarVarias} onabrir={abrirFamilia} oncoleccion={aCol}/>

{#snippet fila(f)}
  <Fila onetiqueta={s=>filtros.etiqueta=s}
    {f}
    estilo={estiloDe(f, f.estiloVista)}
    {muestra}
    {tamano}
    sel={sel.has(claveFila(f))}
    fav={favs.has(f.nombre)}
    bloqueada={bloqueada(f)}
    motivo={motivo(f)}
    icono={f.error === "cloud-only" ? "cloud_download" : f.externa ? "link_off" : "lock"}
    onsel={(e) => seleccionar(f, e)}
    onabrir={() => abrirFamilia(f)}
    onalternar={() => alternarUna(f)}
    onfav={() => alternarFavorita(f.nombre)}
    onarrastre={(e) => arrastrar(e, f)}
  />
{/snippet}

{#snippet tarjeta(f)}
  <Tarjeta
    {f}
    estilo={estiloDe(f, f.estiloVista)}
    sel={sel.has(claveFila(f))}
    fav={favs.has(f.nombre)}
    bloqueada={bloqueada(f)}
    motivo={motivo(f)}
    icono={f.error === "cloud-only" ? "cloud_download" : f.externa ? "link_off" : "lock"}
    onsel={(e) => seleccionar(f, e)}
    onabrir={() => abrirFamilia(f)}
    onalternar={() => alternarUna(f)}
    onfav={() => alternarFavorita(f.nombre)}
    onarrastre={(e) => arrastrar(e, f)}
  />
{/snippet}

{#snippet filaGoogle(g)}
  <FilaGoogle
    {g}
    {muestra}
    {tamano}
    instalada={instaladasNombres.has(g.nombre.toLowerCase())}
    pct={descubrir.descargas[g.nombre]}
    fav={favs.has(g.nombre)}
    onabrir={() => abrirGoogle(g)}
    onfav={() => alternarFavorita(g.nombre)}
    oninstalar={() => instalarGoogle(g.nombre, ponerLista)}
  />
{/snippet}

{#snippet tarjetaExplorar(g)}
  <TarjetaExplorar
    {g}
    color={VIVOS[(puestoGoogle.get(g.nombre) ?? 0) % VIVOS.length]}
    muestra={muestraPropia}
    instalada={instaladasNombres.has(g.nombre.toLowerCase())}
    pct={descubrir.descargas[g.nombre]}
    fav={favs.has(g.nombre)}
    onabrir={() => abrirGoogle(g)}
    onfav={() => alternarFavorita(g.nombre)}
    oninstalar={() => instalarGoogle(g.nombre, ponerLista)}
  />
{/snippet}

{#snippet grupoPersonal(it)}
  <button class="grupo-personal" aria-expanded={gruposAbiertos.has(it.grupo)} onclick={() => gruposAbiertos.has(it.grupo) ? gruposAbiertos.delete(it.grupo) : gruposAbiertos.add(it.grupo)}>
    <Icono n={gruposAbiertos.has(it.grupo) ? "keyboard_arrow_down" : "chevron_right"} /><b>{it.grupo}</b>
    <small>{t("org.groupMembers")} · {it.cantidad}</small>
  </button>
{/snippet}

{#snippet filaFav(it)}
  {#if it.grupo}{@render grupoPersonal(it)}
  {:else if it.google}
    <FilaGoogle
      g={it.google}
      {muestra}
      {tamano}
      sinInstalar
      instalada={false}
      pct={descubrir.descargas[it.nombre]}
      fav={favs.has(it.nombre)}
      onabrir={() => abrirGoogle(it.google)}
      onfav={() => alternarFavorita(it.nombre)}
      oninstalar={() => instalarGoogle(it.nombre, ponerLista)}
    />
  {:else}
    {@render fila(it)}
  {/if}
{/snippet}

{#snippet tarjetaFav(it)}
  {#if it.grupo}{@render grupoPersonal(it)}
  {:else if it.google}
    <TarjetaGoogle
      g={it.google}
      pct={descubrir.descargas[it.nombre]}
      fav={favs.has(it.nombre)}
      onabrir={() => abrirGoogle(it.google)}
      onfav={() => alternarFavorita(it.nombre)}
      oninstalar={() => instalarGoogle(it.nombre, ponerLista)}
    />
  {:else}
    {@render tarjeta(it)}
  {/if}
{/snippet}

{#snippet herramientas(chips)}
  <div class="herramientas" data-barra>
    <div class="chips">
      {#if chips}
        <div class="chips" role="group" aria-label={t("estado.filtrar")}>
          {#each ["todas", "activas", "inactivas"] as k (k)}<button type="button" class="btn chip tono" style={pintarFiltro(k)} aria-pressed={filtros.estado === k} onclick={() => (filtros.estado = k)}>{t("vista." + k)}</button>{/each}
        </div>
      {/if}
      <button type="button" class="btn chip tono" style={pintarFiltro("variable")} aria-pressed={filtros.variable} onclick={() => (filtros.variable = !filtros.variable)}>{t("filter.variable")}</button>
      <button type="button" class="btn" aria-haspopup="dialog" onclick={() => (panelFiltros = true)}><Icono n="filter_list" />{t("filter.title")}</button>
      {#each puestos(filtros, t).filter((p) => p.id !== "variable") as p (p.id)}<button type="button" class="puesto" aria-label={t("filter.quitar", { n: p.texto })} onclick={p.quitar}>{p.texto}<Icono n="close" tam={16} /></button>{/each}
      {#if cantidad(filtros) - (estadoFijo ? 1 : 0) > 0}<button type="button" class="enlace" onclick={limpiarFiltros}>{t("filter.clear")}</button>{/if}
      {#if !lateral && enBiblioteca}
        {#each ajustes.filtrosGuardados as g (g.nombre)}<button type="button" class="btn chip" onclick={() => aplicarGuardado(g)}>{g.nombre}</button>{/each}
      {/if}
    </div>
    <div class="prueba">
      {@render pruebas()}
      <Segmentado
        etiqueta={t("vista.modo")}
        opciones={[{ valor: "lista", icono: "view_list", titulo: t("list") }, { valor: "cuadricula", icono: "grid_view", titulo: t("grid") }]}
        valor={ajustes.vista}
        onelegir={(v) => (ajustes.vista = v)}
      />
    </div>
  </div>
{/snippet}

{#snippet pruebas(conTamano = true)}
  <label class="campo-texto texto-prueba">
    <Icono n="edit" />
    <input list="muestras-guardadas" bind:value={muestraPropia} placeholder={muestraDefecto} aria-label={t("typeSomething")} spellcheck="false" />
    {#if muestraPropia}<button type="button" class="reset" title={t("resetText")} aria-label={t("resetText")} onclick={() => (muestraPropia = "")}><Icono n="close" tam={16} /></button>{/if}
  </label>
  <datalist id="muestras-guardadas">{#each muestras as frase}<option value={frase}></option>{/each}</datalist>
  {#if conTamano}<label class="campo-texto tamano" title={t("tamano")}>
    <span aria-hidden="true" class="pq">A</span>
    <input type="range" min="10" max="96" bind:value={ajustes.tamano} aria-label={t("tamano")} />
    <span aria-hidden="true" class="gr">A</span>
    <span class="num n">{tamano}</span>
  </label>{/if}
{/snippet}

{#snippet acciones()}
  <button type="button" class="btn" onclick={() => anadirCarpeta()}><Icono n="create_new_folder" />{t("nav.add")}</button>
  <button type="button" class="btn principal" disabled={fuentes.ocupado} onclick={() => (instalando = [])}><Icono n="add" />{t("home.instalar")}</button>
{/snippet}

{#snippet barraCarpetas()}
  <div class="encabezado carpeta">
    <div>
      <h1>{t("nav.folders")}</h1>
      <p>{cuantas("carpetas", carpetas.length)} · {cuantas("familias", enVigiladas.length)}</p>
    </div>
    <button type="button" class="btn" onclick={() => anadirCarpeta()}><Icono n="create_new_folder" />{t("nav.add")}</button>
  </div>
{/snippet}

{#snippet cabezaLista()}
  {#if coleccion}
    <button type="button" class="volver" onclick={() => irA("colecciones")}><Icono n="arrow_back" />{t("nav.collections")}</button>
    <Portada color={colorColeccion[coleccion.id]} sobre={cuantas("familias", coleccion.fuentes.length) + " · " + t("fila.activas", { n: base.filter((f) => f.activa).length })} titulo={coleccion.nombre} numero={coleccion.fuentes.length}>
      <button type="button" class="btn principal" disabled={!coleccion.fuentes.length} onclick={() => activarColeccion(true)}>{t("activateAll")}</button>
      <button type="button" class="btn" disabled={!coleccion.fuentes.length} onclick={() => activarColeccion(false)}>{t("deactivate")}</button>
      <button type="button" class="btn" onclick={() => (dialogoCol = { tipo: "renombrar", coleccion })}><Icono n="edit" />{t("col.renombrar")}</button>
      <button type="button" class="btn" onclick={() => (dialogoCol = { tipo: "eliminar", coleccion })}><Icono n="delete" />{t("col.eliminar")}</button>
    </Portada>
    {@render herramientas(true)}
  {:else if carpeta}
    <Portada color="ambar" titulo={nombreDe(carpeta)} texto={carpeta + " · " + cuantas("familias", base.length)} icono="folder_open" baja nivel={lateral ? 1 : 2}>
      <button type="button" class="btn principal" onclick={() => llamar("mostrar_carpeta", { ruta: carpeta }).catch((e) => avisar("err", t("err.una"), String(e)))}>{t(esWindows ? "car.mostrar" : "car.mostrarOtro")}</button>
      {#if raizElegida}<button type="button" class="btn" onclick={() => quitarCarpeta(carpeta)}>{t("car.parar")}</button>{/if}
    </Portada>
    {@render herramientas(true)}
  {:else if arbolAlLado}
    {@render herramientas(true)}
  {:else}
    <div class="encabezado">
      <div>
        {#if seccionAnterior(seccion, lateral) && (!lateral || PAGINAS[seccion])}<button type="button" class="volver" onclick={() => irA("inicio")}><Icono n="arrow_back" />{t("nav.home")}</button><br />{/if}
        <h1>{titulo}</h1>
        <p>
          {#if enDescubrir}{t("explorar.sub")}
          {:else if ql}{t("home.resultados", { q: q.trim() })} · {cuantas("familias", lista.length)}
          {:else if enBiblioteca}{t("home.sub", { n: cuantas("familias", instaladas.length), a: activasN.toLocaleString(ajustes.idioma) })}
          {:else}{cuantas("familias", lista.length + favGoogle.length)}{/if}
        </p>
      </div>
      {#if enBiblioteca}<div class="acciones">{@render acciones()}</div>{/if}
    </div>
    {#if enDescubrir}
      <div class="herramientas" data-barra>
        <div class="chips" role="group" aria-label={t("grupo.categorias")}>
          <button type="button" class="btn chip" aria-pressed={!filtros.categorias.length} onclick={() => (filtros.categorias = [])}>{t("vista.todas")}</button>
          {#each ["serif", "sans", "display", "mono", "script", "otros"] as c (c)}<button type="button" class="btn chip tono" style={pintarCategoria(c)} aria-pressed={filtros.categorias[0] === c} onclick={() => (filtros.categorias = filtros.categorias[0] === c ? [] : [c])}><IconoCategoria {c} />{t("cat." + c)}</button>{/each}
        </div>
        <Segmentado etiqueta={t("orden.titulo")} opciones={["popularidad", "recientes", "alfabetico"].map((v) => ({ valor: v, etiqueta: t("orden." + v) }))} valor={orden} onelegir={(v) => (orden = v)} />
        <div class="prueba">
          {@render pruebas(ajustes.vistaExplorar === "lista")}
          <Segmentado etiqueta={t("vista.modo")} opciones={[{ valor: "lista", icono: "view_list", titulo: t("list") }, { valor: "cuadricula", icono: "grid_view", titulo: t("grid") }]} valor={ajustes.vistaExplorar} onelegir={(v) => (ajustes.vistaExplorar = v)} />
        </div>
      </div>
    {:else}
      {@render herramientas(!estadoFijo)}
    {/if}
  {/if}
{/snippet}

{#snippet sinNada()}
  {#if fuentes.cargando}
    {#if fuentes.esqueleto}<Esqueleto />{/if}
  {:else if cantidad(filtros) - (estadoFijo ? 1 : 0) > 0}
    <Vacio icono="filter_list" color="violeta" titulo={t("vacio.lista")} boton={t("filter.clear")} onboton={limpiarFiltros} />
  {:else if seccion === "favoritas" && !ql && !base.length && !favGoogle.length}
    <Vacio icono="favorite" color="rosa" titulo={t("vacio.favTitulo")} texto={t("vacio.favTexto")} boton={t("vacio.favBoton")} onboton={() => irA("instaladas")} />
  {:else if ql}
    <Vacio
      titulo={t("vacio.nada", { q: q.trim() })}
      texto={t("vacio.nadaTexto")}
      boton={t("vacio.buscarGoogle")}
      onboton={() => {
        const b = q;
        irA("descubrir");
        q = b;
      }}
    />
  {:else if carpeta && leyendo === carpeta}
    <Vacio icono="sync" color="ambar" girando titulo={t("vacio.leyendo")} texto={t("vacio.leyendoTexto")} />
  {:else}
    <Vacio icono={coleccion ? "folder_special" : carpeta ? "folder_open" : "text_fields"} color={coleccion ? colorColeccion[coleccion.id] : "ambar"} titulo={t("vacio.lista")} texto={coleccion ? t("vacio.colTexto") : carpeta ? t("vacio.carTexto") : ""} />
  {/if}
{/snippet}

{#snippet sinGoogle()}
  {#if descubrir.lista.length}
    <Vacio titulo={t("vacio.nada", { q: q.trim() })} texto={t("vacio.nadaGoogle")} boton={t("vacio.borrar")} onboton={() => (q = "")} />
  {:else if descubrir.error}
    <Vacio icono="wifi_off" color="ambar" titulo={t("g.sinRed")} texto={descubrir.error} boton={t("g.reintentar")} onboton={() => cargarCatalogo(true)} />
  {:else}
    <Esqueleto />
  {/if}
{/snippet}

<div class="ventana" class:lateral>
  {#if lateral}
    <Lateral
      {seccion}
      {cuentas}
      onapoyar={() => abrirWeb("apoyar")}
      bind:q
      bind:buscador
      onbuscar={alBuscar}
      guardados={ajustes.filtrosGuardados} onguardado={aplicarGuardado}
      colecciones={biblioteca.colecciones}
      carpetas={carpetasCuenta}
      bind:renombrando
      onseccion={irA}
      onnueva={() => (dialogoCol = { tipo: "nueva" })}
      onrenombrar={renombrar}
      onanadirCarpeta={anadirCarpeta}
      onajustes={() => (ajustesEn = "aspecto")}
      onacerca={() => (ajustesEn = "acerca")}
    />
  {:else}
    <Superior sinBusca={seccion === "inicio" && vistaNormal} {seccion} bind:q bind:buscador onbuscar={alBuscar} onseccion={irA} onapoyar={() => abrirWeb("apoyar")} onajustes={() => (ajustesEn = "aspecto")} />
  {/if}

  <main>
    {#if lateral}<div class="franja" data-tauri-drag-region>{#if esWindows}<Controles />{/if}</div>{/if}

    {#if detalleF}
      <Especimen
        f={detalleF} inicial={estiloInicial}
        {muestra}
        fav={favs.has(detalleF.nombre)}
        bloqueada={bloqueada(detalleF)}
        motivo={motivo(detalleF)}
        volver={volverA}
        onvolver={() => (detalle = null)}
        onestilo={s => alternarUna({...detalleF, estiloVista:s, activa:s.activa})}
        onalternar={() => alternarUna(detalleF)}
        onfav={() => alternarFavorita(detalleF.nombre)}
      />
    {:else if detalleG}
      <PreviaGoogle
        g={detalleG}
        {muestra}
        pct={descubrir.descargas[detalleG.nombre]}
        fav={favs.has(detalleG.nombre)}
        volver={volverA}
        onvolver={() => (detalle = null)}
        onfav={() => alternarFavorita(detalleG.nombre)}
        oninstalar={() => instalarGoogle(detalleG.nombre, ponerLista)}
      />
    {:else if comparadas.length}
      <Comparar
        familias={comparadas}
        {muestra}
        bind:texto={muestraPropia}
        volver={volverA}
        onvolver={() => (comparar = [])}
        onquitar={(n) => (comparar = comparar.length <= 2 ? [] : comparar.filter((x) => x !== n))}
      />
    {:else if seccion === "inicio"}
      <Inicio
        total={instaladas.length}
        carpetas={carpetas.length}
        resumen={t("home.sub", { n: cuantas("familias", instaladas.length), a: activasN.toLocaleString(ajustes.idioma) })}
        activas={activasN}
        favoritas={biblioteca.favoritas.length}
        {recientes}
        sistema={cuentas.sistema}
        duplicadas={duplicadasN}
        colecciones={biblioteca.colecciones.length}
        candidatas={instaladas}
        listaColecciones={biblioteca.colecciones}
        colores={colorColeccion}
        {muestra}
        bind:campo={buscaInicio}
        ongoogle={abrirGoogle}
        oninstalar={(g) => instalarGoogle(g.nombre, ponerLista)}
        ontodos={(s, texto) => { irA(s); q = s === "colecciones" ? "" : texto; }}
        invitar={sinCarpetas && !ajustes.sinInvitar}
        onanadir={() => anadirCarpeta(true)}
        onahorano={() => (ajustes.sinInvitar = true)}
        {acciones}
        onir={irA}
        onabrir={(f) => abrirFamilia(f)}
      />
    {:else if seccion === "colecciones"}
      <Colecciones onabrir={(id) => irA("col:" + id)} onnueva={() => (dialogoCol = { tipo: "nueva" })} />
    {:else if seccion === "carpetas" && !carpetas.length}
      <Vacio icono="create_new_folder" color="ambar" titulo={t("car.vacioTitulo")} texto={t("car.vacioTexto")} boton={t("nav.add")} onboton={() => anadirCarpeta()} />
    {:else}
      {#if arbolAlLado}<div class="sobre-arbol">{@render barraCarpetas()}</div>{/if}
      <div class="cuerpo" class:con-arbol={arbolAlLado}>
      {#if arbolAlLado}
        <section class="arbol" aria-label={t("nav.folders")}>
          <div class="ramaje"><Arbol carpetas={carpetasCuenta} actual={carpeta} todas={enVigiladas.length} onir={(ruta) => irA(ruta ? "car:" + ruta : "carpetas")} /></div>
          <div class="leyenda" aria-hidden="true"><span><i class="punto todo"></i>{t("car.activa")}</span><span><i class="punto parte"></i>{t("car.parcial")}</span><span><i class="punto"></i>{t("car.inactiva")}</span></div>
        </section>
      {/if}
      {#key seccion + (enDescubrir ? ajustes.vistaExplorar : ajustes.vista)}
        {#if enDescubrir && ajustes.vistaExplorar === "cuadricula"}
          <ListaVirtual bind:posicion items={listaGoogle} alto={250} minAncho={230} gap={20} clave={(g) => g.nombre} fila={tarjetaExplorar} cabeza={cabezaLista} vacio={sinGoogle} reinicio={q + orden + filtros.categorias} alVer={alVerGoogle} />
        {:else if enDescubrir}
          <ListaVirtual bind:posicion hoja items={listaGoogle} alto={altoFila} clave={(g) => g.nombre} fila={filaGoogle} cabeza={cabezaLista} vacio={sinGoogle} reinicio={q + orden + filtros.categorias} alVer={alVerGoogle} />
        {:else if ajustes.vista === "cuadricula"}
          <ListaVirtual bind:posicion items={listaVista} alto={200} minAncho={220} gap={16} clave={claveUnica} fila={tarjetaFav} cabeza={cabezaLista} vacio={sinNada} reinicio={q + JSON.stringify(filtros)} alVer={alVerFav} />
        {:else}
          <ListaVirtual bind:posicion hoja items={listaVista} alto={altoFila} clave={claveUnica} fila={filaFav} cabeza={cabezaLista} vacio={sinNada} reinicio={q + JSON.stringify(filtros)} alVer={alVerFav} />
        {/if}
      {/key}
      </div>
    {/if}

    {#if seleccionadas.length && vistaNormal && !enDescubrir && !arrastre.activo}
      <BarraSeleccion
        n={seleccionadas.length}
        colecciones={biblioteca.colecciones}
        bind:abierta={colAbierta}
        onactivar={() => alternarVarias(seleccionadas, true)}
        ondesactivar={() => alternarVarias(seleccionadas, false)}
        onfavoritas={favoritasDeSeleccion}
        oncoleccion={(id) => {
          aCol(id, familiasSeleccionadas);
          if (id) sel.clear();
          colAbierta = false;
        }}
        oncomparar={compararSeleccion}
        onlimpiar={() => sel.clear()}
      />
    {/if}

    {#if arrastre.activo}<FajaColecciones colecciones={biblioteca.colecciones} />{/if}
    {#if soltando && !instalando}
      <div class="soltar">
        <div class="marco">
          <Icono n="upload_file" tam={64} />
          <span class="st">{ajustes.carpetaPrincipal ? t("drop.titulo", { c: nombreDe(ajustes.carpetaPrincipal) }) : t("dropTitle")}</span>
          <span class="sx">{t("dropText")}</span>
        </div>
      </div>
    {/if}
  </main>

  {#if arrastre.activo}
    <div class="fantasma" style:left="{arrastre.x + 12}px" style:top="{arrastre.y + 10}px">
      <Icono n="drag_pan" />{arrastre.nombres.length === 1 ? arrastre.nombres[0] : t("fuentesN", { n: arrastre.nombres.length })}
    </div>
  {/if}

  {#if ajustesEn}
<Ajustes {carpetas} onanadirCarpeta={() => anadirCarpeta()} onquitarCarpeta={quitarCarpeta} onelegirCarpeta={() => anadirCarpeta(true)} bind:pestana={ajustesEn} oncerrar={() => (ajustesEn = null)} onweb={abrirWeb} onnovedades={() => ((ajustesEn = null), (novedades = true))} />
  {/if}

  {#if instalando}<DialogoInstalar rutas={instalando} {soltando} destino={ajustes.carpetaPrincipal} oncerrar={() => { if (instalando) { instalando = null; limpiarImportacion(); } }} oncopiar={instalarArchivos} />{/if}
  {#if intercambio.entrada && !ajustesEn}<DialogoImportar />{/if}
  {#if panelFiltros && vistaNormal && !enDescubrir}<Filtros bind:filtros busqueda={q} estilos={estilosBase} {estadoFijo} total={lista.length + favGoogle.length} onlimpiar={limpiarFiltros} oncerrar={() => (panelFiltros = false)} />{/if}
  {#if bienvenida && !splash}<BoasVindas oncerrar={cerrarBienvenida} />{/if}
  {#if novedades && !splash}<Novedades oncerrar={() => (novedades = false)} onweb={abrirWeb} />{/if}
  {#if dialogoCol}<DialogoColeccion que={dialogoCol} oncerrar={() => (dialogoCol = null)} oncrear={crearColeccion} onrenombrar={renombrar} oneliminar={borrarColeccion} />{/if}

  {#if !arrastre.activo}<Avisos onweb={abrirWeb} elevados={seleccionadas.length > 0 && vistaNormal && !enDescubrir} />{/if}

  {#if splash}
    <div class="splash">
      <Marca ancho={300} />
    </div>
  {/if}
</div>

<style>
  .grupo-personal { display: flex; align-items: center; flex-wrap: wrap; align-content: center; gap: 4px 12px; min-width: 0; padding: 0 24px 0 20px; border: 0; border-top: 1px solid var(--line); background: transparent; color: var(--ink); font-size: 15px; text-align: left; }
  .grupo-personal:hover { background: var(--hov); }
  .grupo-personal b { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
  .grupo-personal small { color: var(--ink2); font-size: var(--fs-small); }
  .ventana { position: relative; height: calc(100dvh / var(--ui-scale,1)); overflow: hidden; display: grid; grid-template-rows: auto minmax(0, 1fr); }
  .ventana.lateral { grid-template: minmax(0, 1fr) / 264px minmax(0, 1fr); }
  main { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 0; container-type: inline-size; }
  .ventana:not(.lateral) main { padding-top: 16px; }
  .franja { flex: none; height: 56px; display: flex; align-items: center; justify-content: flex-end; padding: 0 12px; }

  .cuerpo { flex: 1; min-height: 0; position: relative; display: flex; }
  .sobre-arbol { flex: none; padding: 0 40px; }
  .arbol { flex: none; align-self: flex-start; display: flex; flex-direction: column; width: 320px; max-height: calc(100% - 24px); margin: 0 -16px 24px 40px; border: 1px solid var(--line); border-radius: 30px; background: var(--card); overflow: hidden; }
  .ramaje { min-height: 0; padding: 14px 14px 10px; overflow-y: auto; }
  .ramaje :global(.filtro) { position: sticky; top: 0; z-index: 1; }
  .leyenda { flex: none; display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 0 20px; padding: 14px 0 16px; border-top: 1px solid var(--line); color: var(--ink2); font-size: var(--fs-meta); }
  .leyenda span { display: inline-flex; align-items: center; gap: 6px; }
  @container (max-width: 1100px) { .arbol { width: 264px; } }
  /* A partir de aquí la lista trae márgenes de 20 px (ListaVirtual). */
  @container (max-width: 1020px) { .arbol { margin-right: 0; } }
  /* Muy estrecha (o muy ampliada), el árbol pasa encima de la lista. */
  @container (max-width: 760px) {
    .con-arbol { flex-direction: column; }
    .arbol { align-self: stretch; width: auto; max-height: 34%; margin: 0 40px 14px; }
    .leyenda { display: none; }
  }
  @container (max-width: 719px) { .sobre-arbol { padding: 0 20px; } .arbol { margin: 0 20px 14px; } }
  .puesto { display: inline-flex; align-items: center; gap: 10px; min-height: 36px; padding: 0 10px 0 14px; border: 0; border-radius: 999px; background: var(--primary-container); font: 600 var(--fs-small) var(--sans); }
  .puesto:hover { box-shadow: inset 0 0 0 1px var(--primary); }
  .herramientas { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px 16px; margin-bottom: 20px; }
  .chips, .prueba { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
  .prueba { gap: 10px; min-width: 0; }
  .texto-prueba { width: 280px; }
  .reset { flex: none; width: 28px; height: 28px; margin-right: -8px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 50%; background: transparent; color: var(--ink2); }
  .reset:hover { background: var(--hov); }
  .tamano input { flex: none; width: 90px; }
  .tamano .pq { font-size: 12px; }
  .tamano .gr { font-size: 20px; }
  .tamano .n { min-width: 18px; color: var(--ink); font-size: var(--fs-small); font-weight: 600; }
  .enlace { padding: 6px 4px; border: 0; background: transparent; color: var(--accent-text); font-weight: 600; }
  .enlace:hover { text-decoration: underline; text-underline-offset: 3px; }
  .volver ~ .herramientas { margin-top: 28px; }
  :global(section) + .herramientas { margin-top: 24px; }
  .carpeta { margin-bottom: 20px; }


  .soltar { position: absolute; inset: 0; z-index: 9; padding: 24px; background: var(--surface); animation: tf-fade 0.15s ease-out; }
  .marco { height: 100%; border: 3px dashed var(--primary); border-radius: 36px; background: var(--primary-container); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 24px; text-align: center; }
  .marco :global(svg) { color: var(--accent-text); }
  .st { font: 800 34px/1.1 var(--titulos); letter-spacing: -0.025em; overflow-wrap: anywhere; }
  .sx { font-size: 15px; }

  .fantasma {
    position: fixed;
    z-index: 50;
    pointer-events: none;
    padding: 12px 18px;
    border-radius: 18px;
    background: var(--ink);
    color: var(--surface);
    font: 600 var(--fs-small) var(--sans);
    white-space: nowrap;
    display: flex; align-items: center; gap: 10px;
  }

  .splash { position: absolute; inset: 0; z-index: 40; background: var(--surface); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; }
</style>
