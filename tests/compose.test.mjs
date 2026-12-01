import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { composePage, SOURCES } from '../worker/compose.mjs';
import { serve } from '../worker/serve.mjs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('Arranque liviano: el Worker sirve la página generada en la compilación y no la arma al iniciar', () => {
  const entry = read('worker/entry.mjs');
  assert.match(entry, /^import page from '\.\.\/build\/pagina\.html';$/m);
  // Sin módulos de composición ni datos en el arranque: el límite de CPU de inicio es estricto (error 10021).
  const code = entry.replace(/^\/\/.*$/gm, '');
  assert.doesNotMatch(code, /render[A-Z]\w*\(|\.json'|compose/);
  const wrangler = read('wrangler.jsonc');
  // Primero las pruebas; después la página. Si algo falla, no se publica.
  assert.match(wrangler, /"command": "node --test tests\/\*\.test\.mjs && node scripts\/prerender\.mjs"/);
  assert.match(read('.gitignore'), /^build\/$/m);
});

test('Página completa: 28 secciones y cada script con su hash exacto en la CSP', async () => {
  const data = Object.fromEntries(Object.entries(SOURCES).filter(([k]) => k !== 'html').map(([k, p]) => [k, JSON.parse(read(p))]));
  const page = composePage(read(SOURCES.html), data);
  assert.equal(new Set([...page.matchAll(/<section class="page(?: zone-\w+)?" id="([^"]+)"/g)].map(m => m[1])).size, 28);
  const csp = (await serve(new Request('https://example.invalid/'), {}, page)).headers.get('Content-Security-Policy');
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 13);
  for (const script of scripts) {
    new Function(script);
    assert.ok(csp.includes("'sha256-" + createHash('sha256').update(script).digest('base64') + "'"), script.slice(0, 60));
  }
  assert.match(csp, /connect-src 'none'/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/);
});
