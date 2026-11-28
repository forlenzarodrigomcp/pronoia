const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const replaceOne=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Conocimiento: anclaje incompatible '+a);return s.replace(a,()=>b);};
export function validateKnowledge(data){
 if(data?.version!==1||!Array.isArray(data.records)||!data.records.length)throw Error('Conocimiento inválido');
 const ids=new Set();
 for(const r of data.records){
  if(!/^([ec])\d{2}$/.test(r.id)||ids.has(r.id)||!['Editorial','Core'].includes(r.category)||!['general','prensa','redes','documentos'].includes(r.scope)||!['documentada en historial','síntesis metodológica'].includes(r.status)||typeof r.title!=='string'||!r.title.trim()||typeof r.body!=='string'||!r.body.trim()||!Array.isArray(r.refs)||!r.refs.length||r.refs.some(n=>!Number.isSafeInteger(n)||n<1))throw Error('Criterio inválido');
  ids.add(r.id);
 }
 return data.records;
}
export const knowledgeCss='#conocimiento [hidden]{display:none!important}#conocimiento .kc-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;margin:16px 0}#conocimiento .kc-controls label{display:grid;gap:6px;font-weight:600}#conocimiento .kc-controls input,#conocimiento .kc-controls select,#conocimiento textarea{width:100%;min-width:0}#conocimiento .kc-card{border:1px solid #ded9e7;background:#fff;border-radius:12px;margin:10px 0;padding:14px;overflow-wrap:anywhere}#conocimiento .kc-card summary{cursor:pointer;font-weight:600}#conocimiento .kc-meta{font-size:.82rem;color:#60536e;margin:8px 0}#conocimiento .kc-card textarea{min-height:85px;margin:8px 0}#conocimiento .kc-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#conocimiento .kc-status{font-size:.85rem}';
function card(r){return '<details class="kc-card" data-kc-id="'+esc(r.id)+'"><summary>'+esc(r.title)+' <span class="kc-meta">· '+esc(r.category)+'</span></summary><p class="kc-meta">Origen: '+esc(r.status)+' · Mensajes '+esc(r.refs.join(', '))+'</p><label>Texto del criterio<textarea class="kc-text" maxlength="1200">'+esc(r.body)+'</textarea></label><div class="kc-actions"><label><input type="checkbox" class="kc-active" checked> Utilizar en consultas nuevas</label><button type="button" class="kc-save">Aplicar edición</button><button type="button" class="kc-reset">Restaurar original</button><button type="button" class="kc-ai">Consultar criterio</button></div><p class="kc-status" aria-live="polite"></p></details>';}
export function renderKnowledge(html,data){
 const records=validateKnowledge(data);
 const nav='<a class="nav-link" data-id="cuaderno" href="#cuaderno">Asistente IA</a>';
 html=replaceOne(html,nav,nav+'<a class="nav-link" data-id="conocimiento" href="#conocimiento">Base de conocimiento</a>');
 const page='<section class="page" id="conocimiento"><div class="eyebrow">HERRAMIENTAS / CRITERIOS INTERNOS</div><h1>Base de conocimiento</h1><div class="notice"><p>'+records.length+' pautas profesionales de edición y metodología. Los cambios se guardan en este perfil de navegador y se aplican a consultas nuevas. No se sincronizan entre dispositivos. Evitá guardar datos confidenciales en un navegador compartido.</p><button type="button" id="kc-restore">Restaurar configuración original</button><p id="kc-storage" role="status" hidden></p></div><div class="kc-controls"><label>Buscar<input type="search" id="kc-search" placeholder="Ej. fuentes, redacción, denominadores"></label><label>Base<select id="kc-category"><option value="">Todas</option><option>Editorial</option><option>Core</option></select></label><label>Estado<select id="kc-filter"><option value="">Todos</option><option value="active">Activos</option><option value="inactive">Desactivados</option></select></label></div><p id="kc-count" role="status"></p><div id="kc-empty" hidden>No hay criterios para esta selección.</div><div id="kc-list">'+records.map(card).join('')+'</div><div class="notice"><p>Los antecedentes provinciales, legislativos y técnicos requieren contraste con fuentes antes de incorporarse.</p></div></section>';
 html=replaceOne(html,'<section class="page" id="legislativo">',page+'<section class="page" id="legislativo">');
 return replaceOne(html,'</body>','<script type="application/json" id="kc-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script><script>'+knowledgeScript+'</script></body>').replace('</style>',knowledgeCss+'</style>');
}
export const knowledgeScript=String.raw`(()=>{
const page=document.getElementById('conocimiento'),raw=document.getElementById('kc-data');if(!page||!raw)return;
const data=JSON.parse(raw.textContent),rows=data.records.map(r=>({...r,original:r.body,active:true,edited:false}));
const q=id=>document.getElementById('kc-'+id),norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const storageKey='pronoia:tdf:knowledge:v1';
const validEdit=value=>typeof value==='string'&&value.trim().length>0&&value.length<=1200;
function storageStatus(message){
 const status=q('storage');
 status.textContent=message;
 status.hidden=!message;
}
let saved=null;
try{
 const contents=localStorage.getItem(storageKey);
 if(contents!==null)saved=JSON.parse(contents);
}catch{
 storageStatus('No se pudieron recuperar las preferencias guardadas. Podés usar los criterios en esta pestaña.');
}
if(saved?.version===1&&saved.overrides&&typeof saved.overrides==='object'&&!Array.isArray(saved.overrides)){
 for(const r of rows){
  const override=Object.hasOwn(saved.overrides,r.id)?saved.overrides[r.id]:null;
  r.active=override?.active!==false;
  if(validEdit(override?.body)){r.body=override.body.trim();r.edited=r.body!==r.original;}
 }
}
function persist(message){
 const overrides=Object.fromEntries(rows.filter(r=>!r.active||r.edited).map(r=>[r.id,{
  ...(r.active?{}:{active:false}),...(r.edited?{body:r.body}:{})
 }]));
 try{
  if(Object.keys(overrides).length)localStorage.setItem(storageKey,JSON.stringify({version:1,overrides}));
  else localStorage.removeItem(storageKey);
  storageStatus(message||'');
 }catch{
  storageStatus('El navegador no pudo guardar el cambio. Se aplicará en esta pestaña mientras esté abierta.');
 }
}
const tokens=s=>norm(s).match(/[a-z0-9]+/g)||[];
const stop=new Set('que cual cuales como de del la el los las un una en por para con y o se me quiero saber criterio criterios conocimiento pronoia base editorial core metodologia metodologico metodologicos manual estilo'.split(' '));
const nodes=new Map([...page.querySelectorAll('[data-kc-id]')].map(n=>[n.dataset.kcId,n]));
const active=(category)=>rows.filter(r=>r.active&&r.category===category);
function item(r){const body=r.body;return {title:'Base de conocimiento · '+r.category,label:r.title,body,referenceText:r.title+'\n'+body+'\nTipo: criterio profesional; no fuente factual. Origen: '+(r.edited?'edición local':r.status+' · mensajes '+r.refs.join(', '))+'\nSección: #conocimiento',sourceId:'conocimiento-pronoia',recordId:r.id};}
function matches(r,terms){const words=tokens(r.title+' '+r.body);return terms.every(t=>words.some(w=>w===t||(t.length>=4&&w.startsWith(t))));}
function search(query,limit=8){
 const n=norm(query);if(!/\b(criterios?|metodologia|base de conocimiento|manual editorial|estilo editorial)\b/.test(n))return [];
 const category=/\beditorial\b/.test(n)?'Editorial':/\b(core|metodologia)\b/.test(n)?'Core':'';
 const terms=tokens(n).filter(w=>!stop.has(w));
 return rows.filter(r=>r.active&&(!category||r.category===category)&&matches(r,terms)).slice(0,Math.max(0,limit)).map(item);
}
registerAssistantSource('conocimiento-pronoia',{search,guidanceOnly:true,resolve(result){
 const current=rows.find(r=>r.id===result.recordId);
 return current?.active?item(current):null;
}});
const priorReference=researchReference;
researchReference=function(value){return value?.sourceId==='conocimiento-pronoia'?value.referenceText+'\nSección de Pronoia: '+location.origin+location.pathname+'#conocimiento':priorReference(value);};
function rules(category,format,selected=[]){
 const scope=format==='Gacetilla de prensa'?'prensa':format==='Publicación para redes'?'redes':format==='Libre'?'documentos':'general';
 const seen=new Set(selected.filter(r=>r.sourceId==='conocimiento-pronoia').map(r=>norm(r.body).trim().replace(/\s+/g,' ')));
 const lines=[];
 for(const r of active(category)){
  if(category!=='Core'&&r.scope!=='general'&&r.scope!==scope)continue;
  const body=norm(r.body).trim().replace(/\s+/g,' ');
  if(seen.has(body))continue;
  seen.add(body);
  lines.push('- '+r.title+': '+r.body);
 }
 return lines.join('\n');
}
const originalCreator=creatorPrompt;
creatorPrompt=function(format,material,context=[]){
 const result=originalCreator(format,material,context),extra=rules('Editorial',format);
 if(!result||!extra)return result;
 const anchor='\n\nPEDIDO Y MATERIAL DEL USUARIO\n',i=result.indexOf(anchor);
 return i<0?result:result.slice(0,i)+'\n\nCRITERIOS PROFESIONALES ACTIVOS (subordinados al pedido explícito y a los requisitos de verificación)\n'+extra+result.slice(i);
};
const originalResearch=prepareResearchPacket;
prepareResearchPacket=function(){
 originalResearch();
 const selected=researchMatches.filter(r=>researchSelected.has(r)).map(resolveAssistantItem).filter(Boolean);
 const extra=rules('Core','',selected);
 if(!packet.value||!extra)return;
 const i=packet.value.search(/\n\n(?:FUENTE|CRITERIO CONSULTADO) 1\n/);
 if(i<0)return;
 packet.value=packet.value.slice(0,i)+'\n\nPAUTAS METODOLÓGICAS ACTIVAS (no son evidencia documental; aplicar cuando corresponda)\n'+extra+packet.value.slice(i);
 researchPacketSnapshot=packet.value;
};
function filter(){
 const t=tokens(q('search').value),cat=q('category').value,state=q('filter').value;let visible=0;
 for(const r of rows){const show=(!cat||cat===r.category)&&(!state||(state==='active')===r.active)&&matches(r,t);nodes.get(r.id).hidden=!show;if(show)visible++;}
 q('count').textContent=visible+' de '+rows.length+' criterios · '+rows.filter(r=>r.active).length+' activos';q('empty').hidden=visible!==0;
}
for(const r of rows){
 const node=nodes.get(r.id),field=node.querySelector('.kc-text'),check=node.querySelector('.kc-active'),status=node.querySelector('.kc-status');
 field.value=r.body;
 check.checked=r.active;
 check.addEventListener('change',()=>{r.active=check.checked;persist();status.textContent=r.active?'Activado para nuevas consultas.':'Desactivado para nuevas consultas.';filter();});
 node.querySelector('.kc-save').addEventListener('click',()=>{const v=field.value.trim();if(!validEdit(v)){status.textContent='Escribí un criterio de hasta 1200 caracteres.';return;}r.body=v;r.edited=v!==r.original;field.value=v;persist();status.textContent='Edición aplicada. Volvé a preparar cualquier consulta anterior.';filter();});
 node.querySelector('.kc-reset').addEventListener('click',()=>{restore(r);persist();status.textContent='Criterio original restaurado.';filter();});
 node.querySelector('.kc-ai').addEventListener('click',()=>{if(!r.active){status.textContent='Activá el criterio antes de consultarlo.';return;}setAssistantContext(item(r),'Explicá cómo aplicar el criterio '+r.title+' sin convertirlo en evidencia factual.');});
}
function restore(r){
 r.body=r.original;r.edited=false;r.active=true;
 const node=nodes.get(r.id);
 node.querySelector('.kc-text').value=r.original;
 node.querySelector('.kc-active').checked=true;
 node.querySelector('.kc-status').textContent='';
}
q('restore').addEventListener('click',()=>{
 if(rows.some(r=>!r.active||r.edited)&&!window.confirm('¿Restaurar todos los criterios y borrar las preferencias locales?'))return;
 rows.forEach(restore);
 q('search').value='';q('category').value='';q('filter').value='';
 persist('Configuración original restaurada.');
 filter();
});
q('search').addEventListener('input',filter);q('category').addEventListener('change',filter);q('filter').addEventListener('change',filter);filter();
})();`;
