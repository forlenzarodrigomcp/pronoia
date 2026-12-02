import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {editorialV12} from '../worker/documental/editorial.mjs';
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
 assert.match(p,/^PREGUNTA\n¿Cómo está la educación en la provincia\?\n\nCÓMO RESPONDER\n/);
 assert.match(p,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nEducación\nMatrícula/);
 assert.doesNotMatch(p,/Detalle micro|ANTECEDENTES ESPECÍFICOS/);
 assert.ok(p.replace(editorialV12(true).common,'').length<3500,'Consulta extensa: '+p.length);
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

test('Actividades: consigna breve, panorama del tema y del lugar, relato literal',()=>{
 const description='Mañana visito una escuela de Tolhuin con el equipo directivo para hablar de alfabetización. Algunos padres dicen que nadie los escucha.';
 const r=pc.activity(description,[]);
 assert.match(r.question,/ficha de dos páginas/);
 assert.match(r.question,/PÁGINA 1 · INFORMACIÓN[\s\S]*PÁGINA 2 · COMUNICACIÓN/);
 assert.match(r.question,/45–60 segundos y 105–140 palabras, preferentemente 110–130/);
 assert.match(r.question,/Borrador para publicar después de la actividad/);
 assert.match(r.question,/Si no consta que el dirigente participó, no digas que estuvo/);
 assert.ok(r.question.replace(editorialV12().activity,'').replace(editorialV12().formats['Guion de video'],'').replace(editorialV12().formats['Publicación para redes'],'').length<1500,'Consigna extensa: '+r.question.length);
 assert.ok(r.referenceText.includes(description));
 assert.deepEqual(Array.from(r.context.cards,c=>c.label),['Educación','Tolhuin · contexto local']);
 assert.match(r.referenceText,/percepciones, no hechos comprobados/);
 assert.doesNotMatch(r.referenceText,/ANTECEDENTES ESPECÍFICOS/);
 assert.match(pc.activity(description,['Ficha elegida']).referenceText,/ANTECEDENTES ESPECÍFICOS ELEGIDOS POR EL USUARIO\nFicha elegida$/);
 assert.match(pc.activity('Reunión de trabajo con el equipo para organizar la semana.').referenceText,/PRONOIA no tiene un panorama cargado/);
});

test('Creador: redactar no es investigar; el contexto solo se suma a pedido',()=>{
 const material='Corregí: En el día de hoy se procedió a realizar la apertura del centro, dijo Juan Pérez.';
 const plain=pc.creator('Libre',material);
 assert.ok(plain.includes(material));
 assert.doesNotMatch(plain,/CONTEXTO DE PRONOIA|Matrícula|Censo/);
 assert.match(plain,/cambiá solo lo indispensable/);
 assert.ok(plain.replace(editorialV12().common,'').replace(editorialV12().formats.Libre,'').length<2000,'Consigna extensa: '+plain.length);
 const base=pc.context('Gacetilla sobre el empleo industrial');
 const enriched=pc.creator('Gacetilla de prensa','Gacetilla sobre el empleo industrial',base,[]);
 assert.match(enriched,/CONTEXTO DE PRONOIA \(opcional: usá un dato solo si mejora el texto/);
 assert.match(enriched,/Industria y régimen de la Ley 19\.640/);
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

test('Editorial: Actividades usa para guion y copy exactamente la definición del Creador de contenido',()=>{
 const lineOf=(text,prefix)=>text.split('\n').find(l=>l.replace(/^- /,'').startsWith(prefix))?.replace(/^- /,'');
 const act=pc.activity('Recorrí con la directora la Escuela 40 de Margen Sur por la calefacción.');
 const all=act.question+'\n'+act.referenceText;
 for(const [format,prefix] of [['Guion de video','Guion de video:'],['Publicación para redes','Publicación para redes:']]){
  const creator=pc.creator(format,'Material de prueba');
  const def=lineOf(creator,prefix);
  assert.ok(def&&def.length>60,format);
  assert.equal(lineOf(act.question,prefix),def,format);
  assert.equal(all.split(def).length-1,1,format+' una sola vez');
 }
 // Voz y fidelidad: la misma línea en ambas herramientas, una sola vez cada una.
 const creator=pc.creator('Guion de video','Material de prueba');
 const voice=lineOf(creator,'Escribí en español rioplatense');
 assert.ok(voice);assert.equal(all.split(voice).length-1,1);
 const fidelity='Conservá hechos, nombres, cargos, cifras y citas del material; no inventes datos, declaraciones ni compromisos.';
 assert.ok(creator.includes(fidelity));assert.equal(all.split(fidelity).length-1,1);
 // Sin restos de la redacción anterior ni extensiones contradictorias.
 assert.doesNotMatch(all,/cierre constructivo|dos a cuatro líneas|claro y natural, sin portada/);
 // Fuentes y períodos en la página informativa; la comunicación no lleva citas, pero conserva la exactitud.
 assert.match(act.question,/PÁGINA 2 · COMUNICACIÓN[\s\S]*Las fuentes y los períodos de los datos van en la página 1; en el guion y en el copy los datos se dicen sin citas ni referencias, con la misma exactitud\./);
 assert.doesNotMatch(pc.creator('Guion de video','Material de prueba'),/van en la página 1/);
});

test('Modelo v1.2 en las rutas de producción y en el HTML autónomo', async()=>{
 const {editorialV12}=await import('../worker/documental/editorial.mjs');
 const html=read('index.html');
 assert.ok(html.includes(editorialV12.toString()),'Actualizar la copia autónoma del modelo');
 const policy=editorialV12();
 const standalone=vm.runInNewContext(html.match(/\/\/ CREATOR_CORE_START([\s\S]*?)\/\/ CREATOR_CORE_END/)[1]+'\ncreatorPrompt');
 for(const [format,rule] of Object.entries(policy.formats)){
  for(const prompt of [pc.creator(format,'Material'),standalone(format,'Material')]){
   assert.ok(prompt.includes(policy.common));
   assert.ok(prompt.includes(rule));
   for(const other of Object.values(policy.formats).filter(r=>r!==rule))assert.ok(!prompt.includes(other));
  }
 }
 const analysis=pc.packet('Analizá la coyuntura.',[],[]);
 assert.ok(analysis.includes(editorialV12(true).common));
 assert.match(analysis,/neutralidad factual/);
 assert.doesNotMatch(analysis,/105–140|200–300|1–4 líneas/);
 const activity=pc.activity('Actividad prevista en Tolhuin');
 assert.ok(activity.referenceText.includes(policy.common));
 assert.match(activity.question,/Hasta 420 palabras/);
 assert.match(activity.question,/primera persona solo con participación confirmada/);
 assert.doesNotMatch(activity.question+read('worker/activities.mjs'),/30\s*(?:a|[-–])\s*45\s*(?:s\b|segundos)/i);
});

test('Los doce apartados aprobados llegan completos al producto correspondiente',()=>{
 const manual=read('docs/modelo-editorial-v1.3.md').replaceAll('\r\n','\n');
 const sections=Array.from(manual.matchAll(/^(## \d+\. [\s\S]*?)(?=^## (?:\d+\.|Parámetros))/gm),m=>m[1].trim());
 assert.equal(sections.length,12);
 const assistant=pc.packet('Analizá la coyuntura.',[],[]);
 const activity=pc.activity('Visita prevista');
 const fiche=activity.question+'\n'+activity.referenceText;
 const formats={4:'Guion de video',6:'Gacetilla de prensa',7:'Publicación para redes',8:'Libre'};
 for(const [index,section] of sections.entries()){
  const number=index+1;
  if(formats[number])assert.ok(pc.creator(formats[number],'Pedido').includes(section),section.split('\n')[0]);
  if([4,5,7].includes(number))assert.ok(fiche.includes(section));
  if([4,5,6,7,8].includes(number))assert.ok(!assistant.includes(section));
  else for(const packet of [fiche,pc.creator('Libre','Corregí')])assert.ok(packet.includes(section));
 }
});

test('Manual exportable y consulta abreviada opcional: una sola definición, completa por defecto',()=>{
 const box=load(),manual=box.window.pronoiaManual;
 assert.ok(manual&&typeof manual.abbreviate==='function');
 const doc=read('docs/modelo-editorial-v1.3.md').replaceAll('\r\n','\n');
 const sections=Array.from(doc.matchAll(/^(## \d+\. [\s\S]*?)(?=^## (?:\d+\.|Parámetros))/gm),m=>m[1].trim());
 assert.equal(sections.length,12);
 // El manual que el usuario copia a su IA contiene los doce apartados aprobados, en orden.
 let last=-1;
 for(const section of sections){const i=manual.text.indexOf(section);assert.ok(i>last,section.split('\n')[0]);last=i;}
 // La consulta completa sigue siendo la predeterminada: las funciones de armado no cambian.
 const full=pc.packet('¿Cómo evolucionó el empleo en Río Grande?',[],[]);
 const short=manual.abbreviate(full);
 assert.equal(short,full,'El análisis conserva sus criterios de investigación sin depender del manual de escritura');
 assert.match(short,/^PREGUNTA\n¿Cómo evolucionó el empleo en Río Grande\?/);
 assert.match(short,/Mantené neutralidad factual/);
 for(const section of sections)assert.ok(!short.includes(section),'sin '+section.split('\n')[0]);
 // Ficha de actividad y contenido: conservan pedido, formato breve y contexto; solo se reemplazan apartados.
 const act=pc.activity('Visité la Escuela 2 de Río Grande para hablar de alfabetización.');
 const fiche=act.question+'\n\n'+act.referenceText,shortFiche=manual.abbreviate(fiche);
 assert.match(shortFiche,/PÁGINA 1 · INFORMACIÓN/);assert.match(shortFiche,/Visité la Escuela 2 de Río Grande/);
 assert.match(shortFiche,/apartados 1, 2, 3, 4, 5, 7/);
 const creator=pc.creator('Gacetilla de prensa','Presentamos un proyecto.');
 assert.match(manual.abbreviate(creator),/Presentamos un proyecto\./);
 // Un texto sin apartados del manual queda igual.
 assert.equal(manual.abbreviate('PREGUNTA\nHola'),'PREGUNTA\nHola');
});

test('Referencias formales: por formato, separadas del pedido y del análisis',()=>{
 const box=load(),policy=editorialV12(),manual=box.window.pronoiaManual;
 const standalone=vm.runInNewContext(read('index.html').match(/\/\/ CREATOR_CORE_START([\s\S]*?)\/\/ CREATOR_CORE_END/)[1]+'\ncreatorPrompt');
 for(const format of Object.keys(policy.formats)){
  for(const prompt of [pc.creator(format,'Pedido único'),standalone(format,'Pedido único')]){
   assert.ok(prompt.includes(policy.referenceBlock([format])));
   assert.equal(prompt.split('REFERENCIAS ORIGINALES DE FORMATO').length-1,1);
   assert.ok(prompt.indexOf('REFERENCIAS ORIGINALES DE FORMATO')<prompt.indexOf('PEDIDO Y MATERIAL DEL USUARIO'));
   for(const other of Object.keys(policy.formats).filter(x=>x!==format))for(const example of policy.examples[other])assert.ok(!prompt.includes(example));
   assert.ok(manual.abbreviate(prompt).includes(policy.referenceBlock([format])));
  }
 }
 const act=pc.activity('Reunión prevista');
 assert.ok(act.referenceText.includes(policy.referenceBlock(['Guion de video','Publicación para redes'])));
 assert.ok(manual.abbreviate(act.question+'\n\n'+act.referenceText).includes(policy.referenceBlock(['Guion de video','Publicación para redes'])));
 assert.doesNotMatch(pc.packet('Consulta de prueba',[],[]),/REFERENCIAS ORIGINALES DE FORMATO/);
 assert.equal(policy.referenceBlock(['desconocido']),policy.referenceBlock(['Libre']));
});

test('Las referencias son extractos literales del corpus aportado, sin material inventado',()=>{
 const corpus=read('docs/editorial/corpus-editorial-unificado.txt');
 const policy=editorialV12(),ids=new Set();
 for(const [format,refs] of Object.entries(policy.examples)){
  assert.equal(refs.length,2,format);
  for(const ref of refs){
   const [header,...body]=ref.split('\n');
   const id=header.match(/^(SP|NG)-\d{4}/)?.[0];
   assert.ok(id&&corpus.includes('## '+id+' · '),header);
   assert.ok(!ids.has(id),id);ids.add(id);
   assert.ok(corpus.includes(body.join('\n')),id+' no literal');
  }
 }
});
