import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SECTIONS, PAGES, THEMATIC_AREAS, navigationMarkup, navigationScript, renderNavigation } from '../worker/navigation.mjs';
import { serve } from '../worker/serve.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Navegación: seis secciones en dos niveles, desde un registro único', () => {
  assert.deepEqual(SECTIONS.map(s => s.label), ['Inicio', 'Preparar', 'Conocer Tierra del Fuego', 'Plan 2027', 'Gestión Nacional', 'Biblioteca']);
  const nav = navigationMarkup();
  assert.doesNotMatch(nav, /nav-area|nav-subviews|<details[^>]*\bopen\b/); // sin tercer nivel ni grupos abiertos por defecto
  // Preparar es la acción principal: sus herramientas quedan siempre visibles (sin plegar). Las otras tres secciones se pliegan.
  assert.equal((nav.match(/<details class="nav-group nav-fold"/g) || []).length, 3);
  const tools = nav.match(/<div class="nav-group nav-tools" data-group="preparar">[\s\S]*?<\/div>/)[0];
  assert.deepEqual([...tools.matchAll(/data-id="([^"]+)"/g)].map(m => m[1]), ['actividades', 'editorial', 'cuaderno']);
  // Plan 2027 tiene sus cuatro ejes como opciones en estudio.
  const group = key => nav.match(new RegExp('data-group="' + key + '">[\\s\\S]*?</details>'))[0];
  assert.deepEqual([...group('plan').matchAll(/data-area="([^"]+)" data-view="politicas"/g)].map(m => m[1]), ['educación', 'salud', 'trabajo', 'estado']);
  assert.doesNotMatch(nav, /elecciones\/politicas|\/datos"/);
  assert.match(group('conocer'), /<p class="nav-set">Lugares y mapas<\/p>/);
  assert.doesNotThrow(() => new vm.Script(navigationScript));
  assert.doesNotMatch(navigationScript, /\bfetch\s*\(|__name\s*\(/);
  assert.match(navigationScript, /location\.replace\('#'\+id\)/);
});

test('Navegación: cada página es alcanzable, con título y rótulo de su sección', async () => {
  const index = read('index.html');
  const html = renderNavigation(index.replace('<section class="page" id="cuaderno">', '<section class="page" id="manual"><div class="eyebrow">X</div><h1>Manual editorial</h1></section><section class="page" id="actividades"><div class="eyebrow">X</div><h1>X</h1></section><section class="page" id="agenda"><div class="eyebrow">X</div><h1>Agenda y efemérides</h1></section><section class="page" id="gestion-nacional"><h1>Gestión Nacional</h1></section><section class="page" id="perfil-sociodemografico"><div class="eyebrow">X</div><h1>X</h1></section><section class="page" id="cuaderno">'));
  const nav = html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0];
  const pages = [...html.matchAll(/<section class="page(?: zone-\w+)?" id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(pages).size, 28);
  for (const id of pages) assert.ok(nav.includes('data-id="' + id + '"'), id);
  for (const [id, spec] of Object.entries(PAGES)) {
    const section = html.match(new RegExp('<section class="page[^"]*" id="' + id + '">([\\s\\S]*?)(?=<section class="page|$)'))[1];
    if (spec.eyebrow) assert.ok(section.includes('<div class="eyebrow">' + spec.eyebrow.replace(/&/g, '&amp;') + '</div>'), id);
    if (spec.title) assert.match(section, new RegExp('<h1>' + spec.title + '</h1>'), id);
  }
  assert.match(html, /<section class="page zone-plan" id="marco">/);
  assert.match(html, /<h1>Consulta<\/h1>/);
  // Sin acceso duplicado a Preparar en la cabecera: está en el riel y en la barra móvil.
  assert.doesNotMatch(html, /class="top-cta"/);
  // Inicio: pregunta, pulso provincial, herramientas y áreas; sin el directorio completo ni número de versión.
  const home = html.match(/<section class="page" id="inicio">[\s\S]*?(?=<section class="page)/)[0];
  assert.doesNotMatch(home, /home-directory|Explorar la base|v09\.1/);
  assert.deepEqual([...home.match(/<div class="ds-tools">[\s\S]*?<\/div><\/section>/)[0].matchAll(/href="#([^"]+)"/g)].map(m => m[1]), ['actividades', 'editorial', 'cuaderno']);
  assert.match(home, /id="ds-ask-input"/);
  assert.match(home, /data-ds-ask="investigar"[\s\S]*?Preparar consulta para tu IA/);
  // Cifras estructurales del núcleo, con comparación y fuente, enlazadas a la sección que las publica.
  const pulse = home.match(/<nav class="ds-pulse"[\s\S]*?<\/nav>/)[0];
  for (const n of ['8,1%', '6.845', '25.422', '230.578']) assert.ok(pulse.includes(n), n);
  assert.deepEqual([...pulse.matchAll(/href="#([^"]+)"/g)].map(m => m[1]), ['trabajo', 'indicadores', 'indicadores', 'indicadores']);
  for (const [, id] of home.matchAll(/href="#([^"]+)"/g)) assert.ok(pages.includes(id), id);
  for (const area of THEMATIC_AREAS) assert.ok(html.includes('id="' + area + '"'));
  const csp = (await serve(new Request('https://example.invalid/'), {}, html)).headers.get('Content-Security-Policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(navigationScript).digest('base64') + "'"));
});

test('Navegación: el tema muestra panorama y datos en una sola vista', () => {
  const css = read('index.html');
  assert.ok(css.includes('.page[data-area-view="diagnostico"]>[data-area-content]:not([data-area-content="diagnostico"]):not([data-area-content="datos"])'));
});

test('Legibilidad: capa común con mínimos de 13 px para lectura, 12 px para rótulos y 44 px táctiles en celular', async () => {
  const { legibilityCss } = await import('../worker/navigation.mjs');
  assert.match(legibilityCss, /\.page \.source,[^{]*\{font-size:13px!important\}/);
  assert.match(legibilityCss, /\.page \.eyebrow,[^{]*\{font-size:12px!important\}/);
  assert.match(legibilityCss, /@media\(max-width:760px\)\{\.page details>summary\{min-height:44px/);
  const html = renderNavigation(read('index.html').replace('<section class="page" id="cuaderno">', '<section class="page" id="manual"><h1>M</h1></section><section class="page" id="actividades"><h1>A</h1></section><section class="page" id="agenda"><h1>A</h1></section><section class="page" id="gestion-nacional"><h1>G</h1></section><section class="page" id="perfil-sociodemografico"><h1>P</h1></section><section class="page" id="cuaderno">'));
  assert.ok(html.includes(legibilityCss));
  // Sin marcas de escala que no son valores de lectura.
  assert.doesNotMatch(html, /<span>61,5<\/span>/);
});
