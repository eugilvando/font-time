// Inventario de mentira para abrir la interfaz en un navegador (npm run vite).
// En la app nunca se carga: ahí todo lo contesta Rust.
const CARPETAS = [{ ruta: "C:\\Fontes" }, { ruta: "D:\\OneDrive\\Clientes" }];
const NOMBRES = [
  ["Archivo", "sans", "Fontes\\Sem serifa", 4, "vd"], ["Bebas Neue", "display", "Fontes\\Títulos", 1, ""], ["Bitter", "slab", "Fontes\\Serifadas", 3, "v"],
  ["Cormorant", "serif", "Fontes\\Serifadas\\Editorial", 5, "v"], ["Courier Prime", "mono", "Fontes\\Código", 2, "a"], ["DM Serif Display", "serif", "Fontes\\Serifadas", 2, "a"],
  ["Fraunces", "serif", "Fontes\\Serifadas\\Editorial", 9, "avd"], ["Great Vibes", "script", "Fontes\\Títulos", 1, ""], ["JetBrains Mono", "mono", "Fontes\\Código", 8, "av"],
  ["Lora", "serif", "Fontes\\Serifadas", 8, "av"], ["Noto Color Emoji", "symbols", "Fontes", 1, "c"], ["Playfair Display", "serif", "Fontes\\Serifadas", 12, "v"],
  ["Rubik", "sans", "Fontes\\Sem serifa", 6, "a"], ["Space Grotesk", "sans", "Clientes\\Café Aurora", 5, "avd"], ["Syne", "display", "Clientes\\Café Aurora", 5, "a"], ["Work Sans", "sans", "Clientes", 9, "p"],
];
const PESOS = [400, 700, 300, 500, 600, 800, 900, 200, 100];
const PESO = { 100: "Thin", 200: "ExtraLight", 300: "Light", 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" };

const GOOGLE = [["Roboto", "sans"], ["Open Sans", "sans"], ["Merriweather", "serif"], ["Lora", "serif"], ["Oswald", "display"], ["Fira Code", "mono"], ["Pacifico", "script"], ["Bitter", "serif"], ["Noto Sans JP", "otros", "Jpan"], ["Noto Sans KR", "otros", "Kore"], ["Noto Sans Hebrew", "otros", "Hebr"], ["Noto Sans Thai", "otros", "Thai"], ["Abril Fatface", "display"]]
  .map(([nombre, categoria, escritura = "Latn"], i) => ({ nombre, categoria, escritura, estilos: 2 + i, variantes: ["400", "700", "400i", "700i", "300", "500", "600", "800", "900", "300i", "900i"].slice(0, 2 + i), autores: ["Autoria de exemplo"], popularidad: i, fecha: "2026-0" + (1 + (i % 9)) }));

let inventario = null;
function crear() {
  const familia = (nombre, categoria, origen, activa, n = 1, marcas = "", carpeta = "") => {
    const raiz = carpeta.startsWith("Clientes") ? "D:\\OneDrive\\" : "C:\\";
    const estilos = Array.from({ length: n }, (_, i) => {
      const peso = PESOS[i % 9], cursiva = i > 8, est = PESO[peso] + (cursiva ? " Italic" : "");
      const archivo = carpeta ? `${raiz}${carpeta}\\${nombre.replaceAll(" ", "")}-${est.replace(" ", "")}.ttf` : nombre + ".ttf";
      return {
        nombre: est, peso, cursiva, archivo, fuentes: [archivo], familia_win: nombre, completo: `${nombre} ${est}`, editable: origen !== "sis",
        activa: marcas.includes("p") ? i < 3 : activa, duplicada: marcas.includes("d") && i === 0,
        identicos: marcas.includes("d") && i === 0 ? [`D:\\OneDrive\\Clientes\\${nombre}.ttf`] : [],
        propiedades: { peso, contraste: (nombre.length * 9) % 100, proporcion: 45 + (nombre.length % 20), altura: 44 + (nombre.length % 12), variable: marcas.includes("v"), color: marcas.includes("c") },
      };
    });
    return { nombre, categoria, origen, activa: estilos.some((s) => s.activa), imprescindible: ["Arial", "Segoe UI", "Consolas"].includes(nombre), estilos, archivo: estilos[0].archivo, archivos: estilos.map((s) => s.archivo), error: null };
  };
  return [
    ...NOMBRES.map(([n, c, carpeta, k, m]) => familia(n, c, "car", m.includes("a"), k, m, carpeta)),
    ...[["Segoe UI", "sans"], ["Arial", "sans"], ["Georgia", "serif"], ["Consolas", "mono"], ["Impact", "display"]].map(([n, c]) => familia(n, c, "sis", true)),
  ];
}

export function demo(cmd, args = {}) {
  const lista = (inventario ??= crear());
  const directorios = [...new Set(lista.flatMap((f) => f.archivos).filter((a) => a.includes("\\")).map((a) => a.slice(0, a.lastIndexOf("\\"))))];
  switch (cmd) {
    case "alternar": {
      let cambiadas = 0;
      for (const f of lista) {
        for (const s of f.estilos) {
          const elegido = args.familias.includes(f.nombre) || args.estilos?.some((x) => x.familia === f.nombre && x.nombre === s.nombre);
          if (elegido && s.editable && s.activa !== args.activar) { s.activa = args.activar; cambiadas++; }
        }
        f.activa = f.estilos.some((s) => s.activa);
      }
      return { familias: structuredClone(lista), resultado: { cambiadas, errores: [], bloqueadas: 0 } };
    }
    case "licencia_fuente": return { terms: "SIL Open Font License, Version 1.1", url: "https://openfontlicense.org", copyright: "" };
    case "papelera": return { rutas: [], errores: [] };
    case "mapa_glifos": {
      const cps = [...Array.from({ length: 95 }, (_, i) => i + 32), 0x00c1, 0x20ac];
      return { nombres: cps.map((c) => String.fromCodePoint(c)), codigos: cps.map((c, i) => [c, i]) };
    }
    case "ejes_fuente": return {
      ejes: [{ tag: "wght", label: "Weight", min: 100, max: 900, value: 400 }, { tag: "opsz", label: "Optical Size", min: 9, max: 144, value: 14 }],
      instancias: PESOS.toSorted((a, b) => a - b).map((p) => ({ nombre: PESO[p], valores: { wght: p, opsz: 14 } })),
    };
    // Un ZIP o una carpeta traen subcarpetas y licencia; lo demás, un archivo cada uno.
    case "previa_importacion": return args.rutas.flatMap((r, i) => {
      const nombre = (ruta) => ruta.split("\\").pop();
      const fuente = (ruta, destino, familia, estilo) => ({ ruta, destino, archivo: nombre(ruta), bytes: 98000 * (i + 1), familia, estilo, caras: 1, error: /rota/.test(ruta) ? "x" : null });
      if (/clave\.zip$/.test(r)) return [{ ruta: r, destino: "", archivo: nombre(r), bytes: 98000, caras: 0, zip: true, error: "ZIP file is password-protected" }];
      if (/\.(ttf|otf|ttc|otc)$/i.test(r)) return [fuente(r, "", "Lora", "Italic")];
      const base = nombre(r).replace(/\.zip$/i, "");
      return [
        fuente(r + "\\Cormorant-Regular.otf", base + "/OTF", "Cormorant", "Regular"),
        fuente(r + "\\Cormorant-Bold.otf", base + "/OTF", "Cormorant", "Bold"),
        fuente(r + "\\Cormorant.ttf", base + "/Web/TTF", "Cormorant", "Regular"),
        { ruta: r + "\\OFL.txt", destino: base, archivo: "OFL.txt", bytes: 4000, licencia: true },
      ];
    });
    case "limpiar_importacion": return null;
    case "elegir_fuentes": return ["C:\\Downloads\\Lora-Italic.ttf", "C:\\Downloads\\rota.otf"];
    case "elegir_carpeta": return ["C:\\Downloads\\Cormorant", "C:\\Downloads\\Convites com clave.zip"];
    case "importar_colecciones": return JSON.stringify({ format: "font-time-collections", version: 1, collections: [{ name: "Editorial", families: ["Lora", "Recoleta"] }, { name: "Convites", families: ["Great Vibes"] }] });
    case "google_catalogo": return GOOGLE;
    case "trazos_glifos": return {};
    case "fuentes_guardadas": return lista;
    case "fuentes_actualizar": return { familias: lista, directorios, leidas: 0 };
    case "carpetas": return window.__TUNA__?.sinCarpetas ? [] : CARPETAS;
    case "respaldadas": return 4;
    case "caracteres": return Array.from({ length: 94 }, (_, i) => 33 + i);
  }
  throw "solo en la app";
}
