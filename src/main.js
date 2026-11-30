import { mount } from "svelte";
import "./app.css";
import { iniciarAyudas } from "./lib/ayudas.js";

// Que parezca una app y no una web: sin menú contextual del navegador (salvo
// en los campos de texto, para poder pegar) ni atajos de recarga o impresión.
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("input, textarea")) e.preventDefault();
});
if (import.meta.env.PROD) {
  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "f5" || k === "f7" || (e.ctrlKey && ["r", "p", "g", "u", "j"].includes(k))) e.preventDefault();
  });
}

// El menú de la bandeja carga solo lo suyo: si importara App, también cargaría
// los ajustes y acabaría pisando los guardados.
if (window.__TUNA__?.menu) {
  import("./Menu.svelte").then(({ default: Menu }) => mount(Menu, { target: document.getElementById("app") }));
} else {
  iniciarAyudas();
  import("./App.svelte").then(({ default: App }) => mount(App, { target: document.getElementById("app") }));
}
