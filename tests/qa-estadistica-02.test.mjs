import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {renderStatisticalSeries} from '../worker/statistical-series.mjs';
const groups=JSON.parse(readFileSync('data/series-estadisticas-tdf.json','utf8'));
test('Estadística II: integridad y renderizado de las 114 series',()=>{
 const series=groups.flatMap(g=>g.series);
 assert.equal(groups.length,20);assert.equal(series.length,114);
 assert.equal(series.flatMap(x=>x.values).filter(Number.isFinite).length,648);
 assert.equal(series.flatMap(x=>x.values).filter(v=>v===null).length,2);
 for(const g of groups){assert.ok(g.source&&g.limits&&g.url.startsWith('https://'));for(const s of g.series){assert.ok(s.label&&s.unit);assert.equal(s.values.length,g.periods.length);assert.ok(s.values.every(v=>v===null||Number.isFinite(v)));}}
 const html=readFileSync('index.html','utf8'),rendered=renderStatisticalSeries(html,groups);
 const count=s=>(s.match(/<details data-territory-record><summary>/g)||[]).length;
 assert.equal(count(rendered)-count(html),114);
});
test('Estadística II: Chromium real, corpus y recuperación dirigida', {timeout:240000},()=>{
 const tmp=mkdtempSync(join(tmpdir(),'tdf-stat-qa-'));const script='scripts/qa-estadistica-02-temporal.mjs';
 try{
 execFileSync('npm',['install','--prefix',tmp,'--no-save','--no-package-lock','--ignore-scripts','playwright@1.56.1','@sparticuz/chromium@141.0.0'],{stdio:'inherit',timeout:120000});
 writeFileSync(script,`import assert from 'node:assert/strict';
import {chromium,base,contextOptions,server} from './qa-loopback.mjs';
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS)});
 const context=await browser.newContext(contextOptions);
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base);assert.equal(response.status(),200);
 const rows=await page.evaluate(()=>{
 const cases=[
 ['Puestos asalariados registrados privados por rama de actividad','Industria manufacturera'],
 ['Cobertura laboral y empleadores asegurados en unidades productivas','Parte empleadora asegurada'],
 ['Empleo público provincial','Puestos públicos provinciales'],
 ['Empresas registradas','Empresas registradas'],
 ['Salario promedio del sector privado registrado','Tierra del Fuego']];
 return cases.map(([query,label])=>{
 const results=searchAssistantSources(query+' Tierra del Fuego '+label,12,null,()=>true,()=>true,'research');
 const refs=results.map(r=>researchReference(r));
 return {query,found:refs.some(r=>r.includes(query)&&r.includes(label)),labels:refs.map(r=>r.split('\\n')[0].slice(0,180))};
 });
 });
 console.log('STAT02_CASES '+JSON.stringify(rows));assert.equal(errors.length,0,JSON.stringify(errors));assert.ok(rows.every(r=>r.found),JSON.stringify(rows));
 await context.close();
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
`);
 const require=createRequire(join(tmp,'package.json'));const packed=require('@sparticuz/chromium');const portable=packed.default||packed;
 return portable.executablePath().then(executablePath=>{try{const args=[...portable.args.filter(a=>!['--disable-web-security','--allow-running-insecure-content'].includes(a)),'--no-sandbox','--disable-dev-shm-usage'];execFileSync(process.execPath,[script],{stdio:'inherit',timeout:90000,env:{...process.env,PLAYWRIGHT_PATH:join(tmp,'node_modules/playwright'),CHROMIUM_PATH:executablePath,PRONOIA_CHROMIUM_ARGS:JSON.stringify(args)}});}finally{rmSync(script,{force:true});rmSync(tmp,{recursive:true,force:true});}});
 }catch(e){rmSync(script,{force:true});rmSync(tmp,{recursive:true,force:true});throw e;}
});
test('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK',()=>assert.fail('Never deploy isolated QA branch'));
