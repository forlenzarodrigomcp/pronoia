// Evalúa la biblioteca censal por radio y ciudad en el Asistente: consultas reales en Chromium contra el Worker completo.
// Uso: node scripts/eval-poblacion-radios.mjs docs/evaluacion/poblacion-radios/casos.json salida.json
import {readFileSync,writeFileSync} from 'node:fs';
import {editResearchQuestion,chromium,server,base,contextOptions} from './qa-loopback.mjs';
const [casesFile,outFile]=process.argv.slice(2);
const cases=JSON.parse(readFileSync(casesFile,'utf8'));
const browser=await chromium.launch({headless:true});
const out=[];
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/#cuaderno');await page.locator('#cuaderno.active').waitFor();
 for(const c of cases){
  await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  await page.locator('#research-question').fill(c.input);await page.locator('#research-find').click();
  const packet=await page.locator('#packet').inputValue();
  const lib=await page.evaluate(()=>researchMatches.filter(m=>m.sourceId==='censo2022').map(m=>({label:m.label,marcado:researchSelected.has(m)})));
  const auto=await page.evaluate(()=>researchMatches.filter(m=>researchSelected.has(m)&&m.sourceId!=='nucleo-pronoia').map(m=>m.sourceId+' · '+m.label));
  const nucleo=(packet.match(/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\n([^\n]+)/)||[])[1]||null;
  out.push({...c,nucleo,biblioteca_censal:lib,incorporado_automaticamente:auto,caracteres:packet.length,packet});
  console.log(c.id,'| núcleo:',nucleo,'| censo ofrecido:',lib.length,'| marcados:',auto.length,'|',lib.slice(0,3).map(x=>x.label+(x.marcado?' [x]':'')).join(' ; '));
 }
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();server.close();}
writeFileSync(outFile,JSON.stringify(out,null,1)+'\n');
