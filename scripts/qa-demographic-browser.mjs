// Full-page local browser regression. Run with Playwright installed; no external connections or deployments.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium} from 'playwright';
import {renderCensusHtml} from '../worker/census2022-view.mjs';
import {buildBarriosReference} from '../worker/barrios-reference.mjs';
import {serve} from '../worker/serve.mjs';

const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const census=JSON.parse(read('data/censo2022-tdf.json'));
const barrios=buildBarriosReference(JSON.parse(read('data/barrios_sspe.json')));
const html=renderCensusHtml(read('index.html'),census,barrios);
const server=createServer(async(req,res)=>{
 try{
  const r=await serve(new Request('http://127.0.0.1'+req.url,{method:req.method}),{},html);
  res.writeHead(r.status,Object.fromEntries(r.headers));
  res.end(req.method==='HEAD'?undefined:Buffer.from(await r.arrayBuffer()));
 }catch(e){res.writeHead(500);res.end(String(e));}
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const base='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport});
  try{
   const page=await context.newPage();
   const errors=[],failed=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   page.on('requestfailed',r=>failed.push(r.url()+' '+r.failure()?.errorText));
   page.on('response',r=>{if(r.status()>=400)failed.push(r.url()+' '+r.status());});
   await page.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
   const q=id=>page.locator('#census22-'+id);
   const go=async id=>{await page.evaluate(id=>{location.hash=id;},id);await page.locator('#'+id+'.active').waitFor({state:'visible'});};
   const overflow=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Horizontal overflow: '+viewport.width);
   const response=await page.goto(base+'/#perfil-sociodemografico',{waitUntil:'load'});
   assert.equal(response.status(),200);
   assert.ok(response.headers()['content-security-policy'].includes("connect-src 'none'"));
   await q('profile').waitFor({state:'visible'});
   assert.equal(await q('profile-content').locator('.census-profile-card').count(),10);
   assert.match(await q('profile-content').innerText(),/184\.958/);
   assert.match(await q('profile-content').innerText(),/66\.187/);
   assert.equal(await page.locator('aside a[data-id="perfil-sociodemografico"][aria-current="page"]').count(),1);
   await overflow();
   assert.deepEqual(await q('places').locator('button').allTextContents(),['Toda la provincia','Río Grande','Ushuaia','Tolhuin']);
   await q('places').getByRole('button',{name:'Ushuaia',exact:true}).click();
   assert.equal(await q('scope').inputValue(),'Ushuaia|U');
   assert.match(await q('place-note').innerText(),/no necesariamente todo el municipio/);
   await q('scope').locator('xpath=ancestor::details').evaluate(d=>{d.open=true;});
   await q('scope').selectOption('Ushuaia');
   await q('group').selectOption('Salud');
   assert.equal(await q('profile-content').locator('.census-profile-card').count(),3);
   assert.match(await q('profile-content').innerText(),/60\.414/);
   await q('profile-ai').click();
   await page.locator('#cuaderno.active').waitFor({state:'visible'});
   assert.match(await page.locator('#research-map-summary').innerText(),/Departamento Ushuaia/);
   assert.match(await page.locator('#packet').inputValue(),/60\.414/);
   assert.match(await page.locator('#packet').inputValue(),/#perfil-sociodemografico/);
   await page.locator('#research-map-clear').click();
   await go('perfil-sociodemografico');
   await q('tabs').locator('[data-view="comparison"]').click();
   await q('other').selectOption('Ushuaia');
   assert.equal(await q('compare-ai').isDisabled(),true);
   await q('other').selectOption('Río Grande');
   await q('compare-group').selectOption('Salud');
   assert.equal(await q('compare-content').locator('tbody tr').count(),3);
   assert.match(await q('compare-content').innerText(),/Departamento Río Grande/);
   await overflow();
   await q('places').getByRole('button',{name:'Río Grande',exact:true}).click();
   await q('tabs').locator('[data-view="map-view"]').click();
   await q('map').waitFor({state:'visible'});
   assert.equal(await q('dept').inputValue(),'94008');
   assert.ok(await q('map').locator('[data-radio]').count()>0);
   assert.ok(await q('map').locator('.census-streets path').count()>5000);
   const initial=await q('map').getAttribute('viewBox');
   await q('neighborhood-search').fill('Chacra XIII');
   await q('neighborhood-choice').selectOption('Río Grande|Chacra XIII');
   assert.ok(await q('map').locator('.census-neighborhood').count()>0);
   assert.notEqual(await q('map').getAttribute('viewBox'),initial);
   assert.equal(await q('radio').inputValue(),'');
   assert.match(await q('neighborhood-note').innerText(),/no al barrio/);
   await q('neighborhood-ai').click();
   await page.locator('#cuaderno.active').waitFor({state:'visible'});
   assert.match(await page.locator('#packet').inputValue(),/No contiene población/);
   await page.locator('#research-map-clear').click();
   await go('perfil-sociodemografico');
   await q('street-details').locator('summary').click();
   await q('street-search').fill('ALFONSINA');
   await q('street-choice').selectOption('0');
   assert.equal(await q('map').locator('.census-neighborhood').count(),0);
   assert.equal(await q('map').locator('.census-street-marker').count(),1);
   const zoom=await q('map').getAttribute('viewBox');
   await q('plus').click();
   assert.notEqual(await q('map').getAttribute('viewBox'),zoom);
   await q('reset').click();
   assert.equal(await q('map').getAttribute('viewBox'),initial);
   await q('map').locator('[data-radio]').first().focus();
   await page.keyboard.press('Enter');
   assert.match(await q('detail').textContent(),/Código censal/);
   await q('places').getByRole('button',{name:'Tolhuin',exact:true}).click();
   assert.equal(await q('dept').inputValue(),'94011');
   await overflow();
   await go('geolocalizacion');
   assert.equal(await page.locator('#electoral25').isVisible(),true);
   assert.equal(await page.locator('#perfil-sociodemografico').isVisible(),false);
   assert.equal(await page.locator('#census22-mode a[href="#perfil-sociodemografico"]').count(),1);
   await page.locator('#census22-mode a').click();
   await page.locator('#perfil-sociodemografico.active').waitFor({state:'visible'});
   assert.equal(errors.length,0,errors.join('\n'));
   assert.equal(failed.length,0,failed.join('\n'));
   console.log('PASS navegador real '+viewport.width+'×'+viewport.height+' · perfil, comparación, mapa, barrios, calles, IA y geolocalización');
  }finally{await context.close();}
 }
}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
