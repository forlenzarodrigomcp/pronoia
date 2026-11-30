import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {activityModelScript} from '../worker/activity-model.mjs';
import {activityScript,renderActivities} from '../worker/activities.mjs';
import {serve} from '../worker/serve.mjs';
import {retrieval} from '../worker/documental/retrieval.mjs';
import {readFileSync} from 'node:fs';
import {activityQuestion,createContextCatalog,contextSelectorSource,contextTextSource,renderContextualActivityScript} from '../worker/activities-context.mjs';
import {institutionalContext} from '../worker/documental/institutional-context.mjs';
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
 assert.match(activityScript,/window\.pronoiaActivityContext\(description,extra\)/);
 assert.doesNotMatch(activityScript,/registeredResearch\(/);
 assert.doesNotMatch(activityScript,/const QUESTION=/);
 assert.match(activityQuestion,/ficha de dos páginas A4/);
 assert.match(activityQuestion,/hasta 420 palabras/);
 assert.match(activityQuestion,/PÁGINA 1 · INFORMACIÓN/);
 assert.match(activityQuestion,/PÁGINA 2 · COMUNICACIÓN/);
 assert.match(activityQuestion,/Sin portada, anexos, apartados de verificación/);
 assert.match(activityQuestion,/medidas vigentes vinculadas al tema/);
 assert.doesNotMatch(activityQuestion,/dos preguntas o pendientes de verificación|usar marcadores de verificación|preguntas para verificar/);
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

test('Actividades: comunicación posterior, guion natural y cierre constructivo',()=>{
 assert.match(activityQuestion,/Escribí la página 2 en pasado/);
 assert.match(activityQuestion,/Borrador para publicar después de la actividad/);
 assert.match(activityQuestion,/aclaralo una sola vez arriba/);
 assert.match(activityQuestion,/Si no consta que el dirigente participó, no digas que estuvo/);
 assert.match(activityQuestion,/Guion de 30 a 45 segundos, en primera persona del dirigente y en tono de conversación/);
 assert.match(activityQuestion,/apertura con el hecho concreto, desarrollo con uno o dos datos/);
 assert.match(activityQuestion,/cierre constructivo sobre cómo se sigue trabajando, sin prometer lo que no está confirmado/);
 assert.match(activityQuestion,/Copy para redes de dos a cuatro líneas/);
 assert.match(activityQuestion,/No inventes asistentes, declaraciones, cifras, acuerdos ni compromisos/);
 assert.match(activityQuestion,/No adaptes mensajes políticos a opiniones, preferencias electorales ni características demográficas/);
});

test('Actividades: el asunto explícito precede al contexto y conserva el relato literal',()=>{
 const extract=activityScript.slice(activityScript.indexOf('function activitySearchTopic('),activityScript.indexOf('function retrieve('));
 const focus=vm.runInNewContext(extract+';activitySearchTopic');
 assert.equal(focus('Tengo en Margen Sur una reunión con vecinos para hablar de emprendedurismo pero estaban enojados con Milei porque creían que era su culpa.'),'emprendedurismo margen sur');
 assert.equal(focus('Reunión sobre educación en Ushuaia.'),'educacion en ushuaia');
 assert.equal(focus('Visito una escuela en Tolhuin.'),'Visito una escuela en Tolhuin.');
 assert.match(activityQuestion,/las opiniones de participantes son percepciones, no pruebas/);
 assert.match(activityQuestion,/ni presentes datos de un ámbito mayor como propios del barrio o la localidad/);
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
 assert.ok(activityQuestion.includes(institutionalContext));
 assert.equal(activityQuestion.split(institutionalContext).length-1,1);
 assert.match(activityQuestion,/dirigente de La Libertad Avanza en Tierra del Fuego/);
 assert.match(activityQuestion,/Distinguí actuaciones de la gestión nacional, del dirigente o bloque y de otros gobiernos/);
 assert.match(activityQuestion,/No presentes iniciativas municipales o provinciales como logros, adhesiones o reivindicaciones del protagonista/);
});

test('Actividades: un asunto sin identificar no habilita búsqueda aleatoria',()=>{
 const extract=activityScript.slice(activityScript.indexOf('function activitySearchTopic('),activityScript.indexOf('function renderSources('));
 const run=vm.runInNewContext("let searchTopic='',description='';"+extract+";({focus:activitySearchTopic,run(value){description=value;return retrieve()}})",{searchAssistantSources:()=>{throw Error('No debe consultar sin asunto');}});
 assert.equal(run.focus('Se presentó una ficha informativa sobre un programa municipal. No se informó participación en su ejecución.'),'');
 assert.equal(run.run('Se presentó una ficha informativa sobre un programa municipal. No se informó participación en su ejecución.').length,0);
 assert.equal(run.focus('Reunión sobre un programa provincial.'),'');
 assert.equal(run.focus('Reunión sobre un programa provincial de salud.'),'un programa provincial de salud');
});

const load=f=>JSON.parse(readFileSync(new URL('../data/'+f,import.meta.url),'utf8'));
const catalog=createContextCatalog(load('gestion-nacional.json'),load('series-estadisticas-tdf.json'),load('censo2022-tdf.json'),load('normativa-tdf.json'));
const selectInContext=vm.runInNewContext('('+contextSelectorSource+')');
// Copia al ámbito de la prueba para comparar estructuras.
const selectContext=(d,c)=>JSON.parse(JSON.stringify(selectInContext(d,c)));
const reference=vm.runInNewContext('('+contextTextSource+')');
const ids=d=>selectContext(d,catalog).cards.map(c=>c.id);

test('Actividades: consigna breve, sin acceso supuesto a repositorios y con fuentes oficiales para faltantes',()=>{
 assert.ok(activityQuestion.length<2700,'Consigna extensa: '+activityQuestion.length);
 assert.doesNotMatch(activityQuestion,/GitHub|repositorio|forlenzarodrigomcp/);
 assert.match(activityQuestion,/buscalo en fuentes oficiales \(INDEC, IPIEC, Boletín Oficial/);
 assert.match(activityQuestion,/citá el enlace\. Si no lo encontrás, omitilo/);
 assert.match(activityQuestion,/Preferí datos generales y vigentes a trámites o detalles marginales/);
});

test('Actividades: contexto esencial pertinente para las actividades de la evaluación',()=>{
 // Escuela: aprendizaje y alfabetización, más indicadores educativos del departamento.
 const school='Mañana visito la Escuela Provincial N° 1 de Río Grande con el equipo directivo para hablar de alfabetización y resultados de lectura.';
 assert.deepEqual(ids(school),['censo-Río Grande','aprender-primaria-2025','alfabetizacion-2024','escuelas-alfa-25']);
 assert.match(selectContext(school,catalog).cards[0].body,/Secundaria completa o más/);
 // Tolhuin: perfil departamental, sin el aglomerado Ushuaia–Río Grande ni recursos municipales de Río Grande.
 const tolhuin=ids('Reunión con emprendedores de Tolhuin sobre financiamiento, costos y ventas.');
 assert.equal(tolhuin[0],'censo-Tolhuin');
 assert.ok(tolhuin.includes('tdf-financiamiento-emprendedores')&&tolhuin.includes('ipc-2026'));
 assert.ok(!tolhuin.includes('eph-ushuaia-riogrande-2026t2')&&!tolhuin.includes('rg-escuela-emprendedores')&&!tolhuin.includes('ar-registro-mipyme'));
 // Hospital: cobertura del departamento.
 const hospital=selectContext('Recorrida por el Hospital Regional Ushuaia: guardia, demoras y falta de especialistas.',catalog);
 assert.match(hospital.cards[0].body,/Obra social o prepaga/);
 // Margen Sur: «inseguridad» activa seguridad; sin apertura barrial; faltantes declarados.
 const south=selectContext('Encuentro con vecinos de Margen Sur (Río Grande) sobre inseguridad, transporte y alumbrado.',catalog);
 assert.ok(south.cards.some(c=>c.id==='snic-2025'));
 assert.match(south.cards[0].body,/No hay apertura por barrio/);
 assert.deepEqual(south.gaps,['transporte urbano','alumbrado público']);
 assert.match(reference('x',south,[]).referenceText,/PRONOIA no tiene antecedentes propios sobre: transporte urbano, alumbrado público\. Buscalos en fuentes oficiales/);
 // Ley 19.640 y comercio.
 assert.ok(ids('Reunión con la Cámara de Comercio de Ushuaia por el régimen de promoción industrial de la Ley 19.640 y la apertura de importaciones.').includes('norma-19640'));
 // Vivienda: indicadores habitacionales del departamento.
 const housing=selectContext('Visita a una cooperativa de viviendas en Río Grande para conocer el avance de obras y problemas de acceso al suelo.',catalog);
 assert.match(housing.cards[0].body,/Hogares inquilinos[\s\S]*Hacinamiento/);
 // Universidad: financiamiento universitario, no alfabetización ni resultado fiscal.
 assert.deepEqual(ids('Charla con estudiantes de la UNTDF sobre el presupuesto universitario.'),['cin-funcionamiento-24','presupuesto-2026']);
 // Pesca y turismo: puerto pertinente y faltantes declarados.
 const port=selectContext('Recorrida por la pesca artesanal en el puerto de Ushuaia y el turismo de cruceros.',catalog);
 assert.ok(port.cards.some(c=>c.id==='puerto-plan'));
 assert.deepEqual(port.gaps,['pesca','turismo']);
});

test('Actividades: sin tema reconocido no se fuerzan antecedentes',()=>{
 const none=selectContext('Reunión de trabajo con el equipo para organizar la semana.',catalog);
 assert.equal(none.cards.length,0);
 assert.deepEqual(none.themes,[]);
 const text=reference('Reunión de trabajo con el equipo para organizar la semana.',none,[]).referenceText;
 assert.match(text,/PRONOIA no tiene antecedentes propios para esta actividad/);
 assert.match(text,/No se identificó un tema con antecedentes en PRONOIA/);
 assert.equal(ids('Visita a un barrio de Tolhuin.').join(),'censo-Tolhuin');
});

test('Actividades: la búsqueda específica se suma a la misma ficha y queda como opción secundaria',()=>{
 const context=selectContext('Charla en una escuela de Ushuaia sobre alfabetización.',catalog);
 const text=reference('Charla en una escuela de Ushuaia sobre alfabetización.',context,['Ficha documental elegida']).referenceText;
 assert.match(text,/ANTECEDENTES DE LA BÚSQUEDA DOCUMENTAL ESPECÍFICA \(elegidos por el usuario; verificar pertinencia\)\nFicha documental elegida/);
 assert.ok(text.indexOf('ANTECEDENTES DE PRONOIA')<text.indexOf('BÚSQUEDA DOCUMENTAL ESPECÍFICA'));
 const html=renderActivities('<html><style></style><body><a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a><section class="page" id="agenda"></section></body></html>',catalog);
 assert.equal(html.match(/<button type="button" id="act-context">Preparar ficha de dos páginas<\/button>/g).length,1);
 assert.match(html,/<button type="button" id="act-generate" class="act-link">Sumar búsqueda documental<\/button>/);
 assert.ok(html.indexOf('id="act-context"')<html.indexOf('id="act-generate"'));
 const script=renderContextualActivityScript(catalog);
 assert.doesNotThrow(()=>new vm.Script(script));
 assert.doesNotMatch(script,/\bfetch\s*\(|__name\s*\(/);
 // Solo viajan al navegador las fichas que pueden elegirse.
 assert.ok(Object.keys(catalog.cards).length<60);
 assert.ok(!catalog.cards['davos-2024']&&!catalog.cards['f16-2025']);
});

test('Actividades: CSP exacta para el script contextual',async()=>{
 // El servidor memoriza el hash de la única página publicada: se usa la misma página de la prueba de ruta.
 const html=renderActivities('<html><style></style><body><a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a><section class="page" id="agenda"></section></body></html>');
 const script=html.match(/<script id="pronoia-activity-context-script">([\s\S]*?)<\/script>/)[1];
 const res=await serve(new Request('https://example.invalid/'),{},html);
 const csp=res.headers.get('Content-Security-Policy');
 assert.ok(csp.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 assert.match(csp,/connect-src 'none'/);
});

test('Actividades: reglas sin falsos positivos frecuentes',()=>{
 assert.equal(ids('Armamos la hoja de ruta del bloque para las elecciones primarias.').length,0);
 assert.ok(ids('Entrevista en la radio sobre la situación económica de la provincia.').includes('empleo-provincial'));
 assert.ok(!ids('Reunión con Defensa Civil de Ushuaia por incendios forestales.').some(id=>/bniu|petrel/.test(id)));
 assert.ok(ids('Recorrida por obras de la Ruta 3 entre Tolhuin y Río Grande.').includes('rn3-inventario'));
 assert.deepEqual(selectContext('Recorrida por obras de la Ruta 3 entre Tolhuin y Río Grande.',catalog).places,['Tolhuin','Río Grande']);
});
