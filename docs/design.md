# «Papel e coral»: sistema visual de Font Time 1.0

Superficies de papel cálido (o tinta azulada en oscuro), un color de destaque que se elige y tarjetas de colores vivos. La muestra de la fuente siempre manda sobre la interfaz.

Los valores viven en `src/app.css` y `src/lib/colores.js`; este documento explica cómo usarlos.

## Color
| Variable | Claro | Oscuro | Uso |
|---|---|---|---|
| `--surface` | `#f4f0e8` | `#121617` | Ventana |
| `--card` | `#ffffff` | `#222829` | Barra lateral, listas, diálogos, campos |
| `--ink` · `--ink2` | `#16140f` · `#5a5548` | `#f2f4f3` · `#b5bbba` | Texto principal y secundario |
| `--line` · `--line2` | `#d6cfbf` · `#9c9480` | `#333b3c` · `#6e7777` | Bordes; el fuerte, en controles |
| `--track` | `#ece6da` | `#262c2e` | Carriles, notas, interruptor apagado |
| `--active` | `#1f7a6d` | `#2fa892` | Estado activo en carpetas |
| `--danger` | `#b3261e` | igual | Borrar |

- **Destaque** (`--primary`): siete colores o el de Windows. Va en el botón principal, el elemento activo, los interruptores y el progreso. Encima, siempre `--on-primary`. Como texto, solo `--accent-text`, que llega a 4,5:1.
- **Tarjetas vivas** (`--vivo-*`, con `-ink` y `-ghost`): rosa, violeta, ámbar, verde, azul, lima, ameixa y terra. Con «dar o tchan» (lo normal) son fijas; apagado, salen en tonos del destaque.
- El logotipo no cambia con el destaque: `logo-dark.svg` en claro y `logo-white.svg` en oscuro.
- `src/lib/colores.test.js` comprueba el contraste de todas las combinaciones.

## Tipografía
- **Bricolage Grotesque** 800 en títulos y números gigantes; **Inter** en todo lo demás. Van incluidas en la app.
- 12 px recuentos, 13 pistas, 14 texto y botones, 28 título de diálogo, 52 título de pantalla. Nada por debajo de 12.
- Frases con mayúscula inicial en los tres idiomas; nada en mayúsculas.

## Formas
- Superficies separadas por borde de 1 px, sin sombra.
- Radios: 36 portadas y diálogos, 30 tarjetas, 24 listas, píldora en botones y campos.
- Botones de 40 px; iconos pulsables de 36 px como mínimo.
- Iconos Material Symbols Rounded rellenos. Para añadir uno: `scripts/iconos.mjs` y `npm run iconos`.

## Componentes
- `.btn` con contorno; uno solo `.principal` por zona. `.peligro` solo para confirmar un borrado.
- `Segmentado` para dos a cinco opciones; `Interruptor` para sí o no (en medio = solo algunos estilos; candado = no se puede tocar).
- `TarjetaViva` en atajos y colecciones; `Portada` en familia, colección y carpeta.
- `Dialogo` para todo lo modal. Esc, X y pulsar fuera lo cierran, salvo en borrados (`firme`). Nunca un diálogo sobre otro.
- `Filtros` es un `Dialogo`: se aplican al momento y el botón principal dice cuántas familias quedan.
- Con el menú arriba hay cinco secciones: Início, Biblioteca, Explorar, Coleções y Pastas. Coleções y Pastas no comparten pantalla.
- `Inicio` es la página principal (tarjetas, abiertas hace poco, colecciones); Biblioteca es solo la lista. Con qué se abre la app: `pantallas.js`.
- Las tarjetas de Inicio abren una página, nunca ponen un filtro. Variáveis es un filtro rápido.
- `Arbol` es el árbol de carpetas: en la barra lateral o, con el menú arriba, en un panel al lado de la lista. Nunca los dos a la vez.
- Con el menú arriba, las secciones de la biblioteca llevan `.volver` a la página inicial.
- En Explorar toda la tarjeta abre la fuente: la familia si está en la biblioteca, o `PreviaGoogle` si no.
- «Sobre»: la tarjeta de color es la de Font Time; el proyecto original va en una fila.
- Cada categoría tiene un color fijo (`COLOR_CATEGORIA` en `src/lib/colores.js`): sin serifa azul, con serifa violeta, slab terra, manuscrita rosa, display ámbar, monoespaciada verde, símbolos lima, otras escrituras ameixa, blackletter tinta. Sin clasificar, gris.
- Las fuentes no latinas se presentan con una letra de su escritura (`src/lib/escrituras.js`).
- `Avisos` abajo a la derecha, por encima de los diálogos y sin tapar la barra de selección.

## Navegación
Menú arriba por defecto (desde la 1.1.0); la barra lateral es una opción con las mismas pantallas. Início tiene la fuente del día, una tarjeta por cada sección del menú y los atajos; Biblioteca no lleva tarjetas. Las boas-vindas (`BoasVindas`) salen una vez por equipo, también al actualizar, y todas sus pantallas se pueden saltar. Un filtro activo se llena del color de su tarjeta o de su etiqueta (`pintarFiltro`, `pintarCategoria`). Glifos y Ejes son pestañas de la familia; Comparar sale de la barra de selección.

## Movimiento
De 0,15 a 0,28 s, sin rebotes. Con `prefers-reduced-motion` no se anima nada.
