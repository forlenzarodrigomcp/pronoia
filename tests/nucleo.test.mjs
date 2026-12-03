import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {editorialPronoia} from '../worker/documental/editorial.mjs';
import {nucleo} from '../worker/documental/nucleo.mjs';
import {contextScript,renderContextBudget} from '../worker/context-budget.mjs';
import {serve} from '../worker/serve.mjs';

const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const core=JSON.parse(read('data/nucleo-pronoia.json'));
const entries=[core.provincia,...core.areas,...core.localidades];

// Entorno mínimo: el núcleo lee sus datos del bloque JSON de la página.
function load(extra={}){
 const box={window:{},document:{getElementById:id=>id==='pronoia-nucleo'?{textContent:JSON.stringify(core)}:null},...extra};
 vm.createContext(box);vm.runInContext(nucleo,box);return box;
}
const pc=load().window.pronoiaCore;
const labels=(q,o)=>Array.from(pc.context(q,o),c=>c.label);

test('Núcleo: cada cifra proviene del material ya publicado en PRONOIA',()=>{
 const html=read('index.html').replace(/<script type="application\/json"[\s\S]*?<\/script>/g,' ').replace(/<[^>]+>/g,' ');
 const fmt=(v,d=1)=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:d}).format(v);
 const derived=[];
 // Series estadísticas: valores tal como se publican y en millones redondeados a la centena.
 for(const g of JSON.parse(read('data/series-estadisticas-tdf.json')))for(const s of g.series)for(const v of s.values)if(Number.isFinite(v))derived.push(fmt(v,2),fmt(Math.round(v/1e8)*100,0));
 // Censo 2022: sumas de numeradores y denominadores por departamento (mismo método que el visor censal).
 const census=JSON.parse(read('data/censo2022-tdf.json'));
 for(const dep of ['Ushuaia','Río Grande','Tolhuin',null]){
  const feats=census.features.filter(f=>!dep||f.department===dep);
  for(const d of census.indicators){
   const valid=feats.map(f=>f.stats?.[d.table]).filter(t=>t&&Number.isFinite(t[d.n])&&(d.d===null||Number.isFinite(t[d.d])&&t[d.d]>0));
   const n=valid.reduce((a,t)=>a+t[d.n],0);
   derived.push(d.d===null?fmt(n,0):fmt(100*n/valid.reduce((a,t)=>a+t[d.d],0)));
  }
 }
 const corpus=[html,read('data/gestion-nacional.json'),read('data/normativa-tdf.json'),...derived].join(' ').replace(/\s+/g,' ');
 const missing=[];
 for(const e of entries)for(const line of [].concat(e.texto,e.fuentes||[]))for(const m of line.matchAll(/\d[\d.,]*\d|\d/g))if(!corpus.includes(m[0]))missing.push(m[0]+' en «'+line.slice(0,60)+'…»');
 assert.deepEqual(missing,[]);
});

test('Núcleo: breve, con fuentes y sin detalle micro',()=>{
 for(const e of entries){
  const text=[].concat(e.texto).join('\n');
  assert.ok(text.length<=1400,e.id+': '+text.length+' caracteres');
  if(e.titulo)assert.ok(e.fuentes,e.id+' sin fuentes');
  assert.doesNotMatch(text,/mesa \d|radio 94|circuito \d|https?:/i,e.id);
 }
 assert.ok(core.areas.length>=10&&core.areas.length<=16);
});

test('Núcleo: el tema decide el panorama, no las palabras sueltas',()=>{
 const cases=[
  ['¿Cómo está la educación en Tierra del Fuego?',['Educación']],
  ['Visité la Escuela 2 de Río Grande para hablar de alfabetización',['Educación','Río Grande · contexto local']],
  ['¿Cómo evolucionó el empleo público provincial?',['Estado y finanzas públicas']],
  ['Datos de cobertura sanitaria y OSEF',['Salud']],
  ['¿Qué pasa con la producción de petróleo y gas?',['Energía e hidrocarburos']],
  ['Visita a la planta de Newsan en Río Grande',['Industria y régimen de la Ley 19.640','Río Grande · contexto local']],
  ['Quiero un análisis del déficit habitacional en Ushuaia',['Vivienda, suelo y servicios básicos','Ushuaia · contexto local']],
  ['¿Cuáles son los principales problemas de la provincia?',['Tierra del Fuego · panorama general']],
  ['¿Cómo le fue a La Libertad Avanza en las elecciones 2025?',['Política, elecciones e instituciones']],
  ['¿Qué preocupa a los fueguinos según las encuestas?',['Opinión pública']]
 ];
 for(const [q,want] of cases)assert.deepEqual(labels(q,{places:true}),want,q);
 // Un barrio no desplaza el tema: el panorama temático va primero y el barrio solo ubica la ciudad.
 assert.deepEqual(labels('Inseguridad en Margen Sur: reunión con vecinos',{places:true}),['Seguridad','Río Grande · contexto local']);
 // Sin tema reconocido no se fuerza contexto.
 for(const q of ['Reunión de trabajo con el equipo de prensa','Los gastos de la llamada de ayer','¿Quién fundó Ushuaia?','Armamos la hoja de ruta del bloque para las elecciones primarias'])
  assert.ok(!labels(q).some(l=>/Educación|Turismo|Estado/.test(l)),q);
 // Como máximo dos áreas.
 assert.ok(labels('Educación, salud, vivienda, seguridad y empleo en Río Grande').filter(l=>!/contexto local/.test(l)).length<=2);
});

test('Núcleo: solo un identificador exacto habilita el detalle automático',()=>{
 for(const q of ['¿Qué dice la ley 1071?','Ley N° 19.640','Resultados de la mesa 345','Radio 940070101','Calles del circuito 00101','¿Qué calles tiene el 00101?','Decreto 333/2025'])assert.equal(pc.explicit(q),true,q);
 for(const q of ['Se perdieron más de 10000 empleos','Mesa de trabajo con docentes','¿Qué leyes de vivienda hay?','Situación de la educación','Reunión en la escuela 2'])assert.equal(pc.explicit(q),false,q);
});

test('Asistente: panorama del tema, detalle sin marcar y consulta breve',()=>{
 const nodes=new Map(),node=()=>({hidden:false,textContent:'',value:'',append(){},replaceChildren(){},focus(){}});
 const byId=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 const library=[{title:'Educación',label:'Paros docentes por escuela',body:'detalle',referenceText:'Detalle micro\nSección de Pronoia: #educación',sourceId:'agenda-fueguina'}];
 const box=load({byId,make:()=>node(),document:{getElementById:id=>id==='pronoia-nucleo'?{textContent:JSON.stringify(core)}:null,createElement:node},
  findResearch(){},prepareResearchPacket(){},researchQuestion:{value:''},researchSources:node(),researchResults:node(),packet:{value:''},
  researchMatches:[],researchSelected:new Set(),preparedQuestion:'',researchPacketSnapshot:'',mapResearchContext:null,contextQuestion:'',
  clearMapResearchContext(){},resolveAssistantItem:r=>r,researchReference:r=>r.referenceText,
  searchAssistantSources:()=>library});
 box.researchQuestion.value='¿Cómo está la educación en la provincia?';
 box.findResearch();
 assert.equal(box.researchMatches.length,2);
 assert.equal(box.researchSelected.size,1);
 const p=box.packet.value;
 assert.match(p,/^PREGUNTA\n¿Cómo está la educación en la provincia\?\n\n## Cómo responder\n/);
 assert.match(p,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nEducación\nMatrícula/);
 assert.doesNotMatch(p,/Detalle micro|ANTECEDENTES ESPECÍFICOS/);
 assert.ok(p.replace(editorialPronoia(true).common,'').length<3500,'Consulta extensa: '+p.length);
 // El usuario marca un antecedente de detalle: se suma sin enlaces internos.
 box.researchSelected.add(box.researchMatches[1]);box.prepareResearchPacket();
 assert.match(box.packet.value,/ANTECEDENTES ESPECÍFICOS ELEGIDOS\nFUENTE 1\nDetalle micro$/);
 // Un identificador exacto trae el documento pedido, marcado y sin panorama.
 box.researchQuestion.value='¿Qué dice la ley 1018?';box.findResearch();
 assert.equal(box.researchSelected.size,1);
 assert.doesNotMatch(box.packet.value,/CONOCIMIENTO DE BASE/);
 // Sin tema ni documentos, la consulta sigue siendo útil.
 box.searchAssistantSources=()=>[];box.researchQuestion.value='¿Quién fundó Ushuaia?';box.findResearch();
 assert.match(box.packet.value,/PRONOIA no tiene un panorama cargado para esta pregunta/);
});

test('Asistente: todas las áreas que la pregunta nombra, jerarquizadas; identificador y contexto se suman al panorama',()=>{
 const nodes=new Map(),node=()=>({hidden:false,textContent:'',value:'',append(){},replaceChildren(){},focus(){}});
 const byId=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 const asked=[];
 const law={title:'Biblioteca Normativa',label:'Ley nacional 19.640',body:'ley',referenceText:'Ley 19.640',sourceId:'normativa'};
 const series={title:'Indicadores',label:'Gasto tributario',body:'serie',referenceText:'Serie',sourceId:'series'};
 const box=load({byId,make:()=>node(),document:{getElementById:id=>id==='pronoia-nucleo'?{textContent:JSON.stringify(core)}:null,createElement:node},
  findResearch(){},prepareResearchPacket(){},researchQuestion:{value:''},researchSources:node(),researchResults:node(),packet:{value:''},
  researchMatches:[],researchSelected:new Set(),preparedQuestion:'',researchPacketSnapshot:'',mapResearchContext:null,contextQuestion:'',
  clearMapResearchContext(){box.mapResearchContext=null;},resolveAssistantItem:r=>r,researchReference:r=>r.referenceText,
  searchAssistantSources:q=>{asked.push(q);return /19\.640/.test(q)?[law]:[series];}});
 const ask=q=>{box.researchQuestion.value=q;box.findResearch();return [...box.researchSelected].map(r=>r.label);};
 // Una pregunta de un solo tema recibe lo mismo que antes: un panorama completo, sin síntesis.
 assert.deepEqual(ask('¿Cómo está la salud en la provincia?'),['Salud']);
 // Tres temas nombrados: los principales completos y el resto en síntesis; el completo queda para marcar.
 assert.deepEqual(ask('Educación, salud y empleo: ¿cuáles son los principales problemas?'),['Educación','Salud','Economía, trabajo e ingresos · síntesis']);
 const synthesis=box.packet.value;
 assert.match(synthesis,/Economía, trabajo e ingresos \(síntesis\)\nEstructura \(PBG 2025/);
 assert.doesNotMatch(synthesis,/Mercado de trabajo \(EPH/);
 const full=box.researchMatches.find(r=>r.label==='Economía, trabajo e ingresos');
 assert.ok(full&&!box.researchSelected.has(full));
 box.researchSelected.add(full);box.prepareResearchPacket();
 assert.match(box.packet.value,/Mercado de trabajo \(EPH/);
 assert.doesNotMatch(box.packet.value,/\(síntesis\)/);
 // Un identificador suma su antecedente exacto al panorama, y los demás antecedentes se buscan sin la norma.
 asked.length=0;
 assert.deepEqual(ask('¿Cómo se relaciona el empleo industrial de la Ley 19.640 con la recaudación?'),['Ley nacional 19.640','Industria y régimen de la Ley 19.640','Economía, trabajo e ingresos · síntesis','Estado y finanzas públicas · síntesis']);
 assert.ok(asked.some(q=>!/19\.640/.test(q)&&/empleo industrial/.test(q)),asked.join(' | '));
 assert.ok(box.researchMatches.includes(series)&&!box.researchSelected.has(series));
 // Un identificador solo trae el documento pedido; si el núcleo lo reconoce como tema (la 19.640 es Industria), también su panorama.
 assert.deepEqual(ask('Ley 19.640'),['Ley nacional 19.640','Industria y régimen de la Ley 19.640']);
 assert.deepEqual(ask('¿Qué dice la Ley 19.640?'),['Ley nacional 19.640','Industria y régimen de la Ley 19.640']);
 // El contexto seleccionado se conserva al editar la pregunta y se suma al panorama del tema y de su localidad.
 const place={title:'Perfil sociodemográfico',label:'Ciudad de Río Grande · localidad censal',body:'perfil',referenceText:'Perfil de Río Grande',sourceId:'censo2022'};
 box.mapResearchContext=place;box.contextQuestion='Explicá el perfil sociodemográfico seleccionado, sus indicadores y límites.';
 assert.deepEqual(ask(box.contextQuestion),['Ciudad de Río Grande · localidad censal']);
 assert.deepEqual(ask(box.contextQuestion+' ¿Cómo se relaciona con el empleo y la salud?'),['Ciudad de Río Grande · localidad censal','Economía, trabajo e ingresos','Salud','Río Grande · contexto local']);
 assert.equal(box.mapResearchContext,place);
 assert.match(box.packet.value,/CONOCIMIENTO DE BASE DE PRONOIA[\s\S]*ANTECEDENTES ESPECÍFICOS ELEGIDOS\nFUENTE 1\nPerfil de Río Grande/);
 // Actividades conserva su propio armado.
 const activity={title:'Actividad',label:'Actividad local',body:'a',referenceText:'Ficha de actividad',sourceId:'actividades-locales'};
 box.mapResearchContext=activity;
 assert.deepEqual(ask('Preparar la actividad sobre empleo y salud'),['Actividad local']);
 assert.equal(box.packet.value,'Preparar la actividad sobre empleo y salud\n\nFicha de actividad');
 // En la página, escribir en la pregunta no borra el contexto seleccionado.
 const listener=read('index.html').match(/researchQuestion\.addEventListener\('input',[^\n]*/)[0];
 assert.doesNotMatch(listener,/clearMapResearchContext/);
});

test('Actividades: encargo, voz común, panorama del tema y del lugar, relato literal al final',()=>{
 const description='Mañana visito una escuela de Tolhuin con el equipo directivo para hablar de alfabetización. Algunos padres dicen que nadie los escucha.';
 const r=pc.activity(description,[]),policy=editorialPronoia();
 assert.match(r.question,/^Necesito una ficha de dos páginas/);
 assert.match(r.question,/Página 1 · Para saber antes de ir[\s\S]*Página 2 · Para publicar después/);
 for(const part of [policy.activity,policy.common,policy.formats['Guion de video'],policy.formats['Publicación para redes']])assert.ok(r.question.includes(part));
 assert.match(r.question,/Borrador: revisar después de la actividad/);
 assert.match(r.question,/un dato del departamento no describe un barrio/);
 assert.deepEqual(Array.from(r.context.cards,c=>c.label),['Educación','Tolhuin · contexto local']);
 assert.match(r.referenceText,/ACTIVIDAD \(relato del usuario[^\n]*\)\n/);
 assert.ok(r.referenceText.endsWith(description),'la actividad va al final');
 assert.doesNotMatch(r.referenceText,/ANTECEDENTES ESPECÍFICOS/);
 assert.match(pc.activity(description,['Ficha elegida']).referenceText,/ANTECEDENTES ESPECÍFICOS ELEGIDOS POR EL USUARIO\nFicha elegida\n\nACTIVIDAD/);
 assert.match(pc.activity('Reunión de trabajo con el equipo para organizar la semana.').referenceText,/PRONOIA no tiene un panorama cargado/);
});

test('Creador: redactar no es investigar; el contexto solo se suma a pedido y el pedido va al final',()=>{
 const material='Corregí: En el día de hoy se procedió a realizar la apertura del centro, dijo Juan Pérez.';
 const plain=pc.creator('Libre',material);
 assert.ok(plain.endsWith('PEDIDO\n'+material));
 assert.doesNotMatch(plain,/DATOS DE PRONOIA|Matrícula|Censo/);
 assert.match(plain,/Corrección: corregí solo ortografía, tildes, mayúsculas y puntuación/);
 const base=pc.context('Gacetilla sobre el empleo industrial');
 const enriched=pc.creator('Gacetilla de prensa','Gacetilla sobre el empleo industrial',base,[]);
 assert.match(enriched,/DATOS DE PRONOIA \(para consultar: usá un dato solo si fortalece la pieza/);
 assert.match(enriched,/Industria y régimen de la Ley 19\.640/);
 assert.ok(enriched.indexOf('DATOS DE PRONOIA')<enriched.indexOf('\nPEDIDO\n'));
 assert.equal(pc.creator('Libre','   '),'');
});

test('Núcleo: datos como bloque JSON no ejecutable y CSP sin cambios de política',async()=>{
 const html=renderContextBudget('<html><body></body></html>',{x:'</script><script>alert(1)</script>'});
 assert.match(html,/<script type="application\/json" id="pronoia-nucleo">\{"x":"\\u003c\/script>\\u003cscript>alert\(1\)\\u003c\/script>"\}<\/script>/);
 assert.ok(html.includes('<script>'+contextScript+'</script>'));
 assert.doesNotThrow(()=>new vm.Script(contextScript));
 const csp=(await serve(new Request('https://example.invalid/'),{},html)).headers.get('Content-Security-Policy');
 assert.ok(csp.includes("'sha256-"+createHash('sha256').update(contextScript).digest('base64')+"'"));
 assert.doesNotMatch(csp,/script-src[^;]*unsafe-inline/);
 assert.match(csp,/connect-src 'none'/);
});

test('Núcleo: si cita una serie cargada, usa su último dato (aviso de vigencia)',()=>{
 const text=entries.flatMap(e=>[].concat(e.texto)).join('\n');
 const fmt=v=>new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(v);
 // Los negativos se citan en el texto sin signo («déficit de $230.578 millones»): se compara el valor absoluto.
 const forms=v=>[fmt(Math.abs(v)),new Intl.NumberFormat('es-AR',{maximumFractionDigits:0}).format(Math.round(Math.abs(v)/1e8)*100)].filter(x=>x.length>=5);
 const cited=v=>forms(v).some(f=>new RegExp('(^|[^\\d.,])'+f.replace(/\./g,'\\.')+'(?![\\d,])').test(text));
 const stale=[];
 for(const g of JSON.parse(read('data/series-estadisticas-tdf.json')))for(const s of g.series){
  const values=s.values.filter(Number.isFinite);if(values.length<2)continue;
  const latest=values[values.length-1];
  if(values.slice(0,-1).some(cited)&&!cited(latest))stale.push(g.title+' · '+s.label+': último dato '+fmt(latest));
 }
 assert.deepEqual(stale,[]);
});

test('Núcleo: se cuentan coincidencias, sin dobles conteos, y el sector decide ante la reversión de áreas',()=>{
 const ids=(q,o)=>Array.from(pc.context(q,o),c=>c.coreId);
 assert.equal(ids('Mañana tengo una reunión con trabajadores petroleros en Río Grande por la reversión de áreas a la provincia.',{places:true})[0],'energia');
 // «empleo público» es un solo tramo: cuenta para Estado, no también para Economía.
 assert.deepEqual(ids('¿Cómo evolucionó el empleo público provincial?'),['estado']);
 // Empate real: entran ambas áreas, ordenadas por la primera mención.
 assert.deepEqual(ids('Reunión con trabajadores petroleros'),['economia','energia']);
});

test('Núcleo: pregunta general recibe el panorama provincial; dato faltante no recibe un panorama genérico',()=>{
 const ids=q=>Array.from(pc.context(q),c=>c.coreId);
 for(const q of ['Contame sobre Tierra del Fuego','Resumen de la realidad fueguina','¿Cuáles son los desafíos de Tolhuin?'])assert.equal(ids(q)[0],'provincia',q);
 for(const q of ['¿Cuántas microempresas hay en Margen Sur?','¿Cuál es la situación del ambiente y los residuos en Ushuaia?','¿Quién fundó Ushuaia?'])assert.ok(!ids(q).includes('provincia'),q);
});

test('Núcleo: los resultados electorales de 2025 llegan con votos y porcentajes de las principales fuerzas',()=>{
 const cards=Array.from(pc.context('¿Qué muestran los resultados para diputados nacionales en 2025?'));
 assert.equal(cards[0].coreId,'politica');
 assert.match(cards[0].body,/Diputados: La Libertad Avanza 37\.310 \(38,54%, 1 banca\), Fuerza Patria 30\.000 \(30,99%\) y Defendamos Tierra del Fuego 20\.103 \(20,77%\)/);
 assert.match(cards[0].body,/participación 70,41%/);
});

test('Editorial: Actividades usa para guion y publicación exactamente la definición del Creador de contenido',()=>{
 const policy=editorialPronoia();
 const act=pc.activity('Recorrí con la directora la Escuela 40 de Margen Sur por la calefacción.');
 const all=act.question+'\n'+act.referenceText;
 for(const format of ['Guion de video','Publicación para redes']){
  const creator=pc.creator(format,'Material de prueba');
  for(const part of [policy.common,policy.formats[format]]){
   assert.ok(creator.includes(part),format);
   assert.equal(all.split(part).length-1,1,format+' una sola vez en la ficha');
  }
 }
 // La voz es la misma en las dos herramientas y no arrastra la redacción neutralizante anterior.
 assert.doesNotMatch(all,/Evitá la persuasión partidaria|neutralidad factual|No fuerces promesas, consignas/);
 assert.doesNotMatch(pc.creator('Guion de video','Material de prueba'),/Página 1/);
});

test('Una sola definición en las rutas de producción y en el HTML autónomo', async()=>{
 const html=read('index.html');
 assert.ok(html.includes(editorialPronoia.toString()),'Actualizar la copia autónoma: node scripts/generar-fuentes-incrustadas.mjs');
 const policy=editorialPronoia();
 const standalone=vm.runInNewContext(html.match(/\/\/ CREATOR_CORE_START([\s\S]*?)\/\/ CREATOR_CORE_END/)[1]+'\ncreatorPrompt');
 for(const [format,rule] of Object.entries(policy.formats)){
  const core=pc.creator(format,'Material'),own=standalone(format,'Material');
  assert.equal(own,core,format+': el HTML autónomo arma la misma consulta');
  assert.ok(core.includes(policy.common)&&core.includes(rule));
  for(const other of Object.values(policy.formats).filter(r=>r!==rule))assert.ok(!core.includes(other));
 }
 const analysis=pc.packet('Analizá la coyuntura.',[],[]);
 assert.ok(analysis.includes(editorialPronoia(true).common));
 assert.doesNotMatch(analysis,/## Quién escribe|## Cómo suena|Piezas del equipo/);
 const activity=pc.activity('Actividad prevista en Tolhuin');
 assert.match(activity.question,/Hasta 450 palabras/);
 assert.doesNotMatch(activity.question+read('worker/activities.mjs'),/30\s*(?:a|[-–])\s*45\s*(?:s\b|segundos)/i);
});

test('Manual exportable y consulta abreviada opcional: una sola definición, completa por defecto',()=>{
 const box=load(),manual=box.window.pronoiaManual,policy=editorialPronoia();
 assert.ok(manual&&typeof manual.abbreviate==='function');
 // El manual contiene, en orden, todos los apartados que viajan en las consultas, y el documento del repositorio es su copia.
 const parts=[policy.common,...Object.values(policy.formats),policy.activity,policy.referenceBlock(Object.keys(policy.formats)),editorialPronoia(true).common];
 let last=-1;
 for(const part of parts){const i=manual.text.indexOf(part);assert.ok(i>last,part.split('\n')[0]);last=i;}
 assert.ok(read('docs/modelo-editorial-v2.md').replaceAll('\r\n','\n').includes(manual.text),'Actualizar docs/modelo-editorial-v2.md');
 // Completa por defecto; la abreviada reemplaza solo los apartados y conserva pedido y contexto.
 const creator=pc.creator('Gacetilla de prensa','Presentamos un proyecto.');
 const short=manual.abbreviate(creator);
 assert.ok(short.length<creator.length/3,'la abreviada es breve');
 assert.match(short,/PEDIDO\nPresentamos un proyecto\.$/);
 assert.match(short,/MANUAL EDITORIAL: aplicá el Manual editorial de PRONOIA v2[^\n]*Quién escribe[^\n]*Gacetilla de prensa[^\n]*Piezas del equipo: gacetilla de prensa/);
 const act=pc.activity('Visité la Escuela 2 de Río Grande para hablar de alfabetización.');
 const shortFiche=manual.abbreviate(act.question+'\n\n'+act.referenceText);
 assert.match(shortFiche,/^Necesito una ficha de dos páginas/);
 assert.match(shortFiche,/Visité la Escuela 2 de Río Grande/);
 assert.match(shortFiche,/CONOCIMIENTO DE BASE DE PRONOIA/);
 const research=pc.packet('¿Cómo evolucionó el empleo en Río Grande?',[],[]);
 assert.match(manual.abbreviate(research),/^PREGUNTA\n¿Cómo evolucionó el empleo en Río Grande\?/);
 assert.equal(manual.abbreviate('PREGUNTA\nHola'),'PREGUNTA\nHola');
});

test('Piezas del equipo: por formato, completas, antes del pedido y fuera del análisis',()=>{
 const box=load(),policy=editorialPronoia(),manual=box.window.pronoiaManual;
 for(const format of Object.keys(policy.formats)){
  const prompt=pc.creator(format,'Pedido único');
  const block=policy.referenceBlock([format]);
  assert.ok(prompt.includes(block));
  assert.equal(prompt.split('## Piezas del equipo').length-1,1);
  assert.ok(prompt.indexOf(block)<prompt.indexOf('\nPEDIDO\n'));
  assert.ok(policy.examples(format).length>=2,format);
  for(const other of Object.keys(policy.formats).filter(x=>x!==format))for(const piece of policy.examples(other))assert.ok(!prompt.includes(piece.text),other);
 }
 const act=pc.activity('Reunión prevista');
 assert.ok(act.question.includes(policy.referenceBlock(['Guion de video','Publicación para redes'],{limit:3})));
 assert.doesNotMatch(pc.packet('Consulta de prueba',[],[]),/Piezas del equipo/);
 assert.equal(policy.referenceBlock(['desconocido']),policy.referenceBlock(['Libre']));
 // La exclusión sirve para evaluar sin que la pieza de comparación viaje como modelo.
 assert.ok(!policy.referenceBlock(['Guion de video'],{exclude:['SP-1725']}).includes('(SP-1725)'));
});

test('Las piezas son extractos literales del corpus aportado, sin material inventado',()=>{
 // Se normalizan solo las marcas de formato de WhatsApp y Markdown (asteriscos, numerales, viñetas vacías).
 const plain=s=>s.replace(/<video omitido> /g,'').replace(/[*#>]/g,'').replace(/^\s*-\s*$/gm,'').split('\n').map(l=>l.trim()).filter(Boolean).join('\n');
 const corpus=plain(read('docs/editorial/corpus-editorial-unificado.txt'));
 const policy=editorialPronoia(),ids=new Set();
 for(const piece of policy.pieces){
  assert.ok(/^(SP|NG)-\d{4}$/.test(piece.id)&&read('docs/editorial/corpus-editorial-unificado.txt').includes('## '+piece.id+' · '),piece.id);
  assert.ok(!ids.has(piece.id),piece.id);ids.add(piece.id);
  assert.ok(Object.hasOwn(policy.formats,piece.format),piece.id);
  for(const paragraph of piece.text.split(/\n\n/))assert.ok(corpus.includes(plain(paragraph)),piece.id+' no literal: '+paragraph.slice(0,60));
 }
 // Las piezas de procedencia dudosa del corpus no se usan como modelo.
 const dudosos=read('docs/editorial/corpus-editorial-unificado.txt').split(/\r?\nDUDOSOS\r?\n/)[1];
 for(const piece of policy.pieces)assert.ok(!dudosos.includes('## '+piece.id+' · '),piece.id+' es dudoso');
});

test('La consulta experimental conserva las piezas del formato y los datos elegidos al copiar',()=>{
 const policy=editorialPronoia();
 for(const format of Object.keys(policy.formats)){
  const request='Pedido de prueba',source='Material elegido por el usuario';
  const packet=policy.experimental([format],request,[source]);
  assert.ok(packet.endsWith(request));
  assert.ok(packet.includes(source));
  assert.ok(packet.includes(policy.examples(format,1)[0].text));
  assert.ok(!packet.includes(policy.common));
  assert.equal(load().window.pronoiaManual.abbreviate(packet),packet);
 }
});
