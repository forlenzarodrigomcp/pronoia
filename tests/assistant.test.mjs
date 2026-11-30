import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {contextScript} from '../worker/context-budget.mjs';
import {assistant} from '../worker/documental/assistant.mjs';

// Entorno mínimo del Asistente: corpus estático, motor real y contexto esencial simulado.
function box(corpus,essential={cards:[],gaps:[]}){
 const nodes=new Map(),byId=id=>{if(!nodes.has(id))nodes.set(id,{textContent:'',hidden:false});return nodes.get(id);};
 const sandbox={
  window:{pronoiaActivityContext:()=>({context:essential})},
  searchAssistantSources:()=>[],registeredResearch:()=>[],getAssistantCorpus:()=>corpus,rankResearch:(q,items,l)=>items.slice(0,l),researchReference:r=>r.referenceText||r.body,
  researchMatches:[],researchSelected:new Set(),preparedQuestion:'',researchPacketSnapshot:'',mapResearchContext:null,
  resolveAssistantItem:r=>r,assistantSources:new Map(),byId,packet:{value:''},
  creatorPrompt:()=>'',researchTerms:()=>[],
  findResearch(){const q=sandbox.preparedQuestion;sandbox.researchMatches=sandbox.searchAssistantSources(q,8);sandbox.researchSelected=new Set(sandbox.researchMatches);sandbox.prepareResearchPacket();},
  prepareResearchPacket(){}
 };
 vm.createContext(sandbox);vm.runInContext(contextScript,sandbox);return sandbox;
}
const page=id=>({id});
const item=(id,title,label,body)=>({page:page(id),title,label,body});
const corpus=[
 item('encuestas','Opinión pública','Agenda de problemas','Haime: falta de trabajo 57%, bajos salarios 35%. Vox: ingresos 36,6%.'),
 item('encuestas','Opinión pública','Ficha técnica','Haime y Vox Populi: fechas, muestras y modalidad de cada estudio.'),
 item('trabajo','Trabajo','Asistencia educativa — Río Grande','Personas en viviendas particulares que asisten a un establecimiento educativo.'),
 item('indicadores','Indicadores públicos','Puestos asalariados · Planes de Seguridad Social','Puestos registrados por rama, incluida seguridad social.'),
 item('indicadores','Indicadores públicos','Turismo receptivo en Ushuaia','Turismo: llegadas de cruceros y turistas, temporada, turismo internacional.'),
 item('puerta','Puerta Austral','Tolhuin y turismo termal','Termas de Tolhuin y turismo termal.')
];
const sources=v=>v.split(/\n\n(?:---\n\n)?/).filter(x=>/^FUENTE \d+/.test(x));

test('Asistente: pregunta amplia usa el contexto esencial, declara faltantes y no repite el motor',()=>{
 const essential={cards:[{title:'Departamento Río Grande · Censo 2022',body:'Hogares inquilinos: 29,4 %\nFuente: Censo 2022'}],gaps:['alumbrado público']};
 const b=box(corpus,essential);
 b.preparedQuestion='Situación de la vivienda en Río Grande';b.findResearch();
 assert.equal(b.researchMatches[0].sourceId,'contexto-esencial');
 // «viviendas particulares» es el universo censal, no el tema vivienda.
 assert.ok(!b.researchMatches.some(r=>/Asistencia educativa/.test(r.label)));
 assert.match(b.packet.value,/Respondé con una visión general: de 3 a 6 puntos/);
 assert.match(b.packet.value,/PRONOIA no tiene antecedentes propios sobre: alumbrado público/);
 assert.match(b.packet.value,/FUENTE 1\nDepartamento Río Grande · Censo 2022\nHogares inquilinos/);
});

test('Asistente: opinión pública toma la sección de encuestas y prioriza la agenda de problemas',()=>{
 const b=box(corpus);
 b.preparedQuestion='¿Cuál es la principal preocupación de los fueguinos según las encuestas?';b.findResearch();
 assert.deepEqual(Array.from(b.researchMatches,r=>r.label).slice(0,2),['Agenda de problemas','Ficha técnica']);
 assert.match(b.packet.value,/Encuestas: citá encuestadora, fecha y muestra/);
 assert.match(b.packet.value,/Respondé con una visión general/);
 assert.doesNotMatch(b.packet.value,/Datos electorales/);
});

test('Asistente: el complemento respeta la localidad y no fuerza fuentes',()=>{
 const b=box(corpus);
 b.preparedQuestion='¿Cómo está el turismo en Ushuaia?';b.findResearch();
 const labels=Array.from(b.researchMatches,r=>r.label);
 assert.ok(labels.includes('Turismo receptivo en Ushuaia'));
 assert.ok(!labels.includes('Tolhuin y turismo termal'));
 // «Seguridad social» no es el tema seguridad; sin antecedentes pertinentes no se agrega nada.
 b.preparedQuestion='Panorama de la seguridad en Río Grande';b.findResearch();
 assert.equal(b.researchMatches.length,0);
 assert.match(b.packet.value,/PRONOIA no tiene antecedentes para esta pregunta/);
});

test('Asistente: referencias sin enlaces privados y reglas especiales solo cuando aplican',()=>{
 const b=box(corpus);
 b.researchReference=r=>r.referenceText+'\nSección de Pronoia: https://pronoia.example/#normativa';
 const law={sourceId:'normativa',title:'Biblioteca Normativa',label:'Ley provincial 1018',body:'Sistema educativo',referenceText:'Ley provincial 1018 — Sistema educativo'};
 b.researchMatches=[law];b.researchSelected=new Set([law]);b.preparedQuestion='¿Qué dice la Ley 1018?';
 b.prepareResearchPacket();
 assert.doesNotMatch(b.packet.value,/Sección de Pronoia/);
 assert.match(b.packet.value,/Normas y proyectos: distinguí jurisdicción, vigencia y estado legislativo/);
 assert.match(b.packet.value,/Respondé de forma directa/);
 assert.doesNotMatch(b.packet.value,/Datos censales|Encuestas:|Datos electorales/);
 assert.equal(sources(b.packet.value).length,1);
});

test('Asistente: fuera de su búsqueda el motor no cambia (Creador y Actividades)',()=>{
 const b=box(corpus,{cards:[{title:'X',body:'Y'}],gaps:['z']});
 const direct=b.searchAssistantSources('Situación de la vivienda en Río Grande',8);
 assert.ok(!direct.some(r=>r.sourceId==='contexto-esencial'));
 const activity=b.searchAssistantSources('turismo en Ushuaia',6,null,()=>true,()=>true,'activity');
 assert.ok(!activity.some(r=>r.sourceId==='contexto-esencial'));
 assert.doesNotMatch(assistant,/\bfetch\s*\(|__name\s*\(|localStorage/);
});

test('Asistente: nombrar una localidad fueguina no convierte la pregunta en búsqueda de otra jurisdicción',()=>{
 const b=box(corpus,{cards:[{title:'Contexto general',body:'Dato con fuente'}],gaps:['turismo']});
 // El banco legislativo reconoce Ushuaia y Río Grande; eso no debe desactivar el panorama.
 b.assistantSources=new Map([['banco-legislativo',{matchesJurisdiction:q=>/ushuaia|rio grande|corrientes/i.test(q.normalize('NFD').replace(/[̀-ͯ]/g,''))}]]);
 b.preparedQuestion='Panorama del turismo en Ushuaia';b.findResearch();
 assert.ok(b.researchMatches.some(r=>r.sourceId==='contexto-esencial'));
 assert.match(b.packet.value,/PRONOIA no tiene antecedentes propios sobre: turismo/);
 // Otra provincia: decide el motor, sin panorama ni faltantes fueguinos.
 b.preparedQuestion='Panorama del turismo en Corrientes';b.findResearch();
 assert.ok(!b.researchMatches.some(r=>r.sourceId==='contexto-esencial'));
 assert.doesNotMatch(b.packet.value,/PRONOIA no tiene antecedentes propios sobre/);
});
