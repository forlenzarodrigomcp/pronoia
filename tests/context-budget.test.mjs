import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {contextScript,renderContextBudget} from '../worker/context-budget.mjs';
import {serve} from '../worker/serve.mjs';
import {institutionalContext} from '../worker/documental/institutional-context.mjs';
function sandbox(overrides={}){
 const fake=[
  {page:{id:'legislativo'},body:'biblioteca completa'},
  {page:{id:'gestion-nacional'},body:'biblioteca completa'},
  {page:{id:'trabajo'},body:'x'.repeat(60000)},
  {page:{id:'trabajo'},body:'dato individual',referenceText:'Dato con fuente y período'},
  {page:{id:'geolocalizacion'},kind:'zone',body:'zona',referenceText:'Zona de referencia'}
 ];
 const box={
  getAssistantCorpus:()=>fake,
  searchAssistantSources:(q,l,o,include)=>box.getAssistantCorpus().filter(include),
  rankResearch:(q,items,l)=>items.slice(0,l),
  researchReference:r=>r.referenceText,
  prepareResearchPacket:()=>{},
  creatorPrompt:(format,material,context)=>[material,...context].join('\n'),
  researchTerms:()=>[],packet:{value:''},...overrides
 };
 vm.createContext(box);vm.runInContext(contextScript,box);return box;
}
test('Contexto: excluye contenedores duplicados y bloques grandes, mantiene fichas individuales',()=>{
 const box=sandbox();
 assert.equal(box.getAssistantCorpus().length,2);
 assert.equal(box.searchAssistantSources('Consulta económica',8).length,1);
 assert.equal(box.searchAssistantSources('Mapa de la provincia',8).length,2);
});
test('Contexto: presupuesto de evidencia completa, deduplicación y preservación de material',()=>{
 const box=sandbox();
 const records=[{s:'A'.repeat(63000)},{s:'B'.repeat(2000)},{s:'B'.repeat(2000)},{s:'C'.repeat(2000)},{s:'D'.repeat(2000)}];
 const selected=box.pronoiaCompactEvidence(records,'Consulta sencilla',r=>r.s);
 assert.equal(selected.length,2);
 assert.equal(selected[0].s.length,2000);
 assert.equal(box.researchReference({referenceText:'Dato\nFuente: A\nFuente: A'}),'Dato\nFuente: A');
 const original='material del usuario '+ 'm'.repeat(16000);
 const prompt=box.creatorPrompt('Libre',original,records.map(r=>r.s));
 assert.ok(prompt.startsWith(original));
 assert.ok(prompt.length<original.length+6000);
});
test('Contexto: script estático válido y CSP exacta',async()=>{
 const html=renderContextBudget('<html><body></body></html>');
 assert.ok(html.includes('<script>'+contextScript+'</script>'));
 const response=await serve(new Request('https://example.invalid/'),{},html);
 assert.ok(response.headers.get('Content-Security-Policy').includes("'sha256-"+createHash('sha256').update(contextScript).digest('base64')+"'"));
 assert.match(response.headers.get('Content-Security-Policy'),/connect-src 'none'/);
 assert.doesNotMatch(contextScript,/\bfetch\s*\(|__name\s*\(/);
});

test('Contexto: combina fuentes estructuradas y estadísticas sin coincidencias genéricas',()=>{
 const box=sandbox();
 const local={page:{id:'trabajo'},title:'Trabajo provincial',label:'Empleo y actividad económica',body:'Indicador laboral publicado',referenceText:'Dato laboral · fuente y período'};
 const other={title:'Biblioteca normativa',label:'Salud escolar',body:'Normativa de vacunación',referenceText:'Ficha sobre vacunas'};
 const economic={title:'Datos nacionales',label:'Comercio y empresas',body:'Actividad económica y comercio',referenceText:'Dato de comercio nacional'};
 box.getAssistantCorpus=()=>[local];
 box.registeredResearch=()=>[other,economic];
 box.assistantSources=new Map();
 box.researchTerms=()=>['actividad','economica','laboral','provincia'];
 const result=box.searchAssistantSources('Actividad económica y laboral provincial',8);
 assert.equal(result.length,2);
 assert.ok(result.includes(local));
 assert.ok(result.includes(economic));
 assert.ok(!result.includes(other));
});

test('Contexto: no elimina filas de datos repetidas ni modifica material del usuario',()=>{
 const box=sandbox();
 const ref='Indicador | Cantidad\nA | 0\nA | 0\nFuente: A\nFuente: A';
 assert.equal(box.researchReference({referenceText:ref}),'Indicador | Cantidad\nA | 0\nA | 0\nFuente: A');
 const text='Texto literal\nFUENTE 1\nNo modificar\n'+'X'.repeat(24000);
 assert.ok(box.creatorPrompt('Libre',text,['Documento']).startsWith(text));
});
test('Contexto: no confunde reunión de trabajo con mesa electoral',()=>{
 const box=sandbox();
 const doc={page:{id:'trabajo'},title:'Trabajo',label:'Empleo',body:'Datos laborales',referenceText:'Serie de empleo'};
 const geo={page:{id:'geolocalizacion'},kind:'zone',body:'Ubicación de mesas de votación',referenceText:'Mesa electoral'};
 box.getAssistantCorpus=()=>[doc,geo];
 assert.equal(box.searchAssistantSources('mesa de trabajo sobre empleo',8).length,1);
 assert.equal(box.searchAssistantSources('mesas electorales',8).length,2);
});
test('Contexto: presupuestos por intención y protección frente a duplicados masivos',()=>{
 const box=sandbox();
 const entries=Array.from({length:24},(_,i)=>('Ficha '+i+'\n'+'A'.repeat(1950)));
 for(const [q,max] of [['consulta simple',6000],['cómo evolucionó el empleo',12000],['investigación profunda',25000]]){
  const chosen=box.pronoiaCompactEvidence(entries,q,x=>x);
  assert.ok(chosen.length>0);
  assert.ok(chosen.reduce((sum,x)=>sum+x.length+40,0)<=max);
 }
 assert.equal(box.pronoiaCompactEvidence(Array(30).fill(entries[0]),'consulta',x=>x).length,1);
});

test('Contexto v3: evita contaminación electoral y coincidencias territoriales sin tema',()=>{
 const box=sandbox();
 const economy={page:{id:'trabajo'},title:'Trabajo',label:'Mercado laboral',body:'Empleo privado y cuentapropistas, 2026',referenceText:'Indicador laboral · 2026 · INDEC'};
 const electoral={page:{id:'geografia-electoral'},title:'Geografía electoral',label:'Río Grande',body:'Empleo de datos electorales, votos y mesas',referenceText:'Tabla electoral'};
 const survey={page:{id:'encuestas'},title:'Opinión pública',label:'Encuesta de Río Grande',body:'Economía y empleo',referenceText:'Encuesta'};
 const generic={page:{id:'territorio'},title:'Territorio',label:'Río Grande',body:'Localización de la ciudad',referenceText:'Ubicación'};
 box.getAssistantCorpus=()=>[economy,electoral,survey,generic];
 box.registeredResearch=()=>[];
 box.assistantSources=new Map();
 const r=box.searchAssistantSources('Situación económica y empleo en Río Grande');
 assert.deepEqual(Array.from(r,x=>x.label),['Mercado laboral']);
 assert.equal(box.searchAssistantSources('ornitorrincos cuánticos').length,0);
});
test('Contexto v3: conserva filas repetidas y no altera selección explícita',()=>{
 const box=sandbox();
 const r={referenceText:'Categoría A\n0 | 0\n0 | 0\nFuente: A\nFuente: A'};
 assert.equal(box.researchReference(r),'Categoría A\n0 | 0\n0 | 0\nFuente: A');
 box.mapResearchContext=r;
 assert.equal(box.researchReference(r),r.referenceText);
});
test('Contexto v3: conserva material íntegro y permite documentos completos en consultas complejas',()=>{
 const box=sandbox(),r={s:'x'.repeat(5500)};
 assert.equal(box.pronoiaCompactEvidence([r],'Consulta breve',r=>r.s).length,0);
 assert.equal(box.pronoiaCompactEvidence([r],'Comparación histórica',r=>r.s).length,1);
});

test('Contexto v3: edición textual no añade documentos y conserva material literal y criterio activo',()=>{
 const box=sandbox();
 box.assistantSources=new Map([['conocimiento-pronoia',{search:()=>[
  {recordId:'e01',label:'Edición mínima',body:'Criterio editado por usuario'},
  {recordId:'e04',label:'Gacetilla informativa',body:'Regla de prensa'},
  {recordId:'e11',label:'Copy breve',body:'Regla de redes'}
 ]}]]);
 const material='Corregí este texto sin cambiar nombres.\nFUENTE 1\nContenido literal.';
 const prompt=box.creatorPrompt('Libre',material,['Dato documental innecesario']);
 assert.ok(prompt.includes(material));
 assert.match(prompt,/Criterio editado por usuario/);
 assert.doesNotMatch(prompt,/Dato documental innecesario|Regla de prensa|Regla de redes/);
 assert.ok(prompt.length<1500);
 const enriched=box.creatorPrompt('Gacetilla de prensa','Corregí y verificá los datos de este texto.',['Fuente relevante']);
 assert.match(enriched,/Fuente relevante/);
 assert.match(enriched,/Regla de prensa/);
 assert.doesNotMatch(enriched,/Regla de redes/);
});

test('Contexto: identifica el objeto de un precio y no lo confunde con indicadores generales',()=>{
 const box=sandbox();
 const petroleum={page:{id:'hidrocarburos'},label:'Precio del petróleo',title:'Hidrocarburos',body:'Precio del petróleo y evolución del barril',referenceText:'Precio del petróleo · fuente'};
 const gas={page:{id:'hidrocarburos'},label:'Precio del gas',title:'Hidrocarburos',body:'Precio del gas y producción',referenceText:'Precio del gas · fuente'};
 const other={page:{id:'indicadores'},label:'IPC',title:'Indicadores',body:'Inflación y precios generales',referenceText:'IPC'};
 box.getAssistantCorpus=()=>[petroleum,gas,other];
 box.registeredResearch=()=>[];
 box.assistantSources=new Map();
 for(const q of [
  '¿Cuánto sale comprar una tonelada de asterionita en Ushuaia?',
  '¿Cuánto se paga por el vibranio en Río Grande?',
  '¿A cuánto se vende la unobtanita en Tolhuin?',
  'Precio promedio de la ficticia sustancia de prueba en Ushuaia',
  '¿Cuál es el precio promedio por litro de criostalina azul en Tolhuin?',
  '¿Cuál es la cotización mayorista por tonelada de sustancia ficticia?'
 ])assert.equal(box.searchAssistantSources(q).length,0,q);
 assert.ok(box.searchAssistantSources('Precio promedio por litro de petróleo').includes(petroleum));
 const hits=box.searchAssistantSources('Precio del petróleo');
 assert.ok(hits.includes(petroleum));
 assert.ok(!hits.includes(gas));
 assert.ok(!hits.includes(other));
 assert.ok(box.searchAssistantSources('Inflación y precios generales').includes(other));
});

test('Contexto: resoluciones generales y conjuntas preservan identidad del instrumento',()=>{
 const box=sandbox();
 const courier={sourceId:'gestion-nacional',recordId:'courier',label:'Courier: exportaciones',body:'Eliminación de tope de valor para exportaciones',instrumentText:'Resolución General 5883/2026',referenceText:'Resolución General 5883/2026'};
 const simple={sourceId:'gestion-nacional',recordId:'simple',label:'Exporta Simple',body:'Eliminación de tope de valor para exportaciones',instrumentText:'Resolución General Conjunta 5846/2026',referenceText:'Resolución General Conjunta 5846/2026'};
 box.getAssistantCorpus=()=>[];
 box.registeredResearch=()=>[];
 box.assistantSources=new Map([['gestion-nacional',{enumerate:()=>[courier,simple]}]]);
 assert.deepEqual(Array.from(box.searchAssistantSources('Resolución General 5883/2026'),x=>x.recordId),['courier']);
 assert.deepEqual(Array.from(box.searchAssistantSources('Resolución General Conjunta 5846/2026'),x=>x.recordId),['simple']);
 assert.equal(box.searchAssistantSources('Resolución General 5883/2025').length,0);
});

test('Contexto: identifica memorias anuales solicitadas sin añadir otros años o indicadores',()=>{
 const box=sandbox();
 const memories=[2023,2024,2025].map(y=>({sourceId:'gestion-nacional',recordId:'memoria-'+y,documentDate:y+'-12-31',documentKind:'documento',label:'Memoria detallada del estado de la Nación '+y,body:'Memoria anual de gestión',referenceText:'Memoria anual '+y}));
 const ipc={sourceId:'gestion-nacional',recordId:'ipc-2025',documentDate:'2025-12-31',label:'IPC',body:'Indicadores de 2023 y 2024',referenceText:'IPC nacional'};
 box.getAssistantCorpus=()=>[];box.registeredResearch=()=>[];
 box.assistantSources=new Map([['gestion-nacional',{enumerate:()=>[...memories,ipc]}]]);
 assert.deepEqual(Array.from(box.searchAssistantSources('Memoria detallada del estado de la Nación de 2024'),x=>x.recordId),['memoria-2024']);
 assert.deepEqual(Array.from(box.searchAssistantSources('Compará las memorias detalladas del estado de la Nación de 2023 y 2024'),x=>x.recordId).sort(),['memoria-2023','memoria-2024']);
 assert.deepEqual(Array.from(box.searchAssistantSources('Compará las memorias detalladas de la Nación de 2023 y 2024'),x=>x.recordId).sort(),['memoria-2023','memoria-2024']);
});


// Contrato condensado del Creador (con biblioteca): una sola vez en textos nuevos; las ediciones no agregan atribuciones.
const creatorContract=/Uso institucional \(La Libertad Avanza, Tierra del Fuego\): distinguí lo que hizo la gestión nacional, el protagonista \(solo lo que figura en el material\) y otros gobiernos, con organismo y fecha\. No presentes medidas de terceros como propias ni adaptes el mensaje a perfiles u opiniones de personas\./g;
test('Atribución institucional: editor con y sin biblioteca conserva el contrato una sola vez',()=>{
 const box=sandbox();
 const original='Corregí esta frase sin cambiar el sentido.';
 const count=text=>text.split(institutionalContext).length-1;
 // Sin biblioteca se conserva el armado anterior.
 assert.equal(count(box.creatorPrompt('Libre',original,[])),1);
 box.assistantSources=new Map([['conocimiento-pronoia',{search:()=>[]}]]);
 const edit=box.creatorPrompt('Libre',original,[]);
 assert.ok(edit.includes(original));
 assert.match(edit,/no agregues hechos, atribuciones ni declaraciones/);
 assert.equal(count(edit),0);
 const fresh=box.creatorPrompt('Publicación para redes','Escribí un copy sobre la temporada de invierno.',[]);
 assert.equal(fresh.match(creatorContract).length,1);
 assert.equal(count(fresh),0);
 assert.equal(box.creatorPrompt('Libre','   ',[]),'');
});

// Contrato institucional condensado del Asistente: mismos principios, una sola vez.
const assistantContract=/Uso institucional \(La Libertad Avanza, Tierra del Fuego\): distinguí lo que hizo la gestión nacional, el dirigente o su bloque y otros gobiernos, con organismo, fecha y estado \(anuncio, vigente o con resultados\)\. No presentes medidas de terceros como propias, no elijas evidencia por afinidad política ni adaptes mensajes a perfiles de personas\./g;
test('Atribución institucional: investigación sin coincidencias mantiene límites y contrato una sola vez',()=>{
 const nodes=new Map(),byId=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const box=sandbox({
  researchMatches:[],preparedQuestion:'Consulta sin fuente local',researchPacketSnapshot:'',
  byId,findResearch(){box.packet.value='PREGUNTA\n'+box.preparedQuestion+'\n\nSin evidencia local recuperada.';}
 });
 box.findResearch();
 assert.match(box.packet.value,/PRONOIA no tiene antecedentes para esta pregunta\. Respondé con fuentes oficiales citadas o indicá que no hay información disponible\./);
 assert.match(box.packet.value,/buscá la versión más reciente en fuentes oficiales/);
 assert.equal(box.packet.value.match(assistantContract).length,1);
 assert.equal(box.packet.value.includes(institutionalContext),false);
 assert.equal(box.researchPacketSnapshot,box.packet.value);
 byId('research-find').onclick();
 assert.equal(box.packet.value.match(assistantContract).length,1);
});

test('Atribución institucional: investigación y actividad no duplican instrucciones ni inventan fuentes',()=>{
 const item={sourceId:'actividades-locales',label:'Ficha de dos páginas',referenceText:'Relato aportado por el usuario'};
 const nodes=new Map(),byId=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)};
 const box=sandbox({
  researchMatches:[item],researchSelected:new Set([item]),resolveAssistantItem:r=>r,
  mapResearchContext:item,preparedQuestion:'Consulta de actividad. '+institutionalContext,
  researchPacketSnapshot:'',assistantSources:new Map(),byId
 });
 // Actividades conserva su armado y su contrato sin cambios.
 box.prepareResearchPacket();
 assert.equal(box.packet.value.split(institutionalContext).length-1,1);
 assert.ok(box.packet.value.includes(item.referenceText));
 assert.equal(assistantContract.test(box.packet.value),false);assistantContract.lastIndex=0;
 box.mapResearchContext=null;
 box.preparedQuestion='¿Qué antecedentes documentados existen?';
 box.prepareResearchPacket();
 assert.equal(box.packet.value.match(assistantContract).length,1);
 assert.ok(box.packet.value.includes('FUENTE 1\nRelato aportado por el usuario'));
 box.researchSelected.clear();
 box.prepareResearchPacket();
 assert.equal(box.packet.value,'');
});

test('Intención documental: distingue medidas, discursos solicitados y exclusiones explícitas',()=>{
 const box=sandbox();
 const measure={sourceId:'gestion-nacional',recordId:'m',documentKind:'medida',documentTopics:['Educación','Alfabetización'],scopeLabel:'nacional',label:'Programa nacional de alfabetización',body:'Medida nacional aprobada de alfabetización y educación.',referenceText:'Programa nacional de alfabetización'};
 const speech={sourceId:'gestion-nacional',recordId:'d',documentKind:'discurso',documentTopics:['Educación','Alfabetización'],scopeLabel:'nacional',label:'Discurso sobre alfabetización',body:'Discurso y declaraciones sobre el programa nacional de alfabetización.',referenceText:'Discurso sobre alfabetización'};
 box.getAssistantCorpus=()=>[];box.registeredResearch=()=>[];
 box.assistantSources=new Map([['gestion-nacional',{enumerate:()=>[measure,speech]}]]);
 const ids=(q,mode='research')=>Array.from(box.searchAssistantSources(q,8,null,()=>true,()=>true,mode),x=>x.recordId);
 const actual=ids('Medidas y programas nacionales de alfabetización');
 assert.ok(actual.includes('m'));
 assert.ok(!actual.includes('d'));
 assert.ok(ids('Discurso sobre alfabetización').includes('d'));
 assert.ok(!ids('Programa nacional de alfabetización sin discursos').includes('d'));
 assert.ok(!ids('Alfabetización','activity').includes('d'));
 assert.ok(ids('Discurso sobre alfabetización','activity').includes('d'));
});

test('Integración editorial: transformaciones literales no incorporan evidencia ajena',()=>{
 const box=sandbox();
 box.assistantSources=new Map([['conocimiento-pronoia',{search:()=>[]}]]);
 const cases=[
  'Corregí sin agregar información: Se realizó una reunion tecnica sobre el expediente.',
  'Resumí este comunicado en dos oraciones: Se revisó un expediente. No se tomó una decisión.',
  'Corregí esta frase sin cambiar las cifras: Se atendieron 20 solicitudes, de las cuales 5 siguen pendientes.',
  'Pasá a un lenguaje claro: El proyecto fue presentado y su sanción no está acreditada.',
  'Prepará una síntesis informativa de la siguiente actividad: Se realizó una reunión de trabajo. No se informaron asistentes.',
  'Corregí: El equipo verificó los datos.'
 ];
 for(const material of cases){
  const prompt=box.creatorPrompt('Libre',material,['EVIDENCIA AJENA']);
  assert.ok(prompt.includes(material),material);
  assert.ok(!prompt.includes('EVIDENCIA AJENA'),material);
 }
 const enrichment='Corregí y verificá el nombre del instrumento: Decreto 695/2024.';
 assert.ok(box.creatorPrompt('Libre',enrichment,['EVIDENCIA PERTINENTE']).includes('EVIDENCIA PERTINENTE'));
});

test('Identidad normativa: calificadores de incertidumbre no habilitan coincidencias temáticas',()=>{
 const box=sandbox();
 const measure={sourceId:'gestion-nacional',recordId:'alfabetizacion',documentKind:'medida',documentTopics:['Educación','Alfabetización'],label:'Programa nacional de alfabetización',instrumentText:'Decreto 579/2024',body:'Programa nacional de alfabetización.',referenceText:'Decreto 579/2024'};
 box.getAssistantCorpus=()=>[];box.registeredResearch=()=>[];
 box.assistantSources=new Map([['gestion-nacional',{enumerate:()=>[measure]}]]);
 for(const q of ['Resolución ficticia 999999/1872 sobre alfabetización','Decreto hipotético 999999/1872 sobre alfabetización','Decreto supuesto 999999/1872 sobre alfabetización','Decreto inexistente 999999/1872 sobre alfabetización']){
  assert.equal(box.searchAssistantSources(q).length,0,q);
 }
 assert.deepEqual(Array.from(box.searchAssistantSources('Decreto 579/2024'),x=>x.recordId),['alfabetizacion']);
});

test('Contexto: plan portuario específico y comparación explícita con intervención',()=>{
 const box=sandbox();
 box.getAssistantCorpus=()=>[];box.registeredResearch=()=>[];
 const items=[
  {sourceId:'gestion-nacional',recordId:'puerto-ushuaia',documentKind:'medida',scopeLabel:'tdf',documentTopics:['Infraestructura','Transporte'],label:'Puerto de Ushuaia: intervención administrativa nacional',body:'Resolución 4/2026 dispuso la intervención administrativa en materia de infraestructura portuaria del Puerto de Ushuaia.',referenceText:'Resolución 4/2026: intervención del Puerto de Ushuaia'},
  {sourceId:'gestion-nacional',recordId:'puerto-plan',documentKind:'medida',scopeLabel:'tdf',documentTopics:['Infraestructura','Transporte'],label:'Plan de obras del Puerto de Ushuaia',body:'Resolución 69/2026 aprobó el plan de obras del Puerto de Ushuaia.',referenceText:'Resolución 69/2026: plan de obras del Puerto de Ushuaia'}
 ];
 box.assistantSources=new Map([['gestion-nacional',{enumerate:()=>items}]]);
 const ids=q=>Array.from(box.searchAssistantSources(q),x=>x.recordId).sort();
 assert.deepEqual(ids('¿El plan de obras del puerto acredita obras terminadas?'),['puerto-plan']);
 assert.deepEqual(ids('Poné lado a lado la intervención y el plan de obras del Puerto de Ushuaia. ¿Qué informa cada ficha?'),['puerto-plan','puerto-ushuaia']);
});
