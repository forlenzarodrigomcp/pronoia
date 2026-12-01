import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { AI_TARGETS, HANDOFF_TOOLS, handoffScript, renderHandoff, handoffToolbar } from '../worker/handoff.mjs';
import { serve } from '../worker/serve.mjs';

test('Entrega a la IA: ChatGPT, Claude y Gemini con la cuenta propia, sin servicios ni envíos automáticos', () => {
  assert.deepEqual(AI_TARGETS.map(t => t.name), ['ChatGPT', 'Claude', 'Gemini']);
  for (const t of AI_TARGETS) assert.match(t.url, /^https:\/\/(chatgpt\.com|claude\.ai|gemini\.google\.com)\//);
  assert.doesNotThrow(() => new vm.Script(handoffScript));
  // Solo copia al portapapeles y abre la página elegida: sin conexiones, formularios ni envíos.
  assert.doesNotMatch(handoffScript, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|navigator\.share|\.submit\(/);
  assert.doesNotMatch(handoffScript, /__name\s*\(/);
  // El modo completo es el predeterminado; la preferencia solo guarda IA y modo en este navegador.
  assert.match(handoffScript, /let prefs=\{ia:'chatgpt',short:false\}/);
  assert.match(handoffScript, /localStorage\.setItem\(key,JSON\.stringify\(prefs\)\)/);
  assert.match(handoffToolbar('research'), /<option value="claude">Claude<\/option>/);
  assert.match(handoffToolbar('research'), /<input type="checkbox" data-handoff-short>/);
  assert.doesNotMatch(handoffToolbar('research'), /checked/);
});

test('Entrega a la IA: las tres herramientas comparten la barra y la CSP incluye su script exacto', async () => {
  const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const html = renderHandoff(index);
  assert.equal((html.match(/data-handoff="/g) || []).length, 2); // Actividades la incorpora en su propio marcado.
  for (const tool of ['research', 'creator']) {
    const ids = HANDOFF_TOOLS[tool];
    for (const id of [ids.field, ids.open, ids.copy, ids.link, ids.status]) assert.ok(html.includes('id="' + id + '"'), id);
  }
  const response = await serve(new Request('https://example.invalid/'), {}, html);
  const csp = response.headers.get('Content-Security-Policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(handoffScript).digest('base64') + "'"));
  assert.match(csp, /connect-src 'none'/);
});
