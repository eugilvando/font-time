import test from "node:test";
import assert from "node:assert/strict";
import {arbolCarpetas, contarCarpetas, filtrarCarpetas} from "./carpetas.js";

test("Folder indicators follow their own styles and nested folders",()=>{
  const root="/OneDrive/Fonts";
  const regular=root+"/A/regular.ttf", bold=root+"/B/bold.ttf";
  const f={activa:true,archivos:[regular,bold],estilos:[
    {activa:false,fuentes:[regular]}, {activa:true,fuentes:[bold],archivo:"/active/bold.ttf"}
  ]};
  const tree=()=>arbolCarpetas([{ruta:root}],[],[f])[0];
  let r=tree();
  assert.deepEqual([r.cuenta,r.activas,r.totalEstilos],[1,1,2]);
  assert.deepEqual(r.hijos.map(c=>[c.activas,c.totalEstilos]),[[0,1],[1,1]]);
  f.estilos[0].activa=true;
  assert.equal(tree().activas,2);
  f.estilos.forEach(e=>e.activa=false);
  assert.equal(tree().activas,0);
});

test("Folder filter keeps the path to each match and ignores accents",()=>{
  const n=(nombre,...hijos)=>({nombre,ruta:nombre,hijos});
  const arbol=[n("Fontes",n("Títulos",n("Bebas")),n("Serifadas")),n("Clientes")];
  assert.equal(contarCarpetas(arbol),5);
  const r=filtrarCarpetas(arbol,"titulos");
  assert.deepEqual([r.length,r[0].nombre,r[0].hijos.map(c=>c.nombre),r[0].hijos[0].hijos.length],[1,"Fontes",["Títulos"],0]);
  assert.deepEqual(filtrarCarpetas(arbol,"BEB")[0].hijos[0].hijos.map(c=>c.nombre),["Bebas"]);
  assert.deepEqual(filtrarCarpetas(arbol,"zzz"),[]);
});
