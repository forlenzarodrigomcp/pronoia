import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderLegislativeBank,validateBank,bankScript} from '../worker/legislative-bank.mjs';
import {renderCensusHtml} from '../worker/census2022-view.mjs';
import {buildBarriosReference} from '../worker/barrios-reference.mjs';
import {serve} from '../worker/serve.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const data=JSON.parse(read('data/banco-legislativo-federal.json')),html=read('index.html');
test('Banco federal: preserva fichas, amplía jurisdicciones y distingue procedencia',()=>{
 const r=validateBank(data);assert.equal(r.length,31);
 assert.equal(r.filter(x=>x.sourceType==='Oficial').length,23);
 assert.equal(r.filter(x=>x.sourceType==='Prensa').length,8);
 assert.equal(new Set(r.map(x=>x.jurisdiction)).size,12);
 assert.throws(()=>validateBank({...data,records:[r[0],r[0]]}));
 const out=renderLegislativeBank(html,data);
 assert.equal((out.match(/class="leg-record leg-new"/g)||[]).length,31);
 assert.equal((out.match(/class="leg-record" data-source="Relevamiento previo"/g)||[]).length,55);
 assert.match(out,/<strong>86<\/strong><p>Antecedentes disponibles/);
 assert.match(out,/<strong>18<\/strong><p>Jurisdicciones/);
 assert.match(out,/id="leg-source"/);
 for(const row of r){assert.ok(out.includes(row.id));if(row.secondaryUrl)assert.ok(out.includes(row.secondaryUrl));}
 assert.doesNotMatch(out,/\son\w+="/i);
});
test('Banco federal: ensamblaje junto al censo, scripts válidos y CSP exacta',async()=>{
 const census=JSON.parse(read('data/censo2022-tdf.json'));
 const barrios=buildBarriosReference(JSON.parse(read('data/barrios_sspe.json')));
 const out=renderLegislativeBank(renderCensusHtml(html,census,barrios),data);
 const response=await serve(new Request('https://test.invalid'),{},out);
 const csp=response.headers.get('content-security-policy');
 for(const m of out.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  new Function(m[1]);assert.ok(csp.includes('sha256-'+createHash('sha256').update(m[1]).digest('base64')));
 }
 assert.match(csp,/connect-src 'none'/);
 assert.ok(out.includes('id="perfil-sociodemografico"'));
 assert.ok(out.includes('id="electoral25"'));
 assert.ok(out.includes(bankScript));
});
test('Banco federal: búsqueda, filtros y traspaso explícito de contexto con fuente',()=>{
 const nodes=data.records.map(r=>{
  const node={dataset:{juris:r.jurisdiction,status:r.status,theme:r.theme,source:r.sourceType},hidden:false,children:[],querySelector(s){return {textContent:s==='.leg-title'?r.title:s==='.leg-meta'?r.jurisdiction+' · '+r.status:r.summary}},querySelectorAll(s){return s.startsWith('a')?[{href:r.url}]:[{textContent:r.author+' '+r.date+' '+r.reference+' '+r.source+' '+r.limits}]},append(b){this.children.push(b);}};
  return node;
 });
 const controls=Object.fromEntries(['search','theme','juris','status','source','reset','count','empty'].map(k=>['leg-'+k,{value:'',events:{},addEventListener(e,f){this.events[e]=()=>f({stopImmediatePropagation(){}});}}]));
 const page={querySelectorAll(s){return s==='.leg-record'?nodes:[]}};
 let provider,context;
 const document={getElementById:id=>id==='legislativo'?page:controls[id],createElement:()=>({})};
 new Function('document','registerAssistantSource','setAssistantContext',bankScript)(document,(id,p)=>{assert.equal(id,'banco-legislativo');provider=p;},item=>context=item);
 assert.equal(controls['leg-count'].textContent,'31 de 31 antecedentes');
 controls['leg-source'].value='Prensa';controls['leg-source'].events.change();
 assert.equal(controls['leg-count'].textContent,'8 de 31 antecedentes');
 controls['leg-juris'].value='Corrientes';controls['leg-juris'].events.change();
 assert.equal(controls['leg-count'].textContent,'4 de 31 antecedentes');
 controls['leg-search'].value='costo fiscal';controls['leg-search'].events.input();
 assert.equal(controls['leg-count'].textContent,'1 de 31 antecedentes');
 assert.ok(nodes.find(n=>!n.hidden).children[0].onclick);
 nodes.find(n=>!n.hidden).children[0].onclick();
 assert.equal(context.sourceId,'banco-legislativo');assert.match(context.referenceText,/El Litoral/);
 assert.match(context.referenceText,/https:\/\/www\.ellitoral\.com\.ar/);
 const hits=provider.search('proyectos sobre costo fiscal en Corrientes');
 assert.match(hits[0].label,/Evaluación del costo fiscal/);
 assert.equal(provider.search('población en Ushuaia').length,0);
 assert.equal(provider.search('proyectos sobre ornitorrincos').length,0);
 controls['leg-reset'].events.click();assert.equal(controls['leg-count'].textContent,'31 de 31 antecedentes');
});
