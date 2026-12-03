import {writeFileSync} from 'node:fs';
import {chromium,server,base,contextOptions} from '../../../../scripts/qa-loopback.mjs';
const checks={
 T01:['gasto tributario','ingresos provinciales','personal en establecimientos industriales','empleo industrial'],
 T04:['planta ocupada','aprender'],
 T05:['planta ocupada'],
 T06:['regal','hidrocarburos'],
 T10:['stock de deuda','deuda'],
 T11:['hechos vitales','matrícula del nivel primario'],
 T13:['crucerismo','ocupación hotelera','coparticipación transferida','coyuntura provincial'],
 T14:['exportac','producción de hidrocarburos','pesca'],
 T15:['hacinamiento','barrios y radios'],
 T17:['previsi'],
 T18:['plan 2027'],
 T19:['puestos asalariados registrados por actividad','planta ocupada'],
 T20:['salud mental','discapacidad']
};
const cases=JSON.parse((await import('node:fs')).readFileSync(process.argv[2],'utf8'));
const browser=await chromium.launch({headless:true});const out={};
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();await page.goto(base+'/');await page.waitForTimeout(300);
 out.corpus=await page.evaluate(()=>{const all=getAssistantCorpus();const c={};for(const r of all){const k=r.sourceId||r.page?.id||'?';c[k]=(c[k]||0)+1}return {total:all.length,bySource:c,providers:[...assistantSources.keys()]};});
 for(const c of cases){const keys=checks[c.id];if(!keys)continue;
  out[c.id]=await page.evaluate(([q,keys])=>{
   const big=searchAssistantSources(q,40).map(x=>x.title+' · '+x.label);
   const all=getAssistantCorpus();
   const n=s=>String(s||'').toLowerCase();
   const exist={};
   for(const k of keys){exist[k]=all.filter(r=>n(r.title+' '+r.label+' '+r.body).includes(k)).slice(0,6).map(r=>(r.sourceId||r.page?.id)+' :: '+r.title+' · '+r.label);
     exist[k+' @rank']=big.map((x,i)=>n(x).includes(k)?i+1:0).filter(Boolean);}
   return {top40:big,exist};
  },[c.input,keys]);
 }
}finally{await browser.close();server.close();}
writeFileSync(process.argv[3],JSON.stringify(out,null,1));
