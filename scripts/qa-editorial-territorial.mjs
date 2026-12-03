// QA de la definición editorial única (v2) y de los antecedentes territoriales en las tres herramientas de IA.
// Lee las consignas reales que arma la interfaz (Chromium, Worker completo en loopback; admite PRONOIA_QA_BUNDLE
// para verificar el paquete generado por Wrangler). Sin conexiones externas ni despliegues.
import assert from 'node:assert/strict';
import {editResearchQuestion,chromium,server,base,contextOptions,chooseWritingMode} from './qa-loopback.mjs';
import {editorialPronoia} from '../worker/documental/editorial.mjs';
const policy=editorialPronoia(),analysis=editorialPronoia(true).common,F=policy.formats;
const metodo='Método: la superficie solo clasifica la relación entre el barrio y los radios';
const has=(text,parts)=>parts.every(x=>text.includes(x));
const lacks=(text,parts)=>parts.every(x=>!text.includes(x));
const browser=await chromium.launch({headless:true,executablePath:process.env.PRONOIA_CHROMIUM});
try{
 for(const [label,viewport] of [['escritorio',{width:1440,height:900}],['móvil',{width:390,height:844}]]){
  const context=await browser.newContext({...contextOptions,viewport});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'/');
  const go=async id=>{await page.evaluate(id=>{location.hash=id;},id);await page.locator('#'+id+'.active').waitFor({state:'visible'});};
  const packet=()=>page.locator('#packet').inputValue();
  // Recorrido de la redacción estándar: elegida explícitamente (la experimental es la inicial sin preferencia guardada).
  await chooseWritingMode(page,'standard');
  // Asistente: solo «Cómo responder», sin voz ni formatos de las piezas; antecedente territorial elegido por el usuario.
  await go('cuaderno');
  await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill('Necesidades básicas insatisfechas en el barrio Chacra XIII según el censo');
  await page.locator('#research-find').click();
  let p=await packet();
  assert.ok(p.includes(analysis),'Asistente sin su consigna');
  assert.ok(lacks(p,[policy.common,policy.activity,...Object.values(F)]),'Asistente con la voz o los formatos de las piezas');
  assert.match(p,/atribuí cada posición a quien la sostiene/);
  assert.doesNotMatch(p,/Chacra XIII · Río Grande · capa provincial/,'el antecedente no entra sin elección');
  const barrio=page.locator('#research-sources .research-source',{hasText:'Chacra XIII · Río Grande · capa provincial'});
  await barrio.locator('input[type=checkbox]').check();
  p=await packet();
  assert.match(p,/Chacra XIII · Río Grande[\s\S]*Coincidencia parcial[\s\S]*Área censal de referencia/);assert.ok(p.includes(metodo));
  assert.ok(lacks(p,[policy.common]));
  // Actividades: ficha con su apartado, la voz común, guion y redes; panorama del núcleo; barrio elegido entre los antecedentes.
  await go('actividades');
  await page.locator('#act-description').fill('Reunión con vecinos del barrio Chacra XIII de Río Grande por problemas de cloacas y hacinamiento.');
  await page.locator('#act-generate').click();
  // La ficha se arma y se entrega en Actividades (01/12/2026): se lee de su propio campo.
  await page.locator('#act-output').waitFor({state:'visible'});
  p=await page.locator('#act-packet').inputValue();
  const fiche=[policy.common,policy.activity,F['Guion de video'],F['Publicación para redes']];
  assert.ok(has(p,fiche),'Actividades sin sus apartados');assert.ok(lacks(p,[F['Gacetilla de prensa'],F.Libre,analysis]),'Actividades con apartados ajenos');
  assert.match(p,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nVivienda, suelo y servicios básicos/);
  assert.doesNotMatch(p,/Chacra XIII · Río Grande · capa provincial/);
  const art=page.locator('#act-sources article',{hasText:'Chacra XIII · Río Grande · capa provincial'});
  await art.locator('input[type=checkbox]').check({force:true});
  await page.locator('#act-send').click({force:true});
  p=await page.locator('#act-packet').inputValue();
  assert.match(p,/ANTECEDENTES ESPECÍFICOS ELEGIDOS POR EL USUARIO[\s\S]*Chacra XIII · Río Grande[\s\S]*Área censal de referencia/);assert.ok(p.includes(metodo));
  assert.ok(has(p,fiche));
  // Creador: cada formato recibe la voz común, su apartado y sus piezas; con datos, el barrio se ofrece y entra si se elige.
  await go('editorial');
  if(await page.locator('#creator-context').isChecked())await page.locator('#creator-context').uncheck();
  for(const format of Object.keys(F)){
   await page.locator('input[name="creator-format"][value="'+format+'"]').check();
   await page.locator('#creator-material').fill('Texto de prueba sobre una recorrida.');
   await page.locator('#creator-prepare').click();
   const c=await page.locator('#creator-packet').inputValue();
   assert.ok(has(c,[policy.common,F[format],policy.referenceBlock([format])]),format+' sin sus apartados');
   assert.ok(lacks(c,Object.keys(F).filter(x=>x!==format).map(x=>F[x]).concat(policy.activity,analysis)),format+' con apartados ajenos');
  }
  await page.locator('input[name="creator-format"][value="Publicación para redes"]').check();
  await page.locator('#creator-context').check();
  // Pedido temático: desde la PR 92 el tema decide el panorama y el barrio se ofrece como antecedente sin marcar.
  await page.locator('#creator-material').fill('Posteo sobre vivienda y servicios básicos en el barrio Valle de Andorra de Ushuaia.');
  await page.locator('#creator-prepare').click();
  let c=await page.locator('#creator-packet').inputValue();
  assert.doesNotMatch(c,/Valle de Andorra · Ushuaia · catastro municipal/);
  await page.locator('#creator-source-list .context-row',{hasText:'Valle de Andorra · Ushuaia · catastro municipal'}).locator('input[type=checkbox]').check();
  c=await page.locator('#creator-packet').inputValue();
  assert.match(c,/Valle de Andorra · Ushuaia[\s\S]*Coincidencia parcial/);assert.ok(c.includes(metodo));assert.ok(has(c,[policy.common,F['Publicación para redes']]));
  // Redacción experimental, elegida con el mismo selector: el Creador entrega la consigna breve de la definición única.
  await chooseWritingMode(page,'experimental');
  if(await page.locator('#creator-context').isChecked())await page.locator('#creator-context').uncheck();
  for(const format of Object.keys(F)){
   await page.locator('input[name="creator-format"][value="'+format+'"]').check();
   await page.locator('#creator-material').fill('Texto de prueba sobre una recorrida.');
   await page.locator('#creator-prepare').click();
   assert.equal(await page.locator('#creator-packet').inputValue(),policy.experimental([format],'Texto de prueba sobre una recorrida.'),format+' experimental');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'desborde');
  assert.equal(errors.length,0,errors.join('\n'));
  console.log(label+': definición editorial v2 por herramienta (estándar y experimental) y antecedentes territoriales elegidos OK');
  await context.close();
 }
}finally{await browser.close();server.close();}
