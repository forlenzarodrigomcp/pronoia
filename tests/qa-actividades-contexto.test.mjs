import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
test('Contexto esencial: Chromium real, consulta final y búsqueda anterior', {timeout:360000},async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'context-activity-'));
 const configFile=resolve('wrangler.qa-activity.json');
 const script=resolve('scripts/qa-context-activity-temporary.mjs');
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
 {id:'tolhuin',query:'Encuentro sobre emprendedurismo en Tolhuin. Se planteó preocupación por la situación del empleo.',expected:'Puestos privados registrados',source:'PEP primer semestre 2025'},
 {id:'educacion',query:'Visita a una escuela de Ushuaia para conversar sobre alfabetización.',expected:'Aprender 2025',source:'Aprender'},
 {id:'salud',query:'Reunión en Río Grande sobre salud y hospitales.',expected:'Censo 2022',source:'Poblaciones'}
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
   byId('act-description').value=c.query;byId('act-context').click();
   const prompt=packet.value;
   return {material:prompt.includes(c.query),found:prompt.includes(c.expected)&&prompt.includes(c.source),context:prompt.includes('CONTEXTO ESENCIAL'),closure:prompt.includes('cierre constructivo u optimista'),status:byId('act-status').textContent,noRegistry:!prompt.includes('Registro y certificado MiPyME'),promptChars:prompt.length,prompt:c.id==='tolhuin'?prompt:undefined};
  },c);
  rows.push({id:c.id,...result});
  console.log('CONTEXT_QA '+JSON.stringify(rows.at(-1)));
 }
 assert.equal(errors.length,0,JSON.stringify(errors));
 assert.ok(rows.every(r=>r.material&&r.found&&r.context&&r.closure&&r.noRegistry),JSON.stringify(rows));
 // Existing specific mode remains usable.
 const old=await page.evaluate(()=>{clearMapResearchContext();byId('act-description').value='Se realizó una reunión técnica sobre producción industrial fueguina de hornos microondas.';byId('act-generate').click();return packet.value.includes('Hornos microondas');});
 assert.ok(old,'specific search regression');
 await context.close();
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
`);
  execFileSync(process.execPath,[script],{stdio:'inherit',timeout:120000,env:{...process.env,PRONOIA_QA_BUNDLE:join(out,filename),PLAYWRIGHT_PATH:join(tmp,'node_modules/playwright'),CHROMIUM_PATH:executablePath,PRONOIA_CHROMIUM_ARGS:JSON.stringify(args)}});
 }finally{rmSync(configFile,{force:true});rmSync(script,{force:true});rmSync(tmp,{recursive:true,force:true});}
});
test('MANDATORY STOP — no publication',()=>{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');});
