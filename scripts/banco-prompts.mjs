// Banco de prompts para evaluar respuestas finales con una IA externa, a mano y con la cuenta propia del usuario.
// Genera, en Chromium local, el prompt completo que produce el Asistente para cada consulta (selección por defecto,
// modalidad de redacción inicial). No envía nada a terceros.
// Uso: node scripts/banco-prompts.mjs <consultas.json> <salida.md>
import {readFileSync,writeFileSync} from 'node:fs';
import {editResearchQuestion,chromium,server,base,contextOptions} from './qa-loopback.mjs';

const [inFile,outFile]=process.argv.slice(2);
const cases=JSON.parse(readFileSync(inFile,'utf8'));
const browser=await chromium.launch({headless:true});
const out=[];const errors=[];
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/');
 for(const c of cases){
  await page.evaluate(()=>{location.hash='cuaderno'});await page.waitForTimeout(100);
  await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill(c.pregunta);
  await page.locator('#research-find').click();
  const rows=await page.$$eval('#research-sources .research-source',ns=>ns.map(n=>({checked:n.querySelector('input').checked,label:n.querySelector('label span').textContent.trim()})));
  const mode=await page.evaluate(()=>document.querySelector('select[data-writing-mode]')?.value||'');
  out.push({...c,modalidad:mode,incluidos:rows.filter(r=>r.checked).map(r=>r.label),ofrecidos:rows.filter(r=>!r.checked).map(r=>r.label),prompt:await page.locator('#packet').inputValue()});
 }
}finally{await browser.close();server.close();}
if(errors.length)throw Error(errors.join('\n'));
const fence='````';
const md=['# Banco de prompts para evaluación de respuestas · '+new Date().toISOString().slice(0,10),'',
 'Prompts completos generados por el Asistente de PRONOIA (selección por defecto, modalidad «'+out[0].modalidad+'»). '
 +'Para evaluar: copiar cada prompt en ChatGPT, Claude o Gemini con la cuenta propia y valorar utilidad, pertinencia, '
 +'naturalidad, exactitud y síntesis. Generado con `node scripts/banco-prompts.mjs`; ninguna respuesta de IA se produjo ni se registró aquí.','',
 '| # | Área | Consulta | Material elegido | Caracteres |','|---|---|---|---|---|',
 ...out.map((c,i)=>'| '+(i+1)+' | '+c.area+' | '+c.pregunta+' | '+c.incluidos.length+' | '+c.prompt.length.toLocaleString('es-AR')+' |'),'',
 ...out.flatMap((c,i)=>['## '+(i+1)+'. '+c.pregunta,'','Área: '+c.area+'. Qué buscar en la respuesta: '+c.verificar,'',
  '**Elegido:** '+(c.incluidos.join(' · ')||'—'),'','**Ofrecido sin marcar:** '+(c.ofrecidos.join(' · ')||'—'),'',fence+'text',c.prompt,fence,''])].join('\n');
writeFileSync(outFile,md);
console.log(out.map((c,i)=>(i+1)+' '+c.prompt.length+' '+c.incluidos.join(' | ')).join('\n'));
