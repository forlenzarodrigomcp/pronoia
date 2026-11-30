import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {contextScript} from '../worker/context-budget.mjs';
import {contextSelectorSource} from '../worker/activities-context.mjs';

function sandbox(extra={}){
 const box={getAssistantCorpus:()=>[],registeredResearch:()=>[],searchAssistantSources:()=>[],rankResearch:(q,items,l)=>items.slice(0,l),
  researchReference:r=>r.referenceText,prepareResearchPacket:()=>{},creatorPrompt:(f,m)=>m,researchTerms:()=>[],packet:{value:''},window:{},...extra};
 vm.createContext(box);vm.runInContext(contextScript,box);return box;
}
const now=new Date(2026,10,30);

test('Vigencia: la frecuencia de cada serie decide si el último dato está viejo',()=>{
 const fresh=sandbox().window.pronoiaFreshness,stale=(texts,date)=>Array.from(fresh(texts,date));
 const quarterly='Puestos privados registrados · Tierra del Fuego\n3°T 2024: 35.575 puestos; 4°T 2024: 37.395 puestos; 1°T 2025: 36.291 puestos\nFuente: IPIEC · PEP primer semestre 2025, tabla 5.2.a · OEDE sobre SIPA';
 assert.deepEqual(stale([quarterly],now),['Puestos privados registrados · Tierra del Fuego: último dato 1.º trimestre de 2025 (serie trimestral)']);
 // Trimestre reciente, cierre anual del año anterior y mes reciente: vigentes.
 assert.deepEqual(stale(['Mercado laboral del aglomerado Ushuaia–Río Grande, segundo trimestre 2026\nActividad 48,5%; desocupación 8,1%.\n30/06/2026 · INDEC / IPIEC'],now),[]);
 assert.deepEqual(stale(['Inflación nacional: cierres 2023, 2024 y 2025\nVariación del IPC: 31,5 % en 2025.\n31/12/2025 · INDEC · ámbito nacional\nFuente: IPC nacional: diciembre de 2023 ; IPC nacional: diciembre de 2024'],now),[]);
 assert.deepEqual(stale(['Inflación nacional a octubre de 2026\nEn octubre de 2026 el IPC nacional subió 2,2 % mensual.'],now),[]);
 // Serie mensual de 2023 y serie anual hasta 2019: viejas; varias tablas de una serie, una sola línea.
 const monthly=t=>'Indicadores públicos — Empleo asalariado en Tierra del Fuego · Puestos de trabajo · '+t+'\nPeríodo | cantidad\noct/23 | 39.296\nnov/23 | 39.399\nIPIEC · PEP 4, cuadro 5.2';
 assert.deepEqual(stale([monthly('Totales'),monthly('Sector privado')],now),['Empleo asalariado en Tierra del Fuego: último dato nov/23 (serie mensual)']);
 assert.match(stale(['Matrícula del nivel primario común por departamento\n2018 | 14.000\n2019 | 14.100\nFuente: estadística educativa'],now)[0],/último dato 2019 \(serie anual\)/);
 // Censo y medidas sin datos estadísticos no se marcan.
 assert.deepEqual(stale(['Departamento Ushuaia · Censo 2022\nPoblación: 82.615 personas\nFuente: INDEC'],now),[]);
 assert.deepEqual(stale(['Ley de Modernización Laboral\nLa Ley 27.802 introdujo cambios.\n06/03/2024 · Congreso de la Nación'],now),[]);
});

test('Turismo y cruceros: sin administración portuaria ni propuestas a futuro, salvo que se pregunte por el puerto',()=>{
 const noise=sandbox().window.pronoiaPortNoise;
 const plan={sourceId:'contexto-esencial',label:'Plan de obras del Puerto de Ushuaia',body:'Resolución 69/2026.'};
 const intervention={sourceId:'gestion-nacional',label:'Puerto de Ushuaia: intervención administrativa nacional',body:'Intervención.'};
 const season={page:{id:'puerta'},label:'Temporada de cruceros',body:'ANPYN anunció más de 590 recaladas confirmadas.'};
 const termas={page:{id:'puerta'},label:'Tolhuin y turismo termal · 2028–2029',body:'Concesión privada y circuito turístico.'};
 const aero={page:{id:'puerta'},label:'10 · Aero-cruceros / Petrel',body:'Propuesta documental: estudiar uso civil.'};
 for(const q of ['¿Cómo viene la temporada de cruceros en Ushuaia?','¿Cómo está el turismo en Tierra del Fuego?','Turismo antártico y cruceros']){
  for(const item of [plan,intervention,termas,aero])assert.equal(noise(q,item),true,q+' · '+item.label);
  assert.equal(noise(q,season),false,q);
 }
 for(const q of ['¿Qué pasa con el puerto de Ushuaia y los cruceros?','Plan de obras portuarias y turismo','Propuestas de Puerta Austral para el turismo'])
  for(const item of [plan,intervention,termas])assert.equal(noise(q,item),false,q+' · '+item.label);
 // Sin turismo en la pregunta, el filtro no actúa.
 assert.equal(noise('¿Qué pasa con la logística antártica?',aero),false);
});

test('Actividades: cruceros es turismo y no activa las fichas del puerto',()=>{
 const run=vm.runInNewContext('('+contextSelectorSource+')');
 const select=(text,catalog)=>{const r=run(text,catalog);return {cards:Array.from(r.cards),gaps:Array.from(r.gaps)};};
 const catalog={cards:{'puerto-plan':{title:'Plan de obras del Puerto de Ushuaia',body:'x'},'puerto-ushuaia':{title:'Intervención',body:'x'}},territory:{},censusSource:''};
 const cruise=select('Recorrida por la terminal de cruceros de Ushuaia con operadores turísticos.',catalog);
 assert.deepEqual(cruise.cards.map(c=>c.id),[]);
 assert.ok(cruise.gaps.includes('turismo'));
 assert.deepEqual(select('Reunión sobre el puerto de Ushuaia y los cruceros.',catalog).cards.map(c=>c.id),['puerto-plan','puerto-ushuaia']);
});

test('Mesas electorales: la localidad nombrada que no coincide se aclara en lugar de forzar resultados',()=>{
 const data={sections:{1:'USHUAIA',2:'RÍO GRANDE',5:'TOLHUIN'},sites:{a:{section:1},b:{section:2},c:{section:5}},
  tables:[{id:1,site:'a'},{id:201,site:'a'},{id:205,site:'b'},{id:443,site:'b'},{id:454,site:'c'}]};
 const result=n=>({title:'Geografía electoral · resultados por mesa',label:'Mesa '+n+' · '+(n<=201?'USHUAIA · ESCUELA Nº 6':'RÍO GRANDE · ESCUELA Nº 26'),body:'Votos',referenceText:'Mesa '+n+' resultados'});
 const provider={search:q=>{const n=+(q.match(/mesa (\d+)/i)||[])[1];return n?[result(n)]:[];}};
 const box=sandbox({assistantSources:new Map([['mesa-electoral',provider]]),byId:id=>id==='e25-data'?{textContent:JSON.stringify(data)}:null});
 const clar=provider.search('¿Cómo votó la mesa 201 de Río Grande?',4);
 assert.equal(clar.length,1);
 assert.equal(clar[0].label,'Mesa 201 · fuera de Río Grande');
 assert.match(clar[0].body,/La mesa 201 no corresponde a Río Grande \(mesas 205 a 443\)\. .*sección USHUAIA · ESCUELA Nº 6/);
 assert.doesNotMatch(clar[0].referenceText,/Votos/);
 assert.equal(provider.search('Resultados de la mesa 201 de Ushuaia',4)[0].label,'Mesa 201 · USHUAIA · ESCUELA Nº 6');
 assert.equal(provider.search('Mesa 201',4)[0].label,'Mesa 201 · USHUAIA · ESCUELA Nº 6');
 assert.equal(provider.search('Mesa 310 de Río Grande',4)[0].label,'Mesa 310 · RÍO GRANDE · ESCUELA Nº 26');
 assert.ok(box);
});
