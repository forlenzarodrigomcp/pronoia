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

test('la política permite el script de la aplicación y bloquea conexiones externas', async () => {
  const { createHash } = await import('node:crypto');
  const { serve } = await import('../worker/serve.mjs');
  const response = await serve(new Request('https://test.invalid'), {}, html);
  const policy = response.headers.get('content-security-policy');
  for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const digest = createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64');
    assert.ok(policy.includes("'sha256-" + digest + "'"));
  }
  assert.match(policy, /connect-src 'none'/);
  assert.doesNotMatch(html, /\son\w+="/i);
});
