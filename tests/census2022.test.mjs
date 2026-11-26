import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCensusData } from '../scripts/prepare-census2022.mjs';
// Fixtures artificiales para verificar reglas, no representan radios reales.
const geometry={type:'Polygon',coordinates:[[[-68,-53],[-67.9,-53],[-67.9,-53.1],[-68,-53]]]};
const geo={type:'FeatureCollection',features:['940010101','940010102'].map(code=>({type:'Feature',geometry,properties:{code}}))};
const src={title:'Fixture',url:'https://example.invalid',release:'prueba',universe:'hogares',reuse:'fixture'};
const manifest={year:2022,crs:'EPSG:4326',geometrySource:src,statisticsSource:src,geometryCodeField:'code',statisticsCodeField:'radio',indicators:[{key:'households',field:'n',label:'Hogares',kind:'count',unit:'hogares',universe:'hogares',definition:'Fixture',reference:'Fixture'}]};
const rows=[{radio:'940010101',n:0}];
test('Censo: código exacto, cobertura y faltantes no equivalen a cero',()=>{
  const r=buildCensusData(geo,rows,manifest);
  assert.equal(r.coverage.radios,2);
  assert.equal(r.coverage.matched,1);
  assert.deepEqual(r.coverage.missingGeometryStats,['940010102']);
  assert.deepEqual(r.coverage.indicators.households,{available:1,missing:1});
  assert.equal(r.data.features[0].properties.values.households,0);
  assert.equal(r.data.features[1].properties.values.households,null);
  assert.equal(r.data.features[0].properties.locality,null);
});
test('Censo: rechaza duplicados, códigos ajenos y registros sin geometría',()=>{
  assert.throws(()=>buildCensusData(geo,[...rows,...rows],manifest),/Duplicado/);
  assert.throws(()=>buildCensusData(geo,[...rows,{radio:'940010103',n:3}],manifest),/sin geometría/);
  assert.throws(()=>buildCensusData(geo,[{radio:'900010101',n:1}],manifest),/inválido/);
  assert.throws(()=>buildCensusData({...geo,features:[geo.features[0],geo.features[0]]},rows,manifest),/Duplicado/);
});
test('Censo: rechaza coordenadas, proyecciones y valores inválidos',()=>{
  for(const n of [-1,1.2,'s'])assert.throws(()=>buildCensusData(geo,[{radio:'940010101',n}],manifest));
  assert.throws(()=>buildCensusData(geo,rows,{...manifest,crs:'EPSG:3857'}));
  assert.throws(()=>buildCensusData(geo,rows,{...manifest,year:2010}));
  const invalid={...geo,features:[{...geo.features[0],geometry:{type:'Polygon',coordinates:[[[1,1],[2,2],[3,3],[4,4]]]}}]};
  assert.throws(()=>buildCensusData(invalid,rows,manifest),/cerrado/);
  const pct={...manifest,indicators:[{...manifest.indicators[0],kind:'percent'}]};
  assert.throws(()=>buildCensusData(geo,[{radio:'940010101',n:101}],pct),/dominio/);
});
