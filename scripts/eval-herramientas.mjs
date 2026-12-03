// Evaluación de las tres herramientas: arma las consultas reales que PRONOIA entrega a ChatGPT
// para una lista de casos, en Chromium y contra el Worker completo en loopback.
// Uso: node scripts/eval-herramientas.mjs casos.json salida.json
// PRONOIA_EVAL_ROOT=<otra copia> permite generar las consultas de una versión anterior con los mismos casos.
import {readFileSync,writeFileSync} from 'node:fs';
import {editResearchQuestion,chromium,server,base,contextOptions} from './qa-loopback.mjs';
const [casesFile,outFile]=process.argv.slice(2);
const cases=JSON.parse(readFileSync(casesFile,'utf8'));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
const out=[];
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await page.goto(base+'/');
 const go=async id=>{await page.evaluate(id=>{location.hash=id;},id);await page.waitForTimeout(150);};
 for(const c of cases){
  let packet='';
  if(c.tool==='asistente'){
   await go('cuaderno');
   await editResearchQuestion(page); if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
   await page.locator('#research-question').fill(c.input);
   await page.locator('#research-find').click();
   packet=await page.locator('#packet').inputValue();
  }else if(c.tool==='actividades'){
   if(!await page.locator('#actividades').count()){out.push({...c,packet:null,note:'herramienta inexistente en esta versión'});continue;}
   await go('actividades');
   await page.locator('#act-description').fill(c.input);
   // Versiones anteriores a la ficha contextual usaban un único botón de preparación.
   await page.locator((await page.locator('#act-context').count())?'#act-context':'#act-generate').click();
   await page.waitForTimeout(150);
   // Desde el 01/12/2026 la ficha se entrega en Actividades (#act-packet); antes, en la Consulta (#packet).
   packet=await page.locator('#act-packet').count()?await page.locator('#act-packet').inputValue():await page.locator('#packet').inputValue();
   if(await page.locator('#research-map-clear').isVisible())await page.locator('#research-map-clear').click();
  }else if(c.tool==='creador'){
   await go('editorial');
   await page.locator('input[name="creator-format"][value="'+(c.format||'Libre')+'"]').check();
   const box=page.locator('#creator-context');
   if((await box.isChecked())!==!!c.context)await box.setChecked(!!c.context);
   await page.locator('#creator-material').fill(c.input);
   await page.locator('#creator-prepare').click();
   packet=await page.locator('#creator-packet').inputValue();
  }
  out.push({...c,chars:packet.length,packet});
 }
 out.push({errors});
}finally{await browser.close();server.close();}
writeFileSync(outFile,JSON.stringify(out,null,1));
console.log(out.filter(x=>x.id).map(x=>x.id+' '+x.chars).join('\n'));
