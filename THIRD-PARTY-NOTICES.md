# Third-party notices

Font Time is based on tuna-fonts by AtunFrito and is MIT licensed (see `LICENSE`). It ships with:

| What | License | Where |
| --- | --- | --- |
| Bricolage Grotesque (`src/assets/fuentes/bricolage-grotesque.woff2`, Latin subset), The Bricolage Grotesque Project Authors | OFL-1.1 (`licenses/BricolageGrotesque-OFL.txt`) | https://github.com/ateliertriay/bricolage |
| Inter (`src/assets/fuentes/inter.woff2`, Latin subset), The Inter Project Authors | OFL-1.1 (`licenses/Inter-OFL.txt`) | https://github.com/rsms/inter |
| Material Symbols Rounded (`src/lib/iconos.js`, only the icons in use), Google | Apache-2.0 (`licenses/MaterialSymbols-Apache-2.0.txt`) | https://github.com/google/material-design-icons |
| Character names (`src/lib/nombres/*.json`, from CLDR annotations) and `src/lib/Blocks.txt`, Unicode, Inc. | Unicode-3.0 (`licenses/Unicode.txt`) | https://cldr.unicode.org |
| Tauri, Svelte and the Rust crates listed in `src-tauri/Cargo.lock` | MIT / Apache-2.0 | their repositories |

The interface ships the two fonts above; anything they do not cover uses the fonts of the operating system.

`src-tauri/tests/fixtures/GochiHand-Regular.ttf` is only used by the tests; its license is next to it (`OFL.txt`).

Fonts you install from Google Fonts keep their own licenses (mostly OFL or Apache 2.0).
