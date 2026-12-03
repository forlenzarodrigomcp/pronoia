// Evaluación de recuperación con consultas cotidianas (sin modelos externos).
// Ejecuta en Chromium local, contra el Worker, el Asistente, el buscador general, el Creador y Actividades,
// y comprueba si el material preparado contiene los hechos necesarios para responder cada pregunta.
// Uso: node scripts/eval-consultas-cotidianas.mjs <casos.json> <salida.json> [--mobile]
// Para medir otra revisión: PRONOIA_EVAL_ROOT=<checkout> node scripts/eval-consultas-cotidianas.mjs ...
// Mide documentación recuperada; no evalúa respuestas redactadas por una IA.
import {readFileSync,writeFileSync} from 'node:fs';
import {editResearchQuestion,chromium,devices,server,base,contextOptions} from './qa-loopback.mjs';

const [casesFile,outFile]=process.argv.slice(2);
const mobile=process.argv.includes('--mobile');
const cases=JSON.parse(readFileSync(casesFile,'utf8'));
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const has=(text,fact)=>fact.split('|').some(alt=>norm(text).includes(norm(alt)));

const browser=await chromium.launch({headless:true});
const out=[];let errors=[];
try{
 const context=await browser.newContext({...(mobile?devices['iPhone 13']:{viewport:{width:1280,height:900}}),...contextOptions});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(base+'/');
 for(const c of cases){
  // Asistente
  await page.evaluate(()=>{location.hash='cuaderno'});await page.waitForTimeout(100);
  await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill(c.pregunta);
  await page.locator('#research-find').click();
  const rows=await page.$$eval('#research-sources .research-source',ns=>ns.map(n=>({checked:n.querySelector('input').checked,label:n.querySelector('label span').textContent,text:n.querySelector('details p').textContent})));
  const packet=await page.locator('#packet').inputValue();
  // Buscador general (campo de búsqueda de la cabecera)
  const search=await page.evaluate(q=>{
   const box=document.getElementById('search');box.value=q;box.dispatchEvent(new Event('input',{bubbles:true}));
   const res=document.getElementById('results');
   const cards=[...res.querySelectorAll('article')].slice(0,8).map(a=>a.textContent);
   const out={heading:res.querySelector('h2')?.textContent||'',cards};
   box.value='';box.dispatchEvent(new Event('input',{bubbles:true}));
   return out;
  },c.pregunta);
  // Creador y Actividades: material que cada herramienta ofrece para el mismo texto.
  const tools=await page.evaluate(q=>{
   const ref=x=>window.pronoiaCore?.reference?window.pronoiaCore.reference(x):(x.referenceText||x.body||'');
   let creator=[],activityAuto='',activityLib=[];
   try{creator=(typeof creatorContextRows==='function'?creatorContextRows(q):[]).map(r=>({label:r.title+' · '+r.description,selected:r.selected,text:r.referenceText}));}catch(e){creator=[{label:'ERR '+e.message,text:''}]}
   try{activityAuto=window.pronoiaActivityContext?window.pronoiaActivityContext(q).referenceText:'';}catch{}
   try{activityLib=searchAssistantSources(q,6,null,()=>true,()=>true,'activity').map(x=>({label:x.title+' · '+x.label,text:ref(x)}));}catch{}
   return {creator,activityAuto,activityLib};
  },c.pregunta);
  const offered=rows.filter(r=>!r.checked).map(r=>r.text).join('\n');
  const facts=c.hechos.map(f=>({hecho:f,
   asistenteIncluido:has(packet,f),asistenteOfrecido:has(offered,f),
   buscador:has(search.cards.join('\n'),f),
   creador:has(tools.creator.map(r=>r.text).join('\n'),f),
   actividades:has(tools.activityAuto,f)||has(tools.activityLib.map(r=>r.text).join('\n'),f)}));
  out.push({id:c.id,area:c.area,tipo:c.tipo,pregunta:c.pregunta,facts,
   asistente:{chars:packet.length,incluidos:rows.filter(r=>r.checked).map(r=>r.label),ofrecidos:rows.filter(r=>!r.checked).map(r=>r.label)},
   buscador:{encabezado:search.heading,primeros:search.cards.map(t=>t.slice(0,140))},
   creador:tools.creator.map(r=>(r.selected?'[x] ':'[ ] ')+r.label),
   actividades:{autoChars:tools.activityAuto.length,biblioteca:tools.activityLib.map(r=>r.label)}});
 }
}finally{await browser.close();server.close();}
const total=f=>out.reduce((a,c)=>a+(c.facts.every(x=>x[f])?1:0),0);
const any=f=>out.reduce((a,c)=>a+(c.facts.every(x=>x[f[0]]||x[f[1]])?1:0),0);
const resumen={casos:out.length,dispositivo:mobile?'móvil':'escritorio',
 asistente_incluido:total('asistenteIncluido'),asistente_incluido_u_ofrecido:any(['asistenteIncluido','asistenteOfrecido']),
 buscador:total('buscador'),creador:total('creador'),actividades:total('actividades'),
 mediana_caracteres:out.map(c=>c.asistente.chars).sort((a,b)=>a-b)[Math.floor(out.length/2)],
 maximo_caracteres:Math.max(...out.map(c=>c.asistente.chars)),errores:errors};
writeFileSync(outFile,JSON.stringify({resumen,casos:out},null,1));
console.log(JSON.stringify(resumen));
