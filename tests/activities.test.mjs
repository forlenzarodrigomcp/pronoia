import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {activityModelScript} from '../worker/activity-model.mjs';
import {activityScript,renderActivities} from '../worker/activities.mjs';
import {serve} from '../worker/serve.mjs';
import {retrieval} from '../worker/documental/retrieval.mjs';
const model=vm.runInNewContext(activityModelScript+'\n;({actRecord,actDate,actLoad,actList,actContext})');
const now='2026-11-28T10:00:00Z';
const valid={title:'Visita de prueba',date:'2026-12-04',time:'10:30',place:'Ushuaia',type:'Visita a establecimiento',state:'Prevista',topic:'Educación',location:'Edificio ficticio',objective:'Relevar servicios',notes:'Observación de prueba'};
const record=(raw=valid,id='a-1')=>model.actRecord(raw,id,now);
test('Actividades: contrato, fechas reales, campos y validación',()=>{
 assert.equal(record().title,valid.title);
 assert.equal(record().createdAt,now);
 assert.equal(model.actDate('2028-02-29'),true);
 for(const date of ['2026-02-29','2026-04-31','2026-13-01','2026-1-01'])assert.equal(model.actDate(date),false);
 for(const raw of [{...valid,title:''},{...valid,time:'25:00'},{...valid,place:'Desconocida'},{...valid,state:'X'},{...valid,notes:'a'.repeat(1801)}])assert.throws(()=>record(raw));
 assert.equal(model.actRecord({...record(),title:'Editada'},'a-1','2026-11-29T00:00:00Z').createdAt,now);
});
test('Actividades: almacenamiento versionado, duplicados, filtros y orden',()=>{
 const a=record(),b=record({...valid,title:'Reunión de prueba',date:'2026-12-01',place:'Río Grande',state:'Realizada'},'a-2');
 const loaded=model.actLoad(JSON.stringify({version:1,records:[a,b]}));
 assert.equal(loaded.length,2);
 assert.equal(model.actList(loaded)[0].id,'a-2');
 assert.equal(model.actList(loaded,{query:'educacion',place:'Ushuaia'})[0].id,'a-1');
 assert.equal(model.actList(loaded,{state:'Realizada'}).length,1);
 assert.equal(model.actList(loaded,{query:'ornitorrinco'}).length,0);
 for(const raw of ['{',JSON.stringify({version:2,records:[]}),JSON.stringify({version:1,records:[a,a]})])assert.throws(()=>model.actLoad(raw));
});
test('Actividades: contexto explícito distingue origen y no certifica territorio',()=>{
 const item=model.actContext(record());
 assert.equal(item.sourceId,'actividades-locales');
 assert.match(item.referenceText,/no constituye encuesta/);
 assert.match(item.body,/Localidad declarada: Ushuaia/);
 assert.match(item.body,/pendientes de comprobación/);
 assert.match(activityScript,/setAssistantContext\(\{/);
 assert.match(activityScript,/registerAssistantSource\('actividades-locales',\{search:\(\)=>\[\]\}\)/);
 assert.match(activityScript,/searchAssistantSources\(searchTopic,6,null,\(\)=>true,\(\)=>true,'activity'\)/);
 assert.doesNotMatch(activityScript,/registeredResearch\(/);
 assert.match(activityScript,/exactamente dos páginas/);
 assert.match(activityScript,/Máximo 420 palabras/);
 assert.match(activityScript,/Página 1 — INFORMACIÓN/);
 assert.match(activityScript,/Página 2 — COMUNICACIÓN/);
 assert.match(activityScript,/No incluyas apartados de verificación/);
 assert.match(activityScript,/medidas, programas o iniciativas pertinentes/);
 assert.match(activityScript,/idea central, hasta dos ejes informativos/);
 assert.doesNotMatch(activityScript,/dos preguntas o pendientes de verificación|usar marcadores de verificación|preguntas para verificar/);
 assert.doesNotMatch(activityScript,/\bfetch\s*\(|__name\s*\(/);
 assert.doesNotThrow(()=>new vm.Script(activityScript));
});
test('Actividades: ruta independiente y CSP exacta, sin relajar seguridad',async()=>{
 const html=renderActivities('<html><style></style><body><a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a><section class="page" id="agenda"></section></body></html>');
 assert.match(html,/data-id="actividades"/);
 assert.match(html,/id="act-description"/);
 assert.doesNotMatch(html,/id="act-date"|id="act-persist"|id="act-new"/);
 assert.match(html,/id="agenda"/);
 assert.ok(html.includes('<script>'+activityScript+'</script>'));
 const res=await serve(new Request('https://example.invalid/'),{},html);
 const csp=res.headers.get('Content-Security-Policy');
 assert.ok(csp.includes("'sha256-"+createHash('sha256').update(activityScript).digest('base64')+"'"));
 assert.match(csp,/connect-src 'none'/);
 assert.doesNotMatch(csp,/script-src[^;]*unsafe-inline/);
});

test('Actividades: comunicación posterior y piezas completas aun con descripción futura',()=>{
 assert.match(activityScript,/Toda esta página se redacta desde la perspectiva posterior a la actividad/);
 assert.match(activityScript,/Incluso si la descripción está en futuro/);
 assert.match(activityScript,/publicar únicamente después de confirmar que ocurrió/);
 assert.match(activityScript,/ya ocurrió, omití el rótulo/);
 assert.match(activityScript,/no identifica al protagonista como participante/);
 assert.match(activityScript,/Narrá la actividad en pasado/);
 assert.match(activityScript,/texto oral completo, listo para decir frente a cámara/);
 assert.match(activityScript,/publicación terminada y autónoma/);
 assert.match(activityScript,/No inventes declaraciones, cifras, asistentes, acuerdos, reclamos, compromisos ni resultados/);
 assert.match(activityScript,/No adaptar mensajes políticos a perfiles demográficos ni preferencias electorales/);
 assert.doesNotMatch(activityScript,/el tiempo verbal correspondiente/);
});

test('Actividades: el asunto explícito precede al contexto y conserva el relato literal',()=>{
 const extract=activityScript.slice(activityScript.indexOf('function activitySearchTopic('),activityScript.indexOf('function retrieve('));
 const focus=vm.runInNewContext(extract+';activitySearchTopic');
 assert.equal(focus('Tengo en Margen Sur una reunión con vecinos para hablar de emprendedurismo pero estaban enojados con Milei porque creían que era su culpa.'),'emprendedurismo margen sur');
 assert.equal(focus('Reunión sobre educación en Ushuaia.'),'educacion en ushuaia');
 assert.equal(focus('Visito una escuela en Tolhuin.'),'Visito una escuela en Tolhuin.');
 assert.match(activityScript,/una atribución de responsabilidad o una percepción relatada no prueba causalidad/);
 assert.match(activityScript,/Tema de búsqueda documental/);
 assert.match(activityScript,/no la presentes como información del barrio/);
 assert.match(retrieval,/record.kind==='discurso'&&\(p.omitSpeeches\|\|!p.speechEvidence&&\(mode==='activity'\|\|p.measureEvidence\)\)/);
 assert.match(retrieval,/record.label,\.\.\.record.topics/);
});

test('Actividades: fichas de recursos públicos separadas por jurisdicción y con fuente',()=>{
 const nodes=new Map(),providers=new Map();
 const node=()=>({hidden:false,addEventListener(){},replaceChildren(){},append(){}});
 const document={getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);},createElement:node};
 vm.runInNewContext(activityScript,{document,localStorage:{getItem(){return null;}},registerAssistantSource:(id,provider)=>providers.set(id,provider)});
 const provider=providers.get('recursos-publicos');
 const rows=provider.enumerate();
 assert.equal(rows.length,3);
 assert.equal(new Set(rows.map(x=>x.recordId)).size,3);
 assert.equal(Array.from(rows,x=>x.scopeLabel).sort().join(','),'nacional,prov,rg');
 for(const row of rows){
  assert.equal(row.documentKind,'programa');
  assert.match(row.referenceText,/Consulta de la página: 29\/11\/2026/);
  assert.match(row.referenceText,/https:\/\/[^\s]+/);
  assert.match(row.referenceText,/Alcance:/);
 }
 assert.equal(provider.search('emprendedurismo').length,3);
 assert.equal(provider.search('ornitorrinco').length,0);
 assert.match(retrieval,/record.sourceId==='recursos-publicos'/);
});

 test('Actividades: atribución institucional sin confundir programas de terceros con acciones propias',()=>{
 assert.match(activityScript,/Distinguí actuaciones de la gestión nacional, del dirigente o bloque y de otros gobiernos/);
 assert.match(activityScript,/distinguí medidas nuevas de continuidad de programas previos/);
 assert.match(activityScript,/No presentes iniciativas municipales o provinciales como logros, adhesiones o reivindicaciones del protagonista/);
 });

test('Actividades: un asunto sin identificar no habilita búsqueda aleatoria',()=>{
 const extract=activityScript.slice(activityScript.indexOf('function activitySearchTopic('),activityScript.indexOf('function renderSources('));
 const run=vm.runInNewContext("let searchTopic='',description='';"+extract+";({focus:activitySearchTopic,run(value){description=value;return retrieve()}})",{searchAssistantSources:()=>{throw Error('No debe consultar sin asunto');}});
 assert.equal(run.focus('Se presentó una ficha informativa sobre un programa municipal. No se informó participación en su ejecución.'),'');
 assert.equal(run.run('Se presentó una ficha informativa sobre un programa municipal. No se informó participación en su ejecución.').length,0);
 assert.equal(run.focus('Reunión sobre un programa provincial.'),'');
 assert.equal(run.focus('Reunión sobre un programa provincial de salud.'),'un programa provincial de salud');
});
