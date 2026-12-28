// Los mensajes propios que llegan de Rust están en español o en inglés. Aquí se
// pasan al idioma de la interfaz los conocidos; el resto (errores del sistema, que
// ya salen en su idioma) se deja tal cual. Idea tomada de tuna-fonts.
export const FRASES = [
  ["algún programa la tiene abierta", "errR.abierta"],
  ["windows la tiene en uso", "errR.enUso"],
  ["windows la necesita", "errR.necesaria"],
  ["reinicia windows antes de volver a activarla", "errR.reiniciar"],
  ["ruta no permitida", "errR.ruta"],
  ["Invalid font path", "errR.ruta"],
  ["no se ha podido terminar con permisos de administrador", "errR.admin"],
  ["no es un archivo de fuente", "errR.noFuente"],
  ["no es una fuente", "errR.noFuente"],
  ["Unsupported font format", "errR.noFuente"],
  ["el archivo no trae ninguna fuente", "errR.sinFuentes"],
  ["No font faces", "errR.sinFuentes"],
  ["no se ha podido leer", "errR.leer"],
  ["sin tabla name", "errR.leer"],
  ["sin tabla cmap", "errR.leer"],
  ["cabecera corta", "errR.leer"],
  ["directorio de tablas raro", "errR.leer"],
  ["no se ha podido abrir", "errR.abrir"],
  ["google fonts no da archivos para esta familia", "errR.google"],
  ["Invalid Google Fonts tag file", "errR.etiquetas"],
  ["External font", "errR.externa"],
  ["Missing font registration", "errR.registro"],
  ["Missing registration", "errR.registro"],
  ["Already registered", "errR.registrada"],
  ["Windows could not load", "errR.cargar"],
  ["Fontconfig could not refresh the user font cache", "errR.fontconfig"],
  ["Import destination changed", "errR.destino"],
  ["entity not found", "errR.noEncontrado"],
  ["File exceeds 16 MiB", "errR.grande"],
  ["Batch too large", "errR.grande"],
  ["ZIP file is password-protected", "errR.zipClave"],
  ["Unreadable ZIP file", "errR.zipRoto"],
  ["ZIP file too large", "errR.zipGrande"],
  ["Sync folder changed", "errR.sync"],
  ["Invalid batch ID", "errR.sync"],
  ["Missing batch ID", "errR.sync"],
  ["Font is no longer in the library", "errR.estilo"],
  ["Style unavailable", "errR.estilo"],
  ["Invalid font filename", "errR.nombre"],
  ["Missing filename", "errR.nombre"],
];

/** `traducir` es t() de la interfaz; se recibe aparte para poder probarlo solo. */
export function traducirCon(traducir, texto) {
  if (typeof texto !== "string" || !texto) return texto;
  let s = texto;
  for (const [frase, clave] of FRASES) if (s.includes(frase)) s = s.replaceAll(frase, () => traducir(clave));
  // La papelera responde «ruta: unavailable» si el archivo ya no se puede borrar.
  return s.replace(/: unavailable$/gm, () => ": " + traducir("errR.noDisponible"));
}
