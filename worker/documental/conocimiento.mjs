// PRONOIA · capa de conocimiento consolidado en el navegador.
//
// Las fichas (data/conocimiento-consolidado.json) se generan desde las bases originales con
// scripts/construir-conocimiento.mjs y viajan como bloque JSON no ejecutable (la CSP no cambia).
// Este módulo:
// - las registra como fuente de la biblioteca (`conocimiento-consolidado`), disponible para el
//   Asistente, el Creador y Actividades por el mecanismo común de búsqueda;
// - ofrece `kbAnswers(pregunta)`, que el Asistente usa para sumar la ficha que responde
//   directamente una pregunta concreta (como máximo dos, breves y con fuente);
// - completa el buscador general: fichas que responden la pregunta y, si la búsqueda literal no
//   encuentra nada, fragmentos que contienen la mayoría de las palabras de contenido.
// La búsqueda es léxica y determinista: palabras de contenido, raíces, frases, sinónimos curados,
// territorio, tipo de pregunta (evolución, ranking, comparación) e intención electoral u opinión.
export const conocimiento = String.raw`
const kbData=(()=>{try{return JSON.parse(document.getElementById('pronoia-conocimiento').textContent);}catch{return null;}})();
const kbNorm=s=>' '+String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9/]+/g,' ').replace(/\s+/g,' ').trim()+' ';
const kbStop=new Set('que cual cuales cuanto cuanta cuantos cuantas como donde quien quienes cuando hay tiene tienen tenia es son fue fueron era esta estan esta estas este estos ese esa eso el la los las lo un una unos unas de del en por para con sin sobre y o u a al se le les me mi mis nos te tu su sus ya mas menos muy tan dame decime deci quiero queria saber necesito conocer contame explicame datos dato informacion info sobre segun entre desde hasta hoy actual actualmente ahora este año ano anos años gente personas cosa cosas pasa pasando paso hace hacer tengo tenemos voy vamos ver puede podria hubo habia sera seria'.split(' '));
const kbPlaces={ush:[' ushuaia '],rg:[' rio grande ',' riograndense',' margen sur '],tol:[' tolhuin '],ant:[' antartida ']};
const kbPlaceWords=new Set(['ushuaia','rio','grande','tolhuin','antartida','riograndense','margen','sur','tierra','fuego','fueguina','fueguino','fueguinos','fueguinas','provincia','provincial','tdf','ciudad','ciudades','localidad']);
const kbStem=w=>/^\d/.test(w)?w:(w.length>4&&w.endsWith('es')?w.slice(0,-2):w.length>3&&w.endsWith('s')?w.slice(0,-1):w).slice(0,5);
const kbWords=s=>kbNorm(s).trim().split(' ').filter(Boolean);
// Formas cotidianas que no comparten raíz con el término técnico de la ficha.
const kbAlias=[[/\balquil/,'inquilino'],[/\bdesemple/,'desocupacion'],[/\bjoven/,'jovenes'],[/\bchic[oa]s\b|\bniñ[oa]s\b|\bpibes\b/,'menores'],[/\bviej[oa]s\b|\babuel/,'mayores'],[/\bgast\w*\b.*\b(?:sueldos?|salarios?)\b|\bmasa salarial\b/,'personal'],[/^(?!.*\bgast).*(?:\bsueldo|\bsalari|\bse gana\b|\bganan\b)/,'remuneracion'],[/\bnacieron\b|\bnacimiento/,'nacidos'],[/\bescuelas?\b|\balumn/,'matricula'],[/\bestatales\b/,'publicos'],[/\bpobre/,'pobreza'],[/\bdelito|\brobo|\binsegur/,'seguridad'],[/\bgan[oó]\b|\bganador/,'ganador'],[/\bsalio\b|\bquedo\b/,'salio'],[/\bvotaron\b|\bvotacion\b/,'participacion'],[/\bcruceros?\b/,'cruceristas'],[/\bhotel/,'hotelera'],[/\bluz\b/,'electricidad'],[/\bcayo\b|\bcaida\b|\bbajo\b|\bperdi/,'variacion'],[/\bcrecio\b|\bsubio\b|\baumento\b/,'variacion'],[/\bdeuda/,'deuda'],[/\bplata\b|\bfondos\b/,'coparticipacion'],[/\bpanorama\b|\brecorrida\b|\bvisita\b|\bdatos (?:de|basicos|clave)\b|\bque datos\b/,'perfil']];
function kbQuery(text){
 const n=kbNorm(text);
 const places=Object.entries(kbPlaces).filter(([,ts])=>ts.some(t=>n.includes(t))).map(([k])=>k);
 const words=kbWords(text).filter(w=>!kbStop.has(w)&&!kbPlaceWords.has(w)&&(w.length>=3||/^\d/.test(w)));
 const extra=kbAlias.filter(([re])=>re.test(n)).map(([,w])=>w);
 const stems=[...new Set([...words,...extra].map(kbStem))];
 return {n,places,stems,
  election:/\b(elecci\w*|votos?|vot[oa]ron|votacion|electoral\w*|escrutinio|circuitos?|gan[oó]|ganador\w*|salio (?:primer|segund|tercer)\w*|participacion electoral|intendencia|intendente|gobernacion|gobernador|legislatura|bancas|comicios|senador\w*|diputad\w*|libertad avanza|lla|fuerza patria|defendamos|le fue)\b/.test(n),
  opinion:/\b(imagen|encuestas?|opinion|preocupa\w*|sondeo|haime|vox populi|aprobacion|valoracion)\b/.test(n),
  evolution:/\b(evoluc\w*|desde|historic\w*|serie|cayo|caida|crecio|subio|bajo|aument\w*|variacion|perdi\w*|ultimos|antes|tendencia)\b/.test(n)||/\b(19|20)\d\d\b.*\b(19|20)\d\d\b/.test(n),
  ranking:/\b(donde|cuales|ranking|peores|mejores|mas|menos|mayor|menor|que (?:barrios|radios|sectores|zonas|circuitos))\b/.test(n),
  units:/\b(circuitos?|zonas?|escuelas?|establecimientos?|barrios?|mesas?)\b/.test(n),
  federal:/\b(otras? (?:provincias?|jurisdicci\w*|ciudades|municipios)|comparad\w*|banco legislativo|federal|en el pais|resto del pais|chubut|neuquen|santa cruz|cordoba|mendoza|corrientes|salta|caba|buenos aires)\b/.test(n),
  quantity:/\b(cuant\w*|cifra|numero|porcentaje|tasa|nivel|monto|total)\b/.test(n),
  legal:/\b(ley|leyes|norma\w*|constituc\w*|carta organica|regimen|legisla\w*|ordenanza\w*|decreto\w*|proyectos?|iniciativas?)\b/.test(n),
  compare:/\b(compar\w*|versus|vs|diferencias?|entre|(?:que|cual|en que) (?:ciudad|localidad|departamento)\w*)\b/.test(n)||places.length>=2};
}
const kbIndex=new Map();
function kbFields(f){
 if(kbIndex.has(f))return kbIndex.get(f);
 const set=s=>new Set(kbWords(s).filter(w=>!kbStop.has(w)).map(kbStem));
 const x={title:set(f.titulo),terms:set(f.terminos.join(' ')),questions:set(f.preguntas.join(' ')),body:set(f.texto),
  phrases:f.terminos.map(t=>kbNorm(t)).filter(t=>t.trim().includes(' ')),
  electoral:f.areas.includes('politica')&&/elecci|historial-electoral/.test(f.id),opinion:f.areas.includes('opinion')};
 kbIndex.set(f,x);return x;
}
function kbScore(q,f){
 const x=kbFields(f);
 if(x.electoral&&!q.election)return 0;
 if(x.opinion&&!q.opinion)return 0;
 let score=0,strong=0;
 for(const s of q.stems){
  if(x.terms.has(s)||x.title.has(s)){score+=3;strong++;}
  else if(x.questions.has(s)){score+=2;strong++;}
  else if(s.length>=4&&x.body.has(s))score+=/^\d/.test(s)?2:1;
 }
 for(const p of x.phrases)if(q.n.includes(p)){score+=3;strong++;}
 if(!strong)return 0;
 const local=f.territorio.filter(t=>t!=='prov');
 if(q.places.length){
  const hit=f.territorio.filter(t=>q.places.includes(t)).length;
  if(hit)score+=3+(f.territorio.length===1?2:0)+(q.places.length>1&&hit>1?3:0);
  else if(!f.territorio.includes('prov'))return 0;
  else score-=2;
 }else if(local.length&&!f.territorio.includes('prov'))score-=3;
 if(f.tipo==='evolucion')score+=q.evolution?2:q.quantity?0:-1;
 // Catálogos normativos y legislativos: solo ante una pregunta sobre normas o proyectos.
 if(/^(normativa|banco)-/.test(f.id)&&!q.legal)score-=4;
 // Legislación de otras jurisdicciones: solo si se la pide expresamente (sus fichas individuales siguen en la biblioteca).
 if(/^banco-/.test(f.id)&&!q.federal)return 0;
 if(f.tipo==='ranking')score+=q.ranking?2:-3;
 // Detalle por circuito: solo si la pregunta pide esa unidad.
 if(/circuitos-/.test(f.id))score+=q.units?2:-4;
 if(f.tipo==='comparacion')score+=q.compare?4:-3;
 if(f.tipo==='perfil'&&!q.ranking&&!q.compare)score+=1;
 if(typeof coreAreas==='function'){
  const areas=coreAreas(q.n,true).map(a=>a.id);
  if(areas.length&&f.areas.length)score+=f.areas.some(a=>areas.includes(a))?2:-2;
 }
 return score;
}
function kbStrong(q,f){
 const x=kbFields(f);let n=0;
 for(const s of q.stems)if(x.terms.has(s)||x.title.has(s)||x.questions.has(s))n++;
 return n;
}
function kbItem(f,score){
 const ref=f.titulo+'\n'+f.texto+(f.fuentes?'\nFuentes: '+f.fuentes:'')+(f.periodo?'\nPeríodo: '+f.periodo:'');
 return {title:'Conocimiento consolidado',label:f.titulo,body:f.texto,referenceText:ref,consolidatedId:f.id,consolidatedScore:score,
  seccion:f.seccion,documentKind:f.tipo==='evolucion'?'indicador':f.uso==='research_only'?'survey':'statistic',documentTopics:f.terminos.slice(0,12),
  scopeLabel:f.territorio.map(t=>({prov:'Tierra del Fuego',ush:'Ushuaia',rg:'Río Grande',tol:'Tolhuin',ant:'Antártida Argentina'})[t]).join(', ')};
}
// Fichas ordenadas por pertinencia; solo las que alcanzan un mínimo absoluto y relativo al mejor puntaje.
function kbRank(text){
 if(!kbData||!String(text||'').trim())return {q:null,ranked:[]};
 const q=kbQuery(text);
 if(!q.stems.length)return {q,ranked:[]};
 const ranked=kbData.fichas.map(f=>({f,score:kbScore(q,f),strong:kbStrong(q,f)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.f.texto.length-b.f.texto.length);
 return {q,ranked};
}
function kbSearch(text,limit=6,min=5){
 const {ranked}=kbRank(text),top=ranked[0]?.score||0;
 return ranked.filter(x=>x.score>=min&&x.score>=top*.6).slice(0,limit).map(x=>kbItem(x.f,x.score));
}
// Respuesta directa para el Asistente: la ficha mejor puntuada si cubre al menos la mitad de las palabras de
// contenido de la pregunta, y una segunda casi empatada. Juntas no superan los 5.000 caracteres.
function kbAnswers(text){
 const {q,ranked}=kbRank(text);
 if(!ranked.length)return {chosen:[],optional:[]};
 const need=q.stems.length>2?6:4,top=ranked[0];
 // Si además del tipo de norma la pregunta nombra un tema, ese tema debe coincidir: un asunto ajeno no se responde con la lista del lugar.
 const kinds=new Set(['ley','leyes','orden','norma','decre','resol','proye','carta']),topics=q.stems.filter(s=>!kinds.has(s));
 const onTopic=x=>!topics.length||topics.length===q.stems.length||kbStrong({stems:topics},x.f)>0;
 const direct=x=>x.score>=need&&x.strong>=Math.ceil(q.stems.length/2)&&onTopic(x);
 const chosen=direct(top)?[top]:[];
 const second=ranked[1];
 if(chosen.length&&second&&direct(second)&&second.strong>=top.strong&&second.score>=top.score*.85&&second.f.texto.length+top.f.texto.length<=5000)chosen.push(second);
 const optional=ranked.filter(x=>!chosen.includes(x)&&x.score>=5&&x.score>=top.score*.6).slice(0,4);
 return {chosen:chosen.map(x=>kbItem(x.f,x.score)),optional:optional.map(x=>kbItem(x.f,x.score))};
}
if(typeof registerAssistantSource==='function'&&typeof assistantSources!=='undefined'&&kbData&&!assistantSources.has('conocimiento-consolidado')){
 registerAssistantSource('conocimiento-consolidado',{search:(query,limit=4)=>kbSearch(query,limit)});
}
if(typeof window!=='undefined')window.pronoiaConocimiento={search:kbSearch,answers:kbAnswers,query:kbQuery,data:kbData};

// ---------- Buscador general ----------
// La búsqueda literal exige todas las palabras; una pregunta cotidiana («¿cuántos habitantes tiene Tolhuin?»)
// no encontraba nada. Se suman, con el mismo formato de tarjeta, las fichas que la responden y, si la búsqueda
// literal quedó vacía, los fragmentos que contienen la mayoría de las palabras de contenido.
if(typeof document!=='undefined'&&typeof records!=='undefined'&&typeof make==='function'&&document.getElementById('search')&&document.getElementById('results')){
 const box=document.getElementById('search'),results=document.getElementById('results');
 const recordWords=new WeakMap();
 const wordsOf=r=>{if(!recordWords.has(r))recordWords.set(r,new Set(kbWords(r.key||'').map(kbStem)));return recordWords.get(r);};
 function kbRecord(item){
  const page=document.getElementById(item.seccion)||document.getElementById('indicadores');
  return {page,title:item.title,label:item.label,body:item.referenceText,node:page.querySelector('h1')||page,key:kbNorm(item.label+' '+item.body),consolidated:true};
 }
 const kbRecords=new Map();
 function card(r,full){
  const article=make('article',''),open=make('button',r.label),save=make('button',selected.has(r)?'Guardado':'Guardar fragmento');
  open.className='text-action';open.onclick=()=>showRecord(r);
  const text=make('p',full?r.body:r.body.slice(0,235)+(r.body.length>235?'…':''));
  if(full)text.style.whiteSpace='pre-line';
  save.disabled=selected.has(r);save.onclick=()=>{selected.add(r);save.textContent='Guardado';save.disabled=true;updateNotebook()};
  article.append(make('small',r.title),open,text,save);return article;
 }
 box.addEventListener('input',()=>{
  const text=box.value.trim();
  if(!text||!results.classList.contains('active'))return;
  const head=results.querySelector('h2');
  const answers=kbSearch(text,3,8).map(item=>{if(!kbRecords.has(item.consolidatedId))kbRecords.set(item.consolidatedId,kbRecord(item));return kbRecords.get(item.consolidatedId);});
  const literal=results.querySelectorAll('article').length;
  let partial=[];
  if(!literal){
   const q=kbQuery(text),need=Math.max(1,Math.ceil(q.stems.length*.6));
   if(q.stems.length){
    partial=records.map(r=>{const w=wordsOf(r);let hits=0;for(const s of q.stems)if(w.has(s))hits++;
      if(q.places.length&&!q.places.some(p=>kbPlaces[p].some(t=>r.key.includes(t.trim()))))hits-=.5;
      return {r,hits,label:q.stems.filter(s=>kbWords(r.label).map(kbStem).includes(s)).length};})
     .filter(x=>x.hits>=need).sort((a,b)=>b.hits-a.hits||b.label-a.label).slice(0,25).map(x=>x.r);
   }
  }
  if(!answers.length&&!partial.length)return;
  if(!literal){results.querySelectorAll(':scope > p').forEach(p=>p.remove());if(head)head.textContent=(answers.length+partial.length)+' fragmentos encontrados';}
  else if(head)head.textContent=head.textContent.replace(/^\d+/,n=>String(+n+answers.length));
  const after=head||results.firstChild;
  const nodes=[...answers.map(r=>card(r,true)),...partial.map(r=>card(r,false))];
  if(after&&after.nextSibling)after.after(...nodes);else results.append(...nodes);
 });
}
`;
