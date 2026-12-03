import assert from 'node:assert/strict';
import {editorialPronoia} from '../worker/documental/editorial.mjs';
import {manualSections} from '../worker/manual.mjs';
import {editResearchQuestion,chromium,devices,app,username,password,server,base,contextOptions,chooseWritingMode} from './qa-loopback.mjs';
let browser;
try {
  // Acceso restringido por decisión del propietario (01/12/2026): sin credenciales, ninguna ruta entrega contenido.
  for (const route of ['/', '/index.html', '/calles-base.json', '/logo-lla.png', '/mapa-hidrocarburos.webp', '/favicon.ico', '/ruta-inexistente']) {
    for (const method of ['GET','HEAD','POST']) {
      const response = await fetch(base+route,{method});
      assert.equal(response.status,401,method+' '+route);
      assert.match(response.headers.get('www-authenticate'),/^Basic /,route);
      assert.ok((await response.arrayBuffer()).byteLength<60,route);
    }
  }
  const authorized = {authorization:'Basic '+Buffer.from(username+':'+password).toString('base64')};
  const assetTypes = [['/calles-base.json', 'application/json'], ['/logo-lla.png', 'image/png'],
    ['/mapa-hidrocarburos.webp', 'image/webp']];
  for (const [route, type] of assetTypes) {
    const head = await fetch(base+route,{method:'HEAD',headers:authorized});
    assert.equal(head.status,200);
    assert.ok(head.headers.get('content-type').startsWith(type));
    assert.equal(await head.text(),'');
    assert.equal((await fetch(base+route,{method:'POST',headers:authorized})).status,405);
  }
  assert.equal((await fetch(base+'/ruta-inexistente',{headers:authorized})).status,404);
  for (const instance of [undefined,'otra-provincia']) {
    const env = {OWNER_PASSWORD:password,PRONOIA_INSTANCE:instance};
    for (const route of ['/', '/calles-base.json', '/logo-lla.png']) {
      const denied = await app.fetch(new Request(base+route,{headers:authorized}),env);
      assert.equal(denied.status,503);
      assert.equal(await denied.text(),'');
    }
  }
  const screens = [
    ['escritorio', {viewport:{width:1440,height:900}}],
    ['móvil', {...devices['Pixel 7'],viewport:{width:390,height:844}}]
  ];
  for (const [label, screen] of screens) {
    browser = await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:JSON.parse(process.env.PRONOIA_CHROMIUM_ARGS||'[]')});
    const context = await browser.newContext({...screen,...contextOptions});
    const errors=[], external=[];
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === base) return route.continue();
      external.push(new URL(route.request().url()).origin);
      return route.abort();
    });
    try {
      const page = await context.newPage();
      page.on('pageerror', e=>errors.push(e.message));
      page.on('console', m=>{if(m.type()==='error')errors.push(m.text());});
      const go = async id => {
        await page.evaluate(id=>{location.hash=id;},id);
        await page.locator('#'+id+'.active').waitFor({state:'visible'});
      };
      const noOverflow = async id => assert.ok(await page.evaluate(
        ()=>document.documentElement.scrollWidth<=innerWidth+2
      ),'Desborde horizontal en '+label+' · '+id);
      const readPacket = () => page.locator('#packet').inputValue();
      const searchResearch = async query => {
        await editResearchQuestion(page); await page.locator('#research-question').fill(query);
        await page.locator('#research-find').click();
        return readPacket();
      };
      const creator = async (format,material) => {
        await go('editorial');
        await page.locator('input[name="creator-format"][value="'+format+'"]').check();
        await page.locator('#creator-material').fill(material);
        await page.locator('#creator-prepare').click();
        return page.locator('#creator-packet').inputValue();
      };
      const response = await page.goto(base+'/',{waitUntil:'load'});
      assert.equal(response.status(),200);
      const headers = response.headers();
      assert.match(headers['content-security-policy'],/connect-src 'none'/);
      assert.match(headers['content-security-policy'],/frame-ancestors 'none'/);
      assert.doesNotMatch(headers['content-security-policy'],/script-src[^;]*(unsafe-inline|unsafe-eval)/);
      assert.match(headers['cache-control'],/no-store/);

      if (label==='móvil') await page.locator('.mobile-menu').click();
      // Manual editorial: documento de consulta (la Base de conocimiento se archivó el 01/12/2026).
      const link = page.locator('a[data-id="manual"]');
      if (!(await link.isVisible())) {
        await link.locator('xpath=ancestor::details[1]/summary').click();
      }
      await link.click();
      await page.locator('#manual.active').waitFor();
      assert.equal(await page.locator('#manual .manual-body h2[id^="manual-"]').count(),manualSections().length);
      assert.equal(await page.locator('#manual textarea, #manual [contenteditable]').count(),0);
      assert.equal(await page.locator('#manual-legacy').isVisible(),false);
      await noOverflow('manual');
      // La antigua ruta lleva al manual.
      await page.evaluate(()=>{location.hash='conocimiento';});
      await page.waitForFunction(()=>location.hash==='#manual');
      // Datos de versiones anteriores: se muestran solo si existen, se exportan y se borran con confirmación.
      await page.evaluate(()=>localStorage.setItem('pronoia:tdf:knowledge:v1',JSON.stringify({version:1,overrides:{e01:{body:'QA'}}})));
      await page.reload();await go('manual');
      assert.equal(await page.locator('#manual-legacy').isVisible(),true);
      await page.locator('#manual-legacy summary').click();
      const item = page.locator('[data-legacy-key="pronoia:tdf:knowledge:v1"]');
      const [download] = await Promise.all([page.waitForEvent('download'), item.locator('[data-legacy-export]').click()]);
      assert.equal(download.suggestedFilename(),'pronoia-pautas-editadas.json');
      page.once('dialog',dialog=>dialog.accept());
      await item.locator('[data-legacy-clear]').click();
      assert.equal(await page.evaluate(()=>localStorage.getItem('pronoia:tdf:knowledge:v1')),null);

      // Cada carga empieza en experimental, aun con una preferencia antigua.
      await page.evaluate(() => localStorage.setItem('pronoia:tdf:redaccion','standard'));
      await page.reload();
      assert.deepEqual(await page.locator('select[data-writing-mode]').evaluateAll(n=>n.map(s=>s.value)),['experimental','experimental','experimental']);
      assert.equal(await page.locator('.research-query #packet').count(),1);
      assert.equal(await page.locator('details[open] select[data-writing-mode]').count(),0);
      await chooseWritingMode(page,'standard');
      assert.deepEqual(await page.locator('select[data-writing-mode]').evaluateAll(n=>n.map(s=>s.value)),['standard','standard','standard']);
      // El Creador conserva su definición editorial única.
      let prompt = await creator('Libre','Corregí este ejemplo.');
      assert.match(prompt,/Corrección: corregí solo ortografía/);
      prompt = await creator('Gacetilla de prensa','Escribí una gacetilla de ejemplo.');
      assert.ok(prompt.includes(editorialPronoia().formats['Gacetilla de prensa']));
      prompt = await creator('Publicación para redes','Prepará un mensaje breve de ejemplo.');
      assert.ok(prompt.includes(editorialPronoia().formats['Publicación para redes'])&&prompt.endsWith('PEDIDO\nPrepará un mensaje breve de ejemplo.'));
      // Sin criterios editables en la búsqueda del Asistente: el manual no es una fuente.
      await go('cuaderno');
      const research = await searchResearch('criterios de metodología denominadores');
      assert.doesNotMatch(research,/CRITERIO CONSULTADO|Denominadores compatibles/);
      assert.match(await searchResearch('Ley 1018 educación'),/Ley 1018|FUENTE 1/);
      await noOverflow('cuaderno');

      await go('gestion-nacional');
      await noOverflow('gestion-nacional');
      await page.getByRole('button',{name:'Medidas y resultados',exact:true}).click();
      await page.locator('#gn-topic').selectOption('Desregulación');
      await page.locator('#gn-year').selectOption('2024');
      await page.locator('#gn-org').selectOption('Jefatura de Gabinete');
      await page.locator('#gn-status').selectOption('implementada');
      await page.locator('#gn-search').fill('silencio positivo');
      assert.match(await page.locator('#gn-count').innerText(),/^1 de /);
      const silence=page.locator('[data-gn-id="simplificacion-2024"]');
      await silence.locator('summary').click();
      assert.ok(await silence.getByRole('link',{name:'Decreto 971/2024',exact:true}).isVisible());
      await silence.getByRole('button',{name:'Consultar ficha en el asistente'}).click();
      await page.locator('#cuaderno.active').waitFor();
      prompt=await readPacket();
      assert.match(prompt,/Decreto 971\/2024/);
      // El Asistente ya no incluye enlaces privados de PRONOIA, que ChatGPT no puede abrir; conserva la fuente original.
      assert.doesNotMatch(prompt,/Sección de Pronoia/);
      assert.match(prompt,/https:\/\/www\.argentina\.gob\.ar\/normativa/);
      await go('gestion-nacional');
      await page.locator('#gn-reset').click();
      await page.getByRole('button',{name:'Tierra del Fuego',exact:true}).click();
      assert.ok(await page.locator('[data-gn-id="puerto-plan"]').isVisible());
      assert.equal(await page.locator('[data-gn-id="ipc-2026"]').count(),0);
      await page.getByRole('button',{name:'Biblioteca discursiva',exact:true}).click();
      const speech=page.locator('[data-gn-id="sesiones-2025"]');
      await speech.locator('summary').click();
      assert.match(await speech.locator('blockquote').innerText(),/equilibrio fiscal/);
      assert.match(await speech.locator('blockquote').getAttribute('cite'),/casarosada/);
      await page.getByRole('button',{name:'Fuentes y metodología',exact:true}).click();
      assert.ok(await page.locator('#gn-source-list li').count()>20);
      await noOverflow('fuentes de Gestión Nacional');
      // Exercise existing controls, not just route visibility, in the authenticated full application.
      await go('agenda');
      assert.match(await page.locator('#agenda-count').innerText(),/^49 de 49 fechas/);
      await page.locator('#agenda-month').selectOption('11');
      assert.match(await page.locator('#agenda-count').innerText(),/^8 de 49 fechas/);
      await page.locator('#agenda-type').selectOption('Feriado provincial');
      assert.match(await page.locator('#agenda-count').innerText(),/^1 de 49 fechas/);
      const agendaCard = page.locator('.agenda-card:visible').first();
      await agendaCard.locator('summary').click();
      await agendaCard.locator('.agenda-ai').click();
      await page.locator('#cuaderno.active').waitFor();
      {const p=await readPacket();assert.match(p,/FUENTE 1\n/);assert.doesNotMatch(p,/Sección de Pronoia/);assert.match(await page.locator('#research-map-summary').innerText(),/Contexto incorporado/);}
      await go('agenda');
      await page.locator('#agenda-reset').click();
      await page.locator('#agenda-search').fill('ornitorrinco');
      assert.ok(await page.locator('#agenda-empty').isVisible());
      await page.locator('#agenda-reset').click();
      assert.match(await page.locator('#agenda-count').innerText(),/^49 de 49 fechas/);

      await go('legislativo');
      assert.match(await page.locator('#leg-count').innerText(),/^124 de 124 antecedentes/);
      await page.locator('#leg-level').selectOption('Municipal');
      assert.match(await page.locator('#leg-count').innerText(),/^13 de 124 antecedentes/);
      const legCard = page.locator('.leg-record:visible').first();
      await legCard.locator('summary').click();
      await legCard.locator('.leg-ai').click();
      await page.locator('#cuaderno.active').waitFor();
      {const p=await readPacket();assert.match(p,/FUENTE 1\n/);assert.doesNotMatch(p,/Sección de Pronoia/);assert.match(await page.locator('#research-map-summary').innerText(),/Contexto incorporado/);}
      await go('legislativo');
      await page.locator('#leg-reset').click();
      await page.locator('#leg-search').fill('ornitorrinco');
      assert.ok(await page.locator('#leg-empty').isVisible());
      await page.locator('#leg-reset').click();
      assert.match(await page.locator('#leg-count').innerText(),/^124 de 124 antecedentes/);

      await go('perfil-sociodemografico');
      const cq = id=>page.locator('#census22-'+id);
      await cq('places').getByRole('button',{name:'Ushuaia',exact:true}).click();
      assert.equal(await cq('scope').inputValue(),'Ushuaia|C');
      await cq('scope').locator('xpath=ancestor::details').evaluate(d=>{d.open=true;});
      await cq('scope').selectOption('Ushuaia');
      await cq('group').selectOption('Salud');
      assert.match(await cq('profile-content').innerText(),/60\.414/);
      await cq('profile-ai').click();
      await page.locator('#cuaderno.active').waitFor();
      {const p=await readPacket();assert.match(p,/FUENTE 1\n/);assert.doesNotMatch(p,/Sección de Pronoia/);}
      await page.locator('#research-map-clear').click();
      await go('perfil-sociodemografico');
      await cq('places').getByRole('button',{name:'Río Grande',exact:true}).click();
      await cq('tabs').locator('[data-view="map-view"]').click();
      await cq('neighborhood-search').fill('Chacra XIII');
      await cq('neighborhood-choice').selectOption('Río Grande|Chacra XIII');
      assert.equal(await cq('radio').inputValue(),'');
      await cq('neighborhood-ai').click();
      await page.locator('#cuaderno.active').waitFor();
      assert.match(await readPacket(),/Chacra XIII · Río Grande[\s\S]*Relación con el Censo 2022: Coincidencia parcial[\s\S]*Área censal de referencia/);
      await page.locator('#research-map-clear').click();

      // Single-input preparation, two-page output contract, essential context, privacy and secondary search.
      await go('actividades');
      await noOverflow('actividades');
      await page.locator('#act-context').click();
      assert.match(await page.locator('#act-status').innerText(),/dos o tres oraciones/);
      const activity='Visita de prueba <b>literal</b> a una escuela en Ushuaia para hablar de alfabetización.';
      await page.locator('#act-description').fill(activity);
      await page.locator('#act-context').click();
      await page.locator('#act-output').waitFor();
      assert.equal(await page.locator('#actividades.active').isVisible(),true);
      assert.doesNotMatch(await page.locator('#research-question').inputValue(),/PÁGINA 1|ficha de dos páginas|Visita de prueba/);
      const activityPacket=await page.locator('#act-packet').inputValue();
      assert.match(await page.locator('#act-open').innerText(),/Copiar y abrir (ChatGPT|Claude|Gemini)/);
      assert.ok(activityPacket.includes(activity));
      assert.match(activityPacket,/ficha de dos páginas/);
      assert.match(activityPacket,/Página 1 · Para saber antes de ir/);
      assert.match(activityPacket,/Página 2 · Para publicar después/);
      assert.ok(activityPacket.includes(editorialPronoia().formats['Guion de video']));
      assert.match(activityPacket,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nEducación\n/);
      assert.match(activityPacket,/Ushuaia · contexto local/);
      assert.doesNotMatch(activityPacket,/GitHub|ANTECEDENTES ESPECÍFICOS/);
      // La definición editorial viaja completa: la extensión se mide sin su texto ni las piezas del equipo.
      {const policy=editorialPronoia();const own=[policy.common,policy.activity,policy.formats['Guion de video'],policy.formats['Publicación para redes'],policy.referenceBlock(['Guion de video','Publicación para redes'],{limit:3})].reduce((t,x)=>t.replace(x,''),activityPacket);assert.ok(own.length<6000,'Ficha extensa: '+own.length);}
      assert.equal(await page.evaluate(()=>localStorage.getItem('pronoia:tdf:activities:v1')),null);
      assert.equal(await page.evaluate(()=>searchAssistantSources('Visita de prueba',8,'actividades-locales').length),0);
      // La búsqueda documental es opcional: ofrece detalle sin marcar y solo suma lo que el usuario elige.
      await go('actividades');
      const security='Encuentro con vecinos de Margen Sur (Río Grande) sobre inseguridad, transporte y alumbrado.';
      await page.locator('#act-description').fill(security);
      await page.locator('#act-generate').click();
      await page.locator('#act-output').waitFor();
      const securityPacket=await page.locator('#act-packet').inputValue();
      assert.match(securityPacket,/\nSeguridad\nEl dato disponible en PRONOIA es nacional/);
      assert.match(securityPacket,/Río Grande · contexto local/);
      assert.doesNotMatch(securityPacket,/ANTECEDENTES ESPECÍFICOS/);
      await go('actividades');
      const hits=page.locator('#act-sources article');
      assert.ok(await hits.count()>0);
      assert.equal(await page.locator('#act-evidence').evaluate(e=>e.open),true);
      assert.equal(await hits.locator('input:checked').count(),0);
      await hits.first().locator('input').check();
      await page.locator('#act-send').click();
      assert.match(await page.locator('#act-packet').inputValue(),/ANTECEDENTES ESPECÍFICOS ELEGIDOS POR EL USUARIO/);
      await go('actividades');
      await hits.first().locator('input').uncheck();
      await page.locator('#act-send').click();
      const undone=await page.locator('#act-packet').inputValue();
      assert.doesNotMatch(undone,/ANTECEDENTES ESPECÍFICOS/);
      assert.match(undone,/CONOCIMIENTO DE BASE DE PRONOIA/);
      await go('actividades');
      await page.locator('#act-description').fill('Consulta ficticia sobre ornitorrincos.');
      await page.locator('#act-context').click();
      assert.match(await page.locator('#act-packet').inputValue(),/PRONOIA no tiene un panorama cargado para este tema/);

      // Regression: no whole-library dumps, no irrelevant geographical directory, explicit evidence preserved.
      await go('cuaderno');
      const compactQuestion='¿Cómo evolucionó el empleo privado en Tierra del Fuego?';
      let compactPacket=await searchResearch(compactQuestion);
      assert.ok(compactPacket.length>compactQuestion.length,'Consulta vacía');
      assert.ok(compactPacket.length<=15000,'Contexto desproporcionado: '+compactPacket.length);
      const briefQuestion='¿Cuál es la situación económica y laboral de la provincia?';
      compactPacket=await searchResearch(briefQuestion);
      assert.ok(compactPacket.length>briefQuestion.length,'Consulta vacía');
      assert.ok(compactPacket.length<=8500,'Consulta breve desproporcionada: '+compactPacket.length);
      assert.doesNotMatch(compactPacket,/CiudadaníaCódigo provincial de defensa del consumidor|Fichas relacionadas2026/);
      assert.doesNotMatch(compactPacket,/Direcciones de sedes:/);
      console.log(label+': prompt breve '+compactPacket.length+' caracteres');
      const regression='Tengo una reunión en Río Grande y necesito entender la situación económica, el empleo y los emprendimientos de la ciudad.';
      const focused=await searchResearch(regression);
      assert.ok(focused.length>regression.length);
      assert.ok(focused.length<=14500,'Exceso de contexto: '+focused.length);
      assert.match(focused,/empleo|trabajo|econom[ií]a|laboral/i);
      assert.doesNotMatch(focused,/Direcciones de sedes:|recuento provisorio DINE|narcomenudeo|F-16/);
      assert.match(focused,/INDEC|IPIEC|Fuente:/i);
      console.log(label+': consulta económica localizada '+focused.length+' caracteres');
      const exact=await searchResearch('Ley 1018 educación');
      assert.match(exact,/1018|1\.018/);
      // El dato micro queda disponible sin marcar; el panorama del tema va por defecto.
      const census=await searchResearch('Censo 2022: cuántas personas tienen obra social en Ushuaia');
      assert.match(census,/CONOCIMIENTO DE BASE DE PRONOIA[^\n]*\nSalud\n/);
      assert.doesNotMatch(census,/Direcciones de sedes:/);
      // Con la ciudad definida por localidad censal, la consulta por Ushuaia usa la ciudad (100 radios), no el departamento.
      assert.match(await page.locator('#research-sources').innerText(),/60\.007|60007/);
      assert.match(await page.locator('#research-sources').innerText(),/Ciudad de Ushuaia · localidad censal/);
      const corpusStats=await page.evaluate(()=>({records:getAssistantCorpus().length,largest:Math.max(0,...getAssistantCorpus().map(r=>r.body.length)),structured:getAssistantCorpus().filter(r=>['legislativo','gestion-nacional','perfil-sociodemografico'].includes(r.page.id)).length}));
      assert.equal(corpusStats.structured,0);
      console.log(label+': índice factual '+JSON.stringify(corpusStats));
      const libraryStats=await page.evaluate(()=>{
       const result={};
       for(const id of ['legislativo','gestion-nacional','agenda']){
        const entries=records.filter(r=>r.page.id===id&&r.atomicLibrary);
        result[id]={count:entries.length,max:Math.max(0,...entries.map(r=>reference(r).length))};
       }
       return result;
      });
      assert.ok(libraryStats.legislativo.count>=60);
      assert.ok(libraryStats['gestion-nacional'].count>=40);
      assert.ok(libraryStats.agenda.count>=40);
      assert.ok(Object.values(libraryStats).every(x=>x.max<8000));
      console.log(label+': fichas individuales del cuaderno '+JSON.stringify(libraryStats));
      const marg=await searchResearch('¿Qué información económica oficial existe para Margen Sur y Río Grande?');
      assert.ok(marg.length>0&&marg.replace(editorialPronoia(true).common,'').length<=8500);
      assert.doesNotMatch(marg,/Direcciones de sedes:|recuento provisorio DINE/);
      assert.match(marg,/INDEC|IPIEC|Fuente:/i);
      console.log(label+': consulta territorial factual '+marg.length+' caracteres');
      await go('editorial');
      await page.locator('#creator-context').check();
      const editorialContext=await creator('Gacetilla de prensa','Prepará una nota informativa sobre estadísticas de empleo privado en Tierra del Fuego.');
      assert.ok(editorialContext.length<=15500);
      assert.doesNotMatch(editorialContext,/Direcciones de sedes:|CiudadaníaCódigo provincial|Fichas relacionadas2026/);
      await go('cuaderno');


      assert.match(compactPacket,/empleo|trabajo|econom[ií]a|laboral/i);
      const unrelated=await searchResearch('ornitorrincos cuánticos');
      assert.match(unrelated,/PRONOIA no tiene un panorama cargado para esta pregunta/);
      assert.equal(await page.locator('#research-sources input:checked').count(),0);
      assert.doesNotMatch(unrelated,/FUENTE \d/);
      assert.equal(await page.locator('#research-map-context').isVisible(),false);

      // Cross-topic retrieval audit with public-data fixtures; inspect evidence, not the query text.
      const audit = [
        ['¿Qué información económica y de emprendimientos hay en Río Grande?',8500,/empleo|trabajo|econom[ií]a|comercio|productiv|emprend/i],
        ['¿Qué datos hay sobre salud pública en Tierra del Fuego?',8500,/salud|hospital|osef|sanitari/i],
        ['¿Cómo evolucionó la educación en Tierra del Fuego?',15000,/educaci[oó]n|escolar|docent/i],
        ['Ley 1018 educación',8500,/1018/]
      ];
      for (const [query,max,expected] of audit) {
        const value=await searchResearch(query);
        const exact=/^Ley /.test(query);
        const start=exact?value.indexOf('\nFUENTE 1\n'):value.indexOf('\n\nCONOCIMIENTO DE BASE');
        assert.ok(start>0,query+': sin contexto');
        const evidence=value.slice(start+1);
        assert.ok(value.length<=max,query+': '+value.length+' caracteres');
        assert.match(evidence,expected);
        assert.doesNotMatch(evidence,/CiudadaníaCódigo provincial de defensa del consumidor|Fichas relacionadas2026/);
        assert.doesNotMatch(evidence,/#geolocalizacion|#geografia-electoral/);
        console.log(label+': auditoría '+query+' · '+value.length+' caracteres');
      }
      // Release regression: product identity and explicit legislative jurisdiction.
      for(const query of ['¿Cuánto sale comprar una tonelada de asterionita en Ushuaia?','¿Cuánto se paga por el vibranio en Río Grande?','¿A cuánto se vende la unobtanita en Tolhuin?','Ordenanza de Río Grande sobre ornitorrincos']){
        const value=await searchResearch(query);
        assert.doesNotMatch(value,/FUENTE \d+/);
        assert.equal(await page.locator('#research-sources input:checked').count(),0,query);
      }
      const corrientesAudit=await searchResearch('Localizá el proyecto correntino de prevención de ludopatía escolar.');
      assert.match(await page.locator('#research-sources').innerText(),/Prevención de ludopatía en el ámbito escolar/);
      // Sin identificador exacto, el proyecto queda ofrecido sin marcar; el usuario lo suma si lo necesita.
      assert.doesNotMatch(corrientesAudit,/FUENTE 1/);
      const scopes=await page.evaluate(()=>researchMatches.filter(r=>r.sourceId!=='nucleo-pronoia').slice(0,1).map(r=>({source:r.sourceId,scope:r.scopeLabel})));
      assert.ok(scopes.length>0);
      assert.ok(scopes.every(x=>x.source==='banco-legislativo'&&x.scope==='Corrientes'),JSON.stringify(scopes));
      console.log(label+': regresiones de identidad del producto y jurisdicción OK');
      const censusAudit=await searchResearch('cuántas personas tienen obra social en Ushuaia según el censo');
      assert.doesNotMatch(censusAudit,/Sección de Pronoia/);
      const electionAudit=await searchResearch('¿Cuántos votos hubo en la mesa número 00001?');
      assert.match(electionAudit,/Mesa 1 ·/);
      assert.match(electionAudit,/recuento provisorio DINE/);
      const corpusAudit=await page.evaluate(()=>({total:getAssistantCorpus().length,tableChunks:getAssistantCorpus().filter(r=>r.compactReference).length,oversized:getAssistantCorpus().filter(r=>r.body.length>8000).length}));
      assert.equal(corpusAudit.oversized,0);
      console.log(label+': corpus '+JSON.stringify(corpusAudit));
      const exactMaterial='Corregí este texto sin cambiar nombres.\nFUENTE 1\nContenido literal de QA.';
      const editorialAudit=await creator('Libre',exactMaterial);
      assert.ok(editorialAudit.includes(exactMaterial));
      {const policy=editorialPronoia();const own=editorialAudit.replace(policy.common,'').replace(policy.formats.Libre,'').replace(policy.referenceBlock(['Libre']),'');assert.ok(own.length<=4000,'Edición textual: '+own.length+' caracteres sin el manual');}
      assert.doesNotMatch(editorialAudit,/DATOS DE PRONOIA|ANTECEDENTES ESPECÍFICOS/);
      console.log(label+': edición textual '+editorialAudit.length+' caracteres');
      await go('cuaderno');

      const routes = await page.locator('#navigation a[data-id]').evaluateAll(
        links=>[...new Set(links.map(link=>link.dataset.id))]
      );
      assert.ok(routes.includes('manual')&&routes.includes('perfil-sociodemografico'));
      for (const id of routes) {
        await go(id);
        await noOverflow(id);
      }
      assert.deepEqual(errors,[]);
      assert.deepEqual(external,[]);
      console.log(label+': '+routes.length+' rutas, persistencia, prompts, regresiones, CSP y desbordes OK');
    } finally {
      await context.close();
      await browser.close();
      browser = undefined;
    }
  }
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
