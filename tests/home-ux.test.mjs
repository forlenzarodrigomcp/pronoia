import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const home=html.match(/<section class="page" id="inicio">[\s\S]*?<\/section>/)?.[0] || '';
test('portada: 20 accesos existentes agrupados sin duplicación',()=>{
  const expected=['indicadores','marco','educación','salud','trabajo','estado','elecciones','territorio','hidrocarburos','puerta','encuestas','actores','empleo','historia','geografia-electoral','geolocalizacion','fundacion-libertad','editorial','fuentes','legislativo'];
  const cards=[...home.matchAll(/<a class="tile" href="#([^"]+)">/g)].map(m=>m[1]);
  assert.deepEqual(cards.slice().sort(),expected.slice().sort());
  const groups=[...home.matchAll(/<details class="home-group"><summary><span class="home-group-title">([^<]+)<\/span>/g)].map(m=>m[1]);
  assert.deepEqual(groups,['Plan 2027','Economía y producción','Análisis y datos','Herramientas y fuentes']);
  assert.equal([...home.matchAll(/<details class="home-group(?: home-reference)?">/g)].length,5);
  assert.doesNotMatch(home,/<details[^>]*\bopen\b/);
  for(const route of cards)assert.ok(html.includes('id="'+route+'"'),route);
});
test('portada: mantiene cuatro indicadores y cuatro accesos rápidos',()=>{
  const metrics=home.match(/<div class="metrics">([\s\S]*?)<\/div>/)?.[1]||'';
  for(const value of ['8,1%','USD 490 M','77,68%','25.618'])assert.ok(metrics.includes(value));
  assert.equal([...metrics.matchAll(/<article>/g)].length,4);
  const shortcuts=home.match(/<div class="shortcuts">([\s\S]*?)<\/div>/)?.[1]||'';
  assert.deepEqual([...shortcuts.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),['cuaderno','indicadores','legislativo','geolocalizacion']);
});
