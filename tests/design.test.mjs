import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { renderNavigation, PAGES } from '../worker/navigation.mjs';
import { sectionsCss } from '../worker/design-sections.mjs';
import { renderDesign, designCss, designScript, pageZones, TABBAR } from '../worker/design.mjs';
import { serve } from '../worker/serve.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const extra = '<section class="page" id="manual"><h1>M</h1></section><section class="page" id="actividades"><h1>A</h1></section><section class="page" id="agenda"><h1>A</h1></section><section class="page" id="gestion-nacional"><h1>G</h1></section><section class="page" id="perfil-sociodemografico"><h1>P</h1></section><section class="page" id="cuaderno">';
const page = () => renderDesign(renderNavigation(read('index.html').replace('<section class="page" id="cuaderno">', extra)));

test('Diseño: una sola capa visual al final de la cabecera, sin recursos externos ni relajar la CSP', async () => {
  const html = page();
  const head = html.slice(0, html.indexOf('</head>'));
  assert.equal((html.match(/<style id="pronoia-design">/g) || []).length, 1);
  assert.ok(head.lastIndexOf('<style id="pronoia-design">') > head.indexOf('<style>'), 'la capa de diseño va después de los estilos heredados');
  // Tipografías del sistema: sin fuentes, imágenes ni hojas externas (la CSP no tiene font-src y limita img-src a 'self').
  assert.doesNotMatch(designCss, /@import|@font-face|url\(/);
  // Los tokens heredados adoptan la paleta, así los módulos existentes no necesitan cambios.
  for (const token of ['--brand:', '--ink:', '--paper:', '--line:', '--muted:', '--data-ink:']) assert.ok(designCss.includes(token), token);
  assert.match(designCss, /prefers-reduced-motion:reduce/);
  assert.match(designCss, /@media \(max-width:760px\)/);
  // Script de interfaz con su hash exacto y sin conexiones.
  assert.doesNotThrow(() => new vm.Script(designScript));
  assert.doesNotMatch(designScript, /\bfetch\s*\(|XMLHttpRequest|WebSocket|__name\s*\(/);
  const csp = (await serve(new Request('https://example.invalid/'), {}, html)).headers.get('Content-Security-Policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(designScript).digest('base64') + "'"));
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /connect-src 'none'/);
});

test('Diseño: carcasa con marca, buscador y barra móvil que solo enlazan páginas existentes', () => {
  const html = page();
  const pages = [...html.matchAll(/<section class="page(?: zone-\w+)?" id="([^"]+)"/g)].map(m => m[1]);
  assert.match(html, /<aside><a class="ds-brand" href="#inicio"/);
  assert.match(html, /<span>@RodrigoForlenza<\/span>/);
  // El buscador conserva su identificador y el logo sigue a su lado.
  assert.match(html, /id="search" placeholder="Buscar temas, cifras o expedientes…" type="search"\/><kbd class="ds-kbd"[^>]*>Ctrl K<\/kbd><\/div><img class="top-brand-logo"/);
  // El botón del menú móvil se conserva (lo usa el script principal y la QA de navegador).
  assert.match(html, /class="mobile-menu"/);
  assert.equal((html.match(/<nav class="ds-tabbar"/g) || []).length, 1);
  assert.deepEqual([...TABBAR.matchAll(/data-tab="([^"]+)"/g)].map(m => m[1]), ['inicio', 'actividades', 'editorial', 'cuaderno']);
  for (const [, id] of TABBAR.matchAll(/href="#([^"]+)"/g)) assert.ok(pages.includes(id), id);
  assert.ok(html.indexOf('<nav class="ds-tabbar"') > html.lastIndexOf('</section>'));
});

test('Diseño: cada página del registro tiene zona visual', () => {
  const zones = pageZones();
  for (const id of Object.keys(PAGES)) assert.ok(zones[id], id);
  assert.equal(zones.cuaderno, 'tool');
  assert.equal(zones['educación'], 'ctx');
  assert.equal(zones.marco, 'plan');
  assert.equal(zones['gestion-nacional'], 'nac');
  assert.equal(zones.normativa, 'lib');
});

test('Diseño: la pregunta de la portada usa la Consulta y el buscador reales, sin simularlos', () => {
  assert.match(designScript, /getElementById\('research-question'\)/);
  assert.match(designScript, /getElementById\('research-find'\)/);
  assert.match(designScript, /location\.hash='cuaderno'/);
  assert.match(designScript, /search\.dispatchEvent\(new Event\('input'/);
  const html = page();
  for (const id of ['research-question', 'research-find', 'search']) assert.equal((html.match(new RegExp('id="' + id + '"', 'g')) || []).length, 1, id);
});

test('Diseño: patrones por naturaleza de sección dentro de la misma capa, sin recursos externos', () => {
  const html = page();
  assert.ok(html.includes(sectionsCss), 'los patrones viajan en la capa de diseño');
  assert.doesNotMatch(sectionsCss, /@import|@font-face|url\(/);
  // Índice lateral, pared de datos, figura, registros, cartografía, panel de salida y móvil.
  for (const s of ['En esta sección', '.territory-metrics', '.data-chart', '#normative-cards', '#e25-map', 'Salida para tu IA', '@media (max-width:760px)'])
    assert.ok(sectionsCss.includes(s), s);
  // Solo tokens de la capa para el color de zona.
  assert.match(sectionsCss, /var\(--zone\)/);
});

test('Diseño: el plegado de los temas reubica nodos de datos sin borrarlos ni tocar las opciones del Plan 2027', () => {
  assert.match(designScript, /n\.dataset\.areaContent==='datos'/);
  assert.match(designScript, /box\.dataset\.areaContent='datos'/);
  assert.doesNotMatch(designScript, /\.remove\(\)|innerHTML\s*=\s*''|outerHTML/);
});
