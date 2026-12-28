// Nombre de un carácter en el idioma de la app. Los signos salen de CLDR (Unicode) y las
// letras se componen: «letra A maiúscula com til». Sin DOM, para probarlo con node.
const TEXTOS = {
  "pt-BR": { letra: (l, m) => `letra ${l} ${m}`, may: "maiúscula", min: "minúscula", con: " com ", y: " e ", digito: "algarismo ", griega: "letra grega", cirilica: "letra cirílica" },
  es: { letra: (l, m) => `letra ${l} ${m}`, may: "mayúscula", min: "minúscula", con: " con ", y: " y ", digito: "cifra ", griega: "letra griega", cirilica: "letra cirílica" },
  en: { letra: (l, m) => `${m} letter ${l}`, may: "capital", min: "small", con: " with ", y: " and ", digito: "digit ", griega: "Greek", cirilica: "Cyrillic" },
};
const MARCAS = {
  0x300: ["acento grave", "acento grave", "grave"], 0x301: ["acento agudo", "acento agudo", "acute"], 0x302: ["circunflexo", "circunflejo", "circumflex"],
  0x303: ["til", "tilde ondulada", "tilde"], 0x304: ["mácron", "macrón", "macron"], 0x306: ["breve", "breve", "breve"], 0x307: ["ponto acima", "punto encima", "dot above"],
  0x308: ["trema", "diéresis", "diaeresis"], 0x309: ["gancho acima", "gancho encima", "hook above"], 0x30a: ["anel", "anillo", "ring"], 0x30b: ["duplo agudo", "doble agudo", "double acute"],
  0x30c: ["caron", "carón", "caron"], 0x30f: ["duplo grave", "doble grave", "double grave"], 0x311: ["breve invertida", "breve invertida", "inverted breve"], 0x31b: ["chifre", "cuerno", "horn"],
  0x323: ["ponto abaixo", "punto debajo", "dot below"], 0x326: ["vírgula abaixo", "coma debajo", "comma below"], 0x327: ["cedilha", "cedilla", "cedilla"], 0x328: ["ogonek", "ogonek", "ogonek"],
  0x331: ["mácron abaixo", "macrón debajo", "macron below"],
};
// Letras latinas que no se descomponen: la letra y qué tienen.
const RARAS = {
  ß: ["eszett", "eszett", "sharp s"], æ: ["AE"], œ: ["OE"], ĳ: ["IJ"], ð: ["eth"], þ: ["thorn"], ŋ: ["eng"], ə: ["schwa"], ı: ["I sem ponto", "I sin punto", "dotless i"], ȷ: ["J sem ponto", "J sin punto", "dotless j"],
  ø: ["O cortada", "O barrada", "O with stroke"], đ: ["D cortada", "D barrada", "D with stroke"], ħ: ["H cortada", "H barrada", "H with stroke"], ł: ["L cortada", "L barrada", "L with stroke"], ŧ: ["T cortada", "T barrada", "T with stroke"], ƒ: ["F com gancho", "F con gancho", "F with hook"], ſ: ["S longa", "S larga", "long s"],
};
const GRIEGAS = "αβγδεζηθικλμνξοπρστυφχψω";
const NOMBRES_GRIEGOS = {
  "pt-BR": "alfa beta gama delta épsilon zeta eta teta iota capa lambda mi ni xi ômicron pi rô sigma tau ípsilon fi qui psi ômega",
  es: "alfa beta gamma delta épsilon zeta eta theta iota kappa lambda mi ni xi ómicron pi ro sigma tau ípsilon fi ji psi omega",
  en: "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi omicron pi rho sigma tau upsilon phi chi psi omega",
};
const orden = (idioma) => Math.max(0, ["pt-BR", "es", "en"].indexOf(idioma));

export function nombreDe(cp, signos, idioma) {
  const c = String.fromCodePoint(cp), T = TEXTOS[idioma] ?? TEXTOS.en, n = orden(idioma in TEXTOS ? idioma : "en");
  if (signos?.[c]) return signos[c];
  if (cp >= 0x30 && cp <= 0x39) return T.digito + c;
  const [base, ...marcas] = c.normalize("NFD");
  const nombresMarcas = marcas.map((m) => MARCAS[m.codePointAt(0)]?.[n]);
  if (nombresMarcas.some((m) => !m)) return "";
  const min = base.toLowerCase(), forma = base === min ? T.min : T.may;
  let salida = "";
  if (/^[a-z]$/.test(min)) salida = T.letra(base.toUpperCase(), forma);
  else if (RARAS[min]) salida = T.letra(RARAS[min][n] ?? RARAS[min][0], forma);
  else if (min === "ς") salida = `${T.griega} ${{ "pt-BR": "sigma final", es: "sigma final", en: "final sigma" }[idioma] ?? "final sigma"}`;
  else if (GRIEGAS.includes(min)) {
    const nombre = NOMBRES_GRIEGOS[idioma in TEXTOS ? idioma : "en"].split(" ")[GRIEGAS.indexOf(min)];
    salida = idioma === "pt-BR" || idioma === "es" ? `${T.griega} ${nombre} ${forma}` : `${T.griega} ${forma} letter ${nombre}`;
  } else if (/^\p{Script=Cyrillic}$/u.test(base) && /^\p{L}$/u.test(base)) salida = idioma === "pt-BR" || idioma === "es" ? `${T.cirilica} ${base} ${forma}` : `${T.cirilica} ${forma} letter ${base}`;
  if (!salida) return "";
  return salida + (nombresMarcas.length ? T.con + nombresMarcas.join(T.y) : "");
}

const cargados = {};
/** Los signos del idioma, cargados solo al abrir los glifos. */
export function cargarSignos(idioma) {
  const de = { "pt-BR": () => import("./pt-BR.json"), es: () => import("./es.json"), en: () => import("./en.json") };
  return (cargados[idioma] ??= (de[idioma] ?? de.en)().then((m) => m.default));
}
