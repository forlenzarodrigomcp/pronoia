import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const html = readFileSync(new URL('../index.html',import.meta.url),'utf8');
const data = JSON.parse(html.match(/<script type="application\/json" id="e25-data">([\s\S]*?)<\/script>/)[1]);

test('2025: mesas y electores únicos y cobertura de los circuitos',()=>{
  assert.equal(Object.keys(data.sites).length,67);
  assert.equal(data.tables.length,453);
  assert.equal(new Set(data.tables.map(t=>data.sites[t.site].section+'/'+t.id)).size,453);
  assert.equal(data.tables.reduce((total,t)=>total+t.electors,0),153123);
  const codes=new Set(data.shapes.map(s=>s.section+'/'+s.code));
  assert.equal(codes.size,35);
  assert.ok(data.tables.every(t=>codes.has(data.sites[t.site].section+'/'+t.circuit)));
  assert.equal(Object.values(data.sites).filter(s=>s.point).length,64);
  assert.ok(Object.values(data.sites).every(s=>!s.point || (s.source && s.point.every(Number.isFinite))));
});

test('2025: totales de los CSV originales por categoría y mesa de control',()=>{
  for(const [cat,expected,first] of [
    ['SENADOR NACIONAL',108049,90],['DIPUTADO NACIONAL',107877,88]
  ]) {
    const labels=Object.keys(data.categories[cat]);
    const index=labels.indexOf('ALIANZA LA LIBERTAD AVANZA');
    const t=data.tables.find(t=>t.id===1);
    assert.equal(t.site,'00001');
    assert.equal(t.circuit,'00101');
    assert.equal(t.votes[cat][index],first);
    assert.equal(data.tables.flatMap(t=>t.votes[cat]).reduce((a,b)=>a+b,0),expected);
  }
});

test('2025: controles cartográficos y panel de consulta presentes',()=>{
  for(const id of ['e25-search','e25-suggestions','e25-find','e25-search-status','e25-zoom-in','e25-zoom-out','e25-zoom-reset','e25-street-link','e25-extent','e25-votes']){
    assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id);
  }
  assert.match(html,/<div class="e25-workspace">/);
  assert.match(html,/<div class="e25-detail-pane"/);
  assert.match(html,/<details class="e25-reference">/);
  assert.match(html,/<details class="e25-method">/);
  assert.match(html,/svg\.addEventListener\('pointermove'/);
  assert.match(html,/e25-street-link/);
  assert.match(html,/https:\/\/www\.openstreetmap\.org\//);
});

test('2025: guía territorial cubre cada circuito una sola vez sin reemplazar códigos',()=>{
  const codes=[...html.matchAll(/data-geographic-circuit="(\d+)"/g)].map(m=>m[1]).sort();
  assert.deepEqual(codes,data.shapes.map(s=>s.code).sort());
  assert.equal(new Set(codes).size,35);
  assert.equal([...html.matchAll(/id="e25-geographic-directory"/g)].length,1);
  assert.match(html,/<details class="e25-method" id="e25-geographic-directory">/);
  assert.match(html,/no son necesariamente sus límites/);
  assert.match(html,/Límites exactos por calle y cobertura de barrios: pendientes de verificación cartográfica/);
  assert.match(html,/https:\/\/www\.riogrande\.gob\.ar\/ciudad\/barrios\//);
});

test('2025: selector muestra zonas orientativas y conserva los códigos oficiales',()=>{
  const core=html.match(/\/\/ E25_LABELS_START([\s\S]*?)\/\/ E25_LABELS_END/)[1];
  const label=new Script(core+'\ncircuitDisplay').runInNewContext();
  const directory=new Map([['00218',{zone:'Margen Sur y entorno'}]]);
  assert.equal(label('00218',directory),'Margen Sur y entorno · 00218');
  assert.equal(label('00101',directory),'Circuito 00101');
  assert.match(html,/codes\.map\(c=>\[c,circuitLabel\(c\)\]\)/);
  assert.match(html,/id="e25-circuit-reference"/);
  assert.match(html,/Nombres de zona orientativos/);
});
