import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {compileBase} from '../scripts/cartografia-base.mjs';

const manifest=[1,2,5].map(section=>({section,file:'fixture.json',source:'https://example.invalid/fixture',
  license:'ODbL-1.0',attribution:'OpenStreetMap contributors',nameField:'name'}));
const fixture=JSON.stringify({type:'FeatureCollection',features:[
  {geometry:{type:'LineString',coordinates:[[-68.3,-54.8],[-68.31,-54.81]]},properties:{name:'CALLE DE PRUEBA'}},
  {geometry:{type:'MultiLineString',coordinates:[[[-68.3,-54.8],[-68.31,-54.81]],[[-68.32,-54.82],[-68.33,-54.83]]]},properties:{}}
]});
test('base vial: proyección, deduplicación y trazabilidad de archivos',()=>{
  const result=compileBase(manifest,()=>fixture);
  assert.deepEqual(Object.keys(result.layers),['1','2','5']);
  assert.deepEqual(result.layers['1'].paths,['M-40980,54800L-40986,54810','M-40992,54820L-40998,54830']);
  assert.equal(result.layers['1'].labels.length,1);
  assert.equal(result.layers['1'].sha256,createHash('sha256').update(fixture).digest('hex'));
});
test('base vial: rechaza fuentes incompletas, licencias desconocidas y coordenadas no WGS84',()=>{
  assert.throws(()=>compileBase(manifest.slice(1),()=>fixture));
  assert.throws(()=>compileBase(manifest.map(x=>({...x,license:'unknown'})),()=>fixture));
  assert.throws(()=>compileBase(manifest,()=>fixture.replace('-68.3','2580000')));
});

test('base vial: solo excluye registros nulos documentados y verifica integridad',()=>{
  const withNull=JSON.stringify({...JSON.parse(fixture),features:[...JSON.parse(fixture).features,{id:'known-null',geometry:null}]});
  const entries=manifest.map(m=>({...m,records:3,null_geometry_ids:['known-null'],sha256:createHash('sha256').update(withNull).digest('hex')}));
  const out=compileBase(entries,()=>withNull);
  assert.deepEqual(out.layers['1'].excludedNull,['known-null']);
  assert.equal(out.layers['1'].features,2);
  assert.equal(out.layers['1'].sourceLines,3);
  assert.equal(out.layers['1'].paths.length+out.layers['1'].collapsed+out.layers['1'].duplicates,3);
  assert.throws(()=>compileBase(entries.map(m=>({...m,null_geometry_ids:[]})),()=>withNull));
  assert.throws(()=>compileBase(entries.map(m=>({...m,sha256:'0'.repeat(64)})),()=>withNull));
});
