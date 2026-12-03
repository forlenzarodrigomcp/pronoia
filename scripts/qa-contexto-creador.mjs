import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PRONOIA_PLAYWRIGHT || 'playwright');
const html=readFileSync(new URL('../build/pagina.html',import.meta.url),'utf8');
const cases=[
 ['Guion sobre continuidad escolar y aprendizajes',['Educación']],
 ['Qué significa tener cobertura sanitaria',['Salud']],
 ['Qué cambió en el empleo y los salarios',['Trabajo']],
 ['Explicá la evolución de la planta estatal',['Estado']],
 ['Explicá la producción de gas e hidrocarburos',['Hidrocarburos']],
 ['Prepará una pieza sobre vivienda y suelo',['Vivienda']],
 ['Qué vincula la educación, la salud y el empleo',['Educación','Salud','Trabajo']],
 ['Explicá el régimen industrial de la Ley 19.640',['Territorio']],
 ['Escribí una invitación a escuchar cuartetos de cuerdas',[]],
 ['Corregí solo la ortografía: mañana visitamos la escuela',[]]
];
const browser=await chromium.launch({executablePath:process.env.PRONOIA_BROWSER});
try{
 for(const width of [390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:850}});
  await ctx.route('https://pronoia.test/**',r=>r.fulfill({contentType:'text/html',body:html}));
  const page=await ctx.newPage();await page.goto('https://pronoia.test/#editorial');
  await page.locator('[data-writing-mode="creator-material"]').evaluate(el=>el.closest('details').open=true);
  await page.locator('[data-writing-mode="creator-material"]').selectOption(width===390?'experimental':'standard');
  await page.locator('#creator-context').check();
  for(const [pedido,esperadas] of cases){
   await page.locator('#creator-material').fill(pedido);
   await page.locator('#creator-prepare').click();
   const rows=page.locator('#creator-source-list .context-row');
   const inputs=rows.locator('input');
   const texts=await rows.locator('pre').allTextContents();
   const selected=await inputs.evaluateAll(nodes=>nodes.map(n=>n.checked));
   const defaults=texts.filter((_,i)=>selected[i]);
   for(const title of esperadas)assert.ok(defaults.some(t=>t.includes(title)),pedido+' / '+title+' / '+defaults.map(t=>t.slice(0,45)));
   if(pedido.includes('19.640'))assert.ok(texts.some(t=>t.includes('Antecedente documental')&&t.includes('Ley nacional 19.640')));
   if(!esperadas.length)assert.equal(texts.length,0,pedido);
   if(pedido.includes('planta estatal'))assert.match(defaults.join(''),/25\.422 cargos en 2025/);
   if(pedido.includes('salarios'))assert.match(defaults.join(''),/6\.845 en octubre de 2026/);
   async function verify(){
    const checked=await inputs.evaluateAll(nodes=>nodes.map(n=>n.checked));
    const packet=await page.locator('#creator-packet').inputValue();
    assert.ok(packet.includes(pedido));
    texts.forEach((t,i)=>assert.equal(packet.includes(t),checked[i],pedido+' / '+i));
    assert.equal(await page.locator('#creator-count').textContent(),checked.filter(Boolean).length+' de '+texts.length+' seleccionados');
   }
   await verify();
   assert.equal(await rows.locator('details[open]').count(),0);
   if(texts.length){
    await rows.first().locator('summary').click();assert.ok(await rows.first().locator('pre').isVisible());
    for(let i=0;i<texts.length;i++)await inputs.nth(i).uncheck();
    await verify();
    const extra=selected.indexOf(false);if(extra>=0){await inputs.nth(extra).check();await verify();}
   }
   console.log(width,pedido,defaults.length,texts.length);
  }
  await ctx.close();
 }
}finally{await browser.close();}
