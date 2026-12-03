import {readFileSync,writeFileSync} from 'node:fs';
import {chromium,server,base,contextOptions} from '../../../../scripts/qa-loopback.mjs';
const [casesFile,outFile]=process.argv.slice(2);
const cases=JSON.parse(readFileSync(casesFile,'utf8'));
const browser=await chromium.launch({headless:true});
const out=[];
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(base+'/');
 for(const c of cases){
  await page.evaluate(()=>{location.hash='cuaderno'});await page.waitForTimeout(150);
  if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill(c.input);
  await page.locator('#research-find').click();
  const rows=await page.$$eval('#research-sources .research-source',ns=>ns.map(n=>({checked:n.querySelector('input').checked,label:n.querySelector('label span').textContent,len:n.querySelector('details p').textContent.length})));
  const status=await page.locator('#research-status').textContent();
  const packet=await page.locator('#packet').inputValue();
  // probe: what each provider would return directly
  const probe=await page.evaluate(q=>{const r={};for(const [id,p] of assistantSources){try{if(p.search)r[id]=(p.search(q,8)||[]).map(x=>x.title+' · '+x.label)}catch(e){r[id]='ERR '+e.message}}return r;},c.input);
  out.push({...c,status,rows,probe,chars:packet.length,packet});
 }
 out.push({errors});
}finally{await browser.close();server.close();}
writeFileSync(outFile,JSON.stringify(out,null,1));
