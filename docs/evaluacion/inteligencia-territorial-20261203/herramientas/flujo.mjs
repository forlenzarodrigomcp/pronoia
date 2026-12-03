import {writeFileSync} from 'node:fs';
import {chromium,server,base,contextOptions} from '../../../../scripts/qa-loopback.mjs';
const browser=await chromium.launch({headless:true});const out=[];
const snap=async(page,step)=>{const r={step,hash:await page.evaluate(()=>location.hash),question:await page.locator('#research-question').inputValue(),ctxVisible:await page.locator('#research-map-context').isVisible(),summary:await page.locator('#research-map-summary').textContent(),status:await page.locator('#research-status').textContent(),rows:await page.$$eval('#research-sources .research-source label span',n=>n.map(x=>x.textContent.slice(0,140))),packet:await page.locator('#packet').inputValue()};r.chars=r.packet.length;out.push(r);console.log('\n## '+step+'\n q: '+r.question+'\n ctx: '+r.ctxVisible+' | '+r.summary+'\n status: '+r.status+'\n rows: '+r.rows.join(' || ')+'\n chars '+r.chars);};
try{const context=await browser.newContext(process.env.MOVIL?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,...contextOptions}:{viewport:{width:1280,height:900},...contextOptions});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 const page=await context.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(base+'/#perfil-sociodemografico');await page.waitForTimeout(500);
 // 1 perfil de ciudad
 const places=await page.$$eval('#census22-places button',b=>b.map(x=>x.textContent));console.log('places',places);
 await page.locator('#census22-places button',{hasText:'Río Grande'}).first().click();await page.waitForTimeout(200);
 const groups=await page.$$eval('#census22-group option',o=>o.map(x=>x.value+'='+x.textContent));console.log('groups',groups);
 await page.locator('#census22-profile-ai').click();await page.waitForTimeout(300);await snap(page,'1 Perfil Río Grande → Asistente');
 // 2 editar pregunta
 await page.locator('#research-question').fill(out.at(-1).question+' ¿Cómo se relaciona con el empleo y la salud?');await page.locator('#research-find').click();await page.waitForTimeout(200);
 await snap(page,'2 Misma selección, pregunta editada por el usuario');
 // 3 mapa por radio
 await page.goto(base+'/#perfil-sociodemografico');await page.waitForTimeout(300);
 await page.locator('#census22-places button',{hasText:'Río Grande'}).first().click();
 await page.locator('#census22-tabs button[data-view="map-view"]').click();await page.waitForTimeout(300);
 await page.selectOption('#census22-indicator',{label:'Hogares con NBI'}).catch(e=>console.log('ind',e.message));
 await page.locator('#census22-map [data-radio]').nth(20).focus();await page.keyboard.press('Enter');await page.waitForTimeout(200);
 await page.locator('#census22-ask-ai').click();await page.waitForTimeout(300);await snap(page,'3 Radio censal del mapa → Asistente');
 await page.locator('#research-map-clear').click();
 // 4 barrio
 await page.goto(base+'/#perfil-sociodemografico');await page.waitForTimeout(300);
 await page.locator('#census22-tabs button[data-view="barrios-view"]').click();await page.waitForTimeout(300);
 await page.selectOption('#census22-barrio-city','Río Grande');
 await page.locator('#census22-barrio-search').fill('Chacra XIII');await page.waitForTimeout(300);
 const bc=await page.$$eval('#census22-barrio-choice option',o=>o.map(x=>x.value+'='+x.textContent).slice(0,5));console.log('barrio opts',bc);
 if(bc.length){const v=bc.find(x=>/chacra xiii/i.test(x))?.split('=')[0];if(v)await page.selectOption('#census22-barrio-choice',v);}
 await page.waitForTimeout(200);
 if(await page.locator('#census22-barrio-ai').isVisible()){await page.locator('#census22-barrio-ai').click();await page.waitForTimeout(300);await snap(page,'4 Barrio Chacra XIII → Asistente');}else console.log('barrio ai no visible');
 // 5 electoral
 await page.goto(base+'/#geolocalizacion');await page.waitForTimeout(400);
 const circ=await page.$$eval('#e25-circuit option',o=>o.map(x=>x.value).filter(Boolean));console.log('circuits',circ.length);
 await page.selectOption('#e25-section','2');await page.waitForTimeout(150);
 await page.selectOption('#e25-circuit','00201');await page.waitForTimeout(200);
 if(await page.locator('#e25-ask-ai').isVisible()){await page.locator('#e25-ask-ai').click();await page.waitForTimeout(300);await snap(page,'5 Circuito electoral → Asistente');}
 // 6 pregunta libre sobre barrio por nombre
 await page.locator('#research-map-clear').click().catch(()=>{});
 await page.locator('#research-question').fill('¿Cuál es la situación de vivienda y empleo en el barrio Chacra XIII de Río Grande?');await page.locator('#research-find').click();await page.waitForTimeout(200);
 await snap(page,'6 Pregunta escrita: barrio por nombre');
 await page.locator('#research-question').fill('¿Cómo votó el circuito 00201 y qué condiciones de vida tiene su población?');await page.locator('#research-find').click();await page.waitForTimeout(200);
 await snap(page,'7 Pregunta escrita: circuito + condiciones de vida');
 console.log('errors',errs);
}finally{await browser.close();server.close();}
writeFileSync(process.argv[2]||'flujo.json',JSON.stringify(out,null,1));
