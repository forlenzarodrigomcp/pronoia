import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateNationalData, renderNationalManagement, createNationalCatalog, nationalScript} from '../worker/national-management.mjs';
import {serve} from '../worker/serve.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const data=JSON.parse(read('data/gestion-nacional.json'));
const catalog=createNationalCatalog(data,{estadistico:'Evidencia estadística'},'gestion-nacional');
const ids=results=>results.map(item=>item.recordId);

test('Gestión Nacional: enlaces únicos, fuentes enlazadas y fichas con trazabilidad',()=>{
  assert.equal(validateNationalData(data),data);
  assert.ok(data.records.every(r=>catalog.sources(r).length));
  assert.throws(()=>validateNationalData({...data,sources:[...data.sources,data.sources[0]]}),/duplicada/);
  const first=data.records[0];
  assert.throws(()=>validateNationalData({...data,records:[{...first,sources:['inexistente']}]}),/inválida/);
  assert.throws(()=>validateNationalData({...data,records:[{...first,quote:{text:'Texto',source:'sin-origen'}}]}),/Cita/);
  assert.ok(data.records.some(r=>r.kind==='discurso'&&r.quote));
});

test('Gestión Nacional: filtros compuestos y vínculo territorial documentado',()=>{
  const tdf=catalog.filter({view:'tdf'});
  assert.ok(tdf.length>0);
  assert.ok(tdf.every(r=>r.details['Vínculo con Tierra del Fuego']));
  assert.deepEqual(ids(catalog.filter({view:'indicador',year:'2026',org:'INDEC',topic:'Inflación',query:'octubre'})
    .map(catalog.asResult)),['ipc-2026']);
  assert.equal(catalog.filter({query:'ornitorrinco'}).length,0);
  assert.ok(catalog.filter({view:'medida',status:'reglamentada'}).every(r=>r.kind==='medida'&&r.status==='reglamentada'));
});

test('Gestión Nacional: consultas de gestión, discursos, evolución y evidencia contradictoria',()=>{
  assert.ok(ids(catalog.search('¿Qué medidas implementó el Gobierno nacional en materia de desregulación?')).includes('simplificacion-2024'));
  assert.equal(catalog.search('¿Cómo evolucionaron los indicadores de empleo desde diciembre del 2023?')[0].recordId,'empleo-serie');
  const spoken=catalog.search('¿Qué dijo Javier Milei sobre el equilibrio fiscal?');
  assert.ok(ids(spoken).includes('sesiones-2025'));
  assert.ok(spoken.every(item=>catalog.recordById.get(item.recordId).kind==='discurso'));
  const security=catalog.search('¿Qué resultados informó el Ministerio de Seguridad y qué evidencia los respalda?',8);
  assert.ok(ids(security).includes('snic-2025'));
  assert.match(security.find(r=>r.recordId==='snic-2025').referenceText,/registro|registros administrativos/i);
  const nationalFiscal=catalog.search('¿Qué fuentes del Gobierno nacional permiten evaluar el equilibrio fiscal en 2025?');
  assert.ok(ids(nationalFiscal).includes('fiscal-spn-2025'));
  assert.ok(ids(nationalFiscal).includes('fiscal-apn-2025'));
  assert.ok(ids(catalog.search('¿Qué medidas nacionales afectan directamente a Tierra del Fuego?')).includes('celulares-tdf'));
  assert.ok(catalog.search('¿Qué medidas nacionales afectan directamente a Tierra del Fuego?')
    .every(item=>catalog.recordById.get(item.recordId).scope==='tdf'));
  assert.equal(catalog.search('IPC de Tierra del Fuego').length,0);
  assert.equal(catalog.search('empleo').length,0);
  assert.equal(catalog.search('Gestión Nacional: ornitorrinco de Neptuno').length,0);
  const pending=catalog.search('¿Qué reformas fueron anunciadas pero todavía no están implementadas?');
  assert.ok(ids(pending).includes('regla-fiscal-propuesta'));
  assert.ok(pending.every(item=>['anuncio','pendiente','proyecto'].includes(catalog.recordById.get(item.recordId).status)));
});

test('Gestión Nacional: navegación, sintaxis y hash CSP exacto con conexión bloqueada',async()=>{
  const html=renderNationalManagement(read('index.html'),data);
  assert.match(html,/data-id="gestion-nacional" href="#gestion-nacional"/);
  assert.match(html,/id="gestion-nacional"/);
  assert.match(html,/data-id="fuentes" href="#fuentes"/);
  new Function(nationalScript);
  const response=await serve(new Request('https://test.invalid/'),{},html);
  const csp=response.headers.get('content-security-policy');
  const hash=createHash('sha256').update(nationalScript).digest('base64');
  assert.match(csp,/connect-src 'none'/);
  assert.ok(csp.includes("'sha256-"+hash+"'"));
});

test('Gestión Nacional: la biblioteca se puede leer y desplegar sin ejecución de su script',()=>{
  const html=renderNationalManagement(read('index.html'),data);
  const section=html.slice(html.indexOf('<section class="page" id="gestion-nacional">'),html.indexOf('<section class="page" id="fuentes">'));
  assert.equal((section.match(/<details class="gn-card"/g)||[]).length,data.records.length);
  assert.equal((section.match(/class="gn-preview"/g)||[]).length,data.records.length);
  assert.match(section,/54 de 54 fichas|[0-9]+ de [0-9]+ fichas/);
  assert.match(section,/data-gn-id="retenciones-industria-2025"/);
  assert.match(section,/data-gn-id="davos-2024"/);
  assert.match(section,/https:\/\/www\.argentina\.gob\.ar\/node\/464345/);
});

test('Gestión Nacional: preguntas naturales y búsquedas de exportación',()=>{
  const general=catalog.search('¿Cuáles son los logros del gobierno?');
  assert.ok(general.length>1);
  assert.ok(general.every(item=>['implementada','oficial','estadistico'].includes(catalog.recordById.get(item.recordId).status)));
  assert.ok(ids(catalog.search('¿Qué dijo el presidente sobre la inflación?')).includes('asuncion-2023'));
  assert.ok(ids(catalog.search('¿Qué discursos dio Milei?')).includes('davos-2026'));
  const exports=catalog.search('¿Qué medidas tomó el Gobierno nacional para abrir las exportaciones?');
  assert.ok(ids(exports).includes('exporta-simple-2026'));
  assert.ok(ids(exports).includes('retenciones-industria-2025'));
  assert.equal(catalog.search('¿Cuáles son los logros del gobierno provincial?').length,0);
  assert.equal(catalog.search('Gestión Nacional: ornitorrinco de Neptuno').length,0);
});

test('Gestión Nacional: el cliente es texto estático, no depende de helpers del empaquetador',()=>{
  assert.ok(nationalScript.includes(createNationalCatalog.toString()),'El catálogo del cliente debe coincidir con el catálogo probado');
  assert.doesNotMatch(nationalScript,/\b__name\s*\(/);
  assert.doesNotMatch(read('worker/national-management.mjs'),/attachNationalLibrary\.toString\(|createNationalCatalog\.toString\(/);
  const html=renderNationalManagement(read('index.html'),data);
  for(const id of ['topic','year','org','status']){
    const select=html.match(new RegExp('<select id="gn-'+id+'">([\\s\\S]*?)</select>'));
    assert.ok(select&&select[1].includes('</option><option value="'),'Filtro sin opciones: '+id);
  }
  assert.match(html,/id="gn-source-list"><li>/);
  assert.match(html,/id="gn-interactive" hidden/);
  assert.match(html,/data-gn-ask hidden/);
});

test('Gestión Nacional: el script realmente servido inicializa controles y proveedor IA',()=>{
  class Node{
    constructor(dataset={}){this.dataset=dataset;this.hidden=false;this.value='';this.children=[];this.listeners={};this.attributes={};}
    addEventListener(name,fn){this.listeners[name]=fn;}
    click(){this.listeners.click?.();}
    setAttribute(name,val){this.attributes[name]=val;}
    replaceChildren(...nodes){this.children=nodes;}
    querySelectorAll(selector){return this.queries?.[selector]??[];}
    querySelector(selector){return this.querySelectorAll(selector)[0];}
    focus(){}
  }
  const nodes=new Map(['list','topic','year','org','status','search','count','empty','inventory','overview','topics','reset','interactive','fallback'].map(id=>['gn-'+id,new Node()]));
  const get=id=>nodes.get('gn-'+id);
  const page=new Node();
  nodes.set('gestion-nacional',page);
  nodes.set('gn-data',{textContent:JSON.stringify(data)});
  const tabs=['','medida','discurso','indicador','tdf','documento'].map(id=>new Node({gnView:id}));
  const topics=data.topics.map(t=>new Node({gnTopic:t}));
  page.queries={'[data-gn-view]':tabs,'[data-gn-topic]':topics};
  const cards=data.records.map(row=>{
    const node=new Node({gnId:row.id});
    node.queries={'[data-gn-related]':(row.related??[]).map(id=>new Node({gnRelated:id})),'[data-gn-ask]':[new Node()],'summary':[new Node()]};
    return node;
  });
  get('list').queries={'[data-gn-id]':cards};
  let source,selected;
  const result=new Function('document','registerAssistantSource','researchReference','setAssistantContext','location',nationalScript+'\nreturn researchReference;')(
    {getElementById:id=>nodes.get(id)},
    (id,p)=>{assert.equal(id,'gestion-nacional');source=p;},
    x=>x.referenceText,
    (item,q)=>{selected={item,q};},
    {origin:'https://test.invalid',pathname:'/'}
  );
  assert.equal(page.dataset.gnReady,'true');
  assert.equal(page.dataset.gnAssistantReady,'true');
  assert.equal(get('interactive').hidden,false);
  assert.equal(get('fallback').hidden,true);
  assert.equal(get('list').children.length,data.records.length);
  tabs[2].click();
  assert.ok(get('list').children.every(n=>data.records.find(r=>r.id===n.dataset.gnId).kind==='discurso'));
  assert.equal(tabs[2].attributes['aria-pressed'],'true');
  topics.find(t=>t.dataset.gnTopic==='Comercio exterior').click();
  assert.equal(get('topic').value,'Comercio exterior');
  assert.ok(get('list').children.length>0);
  assert.ok(get('list').children.every(n=>data.records.find(r=>r.id===n.dataset.gnId).topics.includes('Comercio exterior')));
  get('search').value='ornitorrinco';
  get('search').listeners.input();
  assert.equal(get('list').children.length,0);
  assert.equal(get('empty').hidden,false);
  get('reset').click();
  assert.equal(get('list').children.length,data.records.length);
  tabs[5].click();
  assert.equal(get('inventory').hidden,false);
  const first=cards.find(n=>n.dataset.gnId==='ipc-2026');
  first.querySelector('[data-gn-ask]').click();
  assert.equal(selected.item.recordId,'ipc-2026');
  assert.match(result(selected.item),/#gestion-nacional/);
  assert.ok(source.search('¿Qué discursos dio Milei?').length>0);
});
