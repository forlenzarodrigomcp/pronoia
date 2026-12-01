// Permanent recurring calendar, not a yearly gazette of official days off.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const months=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const order=a=>[...new Set(a)].sort((a,b)=>a.localeCompare(b,'es'));
const replaceOne=(s,a,b)=>{const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error('Agenda: anclaje incompatible '+a.slice(0,100));return s.slice(0,i)+b+s.slice(i+a.length);};
const maxDay=[31,28,31,30,31,30,31,31,30,31,30,31];
export function validateAgenda(data){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(data?.checked||'')||!Array.isArray(data.records)||!data.records.length)throw Error('Agenda inválida');
 const ids=new Set();
 for(const r of data.records){
  for(const k of ['id','title','scope','category','type','summary','source','url'])if(typeof r[k]!=='string'||!r[k].trim())throw Error('Agenda: campo inválido '+k);
  if(ids.has(r.id)||!/^https:\/\//.test(r.url)||!['Provincial','Río Grande','Ushuaia','Tolhuin'].includes(r.scope)||!Array.isArray(r.months)||!r.months.length||new Set(r.months).size!==r.months.length||r.months.some(m=>!Number.isInteger(m)||m<1||m>12)|| (r.day===null?(r.type!=='Fecha variable'||!r.period):(r.months.length!==1||!Number.isInteger(r.day)||r.day<1||r.day>maxDay[r.months[0]-1]||r.type==='Fecha variable')))throw Error('Agenda: registro inválido '+r.id);
  ids.add(r.id);
 }
 return data.records;
}
const opts=(arr,label='Todos')=>'<option value="">'+label+'</option>'+arr.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('');
const dateLabel=r=>r.day===null?r.period:r.day+' de '+months[r.months[0]-1].toLowerCase();
function card(r){
 return '<article class="agenda-card" data-agenda-id="'+esc(r.id)+'"><div class="agenda-date"><strong>'+esc(r.day===null?'—':r.day)+'</strong><span>'+esc(r.day===null?'Variable':months[r.months[0]-1].slice(0,3))+'</span></div><div class="agenda-info"><div class="agenda-meta">'+esc(dateLabel(r)+' · '+r.scope+' · '+r.type)+'</div><h3>'+esc(r.title)+'</h3><p>'+esc(r.summary)+'</p><details><summary>Fuente y consulta IA</summary><p class="source"><a href="'+esc(r.url)+'" rel="noopener noreferrer" target="_blank">'+esc(r.source)+'</a></p><button type="button" class="agenda-ai">Consultar esta fecha en IA</button></details></div></article>';
}
export const agendaCss='#agenda [hidden],#inicio #agenda-home [hidden]{display:none!important}#agenda .agenda-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:12px;margin:16px 0}#agenda .agenda-controls label{display:grid;gap:6px;font-size:.88rem;font-weight:600}#agenda .agenda-controls input,#agenda .agenda-controls select{width:100%;min-width:0;box-sizing:border-box}#agenda .agenda-list{display:grid;gap:12px}#agenda .agenda-card{display:flex;align-items:flex-start;gap:14px;border:1px solid #ded9e7;border-radius:12px;padding:14px;background:#fff;color:#2c2537}#agenda .agenda-info{min-width:0;flex:1;overflow-wrap:anywhere}#agenda .agenda-info h3{margin:5px 0;font-size:1.05rem}#agenda .agenda-info p{margin:6px 0;font-size:.9rem}#agenda .agenda-meta{font-size:.8rem;color:#60536e}#agenda .agenda-date{flex:none;min-width:52px;text-align:center;padding:8px 4px;border-radius:8px;background:#f1eaf8;color:#573482}#agenda .agenda-date strong{display:block;font-size:1.4rem}#agenda .agenda-date span{display:block;font-size:.75rem;text-transform:uppercase}#agenda .agenda-info details{margin-top:10px}#agenda .agenda-count{font-size:.88rem;color:#60536e}#inicio #agenda-home{margin:14px 0;padding:12px 14px;border:1px solid #ded9e7;border-radius:10px;background:#fff}#inicio #agenda-home p{margin:4px 0;font-size:.9rem}#inicio #agenda-home a{display:inline-block;margin-top:4px}';
export function renderAgenda(html,data){
 const records=validateAgenda(data);
 const cats=order(records.map(r=>r.category)),types=order(records.map(r=>r.type));
 const nav='<a class="nav-child" data-id="legislativo" href="#legislativo">Banco legislativo</a>';
 html=replaceOne(html,nav,nav+'<a class="nav-child" data-id="agenda" href="#agenda">Agenda y efemérides</a>');
 const homeAnchor='<h2 class="home-heading">Explorar la base</h2>';
 html=replaceOne(html,homeAnchor,'<article id="agenda-home" aria-label="Próximas fechas fueguinas"><strong>Próximas fechas fueguinas</strong><div id="agenda-home-next"></div><a href="#agenda">Ver agenda y efemérides ↗</a></article>'+homeAnchor);
 const sorted=[...records].sort((a,b)=>a.months[0]-b.months[0]||(a.day??32)-(b.day??32)||a.title.localeCompare(b.title,'es'));
 const controls='<div class="agenda-controls"><label>Buscar<input id="agenda-search" type="search" placeholder="Ej. Malvinas, petróleo, Tolhuin"></label><label>Mes<select id="agenda-month">'+opts(months.map((n,i)=>[i+1,n]),'Todo el año')+'</select></label><label>Ámbito<select id="agenda-scope">'+opts(['Provincial','Río Grande','Ushuaia','Tolhuin'].map(x=>[x,x]))+'</select></label><label>Tema<select id="agenda-category">'+opts(cats.map(x=>[x,x]))+'</select></label><label>Tipo de fecha<select id="agenda-type">'+opts(types.map(x=>[x,x]))+'</select></label></div>';
 const page='<section class="page" id="agenda"><div class="eyebrow">HERRAMIENTAS / CALENDARIO INSTITUCIONAL</div><h1>Agenda y efemérides</h1><p class="lead">Fechas importantes de Tierra del Fuego, aniversarios de las ciudades, feriados y tradiciones. Consultá qué se recuerda y su fuente.</p><div class="notice"><strong>Próximas fechas fijas</strong><div id="agenda-next"></div><p>Las fiestas de fecha variable no se consideran confirmadas para el año siguiente. Los aniversarios y días sectoriales no implican por sí solos un feriado general.</p></div><h2>Calendario anual</h2>'+controls+'<div class="actions"><button id="agenda-reset" type="button">Restablecer filtros</button></div><p id="agenda-count" class="agenda-count" role="status"></p><div id="agenda-empty" class="notice" hidden>No se encontraron fechas para esta selección.</div><div class="agenda-list">'+sorted.map(card).join('')+'</div><details class="e25-method"><summary>Alcance y actualización</summary><p>Relevamiento selectivo al '+esc(data.checked)+'. El ámbito provincial incluye efemérides nacionales relevantes para Tierra del Fuego. La fecha histórica puede diferir del día de descanso efectivo. Consultá los decretos, convenios y calendarios oficiales de cada año; no es un calendario completo de feriados nacionales.</p><p><a href="https://www.argentina.gob.ar/feriados" target="_blank" rel="noopener noreferrer">Calendario nacional de feriados</a> · <a href="https://justierradelfuego.gov.ar/feriados-y-dias-inhabiles/" target="_blank" rel="noopener noreferrer">Días inhábiles judiciales</a></p></details></section>';
 html=replaceOne(html,'<section class="page" id="legislativo">',page+'<section class="page" id="legislativo">');
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 return html.replace('</style>',agendaCss+'</style>').replace('</body>','<script type="application/json" id="agenda-data">'+json+'</script><script>'+agendaScript+'</script></body>');
}
export const agendaScript=String.raw`(()=>{
const page=document.getElementById('agenda'),raw=document.getElementById('agenda-data');if(!page||!raw)return;
const data=JSON.parse(raw.textContent),rows=data.records;
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const words=s=>norm(s).match(/[a-z0-9]+/g)||[];
const date=r=>r.day===null?r.period:r.day+' de '+months[r.months[0]-1];
const text=r=>[r.title,date(r),r.scope,r.category,r.type,r.summary,r.source].join(' ');
const stop=new Set('que cual cuales cuando como donde hay existe existen el la los las en de del y o a un una unos unas por para se sobre con al me quiero saber buscar ver dame acerca dia dias fecha fechas calendario agenda efemeride efemerides importante importantes fiesta fiestas evento eventos proximas proximos proxima proximo este esta ano mes local locales provincia provincias provincial provinciales tierra fuego'.split(' '));
const terms=s=>words(s).filter(x=>!stop.has(x));
const matches=(r,t)=>words(text(r)).some(w=>w===t||(t.length>=4&&w.startsWith(t)));
const controls=['month','scope','category','type'],q=id=>document.getElementById('agenda-'+id);
const nodes=new Map([...page.querySelectorAll('[data-agenda-id]')].map(n=>[n.dataset.agendaId,n]));
function today(){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Ushuaia',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const n=k=>Number(parts.find(p=>p.type===k).value);return [n('year'),n('month'),n('day')];}
function nextDate(r,now){const [year,month,day]=now,m=r.months[0],y=year+(m<month||m===month&&r.day<day?1:0);return {r,year:y,ts:Date.UTC(y,m-1,r.day)};}
function upcoming(now=today()){return rows.filter(r=>r.day!==null).map(r=>nextDate(r,now)).sort((a,b)=>a.ts-b.ts||a.r.title.localeCompare(b.r.title,'es'));}
function showUpcoming(node,limit){if(!node)return;for(const v of upcoming().slice(0,limit)){const p=document.createElement('p');p.textContent=date(v.r)+' de '+v.year+' · '+v.r.title+' ('+v.r.type+')';node.append(p);}}
showUpcoming(q('next'),4);showUpcoming(q('home-next'),2);
function item(r){const body=r.title+'\nFecha anual: '+date(r)+'\nÁmbito: '+r.scope+'\nTema: '+r.category+'\nTipo: '+r.type+'\n'+r.summary;return {nativeId:r.id,scopeLabel:r.scope,title:'Agenda y efemérides de Tierra del Fuego',label:r.title+' · '+date(r),body,referenceText:body+'\nFuente: '+r.source+' — '+r.url+'\nRelevamiento: '+data.checked+'. Fecha histórica o período orientativo; comprobar disposiciones y programa del año. Sección: #agenda'};}
function search(query,limit=8){
 const n=norm(query);
 if(!/\b(agenda|calendario|efemerides?|feriados?|asuetos?|aniversarios?|fechas?|cuando|fiestas?|conmemoraciones?|celebra|conmemora|dia del|dia de la|dia de los)\b/.test(n))return [];
 const namedMonths=months.map((m,i)=>[m,i+1]).filter(([m])=>words(n).includes(m)).map(([,i])=>i);
 const scopes=['Río Grande','Ushuaia','Tolhuin'].filter(s=>n.includes(norm(s)));
 const ignored=new Set([...months,...scopes.flatMap(words),'feriado','feriados','asueto','asuetos','aniversario','aniversarios','conmemoracion','conmemoraciones','celebra','conmemora']);
 const ts=terms(query).filter(t=>!ignored.has(t)&&!/^\d{4}$/.test(t));
 const holiday=/\b(feriados?|asuetos?)\b/.test(n);
 const provincialHoliday=holiday&&/\bprovinciales?\b/.test(n)&&!scopes.length;
 const anniversary=/\baniversarios?\b/.test(n)&&scopes.length>0;
 const localHoliday=r=>['Feriado provincial','Feriado nacional','Aniversario local','Descanso sectorial','Fecha histórica trasladable'].includes(r.type);
 const dates=n.match(/\b([1-9]|[12][0-9]|3[01])\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/);
 const exactDay=dates?Number(dates[1]):null;
 const candidates=rows.filter(r=>(exactDay===null||r.day===exactDay)&&(!namedMonths.length||r.months.some(m=>namedMonths.includes(m)))&&(!scopes.length||scopes.includes(r.scope)||(!anniversary&&r.scope==='Provincial'))&&(!anniversary||r.type==='Aniversario local')&&(!holiday||localHoliday(r))&&(!provincialHoliday||r.type==='Feriado provincial'));
 if(/\b(proxim[oa]s?)\b/.test(n)&&!ts.length&&!namedMonths.length)return upcoming().filter(v=>candidates.includes(v.r)).slice(0,limit).map(v=>{const x=item(v.r);return {...x,body:x.body+'\nPróxima fecha fija: '+date(v.r)+' de '+v.year,referenceText:x.referenceText+'\nPróxima fecha fija: '+date(v.r)+' de '+v.year};});
 return candidates.map(r=>({r,score:ts.reduce((s,t)=>s+(matches(r,t)?1+(words(r.title).includes(t)?3:0):0),0)})).filter(x=>!ts.length||x.score>0).sort((a,b)=>b.score-a.score||a.r.months[0]-b.r.months[0]||(a.r.day??32)-(b.r.day??32)).slice(0,limit).map(x=>item(x.r));
}
if(typeof registerAssistantSource==='function')registerAssistantSource('agenda-fueguina',{search});
if(typeof researchReference==='function'){const old=researchReference;researchReference=function(entry){return entry?.sourceId==='agenda-fueguina'?entry.referenceText+'\nSección de Pronoia: '+location.origin+location.pathname+'#agenda':old(entry);};}
function filter(){const ts=terms(q('search').value),month=q('month').value,scope=q('scope').value,cat=q('category').value,type=q('type').value;let count=0;for(const r of rows){const show=(!month||r.months.includes(Number(month)))&&(!scope||r.scope===scope)&&(!cat||r.category===cat)&&(!type||r.type===type)&&ts.every(t=>matches(r,t));nodes.get(r.id).hidden=!show;if(show)count++;}q('count').textContent=count+' de '+rows.length+' fechas';q('empty').hidden=count!==0;}
q('search').addEventListener('input',filter);for(const k of controls)q(k).addEventListener('change',filter);
q('reset').addEventListener('click',()=>{q('search').value='';for(const k of controls)q(k).value='';filter();});
for(const r of rows){const b=nodes.get(r.id).querySelector('.agenda-ai');b.addEventListener('click',()=>{if(typeof setAssistantContext==='function')setAssistantContext({...item(r),sourceId:'agenda-fueguina'},'Explicá qué se conmemora en esta fecha, su alcance, fuente y si es feriado o efeméride.');});}
filter();
})();`;
