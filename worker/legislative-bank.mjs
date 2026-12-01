// Preserve the existing bank; append source-labelled records before the base page initializes.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ordered=(a)=>[...new Set(a)].sort((a,b)=>a.localeCompare(b,'es'));
const replaceOne=(s,a,b)=>{const i=s.indexOf(a);if(i<0||s.indexOf(a,i+a.length)>=0)throw Error('Banco: anclaje incompatible: '+a.slice(0,100));return s.slice(0,i)+b+s.slice(i+a.length);};
const opts=arr=>'<option value="">Todos</option>'+ordered(arr).map(v=>'<option>'+esc(v)+'</option>').join('');
export function validateBank(data){
 if(data?.checked!=='2026-11-26'||!Array.isArray(data.records)||!data.records.length)throw Error('Banco: datos inválidos');
 const ids=new Set(),titles=new Set();
 for(const r of data.records){
  for(const k of ['id','jurisdiction','theme','title','date','reference','author','status','sourceType','summary','source','url','limits'])if(typeof r[k]!=='string'||!r[k].trim())throw Error('Banco: campo faltante '+k);
  const key=r.jurisdiction+'|'+r.title;
  if((r.secondaryUrl&&(!/^https:\/\//.test(r.secondaryUrl)||!r.secondarySource))||ids.has(r.id)||titles.has(key)||!/^https:\/\//.test(r.url)||!/^20\d\d(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/.test(r.date)||(r.level&&!['Provincial','Municipal'].includes(r.level))||!['Oficial','Prensa'].includes(r.sourceType))throw Error('Banco: registro inválido '+r.id);
  ids.add(r.id);titles.add(key);
 }
 return data.records;
}
function card(r){
 return '<details class="leg-record leg-new" data-juris="'+esc(r.jurisdiction)+'" data-status="'+esc(r.status)+'" data-theme="'+esc(r.theme)+'" data-source="'+esc(r.sourceType)+'" data-level="'+esc(r.level||'Provincial')+'" data-party="'+esc(r.party||'')+'" data-bank-id="'+esc(r.id)+'"><summary><span class="leg-title">'+esc(r.title)+'</span><span class="leg-meta">'+esc(r.jurisdiction+' · '+(r.level||'Provincial')+' · '+r.date.slice(0,4)+' · '+r.status)+' · '+(r.sourceType==='Oficial'?'Fuente institucional':'Fuente periodística')+'</span><span class="leg-preview">'+esc(r.summary)+'</span></summary><p><strong>Autoría / procedencia:</strong> '+esc(r.author)+'</p><p><strong>Fecha del antecedente:</strong> '+esc(r.date)+'</p><p><strong>Referencia:</strong> '+esc(r.reference)+'</p><p class="source"><strong>Fuente:</strong> '+esc(r.source)+'. '+esc(r.limits)+' <a href="'+esc(r.url)+'" rel="noopener noreferrer" target="_blank">Abrir fuente original</a></p>'+(r.secondaryUrl?'<p class="source">Fuente periodística complementaria: <a href="'+esc(r.secondaryUrl)+'" rel="noopener noreferrer" target="_blank">'+esc(r.secondarySource)+'</a></p>':'')+'</details>';
}
export const bankCss='#legislativo [hidden]{display:none!important}#legislativo .leg-preview{display:block;margin-top:.45rem;font-size:.9rem;font-weight:400;color:#444256;line-height:1.45}#legislativo .leg-filters{grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr))}#legislativo .leg-controls select{width:100%;min-width:0}#legislativo .leg-record summary{overflow-wrap:anywhere}#legislativo .leg-ai{margin:8px 0;font-size:.85rem}#legislativo .leg-meta{line-height:1.4}';
export function renderLegislativeBank(html,data){
 const records=validateBank(data);
 const match=html.match(/<section class="page" id="legislativo">[\s\S]*?<\/section>/);
 if(!match)throw Error('Banco: sección no encontrada');
 let s=match[0];
 const old=[...s.matchAll(/<details class="leg-record" data-juris="([^"]+)" data-status="([^"]+)" data-theme="([^"]+)"/g)];
 if(old.length!==55)throw Error('Banco: catálogo previo incompatible');
 const themes=ordered(old.map(x=>x[3]));
 if(records.some(r=>!themes.includes(r.theme)))throw Error('Banco: tema no reconocido');
 s=s.replaceAll('<details class="leg-record" data-juris=','<details class="leg-record" data-source="Relevamiento previo" data-juris=');
 for(const theme of themes){
  const anchor='<div class="leg-group" data-theme="'+esc(theme)+'"><h2 class="dossier-heading">'+esc(theme)+'</h2>';
  s=replaceOne(s,anchor,anchor+records.filter(r=>r.theme===theme&&r.level!=='Municipal').sort((a,b)=>b.date.localeCompare(a.date)).map(card).join(''));
 }
 const municipal=records.filter(r=>r.level==='Municipal');
 const municipalMarkup='<div class="notice" id="leg-municipal-heading"><strong>Proyectos municipales y de concejos deliberantes</strong><p>Antecedentes de ordenanzas y propuestas locales, organizados por las mismas categorías.</p></div>'+themes.filter(t=>municipal.some(r=>r.theme===t)).map(t=>'<div class="leg-group" data-theme="'+esc(t)+'"><h2 class="dossier-heading">'+esc(t)+' · Municipal</h2>'+municipal.filter(r=>r.theme===t).sort((a,b)=>b.date.localeCompare(a.date)).map(card).join('')+'</div>').join('');
 if(municipal.length)s=s.replace('</section>',municipalMarkup+'</section>');
 const total=old.length+records.length,jurisdictions=ordered([...old.map(x=>x[1]),...records.map(r=>r.jurisdiction)]),states=ordered([...old.map(x=>x[2]),...records.map(r=>r.status)]);
 const metrics='<div class="metrics"><article><strong>'+total+'</strong><p>Antecedentes disponibles</p></article><article><strong>'+jurisdictions.length+'</strong><p>Jurisdicciones</p></article><article><strong>'+[...old.map(x=>x[2]),...records.map(r=>r.status)].filter(x=>/^Ley sancionada/i.test(x)).length+'</strong><p>Leyes sancionadas</p></article></div>';
 s=s.replace(/<div class="metrics">[\s\S]*?<\/div>/,metrics);
 s=replaceOne(s,'LEGISLACIÓN COMPARADA / CORTE 24 NOV 2026','LEGISLACIÓN COMPARADA / REVISIÓN 26 NOV 2026');
 s=replaceOne(s,'Antecedentes provinciales y porteños · consulta documental por materia, jurisdicción y estado.','Buscá proyectos provinciales y municipales, así como ideas publicadas. Consultá la propuesta y su fuente original.');
 s=s.replace(/<div aria-label="Resumen ejecutivo"[\s\S]*?<\/div><div class="metrics">/, '<div class="metrics">');
 s=s.replace(/(<select id="leg-juris">)[\s\S]*?(<\/select>)/,'$1'+opts(jurisdictions)+'$2');
 s=s.replace(/(<select id="leg-status">)[\s\S]*?(<\/select>)/,'$1'+opts(states)+'$2');
 s=replaceOne(s,'</select></div></div><div class="actions"><button id="leg-reset"','</select></div><div><label for="leg-source">Tipo de fuente</label><select id="leg-source">'+opts(['Oficial','Prensa','Relevamiento previo'])+'</select></div><div><label for="leg-level">Ámbito</label><select id="leg-level">'+opts(['Provincial','Municipal'])+'</select></div></div><div class="actions"><button id="leg-reset"');
 s=replaceOne(s,'Buscar por título, expediente, autor o tema','¿Qué proyecto o tema querés encontrar?');
 s=replaceOne(s,'Ej. OSEF, mecenazgo, 6616','Ej. salud mental, trámites docentes, costos hospitalarios');
 s=s.replace(/<div class="notice">Los estados[\s\S]*?<\/div>/,'<details class="e25-method"><summary>Cómo leer las fuentes y los estados</summary><p>La fuente institucional puede ser una noticia oficial, un registro parlamentario o un digesto: no siempre incluye el texto íntegro. La prensa acredita que se informó un hecho, no su vigencia jurídica. Una media sanción no equivale a ley; una ley sancionada puede estar pendiente de promulgación o reglamentación. El relevamiento previo se conserva sin nueva verificación individual. El estado corresponde a la fecha indicada en cada ficha.</p></details>');
 return replaceOne(html,match[0],s).replace('</style>',bankCss+'</style>').replace('</body>','<script>'+bankScript+'</script></body>');
}
export const bankScript=String.raw`(()=>{ 
const page=document.getElementById('legislativo');if(!page)return;
const normBank=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const words=s=>normBank(s).match(/[a-z0-9]+/g)||[];
const stop=new Set('que cuales cual como hay existe existen hubo quien quienes el la los las en de del y o a un una unos unas por para se sobre con al me quiero saber buscar ver dame acerca proyecto proyectos iniciativa iniciativas propuesta propuestas ley leyes legislacion legislativo legislativa legislatura legislaturas provincia provincias provincial provinciales antecedentes antecedente banco presentado presentados presentacion busco busca localiza localizá necesito plantea plantean propone proponen'.split(' '));
const terms=s=>words(s).filter(x=>!stop.has(x));
const q=id=>document.getElementById('leg-'+id), records=[...page.querySelectorAll('.leg-record')], groups=[...page.querySelectorAll('.leg-group')];
const docs=records.map(r=>{
 const title=r.querySelector('.leg-title').textContent.trim(),label=r.querySelector('.leg-meta').textContent.trim(),body=[title,label,r.querySelector('.leg-preview')?.textContent||'',...[...r.querySelectorAll(':scope > p')].map(p=>p.textContent.trim()),...[...r.querySelectorAll('a[href^="https://"]')]].map(v=>typeof v==='string'?v:v.href).join('\n');
 return {r,title,label,body,words:words(body+' '+r.dataset.theme+' '+r.dataset.source)};
});
function has(doc,t){return doc.words.some(w=>w===t||(t.length>=4&&(w.startsWith(t)||t.startsWith(w)&&w.length>=4)));}
function item(d){return {nativeId:d.r.dataset.bankId||null,scopeLabel:d.r.dataset.juris,title:'Banco legislativo federal',label:d.title+' · '+d.r.dataset.juris,body:d.body,referenceText:d.body+'\nTipo de fuente: '+d.r.dataset.source+'. Ámbito: '+(d.r.dataset.level||'Provincial')+'. Estado a la fecha de la fuente; no acredita vigencia actual.\nSección: #legislativo'};}
const jurisdiction=[...new Set(docs.map(d=>d.r.dataset.juris))];
// Jurisdiction is an explicit eligibility constraint, not a word that raises a score.
// Recognize Argentine provinces even when the catalog has no records for one.
const provinceAliases={
 'Buenos Aires':['bonaerense','bonaerenses','provincia de buenos aires'],
 'CABA':['caba','ciudad autonoma de buenos aires','ciudad de buenos aires','porteno','portena','portenos','portenas'],
 'Catamarca':['catamarqueno','catamarquena','catamarquenos','catamarquenas'],
 'Chaco':['chaqueno','chaquena','chaquenos','chaquenas'],
 'Chubut':['chubutense','chubutenses'],
 'Córdoba':['cordobes','cordobesa','cordobeses','cordobesas'],
 'Corrientes':['correntino','correntina','correntinos','correntinas'],
 'Entre Ríos':['entrerriano','entrerriana','entrerrianos','entrerrianas'],
 'Formosa':['formoseno','formosena','formosenos','formosenas'],
 'Jujuy':['jujeno','jujena','jujenos','jujenas'],
 'La Pampa':['pampeano','pampeana','pampeanos','pampeanas'],
 'La Rioja':['riojano','riojana','riojanos','riojanas'],
 'Mendoza':['mendocino','mendocina','mendocinos','mendocinas'],
 'Misiones':['misionero','misionera','misioneros','misioneras'],
 'Neuquén':['neuquino','neuquina','neuquinos','neuquinas'],
 'Río Negro':['rionegrino','rionegrina','rionegrinos','rionegrinas'],
 'Salta':['salteno','saltena','saltenos','saltenas'],
 'San Juan':['sanjuanino','sanjuanina','sanjuaninos','sanjuaninas'],
 'San Luis':['puntano','puntana','puntanos','puntanas','sanluiseno','sanluisena'],
 'Santa Cruz':['santacruceno','santacrucena','santacrucenos','santacrucenas'],
 'Santa Fe':['santafesino','santafesina','santafesinos','santafesinas'],
 'Santiago del Estero':['santiagueno','santiaguena','santiaguenos','santiaguenas'],
 'Tierra del Fuego':['tdf','fueguino','fueguina','fueguinos','fueguinas'],
 'Tucumán':['tucumano','tucumana','tucumanos','tucumanas']
};
const cityScopes=[...new Set([...jurisdiction.filter(j=>{const p=j.split(' · ');return p.length===2&&p[0]!==p[1]&&p[1]!=='Modelo municipal';}),'Tierra del Fuego · Río Grande','Tierra del Fuego · Tolhuin'])];
function jurisdictionProfile(query,level=''){
 let n=' '+words(query).join(' ')+' ';
 n=n.replace(/\b(?:ciudad autonoma de buenos aires|ciudad de buenos aires)\b/g,'caba');
 const contains=p=>n.includes(' '+words(p).join(' ')+' ');
 const provinces=Object.keys(provinceAliases).filter(p=>[p,...provinceAliases[p]].some(contains));
 const specific=cityScopes.filter(j=>contains(j.split(' · ')[1]));
 const parent=j=>j.split(' · ')[0];
 const chosen=level==='Provincial'?[]:specific;
 const provinceMatches=provinces.filter(p=>!chosen.some(j=>parent(j)===p));
 if(level==='Provincial')for(const j of specific)if(!provinceMatches.includes(parent(j)))provinceMatches.push(parent(j));
 const ignored=new Set([...provinces.flatMap(p=>[p,...provinceAliases[p]]),...specific.flatMap(j=>j.split(' · '))].flatMap(words));
 return {specified:!!(provinces.length||specific.length),ignored,allows:j=>!provinces.length&&!specific.length||chosen.includes(j)||provinceMatches.includes(level==='Municipal'?parent(j):j)};
}
function search(query,limit=8){
 const n=normBank(query);
 if(!/\b(proyectos?|iniciativas?|propuestas?|legislativ[oa]s?|legislaturas?|expedientes?|leyes|ley|ordenanzas?|concejales?|concejos?|antecedentes? normativos?|banco)\b/.test(n))return [];
 const level=/\b(municipal(?:es)?|ordenanzas?|concejales?|concejos?)\b/.test(n)?'Municipal':/\bprovincial(?:es)?\b/.test(n)?'Provincial':'';
 const scope=jurisdictionProfile(query,level);
 const ignored=scope.ignored;
 const party=/\blla\b|\bla libertad avanza\b/.test(n);
 const ts=terms(query).filter(t=>!ignored.has(t)&&!['municipal','municipales','ordenanza','ordenanzas','concejo','concejos','concejal','concejales','deliberante','deliberantes','lla','libertad','avanza'].includes(t));
 if(!ts.length&&!scope.specified&&!level&&!party){if(!/\bbanco legislativo\b/.test(n))return [];return docs.filter(d=>d.r.dataset.source==='Oficial').slice(0,limit).map(item);}
 const ranked=docs.filter(d=>scope.allows(d.r.dataset.juris)&&(!level||(d.r.dataset.level||'Provincial')===level)&&(!party||d.r.dataset.party==='La Libertad Avanza'||/\blla\b|\bla libertad avanza\b/.test(normBank(d.body)))).map(d=>({d,score:ts.reduce((n,t)=>n+(has(d,t)?1+(words(d.title).includes(t)?2:0):0),0)})).filter(x=>!ts.length||x.score>0).sort((a,b)=>b.score-a.score);
 // For a named jurisdiction, retain topical matches relative to its own strongest result.
 // A cross-jurisdiction comparison must not suppress the weaker jurisdiction.
 const best=new Map();for(const x of ranked)if(!best.has(x.d.r.dataset.juris))best.set(x.d.r.dataset.juris,x.score);
 return ranked.filter(x=>!scope.specified||!ts.length||x.score>=Math.max(1,best.get(x.d.r.dataset.juris)*.5)).slice(0,limit).map(x=>item(x.d));
}
if(typeof registerAssistantSource==='function')registerAssistantSource('banco-legislativo',{search,matchesJurisdiction:query=>jurisdictionProfile(query).specified});
if(typeof researchReference==='function'){const old=researchReference;researchReference=function(entry){return entry?.sourceId==='banco-legislativo'?entry.referenceText+'\nSección de Pronoia: '+location.origin+location.pathname+'#legislativo':old(entry);};}
const ids=['theme','juris','status','source','level'];
function filter(){const ts=terms(q('search').value);let visible=0;for(const d of docs){const match=ts.every(t=>has(d,t))&&ids.every(k=>!q(k).value||(k==='level'?(d.r.dataset.level||'Provincial'):d.r.dataset[k])===q(k).value);d.r.hidden=!match;if(match)visible++;}for(const g of groups)g.hidden=![...g.querySelectorAll('.leg-record')].some(r=>!r.hidden);if(q('municipal-heading'))q('municipal-heading').hidden=!docs.some(d=>d.r.dataset.level==='Municipal'&&!d.r.hidden);q('count').textContent=visible+' de '+docs.length+' antecedentes';q('empty').hidden=visible!==0;}
function bind(node,event,fn){node.addEventListener(event,e=>{e.stopImmediatePropagation();fn();},true);}
bind(q('search'),'input',filter);for(const id of ids)bind(q(id),'change',filter);
bind(q('reset'),'click',()=>{q('search').value='';for(const id of ids)q(id).value='';filter();});
for(const d of docs){const b=document.createElement('button');b.type='button';b.className='leg-ai';b.textContent='Consultar este antecedente en IA';b.onclick=()=>{if(typeof setAssistantContext==='function')setAssistantContext({...item(d),sourceId:'banco-legislativo'},'Explicá el antecedente legislativo seleccionado, su contenido, fuente y estado documentado.');};d.r.append(b);}
filter();
})();`;
