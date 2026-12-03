// QA de navegador del sistema de diseño «Austral» (03/12/2026), en escritorio y celular, contra el Worker completo.
// Recorre la portada (pregunta → Consulta real y buscador real), el riel, el menú y la barra móvil, y verifica
// que ninguna página desborde horizontalmente ni registre errores de consola.
// Uso: node scripts/qa-diseno.mjs   (SHOTS=directorio guarda capturas)
import assert from 'node:assert/strict';
import { chromium, devices, base, contextOptions, server } from './qa-loopback.mjs';

const PAGES_TO_CHECK = ['inicio', 'actividades', 'editorial', 'cuaderno', 'manual', 'educación', 'trabajo', 'territorio', 'hidrocarburos',
  'perfil-sociodemografico', 'geolocalizacion', 'geografia-electoral', 'indicadores', 'agenda', 'marco', 'puerta', 'salud/politicas', 'encuestas', 'actores', 'fundacion-libertad', 'historia', 'elecciones', 'gestion-nacional', 'normativa', 'legislativo', 'fuentes'];
const browser = await chromium.launch();
try {
  for (const [label, options] of [['escritorio', { viewport: { width: 1440, height: 900 } }], ['móvil', { ...devices['iPhone 13'] }]]) {
    const context = await browser.newContext({ ...contextOptions, ...options });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + '/', { waitUntil: 'load' });
    const mobile = label === 'móvil';

    // Portada: zona, fecha y próximas fechas con formato de calendario.
    await page.locator('#inicio.active .ds-brief').waitFor();
    assert.equal(await page.evaluate(() => document.body.dataset.zone), 'home');
    assert.ok((await page.locator('[data-ds-today]').textContent()).length > 8, 'fecha de la portada');
    assert.equal(await page.locator('#agenda-home-next .ds-day').count(), 2);
    for (const event of await page.locator('#agenda-home-next .ds-day').all()) {
      const label = await event.locator('.ds-visually-hidden').textContent();
      assert.ok(label.length > 12 && (await event.ariaSnapshot()).includes(label), 'Evento completo en el árbol accesible');
    }
    assert.equal(await page.locator('.ds-pulse a').count(), 4);
    // Cada cifra de la portada está publicada en la sección a la que lleva.
    for (const [href, value] of await page.$$eval('.ds-pulse a', as => as.map(a => [a.getAttribute('href').slice(1), a.querySelector('b').textContent.replace(/[^\d.,]/g, '')])))
      assert.ok(await page.evaluate(([id, v]) => document.getElementById(id).textContent.includes(v), [href, value]), 'cifra ' + value + ' en ' + href);
    assert.equal(await page.locator('.ds-tabbar').isVisible(), mobile);

    assert.equal(await page.locator('.ds-ask button').count(), 1);
    await page.locator('#ds-ask-input').fill('empleo público');
    await page.getByRole('button', { name: /Preparar consulta para tu IA/ }).click();
    await page.locator('#cuaderno.active').waitFor();
    assert.equal(await page.locator('#research-question').inputValue(), 'empleo público');

    assert.equal(await page.locator('#research-question').isVisible(), false);
    assert.equal(await page.locator('#packet').isVisible(), true);
    await page.getByRole('button', {name:'Editar pregunta', exact:true}).click();
    assert.equal(await page.locator('#packet').isVisible(), false);
    assert.equal(await page.locator('#research-question').inputValue(), 'empleo público');

    // Pregunta → Consulta real: la pregunta llega y la búsqueda de fuentes arma la consulta.
    await page.evaluate(() => { location.hash = 'inicio'; });
    await page.locator('#inicio.active').waitFor();
    await page.locator('[data-ds-try]').first().click();
    const question = await page.locator('#ds-ask-input').inputValue();
    assert.ok(question.length > 10);
    await page.locator('#ds-ask-input').press('Enter');
    await page.locator('#cuaderno.active').waitFor();
    assert.equal(await page.locator('#research-question').inputValue(), question);
    await page.waitForFunction(() => document.getElementById('packet').value.length > 200);
    assert.ok((await page.locator('#packet').inputValue()).includes(question), 'la consulta incluye la pregunta');
    assert.equal(await page.evaluate(() => document.body.dataset.zone), 'tool');

    // Navegación: riel en escritorio; menú y barra inferior en celular.
    if (mobile) {
      await page.locator('.ds-tabbar a[data-tab="actividades"]').click();
      await page.locator('#actividades.active').waitFor();
      assert.equal(await page.locator('.ds-tabbar a[data-tab="actividades"]').getAttribute('aria-current'), 'page');
      await page.locator('.ds-tabbar [data-tab-search]').click();
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'search');
      await page.locator('.mobile-menu').click();
      assert.ok(await page.locator('#navigation').isVisible());
      // El Manual editorial es material de referencia: vive en la Biblioteca.
      await page.locator('#navigation details[data-group="biblioteca"]>summary').click();
      await page.locator('#navigation a[data-id="manual"]').click();
      await page.locator('#manual.active').waitFor();
      assert.equal(await page.locator('#navigation').isVisible(), false, 'el menú se cierra al elegir');
    } else {
      assert.ok(await page.locator('#navigation a[data-id="editorial"]').isVisible(), 'Preparar siempre visible');
      await page.locator('#navigation a[data-id="editorial"]').click();
      await page.locator('#editorial.active').waitFor();
      await page.locator('#navigation details[data-group="conocer"]>summary').click();
      await page.locator('#navigation a[data-id="educación"]').click();
      await page.locator('#educación.active').waitFor();
      assert.equal(await page.evaluate(() => document.body.dataset.zone), 'ctx');
    }

    // Documentos largos: índice lateral fijo en escritorio, desplazable en celular.
    await page.evaluate(() => { location.hash = 'marco'; });
    await page.locator('#marco.active').waitFor();
    const toc = await page.evaluate(() => { const n = document.querySelector('#marco>.subnav'), h = document.querySelector('#marco>h1');
      return { pos: getComputedStyle(n).position, right: n.getBoundingClientRect().left > h.getBoundingClientRect().left + 400 }; });
    if (!mobile) assert.deepEqual(toc, { pos: 'sticky', right: true }, 'índice lateral de la sección');
    else assert.equal(toc.right, false, 'en celular el índice va arriba');

    // Temas de Conocer: lectura y gráficos a la vista, el resto plegado; la vista del Plan 2027 no cambia.
    await page.evaluate(() => { location.hash = 'educación'; });
    await page.locator('#educación.active').waitFor();
    const fold = page.locator('#educación>details.ds-detail');
    assert.equal(await fold.count(), 1);
    assert.equal(await fold.evaluate(d => d.open), false);
    assert.ok(await page.locator('#educación>.data-grid').isVisible(), 'gráficos clave a la vista');
    assert.equal(await page.locator('#educación>.exec-summary').isVisible(), true);
    await fold.locator('summary').click();
    assert.ok(await fold.locator('.territorial-control').isVisible(), 'el detalle conserva el panel por ámbito');
    assert.ok(await fold.locator('.tablewrap').first().isVisible(), 'y las tablas');
    await page.evaluate(() => { location.hash = 'educación/politicas'; });
    await page.waitForFunction(() => document.getElementById('educación').dataset.areaView === 'politicas');
    assert.ok(await page.locator('#educación>.policy-development').isVisible(), 'opciones del Plan 2027 visibles');
    assert.equal(await fold.isVisible(), false, 'el detalle de datos no aparece en la vista del Plan 2027');

    // Plan 2027: puente al diagnóstico y hoja de ruta de Puerta Austral con enlaces a sus apartados.
    assert.equal(await page.locator('#educación .ds-bridge').getAttribute('href'), '#educación');
    await page.evaluate(() => { location.hash = 'puerta'; });
    await page.locator('#puerta.active').waitFor();
    const stops = await page.locator('#puerta .ds-roadmap a[data-ds-goto]').evaluateAll(as => as.map(a => !!document.getElementById(a.dataset.dsGoto)));
    assert.ok(stops.length >= 4 && stops.every(Boolean), 'hoja de ruta enlazada');

    // Plan 2027: portada propia y recorrido común con la página actual marcada.
    assert.ok(await page.locator('#puerta.ds-plan-cover').count(), 'portada del Plan 2027');
    assert.equal(await page.locator('#puerta>.ds-plan-nav a[aria-current=page]').getAttribute('href'), '#puerta');
    assert.equal(await page.locator('#puerta>.ds-plan-nav a').count(), 8);

    // Sin desborde horizontal en las páginas principales.
    for (const id of PAGES_TO_CHECK) {
      await page.evaluate(i => { location.hash = i; }, id);
      await page.locator('[id="' + id.split('/')[0] + '"].active').waitFor();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 1, label + ' · ' + id + ' desborda ' + overflow + ' px');
      if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + (mobile ? 'm' : 'd') + '-' + id.replace(/\W/g, '_') + '.png' });
    }
    assert.deepEqual(errors, [], label + ': errores de consola');
    await context.close();
    console.log('qa-diseno · ' + label + ': aprobada');
  }
} finally {
  await browser.close();
  server.close();
}
