import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { manualSections, manualMarkup, manualScript, renderManual, LEGACY_KEYS } from '../worker/manual.mjs';
import { serve } from '../worker/serve.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Manual editorial: documento de consulta con los apartados de la definición única, en orden', () => {
  const doc = read('docs/modelo-editorial-v2.md').replaceAll('\r\n', '\n');
  const sections = manualSections();
  let last = -1;
  for (const section of sections) { const i = doc.indexOf(section); assert.ok(i > last, section.split('\n')[0]); last = i; }
  const titles = sections.map(s => s.split('\n')[0]);
  assert.deepEqual(titles.slice(0, 5), ['## Quién escribe', '## Cómo se piensa una pieza', '## Cómo suena', '## Lo que no se negocia', '## Entrega']);
  assert.ok(titles.includes('## Ficha de actividad') && titles.includes('## Piezas del equipo: guion de video'));
  assert.equal(titles.at(-1), '## Cómo responder');
  const html = manualMarkup();
  assert.equal((html.match(/<h2 id="manual-[a-z0-9-]+">/g) || []).length, sections.length);
  assert.equal((html.match(/data-manual-target=/g) || []).length, sections.length);
  assert.match(html, /<h2 id="manual-quien-escribe">/);
  assert.match(html, /data-handoff-manual/);
  // Es de lectura: sin editor de pautas ni campos de edición.
  assert.doesNotMatch(html, /<textarea|contenteditable|kc-/);
  assert.match(html, /<details class="manual-legacy" id="manual-legacy" hidden>/);
});

test('Manual editorial: datos de versiones anteriores se exportan antes de borrarse, solo en el navegador', () => {
  assert.deepEqual(LEGACY_KEYS.map(k => k.key), ['pronoia:tdf:knowledge:v1', 'pronoia:tdf:activities:v1']);
  assert.doesNotThrow(() => new vm.Script(manualScript));
  assert.doesNotMatch(manualScript, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|__name\s*\(/);
  assert.match(manualScript, /confirm\('¿Borrar estos datos de este navegador\? Exportalos antes/);
  assert.match(manualScript, /location\.replace\('#manual'\)/);
  // Actividades ya no tiene su propio bloque de registros anteriores: lo reúne el Manual.
  assert.doesNotMatch(read('worker/activities.mjs'), /act-archive|pronoia:tdf:activities:v1/);
});

test('Base de conocimiento: archivada antes de retirarse y fuera del armado de la aplicación', async () => {
  const dir = 'docs/historial/base-conocimiento-20261201/';
  for (const f of ['README.md', 'knowledge-criteria.json', 'knowledge.mjs', 'knowledge.test.mjs.txt']) assert.ok(existsSync(new URL('../' + dir + f, import.meta.url)), f);
  assert.equal(JSON.parse(read(dir + 'knowledge-criteria.json')).records.length, 23);
  const compose = read('worker/compose.mjs');
  assert.doesNotMatch(compose + read('worker/entry.mjs'), /knowledge/);
  assert.match(compose, /renderManual\(/);
  // El manual no entra al corpus de búsqueda del Asistente: es la definición editorial, no una fuente.
  assert.match(read('index.html'), /\['normativa','conocimiento','manual'\]\.includes\(r\.page\.id\)/);
  const html = renderManual(read('index.html'));
  assert.match(html, /data-id="manual" href="#manual">Manual editorial<\/a>/);
  assert.doesNotMatch(html, /data-id="conocimiento"/);
  const csp = (await serve(new Request('https://example.invalid/'), {}, html)).headers.get('Content-Security-Policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(manualScript).digest('base64') + "'"));
});
