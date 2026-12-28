#[cfg(windows)]
mod bandeja;
#[cfg(windows)]
mod inicio;
pub mod fuentes;
mod google;
mod glifos;
mod excluir;
#[cfg(test)]
mod pruebas_biblioteca;
mod intercambio;
mod actualizar;
mod adobe;
#[cfg(windows)]
pub mod win;

use fuentes::{cache::Cache, cambios, Entorno, Familia, Origen};
use serde::Serialize;
use serde_json::{json, Value};
use std::{
    collections::HashSet,
    fs,
    path::{Path, PathBuf},
    sync::{mpsc, Mutex},
    time::Duration,
};
use tauri::{AppHandle, Emitter, Manager, RunEvent, State, WebviewUrl, WebviewWindowBuilder};

/// Mismo archivo que usa tauri-plugin-store desde la interfaz (ver src/lib/ajustes.svelte.js).
const AJUSTES: &str = "ajustes.json";

/// Fondo de la ventana de cada tema (--win en src/app.css): así no hay
/// destello blanco mientras carga la página.
const FONDO_CLARO: (u8, u8, u8, u8) = (0xf4, 0xf0, 0xe8, 255);
const FONDO_OSCURO: (u8, u8, u8, u8) = (0x12, 0x16, 0x17, 255);

fn err(e: impl ToString) -> String {
    e.to_string()
}

pub struct Estado {
    ent: Entorno,
    cache: Mutex<Cache>,
    /// Carpetas vigiladas.
    carpetas: Mutex<Vec<PathBuf>>,
    operaciones: Mutex<()>,
    vigilante: Mutex<Option<notify::RecommendedWatcher>>,
}

impl Estado {
    fn archivo_cache(&self) -> PathBuf {
        self.ent.datos.join("fonts-cache.json")
    }
    fn archivo_carpetas(&self) -> PathBuf {
        self.ent.datos.join("carpetas.json")
    }
    fn entradas(&self, directorios: &mut Vec<PathBuf>) -> Vec<fuentes::Entrada> {
        let carpetas = self.carpetas.lock().unwrap().clone();
        fuentes::entradas_con_directorios(&self.ent, &carpetas, directorios)
    }

    fn actualizar_cache(&self, entradas: &[fuentes::Entrada], cache: &mut Cache) -> usize {
        let leidas = cache.actualizar(entradas);
        #[cfg(unix)]
        {
            let externas: HashSet<_> = entradas.iter().filter(|e| e.activa && e.origen != Origen::Biblioteca)
                .filter_map(|e| cache.caras(&e.ruta)).flatten().map(|c| c.familia.to_lowercase()).collect();
            for f in &mut cache.familias { f.externa = externas.contains(&f.nombre.to_lowercase()); }
        }
        #[cfg(windows)]
        {
            let mut catalogadas = HashSet::new();
            let mut propias = HashSet::new();
            let mut externas = HashSet::new();
            let dir = self.ent.activas();
            for e in entradas {
                let grupo = if e.ruta.parent() == Some(dir.as_path()) { &mut propias }
                    else if e.origen == Origen::Carpeta { &mut catalogadas }
                    else if e.activa { &mut externas } else { continue };
                if let Some(caras) = cache.caras(&e.ruta) {
                    grupo.extend(caras.into_iter().map(|c| c.familia.to_lowercase()));
                }
            }
            let visibles = if catalogadas.is_empty() || !self.ent.tocar_windows { HashSet::new() } else { win::familias_visibles() };
            for f in &mut cache.familias {
                let nombre = f.nombre.to_lowercase();
                if catalogadas.contains(&nombre) && (externas.contains(&nombre)
                    || (!propias.contains(&nombre) && f.estilos.iter().any(|e| visibles.contains(&e.familia_win.to_lowercase())))) {
                    f.activa = true;
                    f.externa = true;
                    if !externas.contains(&nombre) {
                        for s in &mut f.estilos { if visibles.contains(&s.familia_win.to_lowercase()) { s.editable = false; } }
                    }
                }
            }
        }
        #[cfg(windows)]
        for f in &mut cache.familias {
            for s in &mut f.estilos {
                if s.activa && Path::new(&s.archivo).parent() != Some(self.ent.activas().as_path()) { s.editable = false; }
            }
        }
        leidas
    }
    fn refrescar(&self) -> (Vec<Familia>, usize, Vec<PathBuf>) {
        let mut cache = self.cache.lock().unwrap();
        let mut directorios = Vec::new();
        let entradas = self.entradas(&mut directorios);
        let leidas = self.actualizar_cache(&entradas, &mut cache);
        cache.guardar(&self.archivo_cache());
        (cache.familias.clone(), leidas, directorios)
    }

}

async fn fondo<T: Send + 'static>(f: impl FnOnce() -> Result<T, String> + Send + 'static) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(f).await.map_err(err)?
}

#[derive(Serialize)]
struct Salida {
    familias: Vec<Familia>,
    resultado: cambios::Resultado,
}

/// La lista guardada de la última vez: se pinta al instante.
#[tauri::command]
fn fuentes_guardadas(estado: State<Estado>) -> Vec<Familia> {
    estado.cache.lock().unwrap().familias.clone()
}

/// Comprueba en segundo plano qué ha cambiado y lee solo eso.
#[tauri::command]
async fn fuentes_actualizar(app: AppHandle) -> Result<Value, String> {
    fondo(move || {
        let (familias, leidas, directorios) = app.state::<Estado>().refrescar();
        Ok(json!({ "familias": familias, "leidas": leidas, "directorios": directorios }))
    })
    .await
}

#[derive(serde::Deserialize)]
pub struct SeleccionEstilo { familia: String, nombre: String, peso: u16, cursiva: bool }

fn alternar_estilos(ent: &Entorno, entradas: &[fuentes::Entrada], cache: &Cache, estilos: &[SeleccionEstilo], activar: bool, res: &mut cambios::Resultado) {
    let mut tocadas = HashSet::new();
    for id in estilos {
        let Some(estilo) = cache.familias.iter().find(|f| f.nombre == id.familia)
            .and_then(|f| f.estilos.iter().find(|s| s.nombre == id.nombre && s.peso == id.peso && s.cursiva == id.cursiva)) else { continue };
        if estilo.activa == activar { continue; }
        if !estilo.editable { res.bloqueadas += 1; continue; }
        let ruta = Path::new(&estilo.archivo);
        if !tocadas.insert(ruta) { continue; }
        let Some(e) = entradas.iter().find(|e| e.ruta == ruta && e.activa == estilo.activa) else { continue };
        #[cfg(windows)]
        let cambio = if activar && e.origen == Origen::Carpeta {
            fuentes::activacion::activar(ent, ruta, &cache.caras(ruta).unwrap_or_default())
        } else if !activar && e.origen == Origen::Biblioteca {
            e.valor.as_ref().ok_or_else(|| "Missing registration".to_string()).and_then(|(v,_)| fuentes::activacion::desactivar(ent,v,ruta))
        } else { Err("External font".into()) };
        #[cfg(unix)]
        let cambio = if activar { fuentes::activacion::activar(ent, &e.ruta) } else { fuentes::activacion::desactivar(ent, &e.ruta) }.map_err(err);
        match cambio { Ok(()) => res.cambiadas += 1, Err(e) => res.errores.push(format!("{} · {}: {e}", id.familia, id.nombre)) }
    }
    if !tocadas.is_empty() {
        #[cfg(windows)]
        if ent.tocar_windows { win::avisar_cambio(); }
        #[cfg(unix)]
        if let Err(e) = fuentes::activacion::notificar(ent) { res.errores.push(e); }
    }
}

#[tauri::command]
async fn alternar(app: AppHandle, familias: Vec<String>, estilos: Option<Vec<SeleccionEstilo>>, activar: bool, desbloqueadas: bool) -> Result<Salida, String> {
    fondo(move || {
        let estado = app.state::<Estado>();
        let _op = estado.operaciones.lock().unwrap();
        let entradas = estado.entradas(&mut Vec::new());
        let resultado = {
            let mut cache = estado.cache.lock().unwrap();
            estado.actualizar_cache(&entradas, &mut cache);
            let mut res = cambios::alternar(&estado.ent, &entradas, &cache, &familias, activar, desbloqueadas);
            let estilos = estilos.unwrap_or_default();
            alternar_estilos(&estado.ent, &entradas, &cache, &estilos, activar, &mut res);
            if res.errores.is_empty() {
                adobe::manual(&estado.ent.datos, &familias, activar)?;
                if activar && !estilos.is_empty() {
                    adobe::manual(&estado.ent.datos, &estilos.into_iter().map(|s| s.familia).collect::<Vec<_>>(), true)?;
                }
            }
            res
        };
        let (familias, _, _) = estado.refrescar();
        Ok(Salida { familias, resultado })
    })
    .await
}

/// Importa archivos sueltos al catálogo local; las carpetas vigiladas se leen en su sitio.
#[tauri::command]
async fn agregar_archivos(app: AppHandle, rutas: Vec<PathBuf>) -> Result<Salida, String> {
    fondo(move || {
        let estado = app.state::<Estado>();
        let _op = estado.operaciones.lock().unwrap();
        let destino = destino_importacion(&app, &estado)?;
        let resultado = catalogar(&destino, &rutas);
        let (familias, _, _) = estado.refrescar();
        Ok(Salida { familias, resultado })
    }).await
}

fn destino_importacion(app: &AppHandle, estado: &Estado) -> Result<PathBuf, String> {
    let ajustes = leer_ajustes(app);
    if let Some(ruta) = ajustes["carpetaPrincipal"].as_str().filter(|v| !v.is_empty()) {
        let principal = PathBuf::from(ruta);
        if !estado.carpetas.lock().unwrap().contains(&principal) || !principal.is_dir() {
            return Err(format!("{}: {}", ruta, std::io::Error::from(std::io::ErrorKind::NotFound)));
        }
        return Ok(principal);
    }
    let dir = estado.ent.biblioteca();
    fs::create_dir_all(&dir).map_err(err)?;
    Ok(dir)
}

fn copiar_importacion(ruta: &Path, dir: &Path) -> Result<(), String> {
    let raiz = dir.canonicalize().map_err(err)?;
    if ruta.canonicalize().map_err(err)?.starts_with(&raiz) { return Ok(()); }
    let nombre = ruta.file_name().ok_or("Missing filename")?;
    let base = ruta.file_stem().unwrap_or(nombre).to_string_lossy();
    let ext = ruta.extension().map(|x| format!(".{}",x.to_string_lossy())).unwrap_or_default();
    let mut temporal = tempfile::NamedTempFile::new_in(&raiz).map_err(err)?;
    std::io::copy(&mut fs::File::open(ruta).map_err(err)?, temporal.as_file_mut()).map_err(err)?;
    for n in 1u64.. {
        let destino = if n == 1 { raiz.join(nombre) } else { raiz.join(format!("{base} ({n}){ext}")) };
        match temporal.persist_noclobber(&destino) {
            Ok(_) => return Ok(()),
            Err(e) if e.error.kind() == std::io::ErrorKind::AlreadyExists => {
                temporal = e.file;
                if destino.is_file() && fs::metadata(&destino).map_err(err)?.len() == temporal.as_file().metadata().map_err(err)?.len()
                    && fs::read(&destino).map_err(err)? == fs::read(temporal.path()).map_err(err)? { return Ok(()); }
            }
            Err(e) => return Err(err(e.error)),
        }
    }
    unreachable!()
}

fn catalogar(dir: &Path, rutas: &[PathBuf]) -> cambios::Resultado {
    let mut resultado = cambios::Resultado::default();
    for ruta in rutas {
        let agregar = || -> Result<String, String> {
            if !fuentes::es_fuente(ruta) { return Err("Unsupported font format".into()); }
            let caras = fuentes::leer::caras(ruta)?;
            let familia = caras.first().ok_or("No font faces")?.familia.clone();
            copiar_importacion(ruta, dir)?;
            Ok(familia)
        };
        match agregar() {
            Ok(f) => {
                resultado.cambiadas += 1;
                if !resultado.instaladas.contains(&f) { resultado.instaladas.push(f); }
            }
            Err(e) => resultado.errores.push(format!("{}: {e}", ruta.display())),
        }
    }
    resultado
}

/// Ajustes → «restaurar todas las del sistema».
#[cfg(windows)]
#[tauri::command]
async fn restaurar_sistema(app: AppHandle) -> Result<Salida, String> {
    fondo(move || {
        let estado = app.state::<Estado>();
        let ops: Vec<_> = fuentes::respaldadas(&estado.ent)
            .into_iter()
            .map(|g| fuentes::sistema::Op::Activar { respaldo: g.archivo, ruta: g.original, valor: g.valor, datos: g.datos })
            .collect();
        let mut r = cambios::Resultado::default();
        if !ops.is_empty() {
            cambios::aplicar_sistema(&estado.ent, &ops, &mut r);
            win::avisar_cambio();
        }
        let (familias, _, _) = estado.refrescar();
        Ok(Salida { familias, resultado: r })
    })
    .await
}

#[cfg(windows)]
#[tauri::command]
fn respaldadas(estado: State<Estado>) -> usize {
    fuentes::respaldadas(&estado.ent).len()
}

/// Caracteres reales de la fuente (tabla cmap), para el mapa del espécimen.
#[tauri::command]
async fn caracteres(ruta: String) -> Result<Vec<u32>, String> {
    fondo(move || fuentes::leer::caracteres(Path::new(&ruta), 4000)).await
}

// ---- carpetas vigiladas ----

fn guardar_carpetas(estado: &Estado) {
    let c: Vec<String> = estado.carpetas.lock().unwrap().iter().map(|p| p.to_string_lossy().into_owned()).collect();
    let _ = fs::create_dir_all(&estado.ent.datos);
    let _ = fs::write(estado.archivo_carpetas(), serde_json::to_vec(&c).unwrap_or_default());
}

fn vigilar(app: &AppHandle) {
    use notify::Watcher;
    let estado = app.state::<Estado>();
    let (tx, rx) = mpsc::channel::<()>();
    let w = notify::recommended_watcher(move |ev: notify::Result<notify::Event>| {
        if let Ok(ev) = ev {
            if matches!(ev.kind, notify::EventKind::Create(_) | notify::EventKind::Remove(_) | notify::EventKind::Modify(notify::event::ModifyKind::Name(_)))
                || ev.paths.iter().any(|p| fuentes::es_fuente(p) || p.extension().is_none()) {
                let _ = tx.send(());
            }
        }
    });
    let Ok(mut w) = w else { return };
    for c in estado.carpetas.lock().unwrap().iter() {
        let _ = w.watch(c, notify::RecursiveMode::Recursive);
    }
    *estado.vigilante.lock().unwrap() = Some(w);
    let app = app.clone();
    std::thread::spawn(move || {
        // Agrupa los cambios seguidos (copiar diez archivos = un aviso).
        while rx.recv().is_ok() {
            while rx.recv_timeout(Duration::from_millis(500)).is_ok() {}
            let _ = app.emit("fuentes-cambiadas", ());
        }
    });
}

#[derive(Serialize)]
struct Carpeta {
    ruta: String,
    nombre: String,
}

fn lista_carpetas(estado: &Estado) -> Vec<Carpeta> {
    estado
        .carpetas
        .lock()
        .unwrap()
        .iter()
        .map(|p| {
            let nombre = p.file_name().unwrap_or_else(|| p.as_os_str()).to_string_lossy().into_owned();
            Carpeta { ruta: p.to_string_lossy().into_owned(), nombre }
        })
        .collect()
}

#[tauri::command]
fn carpetas(estado: State<Estado>) -> Vec<Carpeta> {
    lista_carpetas(&estado)
}

#[tauri::command]
async fn elegir_fuentes(app: AppHandle) -> Result<Vec<PathBuf>, String> {
    use tauri_plugin_dialog::DialogExt;
    let elegidas = app
        .dialog()
        .file()
        .add_filter("TTF, OTF, TTC, OTC", &["ttf", "otf", "ttc", "otc"])
        .blocking_pick_files()
        .unwrap_or_default();
    elegidas.into_iter().map(|f| f.into_path().map_err(err)).collect()
}

/// Carpeta de la que copiar fuentes (no se queda vigilada).
#[tauri::command]
async fn elegir_carpeta(app: AppHandle) -> Result<Vec<PathBuf>, String> {
    use tauri_plugin_dialog::DialogExt;
    app.dialog().file().blocking_pick_folder().into_iter().map(|f| f.into_path().map_err(err)).collect()
}

#[tauri::command]
async fn anadir_carpeta(app: AppHandle) -> Result<Option<Value>, String> {
    use tauri_plugin_dialog::DialogExt;
    let Some(elegida) = app.dialog().file().blocking_pick_folder() else { return Ok(None) };
    let ruta = elegida.into_path().map_err(err)?;
    let estado = app.state::<Estado>();
    {
        let mut c = estado.carpetas.lock().unwrap();
        if !c.iter().any(|x| fuentes::clave_ruta(x) == fuentes::clave_ruta(&ruta)) {
            c.push(ruta.clone());
        }
    }
    let _ = app.asset_protocol_scope().allow_directory(&ruta, true);
    guardar_carpetas(&estado);
    vigilar(&app);
    Ok(Some(json!({ "ruta": ruta, "carpetas": lista_carpetas(&estado) })))
}

/// En segundo plano: si aún se están leyendo las fuentes de una carpeta grande,
/// refrescar espera a que acabe, y en el hilo principal eso colgaba la ventana.
#[tauri::command]
async fn quitar_carpeta(app: AppHandle, ruta: String) -> Result<Vec<Carpeta>, String> {
    fondo(move || {
        let estado = app.state::<Estado>();
        estado.carpetas.lock().unwrap().retain(|c| fuentes::clave_ruta(c) != fuentes::clave_ruta(Path::new(&ruta)));
        guardar_carpetas(&estado);
        vigilar(&app);
        // Descarga las de esa carpeta (refrescar ya no las ve).
        let _ = estado.refrescar();
        Ok(lista_carpetas(&estado))
    })
    .await
}

// ---- google fonts ----

#[tauri::command]
async fn google_catalogo(app: AppHandle, forzar: bool) -> Result<Value, String> {
    let datos = app.state::<Estado>().ent.datos.clone();
    let lista = google::catalogo(&datos, forzar).await?;
    serde_json::to_value(lista).map_err(err)
}

#[tauri::command]
async fn google_instalar(app: AppHandle, familia: String) -> Result<Salida, String> {
    let datos = app.state::<Estado>().ent.datos.clone();
    let principal = destino_importacion(&app, &app.state::<Estado>())?;
    fs::create_dir_all(&datos).map_err(err)?;
    let temporal = tempfile::tempdir_in(&datos).map_err(err)?;
    let a = app.clone();
    let f = familia.clone();
    let mut ultimo = -1.0;
    let archivos = google::bajar(&familia, temporal.path(), move |p| {
        if p - ultimo >= 2.0 {
            ultimo = p;
            let _ = a.emit("descarga", json!({ "familia": f, "pct": p }));
        }
    })
    .await;
    let archivos = match archivos {
        Ok(a) => a,
        Err(e) => {
            let _ = app.emit("descarga", json!({ "familia": familia, "error": true }));
            return Err(e);
        }
    };
    let app2 = app.clone();
    let salida = fondo(move || {
        let estado = app2.state::<Estado>();
        let _op = estado.operaciones.lock().unwrap();
        if destino_importacion(&app2, &estado)? != principal { return Err("Import destination changed".into()); }
        let r = catalogar(&principal, &archivos);
        drop(temporal);
        let (familias, _, _) = estado.refrescar();
        Ok(Salida { familias, resultado: r })
    })
    .await?;
    let _ = app.emit("descarga", json!({ "familia": familia, "pct": 100 }));
    Ok(salida)
}

// ---- actualizaciones y enlaces ----

/// La portable no se puede actualizar sola (el actualizador instalaría la app):
/// en ella el aviso lleva a la página de la release. La instalada tiene su desinstalador al lado.
#[tauri::command]
fn es_portable() -> bool {
    std::env::current_exe().ok().and_then(|e| e.parent().map(|d| !d.join("uninstall.exe").is_file())).unwrap_or(true)
}

/// Abre en el navegador una de estas direcciones fijas: la interfaz no puede pedir otra.
#[tauri::command]
fn abrir_web(cual: String) -> Result<(), String> {
    let url = match cual.as_str() {
        "release" => "https://github.com/eugilvando/font-time/releases/latest",
        "fallo" => "https://github.com/eugilvando/font-time/issues/new/choose",
        "sitio" => "https://eugilvando.github.io/font-time/",
        // Las novedades de cada versión, en el sitio: en portugués y en inglés.
        "novedades" => "https://eugilvando.github.io/font-time/novidades/",
        "novedades-en" => "https://eugilvando.github.io/font-time/en/release-notes/",
        "repo" => "https://github.com/eugilvando/font-time",
        "licencia" => "https://github.com/eugilvando/font-time/blob/main/LICENSE",
        "terceros" => "https://github.com/eugilvando/font-time/blob/main/THIRD-PARTY-NOTICES.md",
        // El proyecto del que parte Font Time.
        "original" => "https://github.com/atunfrito/tuna-fonts",
        _ => return Err(format!("dirección desconocida: {cual}")),
    };
    abrir_url(url)
}

pub(crate) fn abrir_url(url: &str) -> Result<(), String> {
    // Con ShellExecute y no con «explorer url»: el Explorador no reconoce como web
    // una dirección con parámetros (?a=1&b=2) y abría la carpeta Documentos.
    #[cfg(windows)]
    { win::abrir_url(url) }
    #[cfg(unix)]
    { abrir_nativo(Path::new(url), false) }
}

/// Abre una carpeta vigilada, o una de las que cuelgan de ella.
#[tauri::command]
fn mostrar_carpeta(app: AppHandle, ruta: PathBuf) -> Result<(), String> {
    let estado = app.state::<Estado>();
    let real = ruta.canonicalize().map_err(err)?;
    let vigilada = estado.carpetas.lock().unwrap().iter().filter_map(|c| c.canonicalize().ok()).any(|c| real.starts_with(c));
    if !vigilada || !real.is_dir() { return Err(format!("{}: not a watched folder", ruta.display())); }
    #[cfg(windows)]
    { std::process::Command::new("explorer").arg(&ruta).spawn().map(|_| ()).map_err(err) }
    #[cfg(unix)]
    { abrir_nativo(&ruta, false) }
}

/// Lo que se copiaría con estos archivos y carpetas (con sus subcarpetas), para
/// enseñarlo antes de copiar nada.
#[tauri::command]
async fn previa_importacion(rutas: Vec<PathBuf>) -> Result<Vec<Value>, String> {
    fondo(move || Ok(previa(&rutas))).await
}

fn previa(rutas: &[PathBuf]) -> Vec<Value> {
    let mut vistas = std::collections::HashSet::new();
    rutas.iter()
        .flat_map(|r| if r.is_dir() { fuentes::listar(r, true) } else { vec![r.clone()] })
        .filter(|r| fuentes::es_fuente(r) && vistas.insert(fuentes::clave_ruta(r)))
        .map(|r| {
            let caras = fuentes::leer::caras(&r).and_then(|c| if c.is_empty() { Err("No font faces".into()) } else { Ok(c) });
            json!({
                "ruta": r,
                "archivo": r.file_name().unwrap_or_default().to_string_lossy(),
                "bytes": fs::metadata(&r).map(|m| m.len()).unwrap_or(0),
                "familia": caras.as_ref().ok().map(|c| c[0].familia.clone()),
                "estilo": caras.as_ref().ok().map(|c| c[0].estilo.clone()),
                "caras": caras.as_ref().map(Vec::len).unwrap_or(0),
                "error": caras.err(),
            })
        })
        .collect()
}

/// Abre el Explorador con el archivo de una fuente seleccionado. Solo acepta
/// archivos de fuente que existan: la interfaz no puede abrir otra cosa.
#[cfg(windows)]
#[tauri::command]
fn mostrar_en_explorador(ruta: String) -> Result<(), String> {
    use std::os::windows::process::CommandExt;
    let p = PathBuf::from(&ruta);
    let es_fuente = p
        .extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| matches!(e.to_ascii_lowercase().as_str(), "ttf" | "otf" | "ttc" | "otc"));
    if !es_fuente || !p.is_file() || ruta.contains('"') {
        return Err(format!("no es un archivo de fuente: {ruta}"));
    }
    // raw_arg: explorer interpreta él mismo «/select,"ruta"», con comillas por los espacios.
    std::process::Command::new("explorer")
        .raw_arg(format!("/select,\"{ruta}\""))
        .spawn()
        .map(|_| ())
        .map_err(err)
}

#[cfg(unix)]
fn abrir_nativo(path: &Path, revelar: bool) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    let mut comando = std::process::Command::new("open");
    #[cfg(target_os = "macos")]
    if revelar { comando.arg("-R"); }
    #[cfg(target_os = "linux")]
    let mut comando = std::process::Command::new("xdg-open");
    #[cfg(target_os = "linux")]
    let path = if revelar { path.parent().ok_or("Missing parent directory")? } else { path };
    comando.arg(path).spawn().map(|_| ()).map_err(err)
}

#[cfg(unix)]
#[tauri::command]
fn mostrar_en_explorador(ruta: String) -> Result<(), String> {
    let path = PathBuf::from(ruta);
    if !path.is_absolute() || !path.is_file() || !fuentes::es_fuente(&path) { return Err("Invalid font path".into()); }
    abrir_nativo(&path, true)
}

// ---- arranque ----

/// Solo al compilar en modo debug: la prueba de Windows (.github/tests) maneja la app por
/// el puerto de depuración. En la app publicada no existe. Todas las ventanas comparten
/// los datos de WebView2, así que todas tienen que llevar los mismos argumentos.
#[cfg(all(windows, debug_assertions))]
pub(crate) fn args_depuracion() -> Option<String> {
    let puerto = std::env::var("FONT_TIME_DEPURAR").ok()?;
    // Las --disable-features son las que pone Tauri; al dar las nuestras hay que repetirlas.
    Some(format!("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --remote-debugging-port={puerto}"))
}

fn leer_ajustes(app: &AppHandle) -> Value {
    use tauri_plugin_store::StoreExt;
    if let Some(store) = app.get_store(AJUSTES) {
        return Value::Object(store.entries().into_iter().collect());
    }
    app.path()
        .app_data_dir()
        .ok()
        .and_then(|d| fs::read_to_string(d.join(AJUSTES)).ok())
        .and_then(|t| serde_json::from_str::<Value>(&t).ok())
        .filter(Value::is_object)
        .unwrap_or_else(|| json!({}))
}

/// Antes de la primera línea de la página: los ajustes guardados y el tema
/// puesto en <html>, para que el primer fotograma ya salga con su color e idioma.
fn script_inicio(inicio: &Value) -> String {
    format!(
        "window.__TUNA__ = {inicio};
        (function (t) {{
          if (t !== 'light' && t !== 'dark')
            t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          var d = document, s = function () {{ d.documentElement.dataset.theme = t; }};
          if (d.documentElement) s();
          else new MutationObserver(function (m, o) {{
            if (d.documentElement) {{ s(); o.disconnect(); }}
          }}).observe(d, {{ childList: true }});
        }})(window.__TUNA__.ajustes.tema);"
    )
}

/// Tema oscuro de Windows (apps), para la primera vez que se abre.
#[cfg(windows)]
fn windows_oscuro() -> bool {
    winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize")
        .and_then(|k| k.get_value::<u32, _>("AppsUseLightTheme"))
        .map(|v| v == 0)
        .unwrap_or(false)
}

/// La barra de tareas tiene su propio tema, aparte del de las apps.
#[cfg(windows)]
pub(crate) fn barra_oscura() -> bool {
    winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(r"Software\Microsoft\Windows\CurrentVersion\Themes\Personalize")
        .and_then(|k| k.get_value::<u32, _>("SystemUsesLightTheme"))
        .map(|v| v == 0)
        .unwrap_or(true)
}

/// Color de destaque de Windows como «#rrggbb», o None si no se puede leer.
#[cfg(windows)]
#[tauri::command]
fn acento_windows() -> Option<String> {
    winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER)
        .open_subkey(r"Software\Microsoft\Windows\DWM")
        .and_then(|k| k.get_value::<u32, _>("AccentColor"))
        .ok()
        .map(abgr_a_hex)
}

/// El registro guarda el color como 0xAABBGGRR.
#[cfg(any(windows, test))]
fn abgr_a_hex(v: u32) -> String {
    format!("#{:02x}{:02x}{:02x}", v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff)
}

#[cfg(test)]
mod pruebas_acento {
    #[test]
    fn el_azul_de_windows() {
        assert_eq!(super::abgr_a_hex(0xffd4_7800), "#0078d4");
        assert_eq!(super::abgr_a_hex(0xff00_00ff), "#ff0000");
    }
}

/// Idioma de Windows para el primer arranque: "es" si la interfaz del sistema
/// está en español (cualquier variante), "en" para todo lo demás.
#[cfg(windows)]
fn idioma_windows() -> &'static str {
    // SAFETY: sin argumentos; devuelve el LANGID de la interfaz del usuario.
    let langid = unsafe { windows_sys::Win32::Globalization::GetUserDefaultUILanguage() };
    match langid & 0x3ff { 0x16 => "pt-BR", 0x0a => "es", _ => "en" }
}

/// Con `--elevado <peticion.json>`: la copia con permisos de administrador.
#[cfg(windows)]
pub fn modo_elevado() -> Option<i32> {
    let mut args = std::env::args_os().skip(1);
    if args.next()?.to_str()? != "--elevado" {
        return None;
    }
    let peticion = PathBuf::from(args.next()?);
    Some(fuentes::sistema::atender(&peticion))
}

pub fn run() {
    let app = tauri::Builder::default()
        // Una sola tuna-fonts a la vez: dos moviendo las mismas fuentes se pisarían.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Some(w) = app.get_webview_window("main") { let _ = w.show(); let _ = w.unminimize(); let _ = w.set_focus(); }
        }))
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .manage(actualizar::Actualizacion::default())
        // La X y Alt+F4: a la bandeja (las carpetas vigiladas siguen disponibles),
        // salvo que en ajustes se haya elegido cerrar del todo.
        .on_window_event(|w, ev| {
            #[cfg(windows)]
            if let tauri::WindowEvent::ThemeChanged(_) = ev { bandeja::repintar(w.app_handle()); }
            #[cfg(windows)]
            if let tauri::WindowEvent::CloseRequested { api, .. } = ev {
                if w.label() == "main" {
                    api.prevent_close();
                    if leer_ajustes(w.app_handle())["alCerrar"].as_str() == Some("salir") { w.app_handle().exit(0); }
                    else { let _ = w.hide(); }
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            fuentes_guardadas,
            fuentes_actualizar,
            alternar,
            agregar_archivos,
            #[cfg(windows)] restaurar_sistema,
            #[cfg(windows)] respaldadas,
            excluir::papelera, caracteres, glifos::licencia_fuente, glifos::mapa_glifos, glifos::trazos_glifos,
            carpetas,
            anadir_carpeta,
            elegir_fuentes, elegir_carpeta,
            quitar_carpeta,
            google_catalogo,
            google_instalar,
            es_portable,
            actualizar::act_buscar, actualizar::act_descargar, actualizar::act_cancelar, actualizar::act_al_salir, actualizar::act_instalar,
            abrir_web,
            #[cfg(windows)] acento_windows,
            #[cfg(windows)] bandeja::poner_bandeja,
            #[cfg(windows)] bandeja::estado_bandeja,
            #[cfg(windows)] bandeja::accion_bandeja,
            #[cfg(windows)] inicio::inicio_windows,
            #[cfg(windows)] inicio::poner_inicio_windows,
            #[cfg(windows)] inicio::marcar_mostrar_al_abrir,
            adobe::adobe_script, adobe::adobe_actualizar, adobe::adobe_mantener,
            intercambio::importar_colecciones, intercambio::exportar_colecciones,
            intercambio::configurar_sync, intercambio::diario_sync, intercambio::etiquetas_publicas, intercambio::ejes_fuente,
            mostrar_en_explorador, mostrar_carpeta, previa_importacion, glifos::abrir_licencia,
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            let datos = app.path().app_data_dir()?;
            // Con Windows (--oculta) se queda en la bandeja; tras actualizarse, no.
            #[cfg(windows)]
            let oculta = inicio::arrancar_oculta(&datos) && leer_ajustes(&handle)["inicioOculto"].as_bool().unwrap_or(true);
            #[cfg(unix)]
            let oculta = false;
            // Primer arranque de cada versión: que la barra de tareas muestre el icono actual.
            #[cfg(windows)]
            {
                let version = app.package_info().version.to_string();
                let marca = datos.join("version.txt");
                if fs::read_to_string(&marca).ok().as_deref() != Some(version.as_str()) {
                    win::refrescar_iconos();
                    let _ = fs::create_dir_all(&datos);
                    let _ = fs::write(&marca, &version);
                }
            }
            #[cfg(windows)]
            let ent = Entorno::real(datos.clone());
            #[cfg(unix)]
            let ent = Entorno::para_usuario(datos.clone(), &app.path().home_dir()?);
            let cache = Cache::cargar(&datos.join("fonts-cache.json"));
            let carpetas: Vec<PathBuf> = fs::read(datos.join("carpetas.json"))
                .ok()
                .and_then(|b| serde_json::from_slice::<Vec<String>>(&b).ok())
                .unwrap_or_default()
                .into_iter()
                .map(PathBuf::from)
                .collect();

            // Vistas previas de las que no están instaladas ahora (desactivadas,
            // de carpetas, recién instaladas): se cargan desde su archivo.
            let alcance = app.asset_protocol_scope();
            #[cfg(windows)]
            let sistema = vec![ent.fuentes_sistema.clone(), ent.desactivadas(), ent.respaldo()];
            #[cfg(unix)]
            let sistema = ent.directorios_sistema();
            for d in sistema.into_iter().chain([ent.activas(), ent.biblioteca(), ent.fuentes_usuario.clone()]) {
                let _ = alcance.allow_directory(d, true);
            }
            for c in &carpetas {
                let _ = alcance.allow_directory(c, true);
            }

            app.manage(Estado {
                ent,
                cache: Mutex::new(cache),
                carpetas: Mutex::new(carpetas),
                operaciones: Mutex::default(),
                vigilante: Mutex::default(),
            });
            vigilar(&handle);

            let ajustes = leer_ajustes(&handle);
            let oscuro = match ajustes["tema"].as_str() {
                Some("dark") => true,
                Some("light") => false,
                #[cfg(windows)]
                _ => windows_oscuro(),
                #[cfg(unix)]
                _ => false,
            };
            #[cfg(windows)]
            let tema = if oscuro { "dark" } else { "light" };
            #[cfg(windows)]
            bandeja::crear(&handle, tema, ajustes["idioma"].as_str().unwrap_or(idioma_windows()))?;
            #[cfg(windows)]
            let idioma = Some(idioma_windows());
            #[cfg(unix)]
            let idioma: Option<&str> = None;
            #[cfg(windows)]
            let acento = acento_windows();
            #[cfg(unix)]
            let acento: Option<String> = None;
            let inicio = json!({
                "ajustes": ajustes,
                "acento": acento,
                "version": app.package_info().version.to_string(),
                "idiomaSistema": idioma,
                "plataforma": std::env::consts::OS,
                "actualizador": cfg!(windows) && app.config().plugins.0.get("updater")
                    .and_then(|cfg| cfg["pubkey"].as_str()).is_some_and(|key| !key.is_empty()),
            });

            #[allow(unused_mut)]
            let mut principal = WebviewWindowBuilder::new(app, "main", WebviewUrl::default())
                .title("Font Time")
                .visible(!oculta)
                .inner_size(1280.0, 820.0)
                .min_inner_size(960.0, 600.0)
                .center()
                .decorations(cfg!(unix))
                .shadow(true)
                .zoom_hotkeys_enabled(false)
                .background_color(if oscuro { FONDO_OSCURO } else { FONDO_CLARO }.into())
                .initialization_script(script_inicio(&inicio));
            #[cfg(all(windows, debug_assertions))]
            if let Some(args) = args_depuracion() { principal = principal.additional_browser_args(&args); }
            let principal = principal.build()?;
            #[cfg(windows)]
            win::poner_iconos_ventana(principal.hwnd()?.0)?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error al arrancar Font Time");

    app.run(|app, ev| {
        if let RunEvent::Exit = ev {
            {
                let estado = app.state::<Estado>();
                let _op = estado.operaciones.lock().unwrap();
                if leer_ajustes(app)["desactivarAlSalir"].as_bool() == Some(true) {
                    if let Err(e) = fuentes::activacion::desactivar_propias(&estado.ent) { eprintln!("{e}"); }
                }
            }
            // Lo último: en Windows, lanzar el instalador termina el proceso.
            actualizar::al_salir(app);
        }
    });
}
