import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {nucleo} from '../worker/documental/nucleo.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url),'utf8'));
const series=read('series-estadisticas-tdf.json');
const box={window:{},document:{getElementById:()=>({textContent:JSON.stringify(read('nucleo-pronoia.json'))})}};
vm.runInNewContext(nucleo,box);
test('El Creador recupera las tres áreas explícitas sin ampliar el contexto automático del Asistente',()=>{
 const query='educación, salud y empleo';
 assert.deepEqual(new Set(Array.from(box.window.creatorAreaCards(query),r=>r.coreId)),new Set(['economia','salud','educacion']));
 assert.ok(box.window.pronoiaCore.areas(query).length<=2);
});
test('Las síntesis equivalentes de Trabajo y Estado incluyen el último dato de su serie y su fuente',()=>{
 for(const [query,title,label] of [
  ['salarios y empleo','Personal en establecimientos industriales por rama (mensual)','Total (suma de ramas)'],
  ['planta estatal','Planta ocupada · Administración Pública','Planta ocupada']
 ]){
  const group=series.find(g=>g.title.startsWith(title)),values=group.series.find(s=>s.label===label).values;
  const i=values.findLastIndex(Number.isFinite);
  const value=new Intl.NumberFormat('es-AR').format(values[i]);
  const reference=box.window.creatorAreaCards(query)[0].referenceText;
  assert.ok(reference.includes(value),group.title+' · '+group.periods[i]);
  assert.match(reference,/Fuentes:/);
 }
});
