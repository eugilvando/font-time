//! Lo que se suelta en la ventana: archivos sueltos, carpetas y ZIP. Las carpetas entran con
//! su nombre y sus subcarpetas; un ZIP, como una carpeta que se llama igual que él.
//! Junto a las fuentes viajan sus textos de licencia. Los de una fuente suelta, que va a la
//! raíz con las de otras familias, llevan delante el nombre de la suya.

use crate::{err, fuentes};
use serde::Deserialize;
use serde_json::{json, Value};
use std::{collections::HashSet, fs, io::Read, path::{Path, PathBuf}, sync::Mutex};

/// Ninguna fuente llega a esto; un ZIP que lo pida está roto o es una trampa.
const MAX_ARCHIVO: u64 = 200 << 20;
const MAX_ZIP: u64 = 4 << 30;
const MAX_ENTRADAS: usize = 50_000;
const MAX_LICENCIA: u64 = 5 << 20;

/// Un archivo que copiar y la subcarpeta donde va, con «/» («» = la raíz).
#[derive(Deserialize, Clone, Debug, PartialEq)]
pub struct Copia {
    pub ruta: PathBuf,
    #[serde(default)] pub destino: String,
    /// Otro nombre para la copia, si no vale el del archivo.
    #[serde(default)] pub nombre: Option<String>,
}
impl From<PathBuf> for Copia { fn from(ruta: PathBuf) -> Self { Copia { ruta, destino: String::new(), nombre: None } } }

/// Los ZIP se abren en carpetas temporales, que duran lo que el diálogo.
static ABIERTOS: Mutex<Vec<tempfile::TempDir>> = Mutex::new(Vec::new());
pub fn limpiar() { ABIERTOS.lock().unwrap_or_else(|e| e.into_inner()).clear(); }

pub fn es_licencia(ruta: &Path) -> bool {
    let nombre = ruta.file_stem().unwrap_or_default().to_string_lossy().to_lowercase();
    let ext = ruta.extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
    ["", "txt", "md", "pdf", "html", "rtf"].contains(&ext.as_str())
        && nombre.split(|c: char| !c.is_alphanumeric()).any(|p| ["ofl", "eula", "copying", "fontlog"].contains(&p) || p.starts_with("ofl") || p.starts_with("licen") || p.ends_with("license"))
}

/// «Roboto» y «OFL.txt» → «Roboto - OFL.txt».
pub fn nombre_licencia(familia: &str, archivo: &str) -> String {
    let familia = nombre_valido(familia).unwrap_or_default();
    if familia.is_empty() || archivo.to_lowercase().contains(&familia.to_lowercase()) { archivo.into() } else { format!("{familia} - {archivo}") }
}

/// Las licencias que están al lado de una fuente suelta. En una carpeta con fuentes de varias
/// familias (Descargas) no se sabe de quién es «LICENSE.txt»: solo valen las que la nombran.
fn licencias_de(ruta: &Path, familia: &str) -> Vec<PathBuf> {
    let Some(Ok(lista)) = ruta.parent().map(fs::read_dir) else { return Vec::new() };
    let (mut fuentes_al_lado, mut licencias) = (Vec::new(), Vec::new());
    for e in lista.flatten() {
        let p = e.path();
        if !e.file_type().is_ok_and(|t| t.is_file()) || e.file_name().to_string_lossy().starts_with("._") { continue; }
        if fuentes::es_fuente(&p) { fuentes_al_lado.push(p); }
        else if es_licencia(&p) && e.metadata().is_ok_and(|m| m.len() <= MAX_LICENCIA) { licencias.push(p); }
    }
    if licencias.is_empty() { return licencias; }
    let sola = fuentes_al_lado.len() <= 200 && fuentes_al_lado.iter().all(|p| fuentes::leer::caras(p).is_ok_and(|c| c.first().is_some_and(|c| c.familia == familia)));
    let llano = |s: &str| s.chars().filter(|c| c.is_alphanumeric()).flat_map(char::to_lowercase).collect::<String>();
    let f = llano(familia);
    licencias.retain(|p| sola || (f.len() > 2 && llano(&p.file_stem().unwrap_or_default().to_string_lossy()).contains(&f)));
    licencias
}
fn es_zip(ruta: &Path) -> bool { ruta.extension().is_some_and(|e| e.eq_ignore_ascii_case("zip")) }

/// Un nombre que valga en Windows. None si no nombra nada («», «..»).
fn nombre_valido(parte: &str) -> Option<String> {
    let limpio: String = parte.chars().map(|c| if c.is_control() || r#"<>:"|?*/\"#.contains(c) { '_' } else { c }).collect();
    let limpio = limpio.trim().trim_end_matches(['.', ' ']);
    if limpio.is_empty() { return None; }
    let base = limpio.split('.').next().unwrap_or("").to_ascii_uppercase();
    let reservado = matches!(base.as_str(), "CON" | "PRN" | "AUX" | "NUL")
        || (base.len() == 4 && (base.starts_with("COM") || base.starts_with("LPT")) && base.ends_with(|c: char| c.is_ascii_digit()));
    Some(if reservado { format!("_{limpio}") } else { limpio.to_string() })
}

/// Las partes de una ruta relativa. None si intenta salirse de su carpeta.
fn partes(nombre: &str) -> Option<Vec<String>> {
    nombre.split(['/', '\\']).filter(|p| !p.is_empty() && *p != ".").map(nombre_valido).collect()
}

/// La subcarpeta de destino, ya limpia. Llega de la interfaz: no se da por buena.
fn subcarpeta(destino: &str) -> Result<PathBuf, String> {
    Ok(partes(destino).ok_or("ruta no permitida")?.iter().collect())
}

struct Pieza { copia: Copia, licencia: bool }

fn abrir_zip(ruta: &Path, dentro: &str, salida: &mut Vec<Pieza>) -> Result<(), String> {
    const ROTO: &str = "Unreadable ZIP file";
    const GRANDE: &str = "ZIP file too large";
    let mut zip = zip::ZipArchive::new(std::io::BufReader::new(fs::File::open(ruta).map_err(err)?)).map_err(|_| ROTO)?;
    if zip.len() > MAX_ENTRADAS { return Err(GRANDE.into()); }
    // Primero los nombres: si no trae fuentes, no se abre nada.
    let mut elegidas = Vec::new();
    for i in 0..zip.len() {
        let e = zip.by_index_raw(i).map_err(|_| ROTO)?;
        if e.is_dir() { continue; }
        let Some(p) = e.name().ok().and_then(|n| partes(&n)) else { continue };
        let Some(nombre) = p.last() else { continue };
        // Restos de macOS: «__MACOSX/._Fuente.ttf» no es una fuente.
        if p[0] == "__MACOSX" || nombre.starts_with("._") { continue; }
        let licencia = !fuentes::es_fuente(Path::new(nombre));
        if licencia && !es_licencia(Path::new(nombre)) { continue; }
        if e.size() > if licencia { MAX_LICENCIA } else { MAX_ARCHIVO } {
            if licencia { continue; }
            return Err(GRANDE.into());
        }
        if e.encrypted() { return Err("ZIP file is password-protected".into()); }
        elegidas.push((i, p, licencia, e.size()));
    }
    if elegidas.iter().all(|e| e.2) { return Ok(()); }
    if elegidas.iter().map(|e| e.3).sum::<u64>() > MAX_ZIP { return Err(GRANDE.into()); }

    let carpeta = nombre_valido(&ruta.file_stem().unwrap_or_default().to_string_lossy()).unwrap_or_else(|| "ZIP".into());
    // «Gotham.zip» con todo dentro de «Gotham/» no acaba en Gotham/Gotham.
    let repetida = elegidas.iter().all(|e| e.1.len() > 1 && e.1[0].to_lowercase() == carpeta.to_lowercase());
    let temporal = tempfile::Builder::new().prefix("font-time-zip-").tempdir().map_err(err)?;
    let mut piezas = Vec::new();
    for (i, p, licencia, declarado) in elegidas {
        let sitio = temporal.path().join(i.to_string());
        fs::create_dir(&sitio).map_err(err)?;
        let archivo = sitio.join(&p[p.len() - 1]);
        let e = zip.by_index(i).map_err(|_| ROTO)?;
        // El tamaño declarado puede mentir: no se lee ni un byte más.
        let mut sale = fs::File::create(&archivo).map_err(err)?;
        let leidos = std::io::copy(&mut e.take(declarado + 1), &mut sale).map_err(|e| if e.raw_os_error().is_some() { err(e) } else { ROTO.into() })?;
        if leidos > declarado { return Err(ROTO.into()); }
        let mut destino: Vec<&str> = dentro.split('/').filter(|x| !x.is_empty()).collect();
        destino.push(&carpeta);
        destino.extend(p[usize::from(repetida)..p.len() - 1].iter().map(String::as_str));
        piezas.push(Pieza { copia: Copia { ruta: archivo, destino: destino.join("/"), nombre: None }, licencia });
    }
    salida.append(&mut piezas);
    ABIERTOS.lock().unwrap_or_else(|e| e.into_inner()).push(temporal);
    Ok(())
}

fn reunir(rutas: &[PathBuf]) -> (Vec<Pieza>, Vec<(PathBuf, String)>) {
    let (mut piezas, mut errores) = (Vec::new(), Vec::new());
    for ruta in rutas {
        if !ruta.is_dir() {
            if es_zip(ruta) {
                if let Err(e) = abrir_zip(ruta, "", &mut piezas) { errores.push((ruta.clone(), e)); }
            } else if fuentes::es_fuente(ruta) {
                piezas.push(Pieza { copia: ruta.clone().into(), licencia: false });
            }
            continue;
        }
        let nombre = ruta.file_name().and_then(|n| nombre_valido(&n.to_string_lossy())).unwrap_or_default();
        let mut pendientes = vec![(ruta.clone(), nombre)];
        while let Some((dir, dentro)) = pendientes.pop() {
            let Ok(lista) = fs::read_dir(&dir) else { continue };
            let mut lista: Vec<_> = lista.flatten().collect();
            lista.sort_by_key(|e| e.file_name());
            for e in lista {
                let (p, nombre) = (e.path(), e.file_name().to_string_lossy().into_owned());
                let Ok(tipo) = e.file_type() else { continue };
                if nombre.starts_with("._") || nombre == "__MACOSX" { continue; }
                if tipo.is_dir() {
                    let Some(n) = nombre_valido(&nombre) else { continue };
                    pendientes.push((p, if dentro.is_empty() { n } else { format!("{dentro}/{n}") }));
                } else if !tipo.is_file() {
                    continue;
                } else if es_zip(&p) {
                    if let Err(e) = abrir_zip(&p, &dentro, &mut piezas) { errores.push((p, e)); }
                } else {
                    let licencia = !fuentes::es_fuente(&p);
                    if licencia && (!es_licencia(&p) || e.metadata().map(|m| m.len() > MAX_LICENCIA).unwrap_or(true)) { continue; }
                    piezas.push(Pieza { copia: Copia { ruta: p, destino: dentro.clone(), nombre: None }, licencia });
                }
            }
        }
    }
    (piezas, errores)
}

/// Lo que se copiaría y adónde, para enseñarlo antes de copiar nada.
pub fn previa(rutas: &[PathBuf]) -> Vec<Value> {
    let (piezas, errores) = reunir(rutas);
    let mut vistas = HashSet::new();
    let sueltas: HashSet<PathBuf> = rutas.iter().filter(|r| r.is_file()).cloned().collect();
    let mut de_sueltas = Vec::new();
    let pesa = |r: &Path| fs::metadata(r).map(|m| m.len()).unwrap_or(0);
    let mut lista: Vec<Value> = piezas.into_iter()
        .filter(|p| vistas.insert(fuentes::clave_ruta(&p.copia.ruta)))
        .map(|Pieza { copia: Copia { ruta, destino, .. }, licencia }| {
            let archivo = ruta.file_name().unwrap_or_default().to_string_lossy().into_owned();
            if licencia { return json!({ "ruta": ruta, "destino": destino, "archivo": archivo, "bytes": pesa(&ruta), "licencia": true }); }
            let caras = fuentes::leer::caras(&ruta).and_then(|c| if c.is_empty() { Err("No font faces".into()) } else { Ok(c) });
            if let (true, Ok(c)) = (sueltas.contains(&ruta), &caras) {
                let familia = c[0].familia.clone();
                de_sueltas.extend(licencias_de(&ruta, &familia).into_iter().map(|l| (l, familia.clone())));
            }
            json!({
                "ruta": ruta, "destino": destino, "archivo": archivo, "bytes": pesa(&ruta),
                "familia": caras.as_ref().ok().map(|c| c[0].familia.clone()),
                "estilo": caras.as_ref().ok().map(|c| c[0].estilo.clone()),
                "caras": caras.as_ref().map(Vec::len).unwrap_or(0),
                "error": caras.err(),
            })
        })
        .chain(errores.into_iter().map(|(ruta, e)| json!({
            "ruta": ruta, "destino": "", "archivo": ruta.file_name().unwrap_or_default().to_string_lossy(),
            "bytes": pesa(&ruta), "caras": 0, "zip": true, "error": e,
        })))
        .collect();
    for (ruta, familia) in de_sueltas {
        if !vistas.insert(fuentes::clave_ruta(&ruta)) { continue; }
        let archivo = ruta.file_name().unwrap_or_default().to_string_lossy().into_owned();
        lista.push(json!({ "ruta": ruta, "destino": "", "archivo": archivo, "nombre": nombre_licencia(&familia, &archivo), "de": familia, "bytes": pesa(&ruta), "licencia": true }));
    }
    lista
}

/// Copia sin pisar nada: si ya hay otro archivo con ese nombre, le pone un número; si es el
/// mismo, no hace nada. Lo que ya está dentro de la biblioteca se queda donde está.
pub fn copiar(ruta: &Path, raiz: &Path, destino: &str) -> Result<(), String> { copiar_como(ruta, raiz, destino, None) }
pub fn copiar_como(ruta: &Path, raiz: &Path, destino: &str, otro: Option<&str>) -> Result<(), String> {
    let raiz = raiz.canonicalize().map_err(err)?;
    if ruta.canonicalize().map_err(err)?.starts_with(&raiz) { return Ok(()); }
    let dir = raiz.join(subcarpeta(destino)?);
    fs::create_dir_all(&dir).map_err(err)?;
    // Un enlace dentro de la biblioteca no puede llevarse la copia a otro sitio.
    let dir = dir.canonicalize().map_err(err)?;
    if !dir.starts_with(&raiz) { return Err("ruta no permitida".into()); }
    let nombre = match otro {
        Some(n) => PathBuf::from(nombre_valido(n).ok_or("Missing filename")?),
        None => PathBuf::from(ruta.file_name().ok_or("Missing filename")?),
    };
    let base = nombre.file_stem().unwrap_or_default().to_string_lossy();
    let ext = nombre.extension().map(|x| format!(".{}", x.to_string_lossy())).unwrap_or_default();
    let mut temporal = tempfile::NamedTempFile::new_in(&dir).map_err(err)?;
    std::io::copy(&mut fs::File::open(ruta).map_err(err)?, temporal.as_file_mut()).map_err(err)?;
    for n in 1u64.. {
        let destino = if n == 1 { dir.join(&nombre) } else { dir.join(format!("{base} ({n}){ext}")) };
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

#[cfg(test)]
mod pruebas {
    use super::*;
    use std::io::Write;
    const FUENTE: &[u8] = include_bytes!(concat!(env!("CARGO_MANIFEST_DIR"), "/tests/fixtures/GochiHand-Regular.ttf"));

    fn zip(ruta: &Path, entradas: &[(&str, &[u8])]) {
        let mut z = zip::ZipWriter::new(fs::File::create(ruta).unwrap());
        let op = zip::write::SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);
        for (n, b) in entradas { z.start_file(*n, op).unwrap(); z.write_all(b).unwrap(); }
        z.finish().unwrap();
    }
    fn resumen(v: &[Value]) -> Vec<(String, String)> {
        let mut r: Vec<_> = v.iter().map(|x| (x["destino"].as_str().unwrap().to_string(), x["archivo"].as_str().unwrap().to_string())).collect();
        r.sort();
        r
    }
    fn par(a: &str, b: &str) -> (String, String) { (a.into(), b.into()) }

    #[test]
    fn una_carpeta_entra_con_su_estructura() {
        let tmp = tempfile::tempdir().unwrap();
        let (origen, casa) = (tmp.path().join("Gochi"), tmp.path().join("Biblioteca"));
        fs::create_dir_all(origen.join("Pesos/Extra")).unwrap();
        fs::create_dir(&casa).unwrap();
        for p in ["a.ttf", "Pesos/a.ttf", "Pesos/Extra/b.ttf"] { fs::write(origen.join(p), FUENTE).unwrap(); }
        fs::write(origen.join("OFL.txt"), "licencia").unwrap();
        fs::write(origen.join("foto.png"), "no").unwrap();
        zip(&origen.join("Mais.zip"), &[("c.ttf", FUENTE)]);
        let v = previa(&[origen.clone()]);
        assert_eq!(resumen(&v), [par("Gochi", "OFL.txt"), par("Gochi", "a.ttf"), par("Gochi/Mais", "c.ttf"), par("Gochi/Pesos", "a.ttf"), par("Gochi/Pesos/Extra", "b.ttf")]);
        for _ in 0..2 {
            for x in &v { copiar(Path::new(x["ruta"].as_str().unwrap()), &casa, x["destino"].as_str().unwrap()).unwrap(); }
        }
        for p in ["Gochi/a.ttf", "Gochi/OFL.txt", "Gochi/Mais/c.ttf", "Gochi/Pesos/a.ttf", "Gochi/Pesos/Extra/b.ttf"] { assert!(casa.join(p).is_file(), "{p}"); }
        // Copiarla dos veces no la duplica.
        assert_eq!(fs::read_dir(casa.join("Gochi")).unwrap().count(), 4);
        // Un archivo suelto sigue yendo a la raíz, con su licencia.
        assert_eq!(resumen(&previa(&[origen.join("a.ttf")])), [par("", "OFL.txt"), par("", "a.ttf")]);
    }

    #[test]
    fn un_zip_entra_como_carpeta_y_no_se_sale() {
        let tmp = tempfile::tempdir().unwrap();
        let ruta = tmp.path().join("Gotham.zip");
        zip(&ruta, &[("Gotham/OTF/g.otf", FUENTE), ("Gotham/License.txt", b"x"), ("__MACOSX/Gotham/._g.otf", b"x"), ("Gotham/leia.exe", b"x")]);
        let v = previa(&[ruta]);
        assert_eq!(resumen(&v), [par("Gotham", "License.txt"), par("Gotham/OTF", "g.otf")]);
        let fuente = v.iter().find(|x| x["archivo"] == "g.otf").unwrap();
        assert_eq!(fuente["familia"], "Gochi Hand");
        assert_eq!(fs::read(fuente["ruta"].as_str().unwrap()).unwrap(), FUENTE);
        let mala = tmp.path().join("mala.zip");
        zip(&mala, &[("../../fora.ttf", FUENTE), ("C:\\Windows\\con.ttf", FUENTE), ("ok/b.ttf", FUENTE)]);
        assert_eq!(resumen(&previa(&[mala])), [par("mala/C_/Windows", "_con.ttf"), par("mala/ok", "b.ttf")]);
        let rota = tmp.path().join("rota.zip");
        fs::write(&rota, "esto no es un zip").unwrap();
        assert_eq!(previa(&[rota])[0]["error"], "Unreadable ZIP file");
        let vacio = tmp.path().join("fotos.zip");
        zip(&vacio, &[("a.png", b"x"), ("license.txt", b"x")]);
        assert!(previa(&[vacio]).is_empty());
    }

    #[test]
    fn una_fuente_suelta_trae_la_licencia_de_al_lado() {
        let tmp = tempfile::tempdir().unwrap();
        let casa = tmp.path().join("casa");
        let bajada = tmp.path().join("Descargas");
        for d in [&casa, &bajada] { fs::create_dir(d).unwrap(); }
        let f = bajada.join("gochi.ttf");
        fs::write(&f, FUENTE).unwrap();
        fs::write(bajada.join("OFL.txt"), "licencia").unwrap();
        fs::write(bajada.join("notas.txt"), "no").unwrap();
        let v = previa(&[f.clone()]);
        assert_eq!(resumen(&v), [par("", "OFL.txt"), par("", "gochi.ttf")]);
        let l = v.iter().find(|x| x["licencia"] == true).unwrap();
        assert_eq!((&l["nombre"], &l["de"]), (&json!("Gochi Hand - OFL.txt"), &json!("Gochi Hand")));
        copiar_como(Path::new(l["ruta"].as_str().unwrap()), &casa, "", l["nombre"].as_str()).unwrap();
        assert!(casa.join("Gochi Hand - OFL.txt").is_file());
        // Con otra fuente ilegible o de otra familia al lado, solo vale la que la nombra.
        fs::write(bajada.join("otra.ttf"), "otra").unwrap();
        fs::write(bajada.join("GochiHand-License.txt"), "suya").unwrap();
        assert_eq!(resumen(&previa(&[f])), [par("", "GochiHand-License.txt"), par("", "gochi.ttf")]);
        for (n, es) in [("OFL.txt", true), ("Roboto - OFL.txt", true), ("LICENSE", true), ("MyFont License.pdf", true), ("Licença de uso.txt", true), ("waffle.txt", false), ("ofl.ttf", false), ("leia.txt", false)] {
            assert_eq!(es_licencia(Path::new(n)), es, "{n}");
        }
        assert!(copiar_como(&bajada.join("OFL.txt"), &casa, "", Some("..")).is_err());
    }

    #[test]
    fn el_destino_no_sale_de_la_biblioteca() {
        let tmp = tempfile::tempdir().unwrap();
        let casa = tmp.path().join("casa");
        fs::create_dir(&casa).unwrap();
        let f = tmp.path().join("f.ttf");
        fs::write(&f, FUENTE).unwrap();
        for malo in ["..", "a/../../b", "..\\x"] { assert!(copiar(&f, &casa, malo).is_err(), "{malo}"); }
        copiar(&f, &casa, "/a//./b/").unwrap();
        assert!(casa.join("a/b/f.ttf").is_file());
        assert_eq!(fs::read_dir(tmp.path()).unwrap().count(), 2);
    }
}
