// QA del manual editorial v1.2 y de los antecedentes territoriales en las tres herramientas de IA.
// Lee las consignas reales que arma la interfaz (Chromium, Worker completo en loopback; admite PRONOIA_QA_BUNDLE
// para verificar el paquete generado por Wrangler). Sin conexiones externas ni despliegues.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,server,base,contextOptions} from './qa-loopback.mjs';
const manual=readFileSync(new URL('../docs/modelo-editorial-v1.3.md',import.meta.url),'utf8').replaceAll('\r\n','\n');
const sections=Array.from(manual.matchAll(/^(## \d+\. [\s\S]*?)(?=^## (?:\d+\.|Parámetros))/gm),m=>m[1].trim());
assert.equal(sections.length,12);
const S=n=>sections[n-1];
const common=[1,2,3,9,10,11,12];
const metodo='Método: la superficie solo clasifica la relación entre el barrio y los radios';
const has=(text,ns)=>ns.every(n=>text.includes(S(n)));
const lacks=(text,ns)=>ns.every(n=>!text.includes(S(n)));
const browser=await chromium.launch({headless:true,executablePath:process.env.PRONOIA_CHROMIUM});
try{
 for(const [label,viewport] of [['escritorio',{width:1440,height:900}],['móvil',{width:390,height:844}]]){
  const context=await browser.newContext({...contextOptions,viewport});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'/');
  const go=async id=>{await page.evaluate(id=>{location.hash=id;},id);await page.locator('#'+id+'.active').waitFor({state:'visible'});};
  const packet=()=>page.locator('#packet').inputValue();
  // Asistente: apartados comunes, neutralidad, sin apartados de producto; antecedente territorial elegido por el usuario.
  await go('cuaderno');
  if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill('Necesidades básicas insatisfechas en el barrio Chacra XIII según el censo');
  await page.locator('#research-find').click();
  let p=await packet();
  assert.ok(lacks(p,[3,9,10,11]),'Asistente con instrucciones de redacción');assert.ok(lacks(p,[4,5,6,7,8]),'Asistente con apartados de producto');
  assert.match(p,/neutralidad factual/);
  assert.match(p,/posiciones institucionales atribuidas/);
  assert.doesNotMatch(p,/Antes de redactar, definí para vos|Resolvé la idea central|el cierre serviría igual/);
  assert.doesNotMatch(p,/Chacra XIII · Río Grande · capa provincial/,'el antecedente no entra sin elección');
  const barrio=page.locator('#research-sources .research-source',{hasText:'Chacra XIII · Río Grande · capa provincial'});
  await barrio.locator('input[type=checkbox]').check();
  p=await packet();
  assert.match(p,/Chacra XIII · Río Grande[\s\S]*Coincidencia parcial[\s\S]*Área censal de referencia/);assert.ok(p.includes(metodo));
  assert.ok(lacks(p,[3,9,10,11]));
  // Actividades: ficha con 5, 4 y 7 más los comunes; panorama del núcleo; barrio elegido entre los antecedentes.
  await go('actividades');
  await page.locator('#act-description').fill('Reunión con vecinos del barrio Chacra XIII de Río Grande por problemas de cloacas y hacinamiento.');
  await page.locator('#act-generate').click();
  // La ficha se arma y se entrega en Actividades (01/12/2026): se lee de su propio campo.
  await page.locator('#act-output').waitFor({state:'visible'});
  p=await page.locator('#act-packet').inputValue();
  assert.ok(has(p,[...common,4,5,7]),'Actividades sin sus apartados');assert.ok(lacks(p,[6,8]),'Actividades con apartados ajenos');
  assert.match(p,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nVivienda, suelo y servicios básicos/);
  assert.doesNotMatch(p,/Chacra XIII · Río Grande · capa provincial/);
  const art=page.locator('#act-sources article',{hasText:'Chacra XIII · Río Grande · capa provincial'});
  await art.locator('input[type=checkbox]').check({force:true});
  await page.locator('#act-send').click({force:true});
  p=await page.locator('#act-packet').inputValue();
  assert.match(p,/ANTECEDENTES ESPECÍFICOS ELEGIDOS POR EL USUARIO[\s\S]*Chacra XIII · Río Grande[\s\S]*Área censal de referencia/);assert.ok(p.includes(metodo));
  assert.ok(has(p,[...common,4,5,7]));
  // Creador: cada formato recibe los comunes y solo su apartado; con datos, el barrio se ofrece y entra si se elige.
  await go('editorial');
  const formats={'Guion de video':4,'Gacetilla de prensa':6,'Publicación para redes':7,'Libre':8};
  if(await page.locator('#creator-context').isChecked())await page.locator('#creator-context').uncheck();
  for(const [format,n] of Object.entries(formats)){
   await page.locator('input[name="creator-format"][value="'+format+'"]').check();
   await page.locator('#creator-material').fill('Texto de prueba sobre una recorrida.');
   await page.locator('#creator-prepare').click();
   const c=await page.locator('#creator-packet').inputValue();
   assert.ok(has(c,[...common,n]),format+' sin sus apartados');assert.ok(lacks(c,Object.values(formats).filter(x=>x!==n).concat(5)),format+' con apartados ajenos');
  }
  await page.locator('input[name="creator-format"][value="Publicación para redes"]').check();
  await page.locator('#creator-context').check();
  await page.locator('#creator-material').fill('Posteo sobre la recorrida por Valle de Andorra en Ushuaia para escuchar a los vecinos.');
  await page.locator('#creator-prepare').click();
  let c=await page.locator('#creator-packet').inputValue();
  assert.doesNotMatch(c,/Valle de Andorra · Ushuaia · catastro municipal/);
  await page.locator('#creator-source-list .research-source',{hasText:'Valle de Andorra · Ushuaia · catastro municipal'}).locator('input[type=checkbox]').check();
  c=await page.locator('#creator-packet').inputValue();
  assert.match(c,/Valle de Andorra · Ushuaia[\s\S]*Coincidencia parcial/);assert.ok(c.includes(metodo));assert.ok(has(c,[...common,7]));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'desborde');
  assert.equal(errors.length,0,errors.join('\n'));
  console.log(label+': manual v1.3 por herramienta y antecedentes territoriales elegidos OK');
  await context.close();
 }
}finally{await browser.close();server.close();}
