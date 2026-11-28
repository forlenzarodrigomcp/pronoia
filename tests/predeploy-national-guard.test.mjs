// Temporary isolated QA: no production deployment can pass this guard.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire, registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
test('REAL CHROMIUM: Gestió​n Nacional empaquetada con Wrangler', {timeout:300000},async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'pronoia-national-qa-'));
 const configFile=resolve('wrangler.qa-temporal.json');
 let browser,server;
 try{
  execFileSync('npm',['install','--prefix',tmp,'--no-save','--no-package-lock','--ignore-scripts','wrangler@4.169.0','playwright@1.56.1','@sparticuz/chromium@141.0.0'],{stdio:'inherit',timeout:150000});
  const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
  delete config.build;
  writeFileSync(configFile,JSON.stringify(config));
  const out=join(tmp,'bundle');
  execFileSync(process.execPath,[join(tmp,'node_modules/wrangler/bin/wrangler.js'),'deploy','--dry-run','--config',configFile,'--outdir',out],{stdio:'inherit',timeout:90000,env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
  const filename=readdirSync(out).find(name=>/\.(js|mjs)$/.test(name));
  assert.ok(filename,'No se encontró el bundle real');
  writeFileSync(join(out,'package.json'),'{"type":"module"}');
  const bundleRoot=pathToFileURL(out+'/').href;
  const hooks=registerHooks({load(url,context,nextLoad){
    if(url.startsWith(bundleRoot)&&url.endsWith('.html')){
      return {format:'module',shortCircuit:true,source:'export default '+JSON.stringify(readFileSync(new URL(url),'utf8'))+';'};
    }
    return nextLoad(url,context);
  }});
  const {default:worker}=await import(pathToFileURL(join(out,filename)).href);
  hooks.deregister();
  const env={PRONOIA_INSTANCE:'tdf',OWNER_PASSWORD:'qa-isolated-only'};
  const request=new Request('http://localhost/',{headers:{Authorization:'Basic '+Buffer.from('rodrigo:qa-isolated-only').toString('base64')}});
  const sample=await worker.fetch(request,env);
  assert.equal(sample.status,200);
  const html=await sample.text();
  const script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]).find(s=>s.includes("gnAssistantReady"));
  assert.ok(script,'Script nacional no encontrado');
  assert.doesNotMatch(script,/\b__name\s*\(/);
  assert.ok(sample.headers.get('Content-Security-Policy').includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  assert.equal((await worker.fetch(new Request('http://localhost/'),env)).status,401);
  server=createServer(async(req,res)=>{
    try{const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(', '):v);
     const response=await worker.fetch(new Request('http://127.0.0.1'+req.url,{method:req.method,headers}),env);
     res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
    }catch(e){res.writeHead(500);res.end(String(e));}
  });
  await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
  const base='http://127.0.0.1:'+server.address().port;
  const require=createRequire(join(tmp,'package.json'));
  const {chromium}=require('playwright');
  const packed=require('@sparticuz/chromium');const portable=packed.default||packed;
  const executablePath=await portable.executablePath();
  const data=JSON.parse(readFileSync('data/gestion-nacional.json','utf8'));
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   browser=await chromium.launch({headless:true,executablePath,args:[...portable.args.filter(a=>!['--disable-web-security','--allow-running-insecure-content'].includes(a)),'--no-sandbox','--disable-dev-shm-usage']});
   const context=await browser.newContext({viewport,httpCredentials:{username:'rodrigo',password:'qa-isolated-only'}});
   const page=await context.newPage();const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await page.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
   assert.equal((await page.goto(base+'/#gestion-nacional',{waitUntil:'load'})).status(),200);
   await page.locator('#gestion-nacional.active[data-gn-ready="true"][data-gn-assistant-ready="true"]').waitFor({state:'visible',timeout:15000});
   const count=()=>page.locator('#gn-list [data-gn-id]').count();
   assert.equal(await count(),54);
   assert.equal(await page.locator('#gn-fallback').isVisible(),false);
   for(const id of ['topic','year','org','status'])assert.ok(await page.locator('#gn-'+id+' option').count()>1,'Sin opciones '+id);
   for(const view of ['medida','discurso','indicador','tdf','documento','']){
    await page.locator('[data-gn-view="'+view+'"]').click();
    assert.equal(await count(),data.records.filter(r=>view==='tdf'?r.scope==='tdf':!view||r.kind===view).length,view);
   }
   if(!(await page.locator('[data-gn-topic="Comercio exterior"]').isVisible()))await page.locator('#gn-topics summary').click();
   await page.locator('[data-gn-topic="Comercio exterior"]').click();
   assert.equal(await page.locator('#gn-topic').inputValue(),'Comercio exterior');
   assert.equal(await count(),data.records.filter(r=>r.topics.includes('Comercio exterior')).length);
   await page.locator('#gn-search').fill('ornitorrinco');
   assert.equal(await count(),0);
   assert.equal(await page.locator('#gn-empty').isVisible(),true);
   await page.locator('#gn-reset').click();
   assert.equal(await count(),54);
   await page.locator('#gn-topic').selectOption('Inflación');
   await page.locator('#gn-year').selectOption('2026');
   await page.locator('#gn-org').selectOption('INDEC');
   await page.locator('#gn-status').selectOption('estadistico');
   await page.locator('#gn-search').fill('octubre');
   assert.equal(await count(),1);
   const card=page.locator('[data-gn-id="ipc-2026"]');
   await card.locator('summary').click();
   await card.locator('[data-gn-ask]').click();
   await page.locator('#cuaderno.active').waitFor({state:'visible'});
   assert.match(await page.locator('#packet').inputValue(),/#gestion-nacional/);
   await page.evaluate(()=>location.hash='gestion-nacional');
   await page.locator('#gestion-nacional.active').waitFor({state:'visible'});
   await page.locator('[data-gn-view="documento"]').click();
   assert.equal(await page.locator('#gn-source-list li').count(),75);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Desborde');
   assert.equal(errors.length,0,errors.join('\n'));
   console.log('PASS REAL CHROMIUM NATIONAL BUNDLE '+viewport.width+'x'+viewport.height);
   await context.close();await browser.close();browser=null;
  }
 }finally{
  if(browser)await browser.close();if(server)await new Promise(ok=>server.close(ok));
  rmSync(configFile,{force:true});rmSync(tmp,{recursive:true,force:true});
 }
});
test('MANDATORY STOP: isolated QA never publishes',()=>{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');});
