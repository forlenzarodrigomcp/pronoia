import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { censusScript,censusMarkup } from '../worker/census2022-view.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const data=JSON.parse(readFileSync(new URL('../data/censo2022-tdf.json',import.meta.url),'utf8'));
const core=censusScript.match(/\/\/ CENSUS_RESEARCH_START([\s\S]*?)\/\/ CENSUS_RESEARCH_END/)[1];
const provider=new Script(core+'\ncensusResearchProvider').runInNewContext()(data);
test('IA: registro reutilizable, ámbitos y fuentes con referencia',()=>{
  const registry=html.match(/\/\/ ASSISTANT_REGISTRY_START([\s\S]*?)\/\/ ASSISTANT_REGISTRY_END/)[1];
  const api=new Script(registry+html.match(/\/\/ ASSISTANT_TABLE_START([\s\S]*?)\/\/ ASSISTANT_TABLE_END/)[1]+'\n({registerAssistantSource,registeredResearch,searchAssistantSources})').runInNewContext();
  api.registerAssistantSource('censo2022',provider);
  assert.throws(()=>api.registerAssistantSource('censo2022',provider),/duplicada/);
  const results=api.searchAssistantSources('censo hogares con NBI Tolhuin',4);
  assert.ok(results.length);
  assert.ok(results.every(r=>r.sourceId==='censo2022'&&r.referenceText.includes('CC BY 4.0')));
  assert.equal(api.registeredResearch('censo Tolhuin',8,'otra').length,0);
  assert.equal(api.registeredResearch('ornitorrincos').length,0);
  const legislative={title:'Banco',label:'Ficha',body:'Proyecto',referenceText:'Fuente'};
  api.registerAssistantSource('banco-legislativo',{search:()=>[legislative]});
  const mixed=api.searchAssistantSources('censo hogares con NBI Tolhuin',2);
  assert.equal(mixed[0].sourceId,'censo2022');
  assert.equal(mixed[1].sourceId,'banco-legislativo');
  assert.equal(api.searchAssistantSources('resultados mesa 999999').length,0);
  assert.ok(censusScript.includes("registerAssistantSource('censo2022',provider)"));
  assert.ok(censusScript.includes("setAssistantContext({...item,sourceId:'censo2022'}"));
  assert.ok(censusMarkup.includes('id="census22-ask-ai"'));
  assert.match(html,/function setAssistantContext\(item,question\)/);
});
test('IA: estadísticas censales reales, denominadores y faltantes',()=>{
  const result=provider.search('cuántas personas tienen obra social en Ushuaia según el censo');
  assert.match(result[0].label,/Obra social.*Departamento Ushuaia/);
  assert.match(result[0].body,/60\.414/);
  assert.match(result[0].body,/80\.009/);
  assert.match(result[0].body,/105 de 106 radios/);
  assert.match(result[0].body,/Cociente de sumas/);
  const missing=provider.search('radio 940150202');
  assert.ok(missing.length);
  assert.ok(missing.every(r=>r.body.includes('Sin dato disponible')));
  for(const q of ['ornitorrincos','votos y pobreza en radios de Ushuaia','censo del barrio margen sur','resultados electorales 2025'])assert.equal(provider.search(q).length,0);
  const list=data.features.filter(f=>f.department==='Tolhuin'&&f.type==='U');
  for(const d of data.indicators){
    const item=provider.selection(list,d,'Departamento Tolhuin · Urbanos');
    assert.ok(item.referenceText.includes(d.source));
    if(d.d!==null)assert.ok(item.body.includes(d.denominator));
    assert.ok(item.body.includes('Cobertura:'));
  }
});

test('IA: mesa electoral exacta, ambos cargos y denominadores del recuento',()=>{
  const source=html.match(/\/\/ ASSISTANT_TABLE_START([\s\S]*?)\/\/ ASSISTANT_TABLE_END/)[1];
  const {electoralTableNumber,electoralTableResearch}=new Script(source+'\n({electoralTableNumber,electoralTableResearch})').runInNewContext();
  const election=JSON.parse(html.match(/<script type="application\/json" id="e25-data">([\s\S]*?)<\/script>/)[1]);
  const number=electoralTableNumber('¿Cuántos votos hubo en la mesa número 00001?');
  const matches=electoralTableResearch(election,number,8);
  const expected=election.tables.filter(t=>t.id===1);
  assert.ok(expected.length);
  assert.equal(matches.length,expected.length);
  for(const [i,row] of expected.entries()){
    assert.match(matches[i].label,/^Mesa 1 · /);
    assert.ok(matches[i].label.includes(election.sites[row.site].name));
    assert.ok(matches[i].body.includes(row.electors+' electores registrados'));
    for(const [category,votes] of Object.entries(row.votes)){
      assert.ok(matches[i].body.includes(category+': '+votes.reduce((a,b)=>a+b,0)+' votos emitidos'));
    }
    assert.match(matches[i].referenceText,/26\/10\/2025.*recuento provisorio DINE/);
  }
  assert.equal(electoralTableResearch(election,'999999',8).length,0);
  assert.equal(electoralTableNumber('resultados del circuito 00218'),undefined);
});
