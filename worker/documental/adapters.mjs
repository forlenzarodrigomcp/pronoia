export const adapters = String.raw`// The manual clipping/search index previously shared the same large HTML containers.
 // Replace only known library containers by their individual cards, preserving their links and navigation.
if(typeof records!=='undefined'&&typeof document!=='undefined'&&typeof readable==='function'){
 const libraries=[['legislativo','.leg-record','.leg-title'],['gestion-nacional','[data-gn-id]','summary strong'],['agenda','[data-agenda-id]','h3']];
 for(const [id,selector,labelSelector] of libraries){
  const page=byId(id);if(!page)continue;
  const cards=[...page.querySelectorAll(selector)];if(!cards.length)continue;
  const title=page.querySelector('h1')?.textContent||id;
  for(let i=records.length-1;i>=0;i--)if(records[i].page===page&&records[i].node.querySelectorAll(selector).length>0)records.splice(i,1);
  const known=new Set(records.filter(r=>r.page===page).map(r=>r.node));
  for(const node of cards){
   if(known.has(node)){records.find(r=>r.node===node).atomicLibrary=true;continue;}
   const body=readable(node),label=node.querySelector(labelSelector)?.textContent?.trim()||title;
   records.push({page,title,label,body,node,key:norm([title,label,body].join(' ')),atomicLibrary:true});
  }
 }
 const priorNotebookReference=reference;
 reference=function(item){
  if(!item.atomicLibrary)return priorNotebookReference(item);
  return [item.title,item.label,item.body,...new Set([...item.node.querySelectorAll('a[href^="http"]')].map(a=>a.href))].filter(Boolean).join('\n');
 };
 const priorShow=showRecord;
 showRecord=function(item){
  if(item.atomicLibrary){
   if(item.page.id==='agenda'&&item.node.hidden)byId('agenda-reset')?.click();
   if(item.page.id==='gestion-nacional'&&(item.node.hidden||!item.node.isConnected||!item.node.getClientRects().length)){
    byId('gn-reset')?.click();
    item.page.querySelector('[data-gn-view=""]')?.click();
    const current=[...item.page.querySelectorAll('[data-gn-id]')].find(n=>n.dataset.gnId===item.node.dataset.gnId);
    if(current)item={...item,node:current};
   }
  }
  return priorShow(item);
 };
}
const priorCorpus=getAssistantCorpus;
const censusCircuitLimit='El circuito electoral carece de correspondencia documentada con barrios o radios censales en esta base. Sus indicadores no pueden atribuirse al circuito.';
let compactCorpus=null;
getAssistantCorpus=function(){
 if(compactCorpus)return compactCorpus;
 // Keep complete long individual records available for detailed queries. Never index structured page containers.
 compactCorpus=priorCorpus().filter(r=>{
  if(r.node?.matches?.('[data-series-group]'))return false;
  if(structuredPages.has(r.page?.id)||String(r.body||'').length>10000)return false;
  if(!r.node||r.kind||r.body.length<=3500)return true;
  // Oversized containers qualify only if they are a coherent table, figure or territorial record.
  return !!r.node.matches?.('figure,.tablewrap,table,.territorial-panel,article,[data-territory-record]')&&r.node.querySelectorAll('table').length<=1;
 });
 for(const item of compactCorpus.filter(record=>record.kind==='circuit')){

  item.body+='\n'+censusCircuitLimit;
  item.referenceText+='\n'+censusCircuitLimit;
 }
 return compactCorpus;
};
if(typeof registerAssistantSource==='function'&&typeof document!=='undefined'){
 const synonyms=[
  [/^Crucerismo/, 'cruceros|turismo de cruceros'],
  [/^Planta ocupada/, 'empleo público|empleados públicos|personal estatal'],
  [/^Puestos asalariados registrados por actividad/, 'por sector|puestos por rama'],
  [/^Personal en establecimientos industriales/, 'empleo industrial|personal industrial'],
  [/^Stock de deuda/, 'endeudamiento provincial'],
  [/^Remuneración/, 'salario|sueldo'],
  [/^Índice de precios/, 'IPC|inflación patagónica'],
  [/^Hechos vitales/, 'natalidad|mortalidad'],
 ];
 const cards=Array.from(document.querySelectorAll('[data-series-group]'),node=>{
  const label=node.querySelector('summary').textContent;
  const unit=node.querySelector('thead th:last-child').textContent;
  const observations=Array.from(node.querySelectorAll('tbody tr'),row=>row.cells[0].textContent+' · '+row.cells[1].textContent+' '+unit);
  const link=node.querySelector('a');
  const body=[label,...observations,node.querySelector('p').textContent,link.textContent+' · '+link.href].join('\n');
  const aliases=synonyms.filter(([pattern])=>pattern.test(node.dataset.seriesGroup)).flatMap(([,alias])=>alias.split('|'));
  return {label,sourceUrl:link.href,instrumentText:node.dataset.seriesLabel,seriesLabel:node.dataset.seriesLabel,title:'Indicadores · Series estadísticas',body,referenceText:body+'\nSección: #indicadores',documentKind:'indicador',documentTopics:[node.dataset.seriesGroup,node.dataset.seriesLabel,...aliases]};
 });
 registerAssistantSource('series-estadisticas',{search(query,limit=8){
  const n=normal(query);
  if(/\b(?:barrios?|circuitos?|radios? censal(?:es)?)\b/.test(n))return [];
  const law=legalKeys(query);
  if(law.length&&!/\b(?:fiscal\w*|tribut\w*|recaud\w*|finanza\w*|impuest\w*|presupuest\w*)\b/.test(n))return [];
  if(law.length)return cards.filter(item=>exactLaw(law,{...item,sourceId:'series-estadisticas'})).slice(0,limit);
  const ignored=new Set('en el la al lo le se su sus un es no de y e o tierra fuego fueguino fueguina rio grande ushuaia tolhuin provincial nacional publica publico social inversion regimen ley sector'.split(' '));
  const wanted=new Set(lexemes(query).filter(t=>!ignored.has(t)&&!/^\d+$/.test(t)));
  const cities=['Río Grande','Tolhuin','Ushuaia'];
  const requested=cities.filter(city=>n.includes(normal(city)));
  const result=[];
  for(const item of cards){
   if(requested.length&&cities.includes(item.seriesLabel)&&!requested.includes(item.seriesLabel))continue;
   const [group,label,...aliases]=item.documentTopics;
   const measure=group.split(' · ')[0];
   const hits=text=>new Set(lexemes(text).filter(t=>wanted.has(t))).size;
   const phrase=aliases.some(alias=>(' '+tokens(n).join(' ')+' ').includes(' '+normal(alias)+' '));
   // Un sector o régimen como desagregación no identifica por sí solo la medida pedida.
   const breakdown=/^(?:Puestos asalariados registrados por actividad|Remuneración media privada por actividad|Valor agregado bruto por sector|Estructura del valor agregado|Hechos vitales|Gasto tributario nacional)/.test(group);
   const vitalMeasure=group.startsWith('Hechos vitales')&&!/de referencia/i.test(label)&&hits(label);
   if(breakdown&&!hits(measure)&&!phrase&&!vitalMeasure)continue;
   if(group.startsWith('Cuenta ahorro-inversión-financiamiento')&&!/\b(presupuest\w*|gast\w*|personal|financ\w*|fiscal\w*|ingres\w*|erogac\w*|superavit|deficit|ahorro)\b/.test(n))continue;
   const lead=lexemes(label)[0];
   const primary=normal(group).startsWith(normal(label))||normal(label)==='total provincial';
   const score=hits(measure)+3*hits(label)+(phrase?8:0)+(wanted.has(lead)?4:0);
   if(score)result.push({...item,seriesScore:score+(primary?4:0),seriesGroup:group});
  }
  result.sort((a,b)=>b.seriesScore-a.seriesScore);
  const groups=new Set(),first=[],remaining=[];
  for(const record of result){
   if(groups.has(record.seriesGroup))remaining.push(record);
   else{groups.add(record.seriesGroup);first.push(record);}
  }
  return [...first,...remaining].slice(0,limit);
 }});
}
const priorSearch=searchAssistantSources;
const priorReference=researchReference;
researchReference=function(item){
 if(item.title==='Geolocalización · consulta del visor')return priorReference(item)+'\n'+censusCircuitLimit;
 const raw=item.sourceId==='series-estadisticas'?item.referenceText:priorReference(item);
 if(typeof mapResearchContext!=='undefined'&&item===mapResearchContext)return raw;
 return uniqueLines(raw);
};
`;
