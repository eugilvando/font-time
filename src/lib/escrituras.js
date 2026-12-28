// Una letra y una muestra de cada escritura, para no enseñar «Aa» ni «あ» en una fuente
// coreana o hebrea. Los códigos son los de ISO 15924, como los da Google Fonts.
export const ESCRITURAS = {
  Jpan: ["あ", "あいうえお 漢字 カタカナ"], Kore: ["가", "가나다라마 한글"], Hans: ["永", "永字八法 汉字"], Hant: ["永", "永字八法 漢字"],
  Arab: ["ع", "أبجد هوز حطي"], Aran: ["ع", "أبجد هوز حطي"], Hebr: ["א", "אבגדהוז"], Thai: ["ก", "กขคง ไทย"], Laoo: ["ກ", "ກຂຄງ ລາວ"], Khmr: ["ក", "កខគឃ ខ្មែរ"], Mymr: ["က", "ကခဂဃ မြန်မာ"],
  Deva: ["अ", "अआइई देवनागरी"], Beng: ["অ", "অআইঈ বাংলা"], Guru: ["ੳ", "ੳਅੲਸ ਪੰਜਾਬੀ"], Gujr: ["અ", "અઆઇઈ ગુજરાતી"], Orya: ["ଅ", "ଅଆଇଈ ଓଡ଼ିଆ"], Taml: ["அ", "அஆஇஈ தமிழ்"], Telu: ["అ", "అఆఇఈ తెలుగు"],
  Knda: ["ಅ", "ಅಆಇಈ ಕನ್ನಡ"], Mlym: ["അ", "അആഇഈ മലയാളം"], Sinh: ["අ", "අආඇඈ සිංහල"], Tibt: ["ཀ", "ཀཁགང བོད"], Geor: ["ა", "აბგდე ქართული"], Armn: ["Ա", "ԱԲԳԴ Հայերեն"], Ethi: ["አ", "አበገደ አማርኛ"],
  Cyrl: ["Я", "АБВГД абвгд"], Grek: ["Ω", "ΑΒΓΔΕ αβγδε"], Mong: ["ᠠ", "ᠠᠡᠢ"], Syrc: ["ܐ", "ܐܒܓܕ"], Thaa: ["ހ", "ހށނރ"], Cher: ["Ꭰ", "ᎠᎡᎢᎣ"], Java: ["ꦲ", "ꦲꦤꦕ"], Yiii: ["ꆈ", "ꆈꌠ"],
};
// Para las de la biblioteca: el nombre suele decirlo.
const POR_NOMBRE = [
  [/\b(kr|korean|hangul|batang|gulim|dotum|gungsuh|malgun|nanum|gothic a1)\b|malgun|nanum/, "Kore"], [/\b(jp|japanese|mincho|meiryo|yu|zen|kosugi|sawarabi|shippori|kaisei|rocknroll|dela)\b|^ms p?gothic/, "Jpan"],
  [/\b(tc|hk|jhenghei|p?mingliu)\b/, "Hant"], [/\b(sc|cjk|yahei|n?simsun|simhei|kaiti|fangsong|dengxian)\b/, "Hans"],
  [/\b(arabic|naskh|kufi|nastaliq|urdu)\b/, "Arab"], [/\bhebrew\b/, "Hebr"], [/\b(thai( looped)?|leelawadee)\b/, "Thai"], [/\b(lao|laos)\b/, "Laoo"], [/\bkhmer\b/, "Khmr"], [/\bmyanmar\b/, "Mymr"],
  [/\b(devanagari|mangal|kokila|aparajita|utsaah|nirmala)\b/, "Deva"], [/\bbengali\b/, "Beng"], [/\bgurmukhi\b/, "Guru"], [/\bgujarati\b/, "Gujr"], [/\boriya\b/, "Orya"], [/\b(tamil|vijaya)\b/, "Taml"], [/\b(telugu|vani)\b/, "Telu"],
  [/\bkannada\b/, "Knda"], [/\bmalayalam\b/, "Mlym"], [/\bsinhala\b/, "Sinh"], [/\b(tibetan|himalaya)\b/, "Tibt"], [/\bgeorgian\b/, "Geor"], [/\barmenian\b/, "Armn"], [/\b(ethiopic|ebrima)\b/, "Ethi"], [/\bmongolian\b/, "Mong"],
  [/\bestrangelo\b/, "Syrc"], [/\bgadugi\b/, "Cher"], [/\bjavanese\b/, "Java"], [/\byi baiti\b/, "Yiii"],
];
export const escrituraDeNombre = (nombre) => POR_NOMBRE.find(([re]) => re.test(nombre.toLowerCase()))?.[1] ?? "";

/** Letra que representa a una familia. escritura: el código, si se conoce. */
export const letraDe = (nombre, categoria, escritura = "", latina = "Aa") =>
  categoria === "otros" ? ESCRITURAS[escritura || escrituraDeNombre(nombre)]?.[0] ?? latina : latina;
export const muestraDe = (escritura) => ESCRITURAS[escritura]?.[1] ?? "";
