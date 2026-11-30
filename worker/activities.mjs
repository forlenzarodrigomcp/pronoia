import { renderContextualActivityScript } from './activities-context.mjs';
import { institutionalContext } from './documental/institutional-context.mjs';
const markup="<section class=\"page\" id=\"actividades\"><div class=\"eyebrow\">HERRAMIENTAS / PREPARACIÓN</div><h1>Preparación de actividades</h1><p class=\"lead\">Una descripción breve. Una ficha de dos páginas: información y comunicación.</p><div class=\"act-card\"><label for=\"act-description\">Describí la actividad y su contexto</label><textarea id=\"act-description\" rows=\"4\" maxlength=\"1600\" placeholder=\"Visita a un establecimiento educativo en Ushuaia. Indicá quién participa, qué temas se abordaron o se prevé abordar y los hechos confirmados.\"></textarea><div class=\"act-actions\"><button type=\"button\" id=\"act-generate\">Preparar ficha de dos páginas</button></div><p id=\"act-status\" role=\"status\" aria-live=\"polite\"></p><details id=\"act-evidence\" hidden><summary>Ver antecedentes recuperados</summary><p>Coincidencias documentales: verificar pertinencia, vigencia y alcance. No representan automáticamente el lugar de la actividad.</p><div id=\"act-sources\"></div><button id=\"act-send\" type=\"button\">Actualizar consulta con fuentes elegidas</button></details><p class=\"act-meta\">Pronoia prepara la consulta; ChatGPT elabora el archivo. No se envía información automáticamente. No se guardan nuevas actividades.</p></div><div class=\"act-pages\"><article><h2>01 · Información</h2><p>Contexto, datos relevantes, antecedentes, problemáticas e iniciativas relacionadas.</p></article><article><h2>02 · Comunicación</h2><p>Idea central, ejes informativos, guion hablado y copy final, redactados para después de la actividad.</p></article></div><details id=\"act-archive\" hidden><summary>Registros de la versión anterior</summary><p>El calendario fue retirado. Podés exportar los registros locales previos o borrar su copia. No se cifran ni se sincronizan.</p><div class=\"act-actions\"><button type=\"button\" id=\"act-export\">Exportar registros anteriores</button><button type=\"button\" id=\"act-clear\">Borrar registros anteriores</button></div></details></section>";
const css="#actividades [hidden]{display:none!important}#actividades .act-card,#actividades .act-pages article{border:1px solid #ded9e7;border-radius:12px;padding:16px;margin:12px 0;background:#fff;min-width:0;overflow-wrap:anywhere}#actividades label{font-weight:600;display:block;margin-bottom:8px}#actividades textarea{width:100%;min-width:0;box-sizing:border-box;resize:vertical}#actividades .act-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#actividades .act-pages{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}#actividades .act-pages h2{margin-top:0;font-size:1.1rem}#actividades .act-meta{font-size:.85rem;color:#60536e}#actividades #act-sources article{padding:10px 0;border-bottom:1px solid #ded9e7}#actividades #act-sources label{display:flex;gap:8px;align-items:start}#actividades #act-sources p{white-space:pre-wrap;overflow-wrap:anywhere}";
const productiveResources=[
  {
    "id": "rg-escuela-emprendedores",
    "label": "Escuela Municipal de Emprendedores · Río Grande",
    "scope": "rg",
    "topics": [
      "emprendedurismo",
      "emprendedores",
      "capacitación",
      "formalización",
      "comercialización",
      "gestión de negocios"
    ],
    "source": "Municipio de Río Grande",
    "url": "https://emprende.riogrande.gob.ar/escuela-municipal-de-emprendedores/",
    "body": "La escuela municipal describe formación para emprendimientos locales en planificación de negocios, formalización, marketing y herramientas digitales, además de orientación personalizada y acceso a alternativas financieras. Alcance: municipio de Río Grande; no se informan resultados ni cobertura específicos de Margen Sur. La oferta, inscripción y disponibilidad deben consultarse en el portal."
  },
  {
    "id": "tdf-financiamiento-emprendedores",
    "label": "Financiamiento provincial para emprendimientos y PyMEs · Tierra del Fuego",
    "scope": "prov",
    "topics": [
      "emprendedurismo",
      "emprendedores",
      "pymes",
      "financiamiento",
      "producción"
    ],
    "source": "Ministerio de Producción y Ambiente de Tierra del Fuego",
    "url": "https://prodyambiente.tierradelfuego.gob.ar/financiamiento-provincial/",
    "body": "El portal provincial describe créditos no bancarios para actividades productivas y apoyos no reembolsables para determinados emprendimientos y MiPyMEs formalizados. Entre los destinos publicados figuran bienes de capital, capital de trabajo y habilitaciones, según línea. Alcance: provincial. La página no acredita por sí sola cupos, apertura, montos actualizados ni concesión; consultar requisitos y disponibilidad con el organismo."
  },
  {
    "id": "ar-registro-mipyme",
    "label": "Registro y certificado MiPyME para emprendimientos · Argentina",
    "scope": "nacional",
    "topics": [
      "emprendedurismo",
      "emprendedores",
      "pymes",
      "formalización",
      "registro",
      "certificado"
    ],
    "source": "Argentina.gob.ar · Ministerio de Economía / ARCA",
    "url": "https://www.argentina.gob.ar/servicio/registrar-una-pyme",
    "body": "El trámite nacional gratuito permite solicitar la categorización MiPyME por vía electrónica. Entre los requisitos publicados figuran CUIT, clave fiscal, inscripción tributaria y declaraciones correspondientes; la obtención del certificado depende de cumplir los requisitos de categorización. Alcance: nacional. No es un subsidio ni un crédito automático; consultar requisitos actualizados para cada caso."
  }
];
export const activityScript=String.raw`(()=>{

const q=id=>document.getElementById('act-'+id);
if(!document.getElementById('actividades'))return;
const QUESTION='Elaborá un archivo descargable, preferentemente PDF A4 (o DOCX si no podés generar PDF), de exactamente dos páginas, con salto de página explícito y diseño sobrio, legible y escaneable. Máximo 420 palabras en total. Página 1 — INFORMACIÓN: abrí con el tema concreto y el lugar de la actividad. Priorizá hasta tres antecedentes directamente vinculados al tema: datos con fuente, período, ámbito y universo; problemáticas documentadas y medidas, programas o iniciativas pertinentes que consten en las fuentes, distinguiendo vigencia y jurisdicción. ${institutionalContext} Diferenciá el relato de los participantes de los hechos verificados: una atribución de responsabilidad o una percepción relatada no prueba causalidad ni representa a todo el barrio. No sustituyas evidencia por discursos, citas de dirigentes, consignas ni datos económicos generales ajenos al tema. Si solo existe información municipal, departamental, provincial o nacional, identificá ese alcance; no la presentes como información del barrio. Si faltan antecedentes pertinentes, indicá en una frase qué no está documentado en lugar de rellenar. No elabores recomendaciones para persuadir a participantes según sus opiniones políticas. Página 2 — COMUNICACIÓN: idea central, hasta dos ejes informativos, guion informativo de video de 30 a 45 segundos y copy breve para redes. Toda esta página se redacta desde la perspectiva posterior a la actividad, nunca como convocatoria, agenda, plan de acción o recomendación sobre qué decir. Incluso si la descripción está en futuro, prepará un borrador anticipado para publicar únicamente después de confirmar que ocurrió; identificá ese carácter una sola vez fuera de las piezas, sin contaminar el guion ni el copy. Si el relato informa que ya ocurrió, omití el rótulo de borrador anticipado. Si no identifica al protagonista como participante, usá la primera persona para explicar el tema y una frase impersonal para el hecho: no afirmes que visité, participé o presenté. Narrá la actividad en pasado y reservá el presente para hechos vigentes. No uses hoy, ayer ni fechas relativas si no están confirmadas. GUION: entregá el texto oral completo, listo para decir frente a cámara, en primera persona del protagonista según el relato del usuario; no escribas instrucciones de grabación, sugerencias, escenas, preguntas al usuario ni un esquema de frases. COPY: entregá una publicación terminada y autónoma, breve, en el mismo marco temporal, no una descripción de lo que debería publicarse. Empezá por el hecho concreto y explicá su relevancia con información pertinente; evitá fórmulas vacías, repeticiones, solemnidad y cierres de relleno. Diferenciá hechos confirmados de antecedentes generales y no atribuyas a la actividad hechos que solo figuran en las fuentes. No inventes declaraciones, cifras, asistentes, acuerdos, reclamos, compromisos ni resultados. Omití datos no sustentados. No incluyas apartados de verificación, listas de pendientes, advertencias metodológicas repetitivas ni marcadores de comprobación en el documento final. No adaptar mensajes políticos a perfiles demográficos ni preferencias electorales. Redacción argentina, clara y concisa. No agregues portada, introducción, anexos ni conclusión de relleno. Separá información aportada por el usuario de evidencia documental. Si no podés crear archivos, entregá los dos bloques claramente separados para copiar.';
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
 return [subject,...places.filter(place=>!subject.includes(place))].join(' ');
}
function retrieve(){
 if(typeof searchAssistantSources!=='function')return [];
 searchTopic=activitySearchTopic(description);
 if(!searchTopic.trim())return [];
 const items=searchAssistantSources(searchTopic,6,null,()=>true,()=>true,'activity');
 return items.map(item=>({label:item.title+' · '+item.label,reference:researchReference(item)}));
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
 if(typeof setAssistantContext!=='function'){status('El asistente no está disponible.');return;}
 const sources=hits.filter((_,i)=>selected.has(i));
 const body='Descripción de la actividad, aportada por el usuario y no verificada:\n'+description;
 const referenceText=body+'\nTema de búsqueda documental: '+(searchTopic||'No especificado con precisión; no se recuperaron antecedentes automáticamente.')+'\nLa búsqueda no certifica la pertinencia de cada coincidencia. No constituye encuesta ni certificación territorial.\n\nANTECEDENTES DOCUMENTALES\n'+(sources.length?sources.map((r,i)=>'ANTECEDENTE '+(i+1)+'\n'+r.reference).join('\n\n---\n\n'):'Sin coincidencias seleccionadas. Omitir cifras y hechos no sustentados.');
 if(setAssistantContext({title:'Preparación de actividades',label:'Ficha de dos páginas',body,referenceText,sourceId:'actividades-locales'},QUESTION))status('Consulta preparada. Revisala y abrila en ChatGPT.');
}
q('generate').addEventListener('click',()=>{
 description=q('description').value;
 if(description.trim().length<12){status('Describí la actividad en dos o tres oraciones.');return;}
 hits=retrieve();selected=new Set(hits.map((_,i)=>i));renderSources();
 status(hits.length+' antecedentes encontrados.');send();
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
export function renderActivities(html, contextCatalog=null){
 const anchor='<a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a>';
 html=replaceOne(html,anchor,anchor+'<a class="nav-child" data-id="actividades" href="#actividades">Preparación de actividades</a>');
 const visibleMarkup=contextCatalog?replaceOne(markup,'<button type="button" id="act-generate">Preparar ficha de dos páginas</button>','<button type="button" id="act-context">Preparar ficha de dos páginas</button><button type="button" id="act-generate">Búsqueda documental específica</button>'):markup;
 html=replaceOne(html,'<section class="page" id="agenda">',visibleMarkup+'<section class="page" id="agenda">');
 html=replaceOne(html,'</style>',css+'</style>');
 return replaceOne(html,'</body>','<script>'+activityScript+'</script>'+(contextCatalog?'<script id="pronoia-activity-context-script">'+renderContextualActivityScript(contextCatalog)+'</script>':'')+'</body>');
}
