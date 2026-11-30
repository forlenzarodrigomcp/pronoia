import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {platform,arch,cpus} from 'node:os';
import {chromium,devices,base,contextOptions,server} from './qa-loopback.mjs';
import {score,summary} from './retrieval-metrics.mjs';

const fixtures=JSON.parse(readFileSync(process.env.PRONOIA_FIXTURES || new URL('../tests/fixtures/retrieval.json',import.meta.url)));
const known=new Set(fixtures.flatMap(c=>[...c.essential.flat(),...c.useful,...c.forbidden]));
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,24);
const report={node:process.version,platform:platform()+' '+arch(),cpu:cpus()[0].model,
  fixtures:digest(JSON.stringify(fixtures)),screens:{}};
let browser;
try {
  for(const [screen,options] of Object.entries({desktop:{viewport:{width:1440,height:900}},mobile:{...devices['Pixel 7'],viewport:{width:390,height:844}}})){
    browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS||'[]')});
    report.chromium=browser.version();
    const context=await browser.newContext({...options,...contextOptions});
    await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.name));
    await page.goto(base);
    const indexingMs=await page.evaluate(()=>{
      const start=performance.now();
      getAssistantCorpus();
      const elapsed=performance.now()-start;
      const search=searchAssistantSources;
      searchAssistantSources=function(...args){
        const t=performance.now(),items=search(...args);
        window.evalTime+=performance.now()-t;
        window.evalHits.push(...items);
        return items;
      };
      return elapsed;
    });
    const rows=[];
    for(const c of fixtures.filter(c=>!process.env.PRONOIA_EVAL_SPLIT||c.split===process.env.PRONOIA_EVAL_SPLIT)){
      const result=await page.evaluate(c=>{
        clearMapResearchContext();
        window.evalHits=[];window.evalTime=0;
        let prompt='',items=[],refs=[];
        if(c.mode==='research'){
          byId('research-question').value=c.query;
          byId('research-find').click();
          prompt=packet.value;
          // El Asistente cita con su propio formato cuando existe (sin enlaces privados).
          const cite=typeof window.pronoiaAssistantReference==='function'?window.pronoiaAssistantReference:researchReference;
          items=researchMatches.filter(r=>researchSelected.has(r)&&prompt.includes(cite(r)));
          refs=items.map(cite);
        }else if(c.mode==='editorial'){
          creatorMaterial.value=c.query;
          creatorContext.checked=true;
          byId('creator-prepare').click();
          prompt=creatorPacket.value;
          // El Creador cita con su propio formato cuando existe (sin enlaces internos).
          const cite=typeof window.pronoiaCreatorReference==='function'?window.pronoiaCreatorReference:researchReference;
          items=creatorCandidates.filter(r=>creatorSelected.has(r)&&prompt.includes(cite(r)));
          refs=items.map(cite);
        }else{
          byId('act-description').value=c.query;
          byId('act-generate').click();
          prompt=packet.value;
          refs=[...byId('act-sources').querySelectorAll('details p')].map(p=>p.textContent).filter(r=>prompt.includes(r));
          items=refs.map(ref=>window.evalHits.find(item=>researchReference(item)===ref)||{label:'fallback',sourceId:'unresolved'});
        }
        const evidence=refs.join('\n\n---\n\n');
        return {ids:items.map(r=>(r.sourceId||r.page?.id)+':'+(r.recordId||r.label)),
          sources:items.map(r=>r.sourceId||r.page?.id),lengths:refs.map(r=>r.length),
          duplicates:refs.length-new Set(refs).size,latencyMs:window.evalTime,
          evidenceChars:evidence.length,promptChars:prompt.length,
          literal:(c.literals||[]).every(s=>(c.mode==='editorial'?prompt:evidence).includes(s)),
          material:c.mode!=='editorial'||prompt.includes(c.query)};
      },c);
      const metrics=score(c,result);
      result.ids=result.ids.map(id=>known.has(id)?id:'unjudged-'+digest(id));
      rows.push({id:c.id,category:c.category,split:c.split,mode:c.mode,...result,...metrics});
    }
    if(errors.length)throw Error('Excepciones de aplicación durante la evaluación: '+errors.join(','));
    report.screens[screen]={indexingMs,summary:summary(rows),rows};
    await context.close();
    await browser.close();browser=undefined;
  }
  writeFileSync(process.argv[2]||'eval-retrieval.json',JSON.stringify(report,null,2)+'\n');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}

