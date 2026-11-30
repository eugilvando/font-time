import { traducirCon } from "./errores.js";
import { t } from "./i18n.svelte.js";

export const traducirError = (texto) => traducirCon(t, texto);
