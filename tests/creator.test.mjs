import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {contextScript} from '../worker/context-budget.mjs';
import {institutionalContext} from '../worker/documental/institutional-context.mjs';

// Pautas de la Base de conocimiento tal como las entrega su proveedor (editables por el usuario).
const criteria=[
 ['e01','Edición mínima'],['e02','Registro y extensión'],['e03','Preservar cambios aprobados'],['e04','Gacetilla informativa'],
 ['e05','Apertura breve'],['e06','Títulos de prensa'],['e07','Atribución y cronología'],['e08','Autoría legislativa'],
 ['e09','Precisión de nombres'],['e10','Evitar autobombo'],['e11','Copy breve'],['e12','Formato WhatsApp'],['e15','Entregable completo']
].map(([recordId,label])=>({recordId,label,body:'Pauta '+recordId}));
function sandbox(extra={}){
 const box={
  getAssistantCorpus:()=>[],registeredResearch:()=>[],searchAssistantSources:()=>[],rankResearch:(q,items,l)=>items.slice(0,l),
  researchReference:r=>r.referenceText,prepareResearchPacket:()=>{},creatorPrompt:(f,m)=>'BASE '+m,researchTerms:()=>[],packet:{value:''},
  ...extra
 };
 vm.createContext(box);vm.runInContext(contextScript,box);
 box.assistantSources=new Map([['conocimiento-pronoia',{search:()=>criteria}],...(extra.sources||[])]);
 return box;
}
const has=(prompt,id)=>prompt.includes('Pauta '+id);

test('Creador: copy nuevo con consigna breve, contrato condensado y pautas que aplican',()=>{
 const box=sandbox();
 const prompt=box.creatorPrompt('Publicación para redes','Escribí un copy breve sobre la temporada de invierno.',[]);
 assert.match(prompt,/^TAREA EDITORIAL · PRONOIA\nFormato: Publicación para redes/);
 assert.match(prompt,/español rioplatense, natural y directo/);
 assert.match(prompt,/Sin hashtags ni emojis salvo que se pidan/);
 assert.match(prompt,/Uso institucional \(La Libertad Avanza, Tierra del Fuego\)/);
 assert.equal(prompt.includes(institutionalContext),false);
 for(const id of ['e02','e10','e11'])assert.ok(has(prompt,id),id);
 for(const id of ['e01','e03','e04','e06','e08','e15'])assert.ok(!has(prompt,id),id);
 assert.ok(prompt.length<1700,String(prompt.length));
});

test('Creador: edición literal sin evidencia, sin contrato de textos nuevos y con edición mínima',()=>{
 const box=sandbox();
 const material='Corregí la ortografía: El encuentro sera el viernes en el SUM.';
 const prompt=box.creatorPrompt('Libre',material,['EVIDENCIA AJENA']);
 assert.ok(prompt.includes(material));
 assert.ok(!prompt.includes('EVIDENCIA AJENA'));
 assert.ok(has(prompt,'e01'));
 assert.ok(!has(prompt,'e10'));
 assert.match(prompt,/Es una edición: cambiá solo lo necesario/);
 assert.doesNotMatch(prompt,/Uso institucional/);
 assert.ok(prompt.length<1300,String(prompt.length));
 // El material se transmite literal, incluidos espacios y renglones finales.
 const spaced='Corregí el texto.  \n\n  Tabla A\n0 | 0\n   ';
 assert.ok(box.creatorPrompt('Libre',spaced,[]).includes('PEDIDO Y MATERIAL DEL USUARIO\n'+spaced));
});

test('Creador: gacetilla con declaración y nombres activa atribución y grafías, no autoría legislativa',()=>{
 const box=sandbox();
 const prompt=box.creatorPrompt('Gacetilla de prensa','Redactá una gacetilla: el concejal Martín Gómez se reunió con vecinos. Dijo: «Vamos a escuchar».',[]);
 for(const id of ['e04','e05','e06','e07','e09','e10'])assert.ok(has(prompt,id),id);
 assert.ok(!has(prompt,'e08'));
 assert.ok(has(box.creatorPrompt('Libre','Redactá la presentación del proyecto de ley y sus coautores.',[]),'e08'));
 assert.match(prompt,/entre 150 y 300 palabras/);
});

test('Creador: referencias sin enlaces internos ni relaciones cruzadas',()=>{
 const item={referenceText:'Ficha\nDato 1\nRelacionado: Otra ficha · https://ejemplo.invalid\nSección de Pronoia: http://127.0.0.1/#gestion'};
 const box=sandbox({window:{}});
 assert.equal(box.window.pronoiaCreatorReference(item),'Ficha\nDato 1');
});

test('Creador: pedido temático usa el panorama curado y no suma discursos; invitaciones y crónicas acotan evidencia',()=>{
 const measure={sourceId:'gestion-nacional',recordId:'m',documentKind:'medida',documentTopics:['Educación','Alfabetización'],scopeLabel:'nacional',label:'Programa nacional de alfabetización',body:'Medida nacional aprobada de alfabetización y educación.',referenceText:'Programa nacional de alfabetización'};
 const speech={sourceId:'gestion-nacional',recordId:'d',documentKind:'discurso',documentTopics:['Educación','Alfabetización'],scopeLabel:'nacional',label:'Discurso sobre alfabetización',body:'Discurso y declaraciones sobre el programa nacional de alfabetización.',referenceText:'Discurso sobre alfabetización'};
 // Perfil censal con indicadores del tema (se conserva en pedidos temáticos).
 const panorama={context:{cards:[{title:'Departamento Ushuaia · Censo 2022',body:'Población: 1\nHogares: 2\nAsistencia escolar: 3\nAlcance: departamento'},{title:'Escuelas Alfa en Red',body:'Dato curado'}],gaps:['turismo']}};
 const box=sandbox({window:{pronoiaActivityContext:()=>panorama}});
 box.assistantSources.set('gestion-nacional',{enumerate:()=>[measure,speech]});
 const run=material=>{box.creatorPrepared={material,format:'Libre'};return Array.from(box.searchAssistantSources('alfabetización',4,null,()=>true,()=>true,'editorial'),x=>x.label);};
 const topic=run('Copy sobre alfabetización');
 assert.deepEqual(topic.slice(0,2),['Departamento Ushuaia · Censo 2022','Escuelas Alfa en Red']);
 assert.ok(topic.includes('Programa nacional de alfabetización'));
 assert.ok(!topic.includes('Discurso sobre alfabetización'));
 const prompt=box.creatorPrompt('Libre','Copy sobre alfabetización',['Ficha curada']);
 assert.match(prompt,/ANTECEDENTE 1\nFicha curada/);
 assert.match(prompt,/PRONOIA no tiene antecedentes propios sobre: turismo/);
 assert.match(prompt,/buscá la versión más reciente en fuentes oficiales/);
 assert.deepEqual(run('Invitamos a la charla sobre alfabetización del sábado a las 17.'),[]);
 assert.deepEqual(run('Hoy se realizó una reunión sobre alfabetización con docentes.'),['Escuelas Alfa en Red']);
 assert.match(box.creatorPrompt('Libre','Hoy se realizó una reunión sobre alfabetización con docentes.',['Ficha curada']),/El hecho central es el del material/);
 // Un perfil censal solo con población no acompaña un texto de otro tema.
 panorama.context.cards[0].body='Población: 1\nHogares: 2\nAlcance: departamento';
 assert.ok(!run('Copy sobre alfabetización').includes('Departamento Ushuaia · Censo 2022'));
 assert.ok(run('Copy sobre la población de Ushuaia y la alfabetización').includes('Departamento Ushuaia · Censo 2022'));
 // Fuera del Creador, el motor responde como siempre.
 box.creatorPrepared=null;
 assert.ok(Array.from(box.searchAssistantSources('discurso sobre alfabetización',4,null,()=>true,()=>true,'editorial'),x=>x.recordId).includes('d'));
});

test('Creador: sin biblioteca conserva el armado anterior',()=>{
 const box=sandbox();
 box.assistantSources=new Map();
 assert.ok(box.creatorPrompt('Libre','Texto literal',[]).includes('Texto literal'));
 assert.equal(box.creatorPrompt('Libre','  ',[]),'');
});
