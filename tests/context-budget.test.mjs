import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {editorialPronoia} from '../worker/documental/editorial.mjs';
import {contextScript,renderContextBudget} from '../worker/context-budget.mjs';
import {serve} from '../worker/serve.mjs';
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
 // El Creador conserva el material literal y no suma documentos por su cuenta.
 assert.ok(prompt.includes(original));
 assert.ok(!prompt.includes('BBBB'));
 const policy=editorialPronoia();
 assert.ok(prompt.replace(policy.common,'').replace(policy.formats.Libre,'').replace(policy.referenceBlock(['Libre']),'').length<original.length+2000);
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
 assert.ok(box.creatorPrompt('Libre',text,['Documento']).includes(text));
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
