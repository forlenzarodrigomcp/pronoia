export const retrieval = String.raw`const indexCache=new WeakMap();
function fields(item){
 if(indexCache.has(item))return indexCache.get(item);
 const title=normal(item.title),label=normal(item.label),body=normal(item.body);
 const tw=tokens(title),lw=tokens(label),bw=tokens(body);
 const f={title,label,body,tw,lw,bw,lt:concepts(lw,label),bt:concepts(bw,body),tt:concepts(tw,title)};
 indexCache.set(item,f);return f;
}
function admissible(p,item){
 const id=item.page?.id||'';
 if((item.kind||id==='geolocalizacion')&&!p.geo)return false;
 if(electoralPages.has(id)&&!p.election&&!p.geo)return false;
 if(item.sourceId==='mesa-electoral'&&!p.election)return false;
 if(id==='encuestas'&&!p.opinion)return false;
 if(id==='editorial'||id==='fuentes'||id==='actividades')return false;
 const territory=item.node?.closest?.('[data-territory]')?.dataset?.territory;
 if(territory&&territory!=='prov'&&p.places.length&&!p.places.includes(territory))return false;
 if(territory&&territory!=='prov'&&!p.places.length&&!p.complex)return false;
 return true;
}
function relevance(p,item){
 const f=fields(item),id=item.page?.id||'',territory=item.node?.closest?.('[data-territory]')?.dataset?.territory;
 const direct=p.terms.filter(t=>matches(f.lw,t)||matches(f.bw,t));
 const titleDirect=direct.filter(t=>matches(f.lw,t));
 const labelTopics=p.topics.filter(t=>f.lt.includes(t)),bodyTopics=p.topics.filter(t=>f.bt.includes(t));
 const hits=p.topics.filter(t=>f.lt.includes(t)||f.bt.includes(t));
 const exactLegal=p.legalNumbers.some(num=>[f.label,f.body].some(x=>x.replace(/(\d)\.(?=\d)/g,'$1').match(new RegExp('\\b(?:ley|decreto|resolucion)(?: provincial| nacional| territorial)?\\s+'+num+'\\b'))));
 const qualifiedGeo=p.geo&&!!item.kind;
 const namedOnly=!p.terms.length&&!p.topics.length&&p.places.length&&territory&&p.places.includes(territory);
 // Page titles alone are not evidence of subject relevance.
 if(!hits.length&&!direct.length&&!exactLegal&&!qualifiedGeo&&!namedOnly)return 0;
 if(p.topics.length&&!hits.length&&!exactLegal&&!qualifiedGeo)return 0;
 let score=labelTopics.length*14+bodyTopics.length*6+titleDirect.length*7+direct.length*3;
 if(exactLegal)score+=100;
 if(qualifiedGeo)score+=8;
 if(territory&&p.places.includes(territory))score+=10;
 if(territory==='prov'&&!p.places.length)score+=6;
 if(namedOnly)score+=9;
 if(item.sourceId==='gestion-nacional'&&p.namedNational)score+=8;
 if(p.namedProvince&&item.sourceId==='gestion-nacional'&&!p.namedNational)score-=5;
 if(p.policy&&(item.sourceId==='normativa'||item.sourceId==='banco-legislativo'))score+=6;
 if(!p.policy&&(item.node?.closest?.('[data-area-content]')?.dataset?.areaContent==='politicas'||item.sourceId==='banco-legislativo'))score-=10;
 if(/\b(tasa|estadistic\w*|censo|indicador\w*|cuanto\w*|evolucion\w*)\b/.test(p.n)&&/\d/.test(f.body))score+=4;
 if(!p.opinion&&id==='encuestas')return 0;
 // Distinguish private and public employment when the user requests only one category.
 const privateOnly=/\b(?:empleo|trabajo|sector) privado\b/.test(p.n)&&!/\bpublic[oa]\b/.test(p.n);
 const publicOnly=/\b(?:empleo|trabajo|sector) publico\b/.test(p.n)&&!/\bprivad[oa]\b/.test(p.n);
 if(privateOnly&&id==='empleo')return 0;
 if(publicOnly&&/\bempleo privado\b/.test(f.label)&&!/\bpublic[oa]\b/.test(f.body))return 0;
 return Math.max(0,score);
}
function diversify(ranked,p){
 const result=[],counts=new Map();
 // Prefer different evidence families, without forcing weak candidates or discarding long series.
 while(ranked.length){
  let best=0,bestValue=-Infinity;
  for(let i=0;i<ranked.length;i++){
   const x=ranked[i],group=x.item.sourceId||x.item.page?.id||x.item.title;
   const count=counts.get(group)||0,value=x.score-count*(p.complex?3:7);
   if(value>bestValue){best=i;bestValue=value;}
  }
  const x=ranked.splice(best,1)[0],group=x.item.sourceId||x.item.page?.id||x.item.title;
  result.push(x.item);counts.set(group,(counts.get(group)||0)+1);
 }
 return result;
}
searchAssistantSources=function(query,limit=8,only=null,includeDocument=()=>true,includeSource=()=>true,mode='research'){
 const p=queryProfile(query),comm=mode!=='research';
 if(!p.n.trim()||limit<=0)return [];
 if(only&&typeof mapResearchContext!=='undefined'&&mapResearchContext?.sourceId===only)return [];
 const trace={omitted:0,budget:0,duplicate:0,scope:0,failed:[]};
 searchAssistantSources.trace=trace;
 const legal=legalKeys(query);
 const radio=p.n.match(/\b(?:radio(?: censal)?\s+)?(94\d{7})\b/);
 const exactTable=typeof electoralTableNumber==='function'&&electoralTableNumber(query);
 const anniversary=/\baniversarios?\b/.test(p.n)&&p.places.length;
 const priceTerms=priceObject(p.n);
 const memoryYears=/\bmemorias?(?: detalladas?)? (?:del estado de la nacion|de la nacion|de (?:19|20)\d{2})\b/.test(p.n)?[...new Set(p.n.match(/\b(?:19|20)\d{2}\b/g)||[])]:[];

 const charter=/\bcartas? organic[ao]s?\b/.test(p.n);
 const namedBankJurisdiction=typeof assistantSources!=='undefined'&&!!assistantSources.get('banco-legislativo')?.matchesJurisdiction?.(query);
 const legislative=/\b(legislativ[oa]s?|legislatura|proyecto de ley|expedientes?|ordenanzas?)\b/.test(p.n)||namedBankJurisdiction&&/\b(proyectos?|iniciativas?|propuestas?)\b/.test(p.n);
 const placeNames={rg:'Río Grande',ush:'Ushuaia',tol:'Tolhuin'};
 const source=only||(exactTable?'mesa-electoral':radio?'censo2022':null)||(anniversary?'agenda-fueguina':charter?'normativa':legislative&&!legal.length?'banco-legislativo':null);
 const budget=mode==='activity'?6000:p.budget;
 const accept=r=>admissible(p,r)&&(!comm||communicationEligible(evidenceRecord(r)));
 if(typeof registeredResearch!=='function')return selectComplete(priorSearch(query,limit,source,r=>includeDocument(r)&&accept(r),includeSource),budget,p.maxEach,researchReference,limit);
 if(comm&&(p.election||p.opinion||/\b(segmentar|persuadir|intencion de voto)\b/.test(p.n)))return [];
 if(/\bbarrio\b/.test(p.n)&&/\b(censo|censal|nbi)\b/.test(p.n)&&!radio)return [];
 const structured=[],seenIds=new Set();
 const terms=[...new Set(lexemes(query))];
 if(!terms.length&&!source&&!p.topics.length)return [];
 const censusQuery=query.replace(/necesidades b[aá]sicas insatisfechas/gi,'NBI');
 for(const [id,provider] of typeof assistantSources==='undefined'?[]:assistantSources){
  if((source&&source!==id)||!includeSource(id,provider))continue;
  if(comm&&!publicSources.has(id))continue;
  try{
   if(provider.enumerate){
    structured.push(...catalogItems(provider));
   }else{
    const requests=anniversary&&id==='agenda-fueguina'?p.places.map(k=>'aniversario '+placeNames[k]):
     charter&&id==='normativa'?p.places.map(k=>'Carta Orgánica de '+placeNames[k]):[id==='censo2022'?censusQuery:query];
    for(const request of requests)structured.push(...registeredResearch(request,p.deep?32:16,id,includeSource));
   }
  }catch{trace.failed.push(id);}
 }
 if(typeof assistantSources==='undefined'||!assistantSources.size)structured.push(...registeredResearch(query,12,source,includeSource));
 const all=getAssistantCorpus();
 const stats=corpusStats(all);
 const geographic=!source&&!legal.length&&p.geo?rankResearch(query,all.filter(r=>r.kind),12):[];
 const staticItems=source||legal.length?[]:all.filter(r=>!r.kind&&includeDocument(r));
 const ranked=[];
 const quantitative=/\b(cuant\w*|matricula|serie|estadistic\w*|proporcion|porcentaje|tasa|indicador\w*)\b/.test(p.n);
 const onshoreOnly=p.n.includes('onshore')&&!p.n.includes('offshore');
 const offshoreOnly=p.n.includes('offshore')&&!p.n.includes('onshore');
 const spn=/sector publico nacional|\bspn\b/.test(p.n);
 const apn=/administracion publica nacional|\bapn\b/.test(p.n);
 const fiscalComparison=spn&&apn&&/\b(?:caja|devengad[oa])\b/.test(p.n);
 const portWorksPlan=/\bplan(?:es)? de obras?\b/.test(p.n)&&/\bpuert[oa]s?\b/.test(p.n);
 // Preserve both requested documentary subjects in comparisons of plan and intervention.
 const portInterventionRequested=portWorksPlan&&/\bintervencion(?:es)?\b/.test(p.n);
 const openingYear=p.n.match(/\bapertura de sesiones(?: ordinarias)? (?:de |del )?(20\d{2})\b/)?.[1];
 for(const item of [...structured,...staticItems,...geographic]){
  const record=evidenceRecord(item);
  if(seenIds.has(record.id))continue;
  seenIds.add(record.id);
  // Evidence types follow explicit documentary intent; names are not requests for speeches.
  if(record.kind==='discurso'&&(p.omitSpeeches||!p.speechEvidence&&(mode==='activity'||p.measureEvidence))){trace.scope++;continue;}
  // For entrepreneurial activities, require the record itself to address the subject,
  // not just the broad economy concept or an incidental name in its body.
  if(mode==='activity'&&/\b(?:emprend\w*|mipymes?|pymes?|microempres\w*|microemprend\w*)\b/.test(p.n)){
   const subject=normal([record.label,...record.topics].join(' '));
   if(!/\b(?:emprend\w*|mipymes?|pymes?|microempres\w*|microemprend\w*|trabajo independiente|cuentaprop\w*)\b/.test(subject)){trace.scope++;continue;}
  }
  if(record.sourceId==='recursos-publicos'){
   if(!/\b(?:emprend\w*|mipymes?|pymes?|microempres\w*)\b/.test(p.n)){trace.scope++;continue;}
   if(record.scope==='rg'&&p.places.length&&!p.places.includes('rg')){trace.scope++;continue;}
  }
  if(priceTerms!==null&&!compatiblePrice(priceTerms,item)){trace.scope++;continue;}
  if(memoryYears.length&&!legal.length&&!(record.sourceId==='gestion-nacional'&&/^memoria-/.test(String(record.sourceRecordId))&&memoryYears.includes(String(record.period||'').slice(0,4)))){trace.scope++;continue;}
  if(charter&&!normal(item.label).includes('carta organica'))continue;
  const labelText=normal(item.label);
  if(fiscalComparison&&!/sector publico nacional|administracion publica nacional|\b(?:spn|apn)\b/.test(labelText)){trace.scope++;continue;}
  if(portWorksPlan&&!/\bplan(?:es)? de obras?\b/.test(normal(item.label+' '+item.body))&&!(portInterventionRequested&&/\bintervencion(?:es)?\b/.test(labelText)&&/\bpuert[oa]s?\b/.test(labelText))){trace.scope++;continue;}
  if(openingYear&&p.speechEvidence&&(record.kind!=='discurso'||!String(record.period||'').startsWith(openingYear))){trace.scope++;continue;}
  if((!p.opinion&&(record.usage==='research_only'||record.sourceId==='actores'))||
     (onshoreOnly&&labelText.includes('offshore'))||
     (offshoreOnly&&labelText.includes('onshore'))||
     (/\boficial\b/.test(p.n)&&/alternativ/.test(labelText)&&!/alternativ/.test(p.n))||
     (spn&&!apn&&labelText.includes('administracion publica nacional'))||
     (apn&&!spn&&labelText.includes('sector publico nacional'))){trace.scope++;continue;}
  if(!accept(item)||legal.length&&!exactLaw(legal,item)||radio&&!String(item.label+' '+item.body).includes(radio[1])){trace.scope++;continue;}
  if(source&&source!==item.sourceId)continue;
  if(source==='banco-legislativo'&&!lexicalScore(terms,item,stats))continue;
  if(legal.length||source){ranked.push({item,score:100+lexicalScore(terms,item,stats)});continue;}
  const lexical=lexicalScore(terms,item,stats);
  if(!lexical&&!item.sourceId&&!item.kind){
   const f=fields(item);
   if(!p.topics.some(t=>f.bt.includes(t)||f.lt.includes(t)))continue;
  }
  const thematic=relevance(p,item);
  const specialized=item.sourceId&&!['gestion-nacional'].includes(item.sourceId);
  if(!lexical&&!specialized&&(!p.topics.length||!thematic))continue;
  if(p.topics.length&&!thematic&&!specialized&&!item.sourceId)continue;
  if(!p.policy&&record.kind==='legislative')continue;
  if(!p.policy&&item.node?.closest?.('[data-area-content]')?.dataset?.areaContent==='politicas')continue;
  if(record.sourceId==='gestion-nacional'&&record.scope==='nacional'&&p.places.length&&!p.namedNational)continue;
  const label=normal(record.label),scopeHit=p.places.some(place=>label.includes(({rg:'rio grande',ush:'ushuaia',tol:'tolhuin'})[place]));
  const descriptive=quantitative&&(record.kind==='table'||record.kind==='statistic'||record.kind==='indicador');
  const pref=p.terms.filter(t=>t.length>3&&label.includes(t)).length;
  let score=lexical+Math.min(30,thematic)*.32+pref*1.8+(descriptive?6:0)+(scopeHit?3:0);
  if(specialized)score+=5;
  if(record.sourceId==='recursos-publicos'){
   if(p.places.includes(record.scope))score+=2;
   // Curated subject tags are evidence of a direct thematic match, independent of wording in a title.
   if(record.topics.some(topic=>lexemes(topic).some(term=>terms.includes(term))))score+=8;
  }
  if(record.kind==='statistic'&&/\b(censo|departamento|hogares)\b/.test(p.n))score+=12;
  if(record.period&&p.n.includes(record.period.slice(0,4)))score+=4;
  if(record.sourceId==='gestion-nacional'&&((spn&&label.includes('sector publico nacional'))||(apn&&label.includes('administracion publica nacional'))))score+=12;
  if(score>=4&&(lexical>0||thematic>=8||specialized))ranked.push({item,score});
 }
 ranked.sort((a,b)=>b.score-a.score||evidenceRecord(a.item).id.localeCompare(evidenceRecord(b.item).id));
 // A catalog card identifies its own law. An incidental mention is eligible only
 // for a requested instrument that has no dedicated normative card.
 for(const key of legal){
  if(!ranked.some(x=>x.item.sourceId==='normativa'&&exactLaw([key],x.item)))continue;
  for(let i=ranked.length-1;i>=0;i--){
   const item=ranked[i].item;
   if(item.sourceId!=='normativa'&&exactLaw([key],item)&&!legal.some(other=>other!==key&&exactLaw([other],item)))ranked.splice(i,1);
  }
 }
 const top=ranked[0]?.score||0;
 const coverage=p.topics.length>1||/\b(diferencia|ambas|ambos|comparar|compara)\b/.test(p.n);
 const ratio=p.deep?.42:coverage?.4:p.complex?.63:.73;
 const cutoff=legal.length||source?0:Math.max(5,top*ratio);
 const eligible=ranked.filter(x=>x.score>=cutoff).slice(0,80);
 const ordered=legal.length||source?eligible.map(x=>x.item):diversify(eligible,p);
 return selectComplete(ordered,budget,p.maxEach,researchReference,limit,trace);
};
`;
