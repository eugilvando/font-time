// Maneja la app de verdad (WebView2 con depuración) en Windows. Espera un perfil con una
// carpeta vigilada que contiene Gochi Hand y alCerrar = "salir".
//   FONT_TIME_EXE  ejecutable        CAPTURAS  carpeta donde dejar capturas (opcional)
//   ACTUALIZAR=1   además baja la última versión publicada y la programa para la salida
const { chromium } = require("playwright-core");
const { spawn, execFileSync } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");

async function launch() {
  const app = spawn(process.env.FONT_TIME_EXE, [], { windowsHide: true, env: { ...process.env, FONT_TIME_DEPURAR: "9222", WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: "--remote-debugging-port=9222" } });
  const done = new Promise((resolve) => app.once("exit", resolve));
  let salida = "", vistas = [];
  for (const c of [app.stdout, app.stderr]) c?.on("data", (d) => (salida += d));
  let browser;
  for (let attempt = 0; attempt < 90; attempt++) {
    await delay(1000);
    if (!browser?.isConnected()) browser = await chromium.connectOverCDP("http://127.0.0.1:9222", { timeout: 3000 }).catch(() => null);
    if (!browser) continue;
    for (const c of browser.contexts()) for (const page of c.pages()) {
      vistas = [...vistas, page.url() + " «" + (await page.title().catch(String)) + "» main:" + (await page.locator("main").count().catch(String)) + " " + (await page.evaluate(() => document.body.innerText.slice(0, 300)).catch(String))].slice(-4);
      if ((await page.title().catch(() => "")) !== "Font Time" || !(await page.locator("main").count())) continue;
      page.setDefaultTimeout(35000);
      const errores = [];
      page.on("pageerror", (e) => errores.push(String(e)));
      // La apertura dura 800 ms; después pueden salir las novedades.
      await delay(1500);
      const novedades = page.locator("dialog[open]").getByRole("button", { name: "Entendi" });
      if (await novedades.count()) { await foto(page, "novidades"); await novedades.click(); }
      const fixture = page.locator('[data-familia="Gochi Hand"]').first();
      await page.getByPlaceholder("Buscar família", { exact: true }).fill("Gochi Hand");
      await fixture.waitFor();
      return { page, fixture, done, errores };
    }
  }
  console.error({ codigo: app.exitCode, conectado: !!browser?.isConnected(), vistas, salida: salida.slice(-3000) });
  throw Error("Installed window unavailable");
}
async function foto(page, nombre) {
  if (!process.env.CAPTURAS) return;
  await delay(400);
  await page.screenshot({ path: path.join(process.env.CAPTURAS, nombre + ".png") }).catch((e) => console.log("sin captura", nombre, String(e).split("\n")[0]));
}
async function quit({ page, done }) {
  await page.locator(".controles .cerrar").click();
  await Promise.race([done, delay(20000, null, { ref: false }).then(() => { throw Error("Application did not exit"); })]);
}
const invocar = (page, cmd, args) => page.evaluate(([c, a]) => window.__TAURI_INTERNALS__.invoke(c, a), [cmd, args]);
const menu = async (app, nombre) => {
  await app.fixture.click({ button: "right" });
  await app.page.getByRole("menuitem", { name: nombre, exact: true }).click();
};
const estado = (app, v) => app.fixture.locator(`[role="switch"][aria-checked="${v}"]`).waitFor();

(async () => {
  let app = await launch();
  await menu(app, "Ativar (1)");
  await estado(app, true);
  await quit(app);

  // Sigue activa tras salir.
  app = await launch();
  await estado(app, true);
  const { page } = app;
  await app.fixture.locator(".nombre").click();
  assert.equal(await page.getByRole("tab").count(), 5);
  await foto(page, "familia");
  await page.getByRole("tab", { name: "Licenças" }).click();
  await page.locator(".licencia p").first().waitFor();
  await page.getByRole("tab", { name: "Glifos" }).click();
  await page.getByRole("searchbox", { name: /Buscar caractere/ }).fill("U+0041");
  await page.getByRole("button", { name: /U\+0041.*GID/ }).waitFor();
  await foto(page, "glifos");
  await page.locator("button.volver").click();
  await menu(app, "Desativar (1)");
  await estado(app, false);

  // Lo nativo nuevo de la 1.0.
  const dir = process.env.QA_FONT_DIR;
  const previa = await invocar(page, "previa_importacion", { rutas: [dir] });
  assert.equal(previa.length, 1);
  assert.equal(previa[0].familia, "Gochi Hand");
  assert.ok(previa[0].bytes > 1000);
  assert.equal(previa[0].destino, path.basename(dir));
  await assert.rejects(invocar(page, "mostrar_carpeta", { ruta: "C:\\Windows" }));
  await assert.rejects(invocar(page, "abrir_web", { cual: "https://example.com" }));
  assert.match(String(await invocar(page, "acento_windows")), /^(#[0-9a-f]{6}|null)$/);

  await page.getByPlaceholder("Buscar família", { exact: true }).fill("");
  await foto(page, "biblioteca");
  await page.locator("aside").getByRole("button", { name: /^Sistema/ }).click();
  await foto(page, "sistema");
  await page.locator("aside").getByRole("button", { name: /^Explorar/ }).click();
  await page.locator("article").first().waitFor();
  await delay(2500);
  await foto(page, "explorar");
  await page.locator("aside").getByRole("button", { name: /^Coleções/ }).click();
  await foto(page, "colecoes");
  await page.locator("aside").getByRole("button", { name: /^Sobre/ }).click();
  await foto(page, "sobre");
  await page.getByRole("tab", { name: "Aparência" }).click();
  await page.getByRole("radio", { name: "Escuro" }).click();
  await foto(page, "ajustes-escuro");
  await page.keyboard.press("Escape");
  await foto(page, "colecoes-escuro");
  assert.deepEqual(app.errores, []);

  // Una carpeta con subcarpetas y un ZIP dentro entran con su estructura (1.1).
  const origen = fs.mkdtempSync(path.join(os.tmpdir(), "ft-import-"));
  const familia = path.join(origen, "Gochi");
  fs.mkdirSync(path.join(familia, "Pesos", "Extra"), { recursive: true });
  const ttf = fs.readdirSync(dir).find((n) => /\.ttf$/i.test(n));
  fs.copyFileSync(path.join(dir, ttf), path.join(familia, "Pesos", "Extra", "uno.ttf"));
  fs.writeFileSync(path.join(familia, "OFL.txt"), "licencia");
  execFileSync("powershell", ["-NoProfile", "-Command", `Compress-Archive -Path '${familia}' -DestinationPath '${path.join(origen, "Pacote.zip")}'`]);
  const traidas = await invocar(page, "previa_importacion", { rutas: [familia, path.join(origen, "Pacote.zip")] });
  assert.deepEqual(traidas.map((x) => x.destino + "/" + x.archivo).sort(), ["Gochi/OFL.txt", "Gochi/Pesos/Extra/uno.ttf", "Pacote/Gochi/OFL.txt", "Pacote/Gochi/Pesos/Extra/uno.ttf"]);
  await invocar(page, "agregar_archivos", { copias: traidas.map(({ ruta, destino }) => ({ ruta, destino })) });
  for (const x of traidas) assert.ok(fs.existsSync(path.join(dir, x.destino, x.archivo)), x.destino);
  // Una fuente suelta trae la licencia de al lado, con el nombre de su familia.
  const suelta = await invocar(page, "previa_importacion", { rutas: [path.join(familia, "Pesos", "Extra", "uno.ttf")] });
  assert.equal(suelta.length, 1);
  fs.copyFileSync(path.join(familia, "OFL.txt"), path.join(familia, "Pesos", "Extra", "OFL.txt"));
  const conLicencia = await invocar(page, "previa_importacion", { rutas: [path.join(familia, "Pesos", "Extra", "uno.ttf")] });
  assert.equal(conLicencia.find((x) => x.licencia).nombre, "Gochi Hand - OFL.txt");
  await assert.rejects(invocar(page, "agregar_archivos", { copias: "nada" }));
  await invocar(page, "limpiar_importacion");
  assert.ok(!fs.existsSync(traidas.find((x) => x.destino.startsWith("Pacote")).ruta));
  for (const n of ["Gochi", "Pacote"]) fs.rmSync(path.join(dir, n), { recursive: true });

  if (process.env.ACTUALIZAR) {
    const nueva = await invocar(page, "act_buscar");
    assert.ok(nueva?.version, "no hay versión publicada más nueva");
    await assert.rejects(invocar(page, "act_instalar"), /not downloaded/);
    await invocar(page, "act_descargar");
    assert.equal((await invocar(page, "act_buscar")).lista, true);
    await invocar(page, "act_al_salir", { valor: true });
    console.log("DESCARGADA " + nueva.version);
  }
  await quit(app);
  console.log("PASS window, watched folder, activation across exit, license, glyphs, import preview, settings and exit");
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
