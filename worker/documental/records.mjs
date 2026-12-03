export const recordsModule = String.raw`
const recordCache=new WeakMap();
const publicPages=new Set(['trabajo','empleo','territorio','indicadores','educación','salud','estado','hidrocarburos','puerta','historia']);
const publicSources=new Set(['normativa','agenda-fueguina','banco-legislativo','gestion-nacional','recursos-publicos','conocimiento-consolidado']);
function fingerprint(value){
 let a=2166136261,b=5381;
 for(let i=0;i<value.length;i++){const c=value.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c;}
 return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
function evidenceRecord(item){
 if(recordCache.has(item))return recordCache.get(item);
 const sourceId=item.sourceId||item.page?.id||'documento';
 const label=item.label||'',text=item.body||'';
 const sourceRecordId=item.recordId??item.nativeId??null;
 const officialSeries=sourceId==='series-estadisticas'&&item.sourceUrl?.startsWith('https://www.argentina.gob.ar/economia/sechacienda/');
 const restricted=sourceId==='encuestas'||!officialSeries&&/\b(haime|vox populi|intencion de voto|imagen de dirigentes|focus group|sondeo privado|encuesta privada)\b/.test(normal([label,text,item.referenceText].join(' ')));
 const editorial=sourceId==='conocimiento-pronoia';
 const kind=item.documentKind||({normativa:'law','banco-legislativo':'legislative',censo2022:'statistic','agenda-fueguina':'public_document','mesa-electoral':'geography'}[sourceId])||
  (restricted?'survey':editorial?'guidance':item.node?.querySelector?.('table')?'table':item.kind?'geography':'other');
 const scope=item.scopeLabel||item.node?.closest?.('[data-territory]')?.dataset?.territory||null;
 const localRoute=item.page?.id||({'agenda-fueguina':'agenda','banco-legislativo':'legislativo',censo2022:'perfil-sociodemografico','mesa-electoral':'geolocalizacion','conocimiento-pronoia':'conocimiento','actividades-locales':'actividades','recursos-publicos':'actividades'}[sourceId])||sourceId;
 const record={id:sourceId+':'+(sourceRecordId??fingerprint([label,text,item.referenceText,scope].join('\n'))),sourceId,sourceRecordId,
  label,text,kind,scope,period:item.documentDate||null,topics:item.documentTopics||[],localRoute:'#'+localRoute,
  usage:restricted?'research_only':editorial?'guidance':sourceId==='actividades-locales'?'explicit_only':'factual',
  provenance:{localRoute:'#'+localRoute,sourceRecordId},measurement:item.measurement??null,
  get referenceText(){return researchReference(item);},
  visibility:restricted?'restricted':publicSources.has(sourceId)?'public':'unknown',item};
 recordCache.set(item,record);return record;
}
function communicationEligible(record){
 if(record.usage!=='factual'||record.kind==='geography')return false;
 if(publicSources.has(record.sourceId))return true;
 if(!publicPages.has(record.sourceId))return false;
 if(record.communication!==undefined)return record.communication;
 const ref=normal(researchReference(record.item));
 return record.communication=!/\b(haime|vox populi|imagen de dirigentes|intencion de voto|encuesta privada|encuesta de opinion|encuesta provincial|encuesta local|focus group|electoral|circuito electoral)\b/.test(ref)
  && /\b(indec|ipe[c]s?|ipec|opex|sip[a]|censo|ministerio|secretaria|sintys|osef|pami|boletin oficial|energia|argentina\.gob\.ar|tierradelfuego\.gob\.ar)\b/.test(ref);
}
`;
