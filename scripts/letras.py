"""Genera src/lib/letras.js: contornos de letras y nombres de fuentes libres (OFL), para la
página Início, las boas-vindas y los iconos de categoría. Así se ven igual en cualquier
equipo, sin red y sin instalar nada.
   python3 scripts/letras.py <carpeta node_modules con los paquetes @fontsource>"""
import glob, json, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

RAIZ = sys.argv[1] + "/@fontsource/"
P = {"playfair": "playfair-display", "fraunces": "fraunces", "bebas": "bebas-neue", "vibes": "great-vibes", "syne": "syne", "dm": "dm-serif-display",
     "pacifico": "pacifico", "lora": "lora", "abril": "abril-fatface", "rubik": "rubik", "grotesk": "space-grotesk", "mono": "jetbrains-mono", "bitter": "bitter", "fraktur": "unifrakturcook"}
PESO = {"syne": 700, "fraktur": 700, "bitter": 700}
QUE = {
    "playfair": ["A", "Z", "Aa", "Playfair"], "fraunces": ["g", "?", "ç", "Aa"], "bebas": ["R", "H", "B", "Bebas Neue", "Aa"], "vibes": ["&", "f", "S"],
    "syne": ["a", "Syne"], "dm": ["Q"], "pacifico": ["k", "y", "a", "Pacifico", "Aa"], "lora": ["e", "j", "Lora", "Aa"], "abril": ["B", "&", "R", "a"],
    "rubik": ["S", "Rubik", "a"], "grotesk": ["M", "Rg", "Aa"], "mono": ["W"], "bitter": ["a"], "fraktur": ["a"],
}
sale = {}
for clave, textos in QUE.items():
    f = TTFont(glob.glob(f"{RAIZ}{P[clave]}/files/{P[clave]}-latin-{PESO.get(clave, 400)}-normal.woff2")[0])
    k, mapa, glifos, h = 1000 / f["head"].unitsPerEm, f.getBestCmap(), f.getGlyphSet(), f["hmtx"]
    for texto in textos:
        x, d, caja = 0, "", None
        for c in texto:
            n = mapa[ord(c)]
            m = (k, 0, 0, -k, x, 0)
            p = SVGPathPen(glifos, lambda v: str(round(v)))
            glifos[n].draw(TransformPen(p, m))
            d += p.getCommands()
            b = BoundsPen(glifos)
            glifos[n].draw(TransformPen(b, m))
            if b.bounds:
                caja = b.bounds if not caja else (min(caja[0], b.bounds[0]), min(caja[1], b.bounds[1]), max(caja[2], b.bounds[2]), max(caja[3], b.bounds[3]))
            x += h[n][0] * k
        x0, y0, x1, y1 = (round(v) for v in caja)
        sale[f"{clave}:{texto}"] = [f"{x0} {y0} {x1 - x0} {y1 - y0}", d]
open("src/lib/letras.js", "w").write("// Generado por scripts/letras.py. Contornos de fuentes con licencia OFL; [viewBox, trazo], 1000 por em.\nexport default " + json.dumps(sale, ensure_ascii=False, indent=1) + ";\n")
print(len(sale), "letras")
