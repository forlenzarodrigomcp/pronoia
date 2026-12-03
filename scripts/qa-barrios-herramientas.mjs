// QA de barrios y sectores en las tres herramientas (Asistente, Actividades y Creador), escritorio y móvil.
// Chromium real contra el Worker completo en loopback; sin conexiones externas ni despliegues.
import assert from 'node:assert/strict';
import {editResearchQuestion,chromium,server,base,contextOptions,chooseWritingMode} from './qa-loopback.mjs';
const metodo='Método: la superficie solo clasifica la relación entre el barrio y los radios; no se distribuyen habitantes ni indicadores por superficie. Un radio censal no es un barrio. No se vinculan datos censales con resultados electorales.';
const browser=await chromium.launch({headless:true});
try{
 for(const [label,viewport] of [['escritorio',{width:1440,height:900}],['móvil',{width:390,height:844}]]){
  const context=await browser.newContext({...contextOptions,viewport});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(base+'/');
  const go=async id=>{await page.evaluate(id=>{location.hash=id;},id);await page.locator('#'+id+'.active').waitFor({state:'visible'});};
  // Recorrido de la redacción estándar: elegida explícitamente (la experimental es la inicial).
  await chooseWritingMode(page,'standard');
  // Asistente: consulta sociodemográfica de un sector, sin antecedentes electorales.
  await go('cuaderno');
  const ask=async q=>{await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();await page.locator('#research-question').fill(q);await page.locator('#research-find').click();return page.evaluate(()=>researchMatches.map(m=>({id:m.sourceId,page:m.page?.id||'',label:m.label,marcado:researchSelected.has(m),ref:m.referenceText||''})));};
  let m=await ask('¿Qué datos hay de la Margen Sur de Río Grande?');
  assert.ok(m.some(x=>x.label==='Margen Sur · Río Grande · sin delimitación oficial'&&!x.marcado&&x.ref.includes(metodo)));
  assert.ok(!m.some(x=>['historia','elecciones','geografia-electoral','geolocalizacion'].includes(x.page)||/electoral|elecciones|escrutinio/i.test(x.label)),JSON.stringify(m.map(x=>x.label)));
  m=await ask('Necesidades básicas insatisfechas en el barrio Chacra XIII');
  assert.ok(m.some(x=>x.label==='Chacra XIII · Río Grande · capa provincial'&&!x.marcado));
  assert.ok(!m.some(x=>/electoral|elecciones/i.test(x.label)));
  m=await ask('Resultados electorales en el circuito de Chacra XIII');
  assert.ok(!m.some(x=>x.id==='censo2022'),'sin datos censales en consultas electorales');
  // Actividades: el barrio del relato se ofrece como antecedente opcional, con la misma advertencia.
  await go('actividades');
  await page.locator('#act-description').fill('Reunión sobre seguridad en Río Grande, con vecinos del barrio Chacra XIII preocupados por la iluminación.');
  await page.locator('#act-generate').click();
  const actTexts=await page.evaluate(()=>[...document.querySelectorAll('#act-sources article')].map(a=>a.textContent));
  assert.ok(actTexts.some(t=>t.includes('Chacra XIII · Río Grande · capa provincial')&&t.includes('Método: la superficie solo clasifica')),actTexts.join('\n'));
  assert.ok(actTexts.length<=6,'sin saturar: '+actTexts.length);
  assert.equal(await page.evaluate(()=>document.querySelectorAll('#act-sources input:checked').length),0);
  assert.doesNotMatch(await page.locator('#packet').inputValue(),/Chacra XIII · Río Grande · capa provincial/,'no se incorpora sin elección del usuario');
  // Creador: con «Incorporar datos», el tema decide el panorama (PR 92). Un barrio solo no abre antecedentes;
  // en un pedido temático, la ficha del barrio se ofrece sin marcar, con la advertencia metodológica.
  await go('editorial');
  await page.locator('input[name="creator-format"][value="Publicación para redes"]').check();
  if(!await page.locator('#creator-context').isChecked())await page.locator('#creator-context').check();
  const creator=async material=>{await page.locator('#creator-material').fill(material);await page.locator('#creator-prepare').click();return page.evaluate(()=>creatorCandidates.map(c=>({label:c.title,sel:creatorSelected.has(c),ref:c.referenceText||''})));};
  assert.deepEqual(await creator('Posteo sobre la recorrida por Valle de Andorra en Ushuaia para escuchar a los vecinos.'),[],'el barrio no desplaza el panorama');
  const cand=await creator('Posteo sobre vivienda y servicios básicos en el barrio Valle de Andorra de Ushuaia.');
  assert.ok(cand.some(c=>c.label.endsWith('Valle de Andorra · Ushuaia · catastro municipal')&&!c.sel&&c.ref.includes(metodo)),JSON.stringify(cand.map(c=>c.label)));
  assert.ok(cand.some(c=>c.label==='Vivienda, suelo y servicios básicos'&&c.sel),'panorama temático marcado');
  assert.ok(cand.length<=8,'sin saturar: '+cand.length);
  const packet=await page.locator('#creator-packet').inputValue();
  assert.doesNotMatch(packet,/Valle de Andorra · Ushuaia · catastro municipal/,'no se incorpora sin elección del usuario');
  // Sin códigos: la pestaña permite llegar al radio desde el nombre del barrio.
  await go('perfil-sociodemografico');
  const q=id=>page.locator('#census22-'+id);
  await q('tabs').locator('[data-view="barrios-view"]').click();
  await q('barrio-search').fill('Chacra XIII');
  await q('barrio-choice').selectOption({index:1});
  await q('barrio-card').getByRole('button',{name:'Ver el radio 940081010 en el mapa'}).click();
  await q('map').waitFor({state:'visible'});
  assert.equal(await q('radio').inputValue(),'940081010');
  assert.match(await q('detail').innerText(),/Código censal: 940081010|Identificación técnica/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'desborde');
  assert.equal(errors.length,0,errors.join('\n'));
  console.log(label+': barrios en Asistente, Actividades y Creador; sin antecedentes electorales; acceso por nombre OK');
  await context.close();
 }
}finally{await browser.close();server.close();}
