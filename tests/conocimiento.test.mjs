import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {build,INPUTS,OUTPUT,parseCurated} from '../scripts/construir-conocimiento.mjs';
import {conocimiento} from '../worker/documental/conocimiento.mjs';
import {renderContextBudget,contextScript} from '../worker/context-budget.mjs';

const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const data=JSON.parse(read(OUTPUT));

function load(){
 const box={window:{},document:{getElementById:id=>id==='pronoia-conocimiento'?{textContent:JSON.stringify(data)}:null}};
 vm.createContext(box);vm.runInContext(conocimiento,box);return box.window.pronoiaConocimiento;
}
const kb=load();
const chosen=q=>Array.from(kb.answers(q).chosen,x=>x.consolidatedId);
const packet=q=>Array.from(kb.answers(q).chosen,x=>x.referenceText||x.body).join('\n');

test('Conocimiento consolidado: el archivo coincide con el generador (no se edita a mano)',()=>{
 assert.deepEqual(data,JSON.parse(JSON.stringify(build())),'ejecutar node scripts/construir-conocimiento.mjs');
});

test('Conocimiento consolidado: cada ficha tiene fuente, sección, texto y términos, sin ids repetidos',()=>{
 const ids=new Set();
 for(const f of data.fichas){
  assert.ok(f.id&&!ids.has(f.id),f.id);ids.add(f.id);
  for(const k of ['titulo','texto','seccion'])assert.ok(String(f[k]||'').trim(),f.id+' sin '+k);
  assert.ok(String(f.fuentes||'').trim(),f.id+' sin fuente');
  assert.ok(f.terminos?.length,f.id+' sin términos');
  assert.ok(f.texto.length<=6000,f.id+' demasiado extensa');
 }
 assert.equal(data.cantidad,data.fichas.length);
 // Las secciones remiten a páginas existentes de la aplicación.
 // (las secciones compuestas por el Worker figuran en worker/navigation.mjs).
 const html=read('index.html')+read('worker/navigation.mjs');
 for(const s of new Set(data.fichas.map(f=>f.seccion)))assert.ok(html.includes('id="'+s+'"')||html.includes("'"+s+"'"),'sección inexistente: '+s);
});

test('Conocimiento consolidado: cada cifra de las fichas curadas existe en el material publicado',()=>{
 const fmt=(v,d=2)=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:d}).format(v);
 const derived=[];
 for(const g of JSON.parse(read(INPUTS.series)))for(const s of g.series)for(const v of s.values)if(Number.isFinite(v))derived.push(fmt(v),fmt(Math.abs(v)));
 const corpus=[read(INPUTS.html),...Object.entries(INPUTS).filter(([k])=>!['html','curated'].includes(k)).map(([,p])=>read(p)),read('data/nucleo-pronoia.json'),...derived].join(' ');
 const missing=[];
 for(const f of parseCurated(read(INPUTS.curated))){
  for(const n of f.texto.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+/g)||[])if(!corpus.includes(n))missing.push(f.id+': '+n);
 }
 assert.deepEqual(missing,[]);
});

test('Conocimiento consolidado: preguntas cotidianas obtienen la ficha que las responde',()=>{
 const cases={
  '¿Cuándo vence la concesión de Total Austral?':'energia-vencimientos',
  '¿Cómo salió LLA en Río Grande en 2025?':'elecciones-2025-rg',
  '¿Qué radios de Ushuaia tienen más hogares sin cloaca?':'ranking-ush-sin-cloaca',
  '¿Qué proyectos de ley sobre salud hay en otras provincias?':'banco-salud',
 };
 for(const [q,id] of Object.entries(cases)){
  const got=chosen(q);
  assert.ok(got.includes(id),q+' → '+got.join(', '));
 }
 // Lo que importa es el dato, no qué ficha lo trae.
 assert.match(packet('¿Cuántos habitantes tiene Ushuaia?'),/80\.371/);
 assert.match(packet('¿Cuándo vence la concesión de Total Austral?'),/18\/08\/2026|agosto de 2026/);
});

test('Conocimiento consolidado: no se agrega material ante pedidos sin tema o de otras jurisdicciones no pedidas',()=>{
 for(const q of ['Corregí la ortografía de este texto','Reunión de trabajo con el equipo de prensa','¿Quién fundó Ushuaia?','Visita a la planta de Newsan en Río Grande'])
  assert.equal(chosen(q).length,0,q);
 // La legislación de otras provincias solo aparece si se la pide.
 assert.ok(!chosen('¿Qué leyes aprobó la Legislatura sobre salud mental y discapacidad y cómo está la atención en los hospitales?').some(id=>id.startsWith('banco-')));
 assert.ok(chosen('proyectos de otras provincias sobre seguridad').includes('banco-seguridad'));
 // Las fichas electorales llevan uso de investigación y no entran a la comunicación.
 assert.ok(data.fichas.filter(f=>f.id.startsWith('elecciones-2025-')).every(f=>f.uso==='research_only'));
});

test('Conocimiento consolidado: la búsqueda entrega resultados completos con fuente',()=>{
 const r=kb.search('vencimiento concesiones petroleras',3);
 assert.ok(r.length);
 for(const x of r){for(const k of ['title','label','body','referenceText'])assert.ok(String(x[k]||'').trim(),k);assert.match(x.referenceText,/Fuente/i);}
});

test('Conocimiento consolidado: viaja como JSON no ejecutable y no altera la CSP',()=>{
 const html=renderContextBudget('<html><head></head><body><main></main></body></html>',null,data);
 assert.match(html,/<script type="application\/json" id="pronoia-conocimiento">/);
 assert.ok(!/<\/script>/i.test(JSON.stringify(data).replace(/<\\\/script>/gi,'')),'sin cierres de script en los datos');
 assert.ok(contextScript.includes('pronoia-conocimiento'));
});
