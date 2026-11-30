export const ranking = String.raw`
const filler=new Set('segun hay provincial provincialmente provincia nacion nacional municipio departamento departamentos incluye sobre solo para quiero cual que como tiene tienen saber informado informaron fuente fuentes buscar busco busca dame mostrame mostra documento documentos ficha fichas institucional visita visitar reunion necesito dos paginas pagina segun indica indicar indicando identifica alcance dato local cifra indice provincia hasta entre habia cuanto fueron fue son del las los por con una una un desde hacia hoy durante periodo entre actividad consulta informacion registrado registraron ultimo existentes existe antecedente antecedentes'.split(' '));
function lexemes(text){
 return tokens(text).filter(w=>w.length>1&&!stop.has(w)&&!filler.has(w)).map(w=>w.length>5&&w.endsWith('es')&&/[rlnd]es$/.test(w)?w.slice(0,-2):w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
}
const vectors=new WeakMap();
function vector(item){
 if(vectors.has(item))return vectors.get(item);
 const record=evidenceRecord(item);
 const title=lexemes(record.label+' '+record.topics.join(' '));
 const body=lexemes(record.text+' '+(record.period||''));
 const tf=new Map();
 for(const w of body)tf.set(w,(tf.get(w)||0)+1);
 for(const w of title)tf.set(w,(tf.get(w)||0)+3);
 const v={tf,length:body.length+title.length};
 vectors.set(item,v);return v;
}
let indexedCorpus,lexicalStats;
function corpusStats(corpus){
 if(indexedCorpus===corpus)return lexicalStats;
 const df=new Map();let count=0,length=0;
 for(const item of corpus){
  if(item.kind)continue;
  const v=vector(item);length+=v.length;count++;
  for(const w of v.tf.keys())df.set(w,(df.get(w)||0)+1);
 }
 indexedCorpus=corpus;lexicalStats={df,count,average:length/(count||1)||1};
 return lexicalStats;
}
function lexicalScore(terms,item,stats){
 const v=vector(item),normalizer=1.2*(.3+.7*v.length/stats.average);
 let value=0;
 for(const t of terms){
  const tf=v.tf.get(t)||0;
  if(!tf)continue;
  const df=stats.df.get(t)||1;
  value+=Math.log1p((stats.count-df+.5)/(df+.5))*tf*2.2/(tf+normalizer);
 }
 return value;
}
function legalKeys(text){
 const n=normal(text).replace(/\.(?=\d{3}\b)/g,'');
 const re=/\b(ley|decreto|resolucion|norma|ordenanza)\s+(?:general(?: conjunta)?\s+)?(?:(provincial|territorial|nacional|municipal)\s+)?(?:de\s+(?:ushuaia|rio grande|tolhuin)\s+)?(?:(?:fictici[ao]|hipotetic[ao]|supuest[ao]|inexistente)\s+)?(?:n[°º.]?\s*)?(\d+)(?:\s*\/\s*(\d{4}))?\b/g;
 return [...n.matchAll(re)].map(m=>({type:m[1],scope:m[2],number:m[3],year:m[4]}));
}
function exactLaw(keys,item){
 if(!['normativa','gestion-nacional','banco-legislativo'].includes(item.sourceId))return false;
 const text=[item.label,item.sourceId==='gestion-nacional'?item.instrumentText:''].join(' ');
 return legalKeys(text).some(actual=>keys.some(want=>actual.number===want.number&&(!want.year||want.year===actual.year)
  &&(want.type==='norma'||want.type===actual.type)&&(!want.scope||want.scope===(actual.scope||(item.sourceId==='gestion-nacional'?'nacional':null)))));
}
// A price refers to a named good. A shared word such as "precio" cannot identify it.
function priceObject(query){
 const n=normal(query);
 // Match explicit prices, not a general question about inflation or public spending.
 const named=n.match(/\b(?:precio|cotizacion|costo unitario)(?:\s+(?:medio|promedio|local|minorista|mayorista|actual|estimado|unitario))*\s+(?:(?:por|el|la)\s+(?:kilo(?:gramo)?s?|litros?|galon(?:es)?|toneladas?|metros? cubicos?|unidades?|docenas?)\s+)?(?:de(?:l)?\s+)(?:(?:la|los|las|el)\s+)?(.+)/);
 const asked=n.match(/\b(?:cuanto (?:cuesta|vale|sale|se paga por)|a cuanto se vende)\s+(.+)/);
 if(!named&&!asked)return null;
 let object=(named||asked)[1].split(/[,;?.]|\b(?:segun|durante|entre|para|desde|hasta|en)\b/)[0].trim();
 object=object.replace(/^(?:(?:comprar|adquirir|pagar por)\s+)?(?:(?:el|la|los|las|un|una)\s+)?(?:(?:kilo|kilogramo|litro|galon|tonelada|metro cubico|unidad|docena)\s+de\s+)?/,'');
 return lexemes(object).filter(t=>!/^\d+$/.test(t));
}
function compatiblePrice(terms,item){
 if(terms===null)return true;
 if(!terms.length)return false;
 const v=vector(item);
 return terms.every(t=>v.tf.has(t))&&/\b(precio|precios|cotiza\w*|costo unitario)\b/.test(normal(item.label+' '+item.body));
}
const catalogCache=new WeakMap();
function catalogItems(provider){
 if(!catalogCache.has(provider))catalogCache.set(provider,provider.enumerate());
 return catalogCache.get(provider);
}
`;
