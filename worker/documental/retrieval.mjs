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
searchAssistantSources=function(query,limit=8,only=null,includeDocument=()=>true,includeSource=()=>true){
 const p=queryProfile(query);
 if(!p.n.trim()||limit<=0)return [];
 const accept=r=>includeDocument(r)&&admissible(p,r);
 // Direct handoffs keep their exact selected context; do not silently append other records from the same source.
 if(only&&typeof mapResearchContext!=='undefined'&&mapResearchContext?.sourceId===only)return [];
 const exactTable=typeof electoralTableNumber==='function'&&electoralTableNumber(query);
 if(only||exactTable||typeof registeredResearch!=='function'){
  return selectComplete(priorSearch(query,Math.max(limit,12),only,accept,includeSource),p.budget,p.maxEach,researchReference,limit);
 }
 let structured=[];
 // Each provider gets its own retrieval window; one busy source cannot exhaust the candidate pool.
 if(typeof assistantSources!=='undefined'&&assistantSources.size){
  for(const [id,provider] of assistantSources){
   if(!includeSource(id,provider))continue;
   try{structured.push(...registeredResearch(query,p.deep?24:12,id,includeSource));}catch(e){console.warn('Pronoia: proveedor de consulta no disponible: '+id);}
  }
 }else structured=registeredResearch(query,12,null,includeSource);
 const all=getAssistantCorpus().filter(accept);
 const geographic=p.geo?rankResearch(query,all.filter(r=>r.kind),p.deep?24:12):[];
 const candidates=[...structured.filter(r=>admissible(p,r)),...all.filter(r=>!r.kind),...geographic];
 const ranked=candidates.map((item,index)=>({item,index,score:relevance(p,item)}))
 .filter(x=>x.score>0||x.item.sourceId==='normativa'||(typeof assistantSources!=='undefined'&&assistantSources.get(x.item.sourceId)?.guidanceOnly))
 .sort((a,b)=>b.score-a.score||a.index-b.index);
 // When the user expressly asks for the legal library or professional criteria, preserve provider results.
 for(const x of ranked)if(!x.score)x.score=3;
 const top=ranked[0]?.score||0,threshold=Math.max(3,top*(p.deep?0.12:0.20));
 const eligible=ranked.filter(x=>x.score>=threshold||x.item.sourceId==='normativa'&&p.policy||typeof assistantSources!=='undefined'&&assistantSources.get(x.item.sourceId)?.guidanceOnly);
 return selectComplete(diversify(eligible.slice(0,p.deep?160:80),p),p.budget,p.maxEach,researchReference,limit);
};
`;
