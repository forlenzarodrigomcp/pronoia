import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
test('PR63: real Chromium directed Activity evidence and authorization', {timeout:360000},async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'pr63-activity-'));
 const configFile=resolve('wrangler.qa-activity.json');
 const script=resolve('scripts/qa-pr63-activity-temporary.mjs');
 try{
  execFileSync('npm',['install','--prefix',tmp,'--no-save','--no-package-lock','--ignore-scripts','wrangler@4.169.0','playwright@1.56.1','@sparticuz/chromium@141.0.0'],{stdio:'inherit',timeout:150000});
  const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));delete config.build;
  writeFileSync(configFile,JSON.stringify(config));
  const out=join(tmp,'bundle');
  execFileSync(process.execPath,[join(tmp,'node_modules/wrangler/bin/wrangler.js'),'deploy','--dry-run','--config',configFile,'--outdir',out],{stdio:'inherit',timeout:90000,env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
  const filename=readdirSync(out).find(name=>/\.(js|mjs)$/.test(name));assert.ok(filename);
  writeFileSync(join(out,'package.json'),'{"type":"module"}');
  const require=createRequire(join(tmp,'package.json'));
  const packed=require('@sparticuz/chromium');const portable=packed.default||packed;
  const executablePath=await portable.executablePath();
  const args=[...portable.args.filter(a=>!['--disable-web-security','--allow-running-insecure-content'].includes(a)),'--no-sandbox','--disable-dev-shm-usage'];
  writeFileSync(script, `import assert from 'node:assert/strict';
import {chromium,base,contextOptions,server} from './qa-loopback.mjs';
const cases=[
 {id:'industrial',query:'Se realizó una reunión técnica sobre producción industrial fueguina de hornos microondas.',expected:'Hornos microondas',source:'PEP 4'},
 {id:'coparticipacion',query:'Se realizó una reunión técnica sobre coparticipación transferida al municipio de Tolhuin.',expected:'Coparticipación transferida',source:'34/2025'},
 {id:'matricula',query:'Se realizó una reunión técnica sobre matrícula del nivel primario común del departamento Ushuaia en 2019.',expected:'Matrícula del nivel primario',source:'1.16'},
 {id:'nacional',query:'Se realizó una reunión técnica sobre el piloto de evaluación formativa Acompañar de 2024.',expected:'Acompañar',source:'Memoria'}
];
let browser;const rows=[];
try{
 const unauthorized=await fetch(base);assert.equal(unauthorized.status,401);
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS)});
 const context=await browser.newContext({...contextOptions,viewport:{width:1440,height:900}});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base);assert.equal(response.status(),200);
 for(const c of cases){
  const result=await page.evaluate(c=>{
   clearMapResearchContext();
   byId('act-description').value=c.query;byId('act-generate').click();
   const prompt=packet.value;
   const refs=[...byId('act-sources').querySelectorAll('details p')].map(p=>p.textContent).filter(r=>prompt.includes(r));
   const hit=refs.find(r=>r.includes(c.expected)&&r.includes(c.source));
   return {material:prompt.includes(c.query),found:!!hit,refs:refs.length,unique:new Set(refs).size===refs.length,labels:refs.map(r=>r.split('\\n')[0].slice(0,160)),promptChars:prompt.length};
  },c);
  rows.push({id:c.id,...result});
  console.log('PR63_ACTIVITY '+JSON.stringify(rows.at(-1)));
 }
 assert.equal(errors.length,0,JSON.stringify(errors));
 assert.equal(rows.filter(r=>r.material&&r.found&&r.unique).length,cases.length,JSON.stringify(rows));
 await context.close();
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
`);
  execFileSync(process.execPath,[script],{stdio:'inherit',timeout:120000,env:{...process.env,PRONOIA_QA_BUNDLE:join(out,filename),PLAYWRIGHT_PATH:join(tmp,'node_modules/playwright'),CHROMIUM_PATH:executablePath,PRONOIA_CHROMIUM_ARGS:JSON.stringify(args)}});
 }finally{rmSync(configFile,{force:true});rmSync(script,{force:true});rmSync(tmp,{recursive:true,force:true});}
});
test('MANDATORY STOP — no publication',()=>{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');});
