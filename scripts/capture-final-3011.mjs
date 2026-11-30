import {readFileSync} from 'node:fs';
import {chromium,base,contextOptions,server} from './qa-loopback.mjs';
const rows=JSON.parse(readFileSync('docs/evaluacion/consultas-etapa4-20261130.json','utf8'));
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS||'[]')});
 const context=await browser.newContext({...contextOptions,viewport:{width:1440,height:900}});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();
 await page.goto(base);
 for(const row of rows){
  const result=await page.evaluate(row=>{
   clearMapResearchContext();
   let prompt='',refs=[];
   if(row.mode==='research'){
    byId('research-question').value=row.query;byId('research-find').click();prompt=packet.value;
    refs=researchMatches.filter(r=>researchSelected.has(r)).map(r=>(r.sourceId||r.page?.id)+' · '+r.label);
   }else if(row.mode==='editorial'){
    for(const r of document.querySelectorAll('input[name="creator-format"]'))r.checked=r.value===row.format;
    creatorMaterial.value=row.query;creatorContext.checked=true;byId('creator-prepare').click();prompt=creatorPacket.value;
    refs=creatorCandidates.filter(r=>creatorSelected.has(r)).map(r=>(r.sourceId||r.page?.id)+' · '+r.label);
   }else{
    byId('act-description').value=row.query;byId('act-context').click();prompt=packet.value;
    const p=window.pronoiaActivityContext(row.query,[]).context;
    refs=p.cards.map(c=>c.title);
   }
   return {id:row.id,prompt,refs,chars:prompt.length};
  },row);
  const normalize=s=>s.replace(/http:\/\/127\.0\.0\.1:\d+/g,'http://127.0.0.1:PORT');
  const same=normalize(result.prompt)===normalize(row.prompt);
  console.log('QA_CAPTURE_STATUS '+row.id+' '+(same?'SAME':'CHANGED')+' '+result.chars);
  if(!same)console.log('QA_CAPTURE_ROW '+JSON.stringify(result));
 }
 console.log('QA_CAPTURE_COMPLETE '+rows.length);
 await context.close();
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
