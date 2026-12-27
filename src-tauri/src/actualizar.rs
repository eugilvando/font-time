//! Actualizar la propia app: buscar, bajar en segundo plano e instalar, ahora o al
//! salir. La interfaz (src/lib/actualizador.svelte.js) decide cuándo; aquí se guarda
//! lo bajado, porque al salir la interfaz ya no está.
//!
//! download() comprueba la firma con la clave pública de tauri.conf.json: si no
//! cuadra, devuelve un error y no queda nada que instalar.

use serde_json::{json, Value};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::err;

#[derive(Default)]
struct Pendiente {
    /// La misma versión, preparada de dos maneras: una reabre la app y la otra no.
    reabrir: Option<Update>,
    sin_reabrir: Option<Update>,
    bytes: Option<Vec<u8>>,
    al_salir: bool,
    cancelar: Option<Box<dyn Fn() + Send>>,
}

#[derive(Default)]
pub struct Actualizacion(Mutex<Pendiente>);

/// La versión nueva, si la hay: { version, notas, lista } (lista = ya está bajada).
#[tauri::command]
pub async fn act_buscar(app: AppHandle) -> Result<Option<Value>, String> {
    let nueva = app.updater_builder().build().map_err(err)?.check().await.map_err(err)?;
    let Some(nueva) = nueva else { return Ok(None) };
    let otra = app
        .updater_builder()
        .restart_after_install(false)
        // Se instala con la app ya cerrándose: no queda nada que recoger.
        .on_before_exit(|| {})
        .build()
        .map_err(err)?
        .check()
        .await
        .map_err(err)?;
    let estado = app.state::<Actualizacion>();
    let mut p = estado.0.lock().unwrap();
    if p.reabrir.as_ref().map(|u| &u.version) != Some(&nueva.version) {
        p.bytes = None;
    }
    let r = json!({ "version": nueva.version, "notas": nueva.body, "lista": p.bytes.is_some() });
    p.reabrir = Some(nueva);
    p.sin_reabrir = otra;
    Ok(Some(r))
}

/// Baja la versión encontrada. Va contando el porcentaje con el evento «actualizacion»
/// (null si el servidor no dice el tamaño).
#[tauri::command]
pub async fn act_descargar(app: AppHandle) -> Result<(), String> {
    let estado = app.state::<Actualizacion>();
    let update = estado.0.lock().unwrap().reabrir.clone().ok_or("No update found")?;
    let avisar = app.clone();
    let (mut bajado, mut ultimo) = (0u64, None);
    let tarea = tauri::async_runtime::spawn(async move {
        update
            .download(
                move |trozo, total| {
                    bajado += trozo as u64;
                    let pct = total.map(|t| (bajado * 100 / t.max(1)).min(100));
                    if ultimo != Some(pct) {
                        ultimo = Some(pct);
                        let _ = avisar.emit_to("main", "actualizacion", pct);
                    }
                },
                || {},
            )
            .await
    });
    let asa = tarea.inner().abort_handle();
    estado.0.lock().unwrap().cancelar = Some(Box::new(move || asa.abort()));
    let r = tarea.await;
    let mut p = estado.0.lock().unwrap();
    p.cancelar = None;
    match r {
        Ok(Ok(bytes)) => {
            p.bytes = Some(bytes);
            Ok(())
        }
        Ok(Err(e)) => Err(err(e)),
        Err(_) => Err("cancelled".into()),
    }
}

#[tauri::command]
pub fn act_cancelar(app: AppHandle) {
    if let Some(cancelar) = app.state::<Actualizacion>().0.lock().unwrap().cancelar.take() {
        cancelar();
    }
}

/// Instalar (o no) cuando se salga del todo de la app.
#[tauri::command]
pub fn act_al_salir(app: AppHandle, valor: bool) {
    app.state::<Actualizacion>().0.lock().unwrap().al_salir = valor;
}

/// Instala ya. En Windows cierra la app y el instalador la vuelve a abrir.
#[tauri::command]
pub async fn act_instalar(app: AppHandle) -> Result<(), String> {
    let (update, bytes) = {
        let estado = app.state::<Actualizacion>();
        let mut p = estado.0.lock().unwrap();
        // Que no se instale otra vez al salir.
        p.al_salir = false;
        (p.reabrir.clone().ok_or("No update found")?, p.bytes.clone().ok_or("Update not downloaded")?)
    };
    // Si arrancó escondida con Windows, el instalador la reabriría escondida.
    #[cfg(windows)]
    let _ = crate::inicio::marcar_mostrar_al_abrir(app.clone());
    update.install(bytes).map_err(err)
}

/// Desde RunEvent::Exit, cuando lo demás ya se ha cerrado.
pub fn al_salir(app: &AppHandle) {
    let Some(estado) = app.try_state::<Actualizacion>() else { return };
    let lista = {
        let mut p = estado.0.lock().unwrap();
        if !p.al_salir { return; }
        p.sin_reabrir.take().zip(p.bytes.take())
    };
    if let Some((update, bytes)) = lista {
        if let Err(e) = update.install(bytes) { eprintln!("{e}"); }
    }
}
