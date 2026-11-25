import {makeCorpus,searchCorpus,composeCorpus} from './corpus.mjs';

const rates=new Map();
function allowed(request){
  const ip=request.headers.get('CF-Connecting-IP');if(!ip)return true;
  const now=Date.now(),current=rates.get(ip);
  if(current&&now-current.start<60000){if(current.count>=90)return false;current.count++;return true}
  if(rates.size>=4096){for(const [key,value] of rates)if(now-value.start>=60000)rates.delete(key);if(rates.size>=4096)rates.delete(rates.keys().next().value)}
  rates.set(ip,{start:now,count:1});return true;
}
async function boundedJSON(request){
  const limit=100000;
  if(Number(request.headers.get('Content-Length'))>limit)throw Error('too large');
  const reader=request.body?.getReader();if(!reader)throw Error('missing body');
  const chunks=[];let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>limit){await reader.cancel();throw Error('too large')}chunks.push(value)}
  const bytes=new Uint8Array(size);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length}
  return JSON.parse(new TextDecoder().decode(bytes));
}
export async function serve(request,_env,html,corpus=makeCorpus(html)){
  const headers={
    'Cache-Control':'private, no-store',
    'Referrer-Policy':'no-referrer',
    'X-Content-Type-Options':'nosniff',
    'X-Frame-Options':'DENY',
    'X-Robots-Tag':'noindex, noarchive',
    'Content-Security-Policy':"default-src 'none'; script-src 'sha256-8vHj01O9iEWt/r+DBdpydXdm7prVE9c3AVrVAWs97j0='; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
    'Cross-Origin-Resource-Policy':'same-origin'
  };
  const url=new URL(request.url),path=url.pathname;
  const send=(body,status=200,type='text/html; charset=utf-8',extra={})=>new Response(request.method==='HEAD'?null:body,{status,headers:{...headers,'Content-Type':type,...extra}});
  const json=(body,status=200)=>send(JSON.stringify(body),status,'application/json; charset=utf-8');
  if(path==='/'||path==='/index.html'){
    if(!['GET','HEAD'].includes(request.method))return send(null,405,'text/plain',{Allow:'GET, HEAD'});
    return send(corpus.shell);
  }
  if(!['/api/section','/api/query'].includes(path))return send(null,404,'text/plain');
  const origin=request.headers.get('Origin'),site=request.headers.get('Sec-Fetch-Site');
  if((origin&&origin!==url.origin)||site==='cross-site')return json({error:'Origen no permitido'},403);
  if(!allowed(request))return send(JSON.stringify({error:'Demasiadas consultas'}),429,'application/json; charset=utf-8',{'Retry-After':'60'});
  if(path==='/api/section'){
    if(!['GET','HEAD'].includes(request.method))return send(null,405,'text/plain',{Allow:'GET, HEAD'});
    const id=url.searchParams.get('id'),section=corpus.sections.get(id);
    if(!section)return send(null,404,'text/plain');
    return send(section.replace(/^<section[^>]*>/,'').replace(/<\/section>$/,''));
  }
  if(request.method!=='POST')return send(null,405,'text/plain',{Allow:'POST'});
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'Formato no admitido'},415);
  let input;try{input=await boundedJSON(request)}catch{return json({error:'Consulta no válida o demasiado extensa'},400)}
  if(!input||typeof input.query!=='string'||input.query.length>30000)return json({error:'Consulta no válida'},400);
  if(input.mode==='compose'){
    if(!Array.isArray(input.ids)||input.ids.length>4||input.ids.some(id=>typeof id!=='string'))return json({error:'Fuentes no válidas'},400);
    return json({prompt:composeCorpus(corpus,input.format,input.query,input.ids,url.origin)});
  }
  if(!['search','research','creator'].includes(input.mode))return json({error:'Modo no válido'},400);
  const offset=Number.isInteger(input.offset)&&input.offset>=0&&input.offset<=10000?input.offset:0;
  return json(searchCorpus(corpus,input.mode,input.query,offset));
}
