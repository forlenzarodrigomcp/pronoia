import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {contextScript,renderContextBudget} from '../worker/context-budget.mjs';
import {serve} from '../worker/serve.mjs';
function sandbox(){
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
  researchTerms:()=>[],packet:{value:''}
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
