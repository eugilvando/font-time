import test from "node:test";
import assert from "node:assert/strict";
import {coincideEstilo,distribucion,vacios,puestos,cantidad} from "./filtros.js";
test("Intersect state, metadata and ranges on the same style",()=>{
  const a={activa:false,duplicada:true,propiedades:{variable:true,color:true,peso:700,contraste:0}};
  const b={activa:true,duplicada:false,propiedades:{peso:400,contraste:null}};
  const filtros={...vacios(),estado:"inactivas",variable:true,color:true,duplicada:true,rangos:{peso:[650,750],contraste:[0,0]}};
  assert.ok(coincideEstilo(a,filtros));assert.ok(!coincideEstilo(b,filtros));
  assert.ok(!coincideEstilo(b,{...vacios(),rangos:{contraste:[0,10]}}));
  assert.equal(distribucion([a,b],"contraste").count,1);
  assert.equal(distribucion([a,b],"peso").bins.reduce((a,n)=>a+n,0),2);
});
test("Cada filtro puesto se quita por separado",()=>{
  const f={...vacios(),variable:true,categorias:["sans","mono"],etiqueta:"Títulos",rangos:{peso:[300,800]}};
  assert.deepEqual(puestos(f,k=>k).map(x=>x.id),["variable","c:sans","c:mono","e","r:peso"]);
  for(const x of puestos(f,k=>k)) x.quitar();
  assert.equal(cantidad(f),0);
});
