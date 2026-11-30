// Offline application integration, not an external model evaluation.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chromium,devices,base,contextOptions,server} from './qa-loopback.mjs';
import {institutionalContext} from '../worker/documental/institutional-context.mjs';
const bank=JSON.parse(readFileSync(new URL('../docs/evaluacion/casos-funcionales-30.json',import.meta.url),'utf8'));
const hash=s=>createHash('sha256').update(s).digest('hex');
const report={scope:'Prompt assembly and evidence retrieval only; no external generation.',casesHash:hash(JSON.stringify(bank)),screens:{}};
let browser;
try{
 for(const [screen,options] of Object.entries({desktop:{viewport:{width:1440,height:900}},mobile:{...devices['Pixel 7'],viewport:{width:390,height:844}}})){
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS||'[]')});
  const context=await browser.newContext({...options,...contextOptions});
  await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.name));
  await page.goto(base);
  await page.evaluate(()=>{const prior=searchAssistantSources;searchAssistantSources=function(...args){const rows=prior(...args);window.functionalHits.push(...rows);return rows;}});
  const rows=[];
  for(const c of bank.cases){
   const result=await page.evaluate(({c,contract})=>{
    clearMapResearchContext();window.functionalHits=[];
    let prompt='',items=[],refs=[];
    if(c.mode==='investigacion'){
     byId('research-question').value=c.query;byId('research-find').click();prompt=packet.value;
     items=researchMatches.filter(r=>researchSelected.has(r)&&prompt.includes(researchReference(r)));
     refs=items.map(researchReference);
    }else if(c.mode==='actividad'){
     byId('act-description').value=c.query;byId('act-generate').click();prompt=packet.value;
     refs=[...byId('act-sources').querySelectorAll('details p')].map(p=>p.textContent).filter(r=>prompt.includes(r));
     items=refs.map(ref=>window.functionalHits.find(item=>researchReference(item)===ref)||{sourceId:'unresolved',label:'unresolved'});
    }else{
     document.querySelector('input[name="creator-format"][value="Libre"]').checked=true;
     creatorMaterial.value=c.query;creatorContext.checked=true;byId('creator-prepare').click();prompt=creatorPacket.value;
     items=creatorCandidates.filter(r=>creatorSelected.has(r)&&prompt.includes(researchReference(r)));
     refs=items.map(researchReference);
    }
    return {prompt,ids:items.map(r=>(r.sourceId||r.page?.id)+':'+(r.recordId||r.label)),contractCount:prompt.split(contract).length-1,materialPreserved:prompt.includes(c.query),duplicates:refs.length-new Set(refs).size,refs:refs.length};
   },{c,contract:institutionalContext});
   const required=c.expectedEvidence.split('; ').filter(s=>/^(gestion-nacional|normativa|censo2022|recursos-publicos):/.test(s));
   // Some expected labels are descriptions, not exact IDs. Preserve those for manual review.
   const manual=c.id==='func-10';
   const missing=manual?[]:required.filter(id=>!result.ids.some(actual=>actual===id||actual.startsWith(id+' —')||actual.startsWith(id+' ·')));
   const expectNone=['func-12','func-13','func-14','func-22','func-23','func-24','func-25','func-28','func-30'].includes(c.id);
   const exclusiveCases=['func-02','func-04','func-05'];
   const exactRequested=exclusiveCases.includes(c.id)
    ? result.ids.length===required.length&&required.every(id=>result.ids.includes(id))
    : c.id!=='func-07'||!result.ids.some(id=>id.includes('Puerto Río Grande'));
   const checks={exactRequested,contract:result.contractCount===1,material:result.materialPreserved,uniqueEvidence:result.duplicates===0,resolved:!result.ids.some(id=>id.startsWith('unresolved:')),noUnexpectedEvidence:!expectNone||result.refs===0,expectedEvidence:missing.length===0};
   const row={id:c.id,mode:c.mode,ids:result.ids,refs:result.refs,promptChars:result.prompt.length,promptHash:hash(result.prompt),checks,missing,manualEvidenceReview:manual,answerStatus:'not_generated'};
   rows.push(row);
   // Log metadata only; never log prompt text or private source contents.
   console.log('FUNCTIONAL_ROW '+screen+' '+JSON.stringify(row));
  }
  report.screens[screen]={rows,appErrors:errors,checksPassed:rows.filter(r=>Object.values(r.checks).every(Boolean)).length};
  console.log('FUNCTIONAL_SUMMARY '+screen+' '+JSON.stringify({cases:rows.length,checksPassed:report.screens[screen].checksPassed,appErrors:errors}));
  await context.close();await browser.close();browser=undefined;
 }
 writeFileSync(process.argv[2]||'functional-integration.json',JSON.stringify(report,null,2)+'\n');
 if(Object.values(report.screens).some(s=>s.appErrors.length||s.rows.some(r=>Object.values(r.checks).some(ok=>!ok))))throw Error('Functional integration checks failed; inspect metadata.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
