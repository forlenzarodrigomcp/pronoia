import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('inline JavaScript compiles and its referenced controls exist', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length);
  for (const [, source] of scripts) {
    new Script(source);
    for (const [, id] of source.matchAll(/(?:getElementById|\bel)\('([^']+)'\)/g)) assert.ok(html.includes('id="' + id + '"'), id);
  }
});
test('navigation reaches all sections', () => {
  const sections = [...html.matchAll(/<section class="page" id="([^"]+)"/g)].map(match => match[1]);
  assert.ok(sections.includes('inicio') && sections.includes('encuestas'));
  for (const id of sections) assert.ok(html.includes('data-id="' + id + '"'), id);
});
