import { productiveResources } from './activities-context.mjs';
const markup="<section class=\"page\" id=\"actividades\"><div class=\"eyebrow\">HERRAMIENTAS / PREPARACIÓN</div><h1>Preparación de actividades</h1><p class=\"lead\">Una descripción breve. Una ficha de dos páginas: información y comunicación.</p><div class=\"act-card\"><label for=\"act-description\">Describí la actividad y su contexto</label><textarea id=\"act-description\" rows=\"4\" maxlength=\"1600\" placeholder=\"Ej.: Visité la Escuela 2 de Río Grande con el equipo directivo para hablar de alfabetización. Indicá lugar, quiénes participan, el tema y si ya ocurrió.\"></textarea><div class=\"act-actions\"><button type=\"button\" id=\"act-context\">Preparar ficha de dos páginas</button></div><p id=\"act-status\" role=\"status\" aria-live=\"polite\"></p><details id=\"act-evidence\" hidden><summary>Antecedentes de la búsqueda específica</summary><p>Elegí cuáles sumar a la ficha. Son coincidencias documentales: verificá pertinencia, vigencia y alcance.</p><div id=\"act-sources\"></div><button id=\"act-send\" type=\"button\">Actualizar ficha con las fuentes elegidas</button></details><p class=\"act-meta\">PRONOIA suma el panorama general del tema y del lugar; ChatGPT elabora la ficha con tu cuenta. No se envía información automáticamente ni se guardan actividades.</p><p class=\"act-more\">¿Necesitás antecedentes más específicos? <button type=\"button\" id=\"act-generate\" class=\"act-link\">Sumar búsqueda documental</button></p></div><div class=\"act-pages\"><article><h2>01 · Información</h2><p>Qué es la actividad, contexto del lugar y del tema con fuentes, problemas documentados y medidas vigentes.</p></article><article><h2>02 · Comunicación</h2><p>Idea central, guion de 30 a 45 segundos con cierre constructivo y copy para redes.</p></article></div><details id=\"act-archive\" hidden><summary>Registros de la versión anterior</summary><p>El calendario fue retirado. Podés exportar los registros locales previos o borrar su copia. No se cifran ni se sincronizan.</p><div class=\"act-actions\"><button type=\"button\" id=\"act-export\">Exportar registros anteriores</button><button type=\"button\" id=\"act-clear\">Borrar registros anteriores</button></div></details></section>";
const css="#actividades [hidden]{display:none!important}#actividades .act-card,#actividades .act-pages article{border:1px solid #ded9e7;border-radius:12px;padding:16px;margin:12px 0;background:#fff;min-width:0;overflow-wrap:anywhere}#actividades label{font-weight:600;display:block;margin-bottom:8px}#actividades textarea{width:100%;min-width:0;box-sizing:border-box;resize:vertical}#actividades .act-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#actividades .act-pages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}#actividades .act-pages h2{margin-top:0;font-size:1.1rem}#actividades .act-meta{font-size:.85rem;color:#60536e}#actividades #act-sources article{padding:10px 0;border-bottom:1px solid #ded9e7}#actividades #act-sources label{display:flex;gap:8px;align-items:start}#actividades #act-sources p{white-space:pre-wrap;overflow-wrap:anywhere}#actividades .act-more{font-size:.85rem;color:#60536e;margin:4px 0 0}#actividades .act-link{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;min-height:0!important;color:#5b2a86!important;font:inherit;font-weight:600;text-decoration:underline;cursor:pointer}#actividades .act-link:focus-visible{outline:2px solid #5b2a86;outline-offset:2px}";
export const activityScript=String.raw`(()=>{

const q=id=>document.getElementById('act-'+id);
if(!document.getElementById('actividades'))return;
let description='',searchTopic='',hits=[],selected=new Set();
if(typeof registerAssistantSource==='function')registerAssistantSource('actividades-locales',{search:()=>[]});
const productiveRecords=${JSON.stringify(productiveResources)}.map(r=>({title:'Recursos públicos productivos',label:r.label,body:r.body,sourceId:'recursos-publicos',recordId:r.id,documentKind:'programa',documentTopics:r.topics,scopeLabel:r.scope,referenceText:r.label+'\n'+r.body+'\nFuente: '+r.source+'\nConsulta de la página: 29/11/2026 (sin fecha de actualización indicada).\n'+r.url}));
if(typeof registerAssistantSource==='function')registerAssistantSource('recursos-publicos',{enumerate:()=>productiveRecords,search:(query,limit=8)=>{const n=String(query).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return productiveRecords.filter(r=>r.documentTopics.some(t=>n.includes(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()))||/\b(?:emprend\w*|mipymes?|microempres\w*)\b/.test(n)).slice(0,limit);}});

if(typeof researchReference==='function'){const previous=researchReference;researchReference=function(entry){return ['actividades-locales','recursos-publicos'].includes(entry?.sourceId)?entry.referenceText:previous(entry);};}
function node(tag,s){const e=document.createElement(tag);if(s!==undefined)e.textContent=s;return e;}
function status(s){q('status').textContent=s;}
function activitySearchTopic(value){
 const n=String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const explicit=n.match(/\b(?:para (?:hablar|conversar|dialogar|discutir|trabajar|informar|debatir) (?:de|sobre|acerca de)|(?:reunion|encuentro|charla|visita|taller|ficha informativa) (?:sobre|acerca de|de)|tema(?: principal)?\s*:)\s*([^.!?;\n]+)/);
 if(!explicit)return value;
 const subject=explicit[1].split(/[,;]|\b(?:pero|aunque|sin embargo|no obstante|estaban|estan|estuvieron|se quejaron|me dijeron|nos dijeron|porque creian|porque creen)\b/)[0].trim();
 if(!subject||/^(?:vecinos|trabajo|equipo|prensa|la tarde|la manana)$/.test(subject))return value;
 // An unnamed program or initiative is not a documentary subject.
 if(/^(?:(?:un|una|el|la) )?(?:programa|proyecto|iniciativa|medida|politica publica)(?: (?:municipal|provincial|nacional|local|public[oa]))?$/.test(subject))return '';
 const places=['margen sur','rio grande','ushuaia','tolhuin','tierra del fuego'].filter(p=>n.includes(p));
 // Los barrios y sectores reconocidos se conservan como lugar, igual que las ciudades.
 const barrios=(typeof assistantSources!=='undefined'&&assistantSources.get('censo2022')?.barrios?.match(value)||[]).map(b=>b.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
 return [subject,...[...places,...barrios].filter(place=>!subject.includes(place))].join(' ');
}
function retrieve(){
 if(typeof searchAssistantSources!=='function')return [];
 searchTopic=activitySearchTopic(description);
 if(!searchTopic.trim())return [];
 const items=searchAssistantSources(searchTopic,6,null,()=>true,()=>true,'activity');
 const ref=window.pronoiaCore?.reference||researchReference;
 return items.map(item=>({label:item.title+' · '+item.label,reference:ref(item)}));
}
function renderSources(){
 q('sources').replaceChildren();
 for(const [i,hit] of hits.entries()){
  const article=node('article'),label=node('label'),check=node('input'),details=node('details');
  check.type='checkbox';check.checked=selected.has(i);
  check.addEventListener('change',()=>{if(check.checked)selected.add(i);else selected.delete(i);});
  label.append(check,node('span',hit.label));details.append(node('summary','Ver fuente'),node('p',hit.reference));article.append(label,details);q('sources').append(article);
 }
 q('evidence').hidden=hits.length===0;
}
function send(){
 if(!description||description!==q('description').value){status('La descripción cambió. Prepará una nueva ficha.');return;}
 if(typeof setAssistantContext!=='function'||typeof window.pronoiaActivityContext!=='function'){status('El asistente no está disponible.');return;}
 const extra=hits.filter((_,i)=>selected.has(i)).map(r=>r.reference);
 const prepared=window.pronoiaActivityContext(description,extra);
 if(setAssistantContext({title:'Preparación de actividades',label:'Contexto esencial',body:prepared.body,referenceText:prepared.referenceText,sourceId:'actividades-locales'},prepared.question)){const n=prepared.context.cards.length;status('Ficha preparada con '+(n?n+(n===1?' panorama de base':' panoramas de base'):'tu descripción (sin panorama cargado para el tema)')+(extra.length?' y '+extra.length+(extra.length===1?' antecedente elegido':' antecedentes elegidos'):'')+'. Revisala y abrila en ChatGPT.'+(hits.length&&!extra.length?' Marcá los antecedentes de detalle que quieras sumar y actualizá la ficha.':''));}
}
// Camino principal: la ficha con el conocimiento de base del tema y del lugar.
q('context').addEventListener('click',()=>{
 description=q('description').value;hits=[];selected.clear();renderSources();
 if(description.trim().length<12){status('Describí la actividad en dos o tres oraciones.');return;}
 send();
});
// Opción secundaria: antecedentes de detalle de la biblioteca, sin marcar; el usuario elige cuáles sumar.
q('generate').addEventListener('click',()=>{
 description=q('description').value;
 if(description.trim().length<12){status('Describí la actividad en dos o tres oraciones.');return;}
 hits=retrieve();selected=new Set();renderSources();
 if(hits.length)q('evidence').open=true;
 send();
});
q('send').addEventListener('click',send);
q('description').addEventListener('input',()=>{description='';searchTopic='';hits=[];selected.clear();renderSources();status('');});
const legacyKey='pronoia:tdf:activities:v1';
try{q('archive').hidden=localStorage.getItem(legacyKey)===null;}catch(e){}
q('export').addEventListener('click',()=>{
 try{
  const raw=localStorage.getItem(legacyKey);if(raw===null)return;
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=node('a');a.href=url;a.download='pronoia-actividades-anteriores.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){status('No se pudo exportar el registro anterior.');}
});
q('clear').addEventListener('click',()=>{
 if(!confirm('¿Borrar los registros anteriores de este navegador?'))return;
 try{localStorage.removeItem(legacyKey);q('archive').hidden=true;status('Registros anteriores eliminados.');}catch(e){status('No se pudo eliminar la copia local.');}
});

})();`;
function replaceOne(s,a,b){if(s.split(a).length!==2)throw Error('Actividades: anclaje incompatible '+a);return s.replace(a,()=>b);}
export function renderActivities(html){
 const anchor='<a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a>';
 html=replaceOne(html,anchor,anchor+'<a class="nav-child" data-id="actividades" href="#actividades">Preparación de actividades</a>');
 html=replaceOne(html,'<section class="page" id="agenda">',markup+'<section class="page" id="agenda">');
 html=replaceOne(html,'</style>',css+'</style>');
 return replaceOne(html,'</body>','<script>'+activityScript+'</script></body>');
}
