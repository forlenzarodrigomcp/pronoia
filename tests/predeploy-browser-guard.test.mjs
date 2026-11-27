// This file exists ONLY on the isolated QA branch. It MUST fail so that
// the existing production build command never advances to wrangler deploy.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {renderAgenda} from '../worker/agenda.mjs';
import {renderLegislativeBank} from '../worker/legislative-bank.mjs';
import {renderCensusHtml} from '../worker/census2022-view.mjs';
import {buildBarriosReference} from '../worker/barrios-reference.mjs';
import {serve} from '../worker/serve.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('ISOLATED QA ONLY: real Chromium normativa and assistant regression', {timeout:300000},async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'pronoia-bank-qa-'));
 let browser,server;
 try {
  // Test-only free open-source package; never written to the application tree.
  execFileSync('npm',['install','--prefix',tmp,'--no-save','--no-package-lock','--ignore-scripts','playwright@1.56.1','@sparticuz/chromium@141.0.0'],{stdio:'inherit',timeout:120000});
  const require=createRequire(join(tmp,'package.json'));
  const {chromium}=require('playwright');
  const packed=require('@sparticuz/chromium');
  const portable=packed.default||packed;
  const executablePath=await portable.executablePath();
  const data=JSON.parse(read('data/banco-legislativo-federal.json'));
  const census=JSON.parse(read('data/censo2022-tdf.json'));
  const barrios=buildBarriosReference(JSON.parse(read('data/barrios_sspe.json')));
  const html=renderAgenda(renderLegislativeBank(renderCensusHtml(read('index.html'),census,barrios),data),JSON.parse(read('data/agenda-fueguina.json')));
  server=createServer(async(req,res)=>{
   try{const r=await serve(new Request('http://127.0.0.1'+req.url,{method:req.method}),{},html);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));}
   catch(e){res.writeHead(500);res.end(String(e));}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const base='http://127.0.0.1:'+server.address().port;
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   browser=await chromium.launch({headless:true,executablePath,args:[...portable.args.filter(a=>!['--disable-web-security','--allow-running-insecure-content'].includes(a)),'--no-sandbox','--disable-dev-shm-usage']});
   const context=await browser.newContext({viewport});
   const page=await context.newPage();
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const response=await page.goto(base+'/#normativa',{waitUntil:'load'});
   assert.equal(response.status(),200);
   await page.locator('#normativa.active').waitFor({state:'visible'});
   const visible=()=>page.locator('#normative-cards article:visible').count();
   const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+viewport.width);
   assert.equal(await visible(),17);
   await overflow();
   await page.locator('#normative-query').fill('ley 201');
   assert.equal(await visible(),1);
   assert.match(await page.locator('#normative-cards article:visible').innerText(),/Ley provincial 201/);
   await page.locator('#normative-query').fill('');
   await page.locator('#normative-category').selectOption('Salud');
   assert.equal(await visible(),1);
   const record=page.locator('#normative-cards article:visible');
   await record.locator('button').click();
   await page.locator('#cuaderno.active').waitFor({state:'visible'});
   assert.match(await page.locator('#packet').inputValue(),/1071/);
   assert.match(await page.locator('#packet').inputValue(),/#normativa/);
   assert.equal(await page.locator('#normative-alert').isVisible(),true);
   await page.locator('#research-map-clear').click();
   await page.locator('#research-question').fill('propuesta de financiamiento de OSEF');
   await page.locator('#research-find').click();
   const packet=await page.locator('#packet').inputValue();
   assert.match(packet,/Ley provincial 495/);
   assert.match(packet,/Ley provincial 1071/);
   assert.equal(await page.locator('#normative-alert').isVisible(),true);
   await page.locator('#research-question').fill('ornitorrincos');
   await page.locator('#research-find').click();
   assert.equal(await page.locator('#normative-alert').isVisible(),false);
   await page.evaluate(()=>location.hash='normativa');
   await page.locator('#normativa.active').waitFor({state:'visible'});
   await page.locator('#normative-category').selectOption('');
   await page.locator('#normative-query').fill('ornitorrinco');
   assert.equal(await visible(),0);
   await page.locator('#normative-query').fill('');
   assert.equal(await visible(),17);
   await page.evaluate(()=>location.hash='editorial');
   await page.locator('#editorial.active').waitFor({state:'visible'});
   await page.locator('#creator-material').fill('propuesta de financiamiento de OSEF');
   await page.locator('#creator-context').check();
   await page.locator('#creator-prepare').click();
   assert.match(await page.locator('#creator-packet').inputValue(),/1071/);
   await page.evaluate(()=>location.hash='inicio');
   await page.locator('#inicio.active').waitFor({state:'visible'});
   assert.equal(await page.locator('#inicio a.tile[href="#normativa"]').count(),1);
   await overflow();
   assert.equal(errors.length,0,errors.join('\n'));
   console.log('PASS REAL CHROMIUM NORMATIVA '+viewport.width+'x'+viewport.height);
   await context.close();
   await browser.close();browser=null;
  }
 }finally {
  if(browser)await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
  rmSync(tmp,{recursive:true,force:true});
 }
});
test('MANDATORY STOP: no production deployment from QA-only branch',()=>{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');});
