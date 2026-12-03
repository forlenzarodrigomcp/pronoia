// Medición local de tamaño y tiempos de la página compilada (sin servicios externos).
// Uso: node scripts/medir-rendimiento.mjs <salida.json> [repeticiones]
// Para otra revisión: PRONOIA_EVAL_ROOT=<checkout> node scripts/medir-rendimiento.mjs ...
// Escritorio: 1280×900 sin limitación. Móvil: iPhone 13 con CPU 4× más lenta (emulación de Chromium).
// La transferencia se estima con el tamaño comprimido (gzip y brotli) a 1,6 y 9 Mbps; el servidor local no comprime.
import {writeFileSync} from 'node:fs';
import {gzipSync,brotliCompressSync,constants} from 'node:zlib';
import {editResearchQuestion,chromium,devices,server,base,contextOptions} from './qa-loopback.mjs';

const [outFile,reps='5']=process.argv.slice(2);
const n=Number(reps);
const median=a=>{const s=[...a].sort((x,y)=>x-y);return s[Math.floor(s.length/2)];};
const browser=await chromium.launch({headless:true});
const result={};
try{
 // Tamaño del documento tal como lo entrega el Worker.
 const auth=contextOptions.httpCredentials;
 const html=Buffer.from(await (await fetch(base+'/',{headers:{authorization:'Basic '+Buffer.from(auth.username+':'+auth.password).toString('base64')}})).arrayBuffer());
 const gz=gzipSync(html,{level:6}).length,br=brotliCompressSync(html,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}).length;
 const secs=(bytes,mbps)=>Math.round(bytes*8/(mbps*1e6)*100)/100;
 result.documento={bytes:html.length,gzip:gz,brotli:br,segundos_gzip_1_6Mbps:secs(gz,1.6),segundos_gzip_9Mbps:secs(gz,9),segundos_brotli_1_6Mbps:secs(br,1.6),segundos_brotli_9Mbps:secs(br,9)};
 for(const [label,opts,cpu] of [['escritorio',{viewport:{width:1280,height:900}},1],['movil',devices['iPhone 13'],4]]){
  const runs=[];
  for(let i=0;i<n;i++){
   const context=await browser.newContext({...opts,...contextOptions});
   await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
   const page=await context.newPage();
   const cdp=await context.newCDPSession(page);
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
   await cdp.send('Performance.enable');
   await page.goto(base+'/',{waitUntil:'load'});
   const nav=await page.evaluate(()=>{const t=performance.getEntriesByType('navigation')[0];return {dcl:t.domContentLoadedEventEnd,load:t.loadEventEnd};});
   const metrics=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
   // Interacción: primera consulta (incluye armar índices) y una segunda distinta (uso habitual).
   const ask=async q=>{await editResearchQuestion(page); await page.locator('#research-question').fill(q);const t0=Date.now();await page.locator('#research-find').click();await page.locator('#research-sources .research-source').first().waitFor();return Date.now()-t0;};
   const type=q=>page.evaluate(q=>{const box=document.getElementById('search');const t=performance.now();box.value=q;box.dispatchEvent(new Event('input',{bubbles:true}));const d=performance.now()-t;box.value='';box.dispatchEvent(new Event('input',{bubbles:true}));return d;},q);
   await page.evaluate(()=>{location.hash='cuaderno'});await page.waitForTimeout(150);
   const asistente=await ask('¿Cuántos habitantes tiene Río Grande?'),asistente2=await ask('¿Cómo evolucionó el empleo industrial?');
   const buscador=await type('¿Cuántos habitantes tiene Río Grande?'),buscador2=await type('¿Cómo evolucionó el empleo industrial?');
   runs.push({dcl:nav.dcl,load:nav.load,scriptSeg:metrics.ScriptDuration,heapMB:metrics.JSHeapUsedSize/1048576,asistente,asistente2,buscador,buscador2});
   await context.close();
  }
  const k=Object.keys(runs[0]);
  result[label]={cpu:cpu+'×',repeticiones:n,mediana:Object.fromEntries(k.map(x=>[x,Math.round(median(runs.map(r=>r[x]))*100)/100])),corridas:runs};
 }
}finally{await browser.close();server.close();}
writeFileSync(outFile,JSON.stringify(result,null,1));
console.log(JSON.stringify({documento:result.documento,escritorio:result.escritorio?.mediana,movil:result.movil?.mediana}));
