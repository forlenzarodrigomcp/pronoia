import {chromium,server,base,contextOptions} from '../../../../scripts/qa-loopback.mjs';
const qs=process.argv.slice(2);
const browser=await chromium.launch({headless:true});
try{const context=await browser.newContext({...contextOptions});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();await page.goto(base+'/');await page.waitForTimeout(300);
 for(const q of qs){const r=await page.evaluate(q=>{const res=searchAssistantSources(q,40);const p={};
  return {res:res.map(x=>x.title+' · '+x.label),trace:searchAssistantSources.trace&&{...searchAssistantSources.trace,oversize:(searchAssistantSources.trace.oversize||[]).length},profile:{topics:p.topics,terms:p.terms,places:p.places,policy:p.policy,complex:p.complex,deep:p.deep,budget:p.budget,maxEach:p.maxEach}};},q);
  console.log('\n### '+q+'\n'+JSON.stringify(r.profile)+'\ntrace '+JSON.stringify(r.trace));r.res.slice(0,12).forEach((x,i)=>console.log(' '+(i+1)+'. '+x.slice(0,150)));}
}finally{await browser.close();server.close();}
