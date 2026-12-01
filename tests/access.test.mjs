import test from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../worker/serve.mjs';
import { withAuth, USERNAME } from '../worker/auth.mjs';
import { readFileSync } from 'node:fs';

const visit = (path = '/', env = {}, method = 'GET', headers = {}) =>
  serve(new Request('https://example.test' + path, { method, headers }), env, 'private fixture');

test('internal serve retains application response and security headers', async () => {
  for (const path of ['/', '/index.html']) {
    const response = await visit(path);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'private fixture');
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
  }
});
test('only the application is served; unsupported methods remain blocked', async () => {
  for (const path of ['/.git/config', '/worker/entry.mjs', '/anything']) {
    const response = await visit(path);
    assert.equal(response.status, 404);
    assert.equal(await response.text(), '');
  }
  assert.equal((await visit('/', {}, 'POST')).status, 405);
  const head = await visit('/', {}, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

// Acceso restringido en toda la aplicación por decisión del propietario (01/12/2026).
const env = { OWNER_PASSWORD: 'solo-para-pruebas', PRONOIA_INSTANCE: 'tdf' };
const basic = (user, pass) => ({ Authorization: 'Basic ' + btoa(user + ':' + pass) });
const valid = () => basic(USERNAME, env.OWNER_PASSWORD);
const privateVisit = (path = '/', headers = {}, config = env, method = 'GET') => {
  const request = new Request('https://example.test' + path, { method, headers });
  return withAuth(request, config, () => serve(request, config, 'private fixture'));
};
// Todas las rutas que el Worker sabe servir, más rutas inexistentes, codificadas o con trucos de ruta.
const ROUTES = ['/', '/index.html', '/index.html?x=1', '/#inicio', '/calles-base.json', '/logo-lla.png',
  '/mapa-hidrocarburos.webp', '/favicon.ico', '/anything', '/%2e%2e/worker/entry.mjs', '//index.html',
  '/INDEX.HTML', '/data/nucleo-pronoia.json', '/docs/reestructuracion/prototipos/04-plan-2027.html', '/robots.txt'];
const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'];

test('acceso restringido: ninguna ruta ni método entrega contenido sin credenciales', async () => {
  for (const path of ROUTES) {
    for (const method of METHODS) {
      const response = await privateVisit(path, {}, env, method);
      assert.equal(response.status, 401, method + ' ' + path);
      assert.match(response.headers.get('WWW-Authenticate'), /^Basic realm="PRONOIA"/);
      assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
      assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, noarchive');
      assert.match(response.headers.get('Content-Security-Policy'), /default-src 'none'/);
      assert.equal(response.headers.get('Content-Type'), 'text/plain; charset=utf-8');
      const body = await response.text();
      assert.doesNotMatch(body, /private fixture/);
      if (method === 'HEAD') assert.equal(body, '');
    }
  }
});
test('acceso restringido: credenciales incorrectas, malformadas o de otro esquema se rechazan', async () => {
  const wrong = [
    basic('otra', env.OWNER_PASSWORD), basic(USERNAME, 'incorrecta'), basic(USERNAME, env.OWNER_PASSWORD + ' '),
    basic(USERNAME.toUpperCase(), env.OWNER_PASSWORD), basic('', ''), basic(USERNAME, ''),
    { Authorization: 'Basic !!!' }, { Authorization: 'Basic' }, { Authorization: 'Bearer ' + env.OWNER_PASSWORD },
    { Authorization: 'Basic ' + 'A'.repeat(5000) }, { Authorization: valid().Authorization + ' extra' },
    { 'X-Authorization': valid().Authorization }, { Cookie: 'auth=' + valid().Authorization }
  ];
  for (const headers of wrong) {
    for (const path of ['/', '/calles-base.json', '/logo-lla.png']) {
      const response = await privateVisit(path, headers);
      assert.equal(response.status, 401, JSON.stringify(headers).slice(0, 60) + ' ' + path);
      assert.doesNotMatch(await response.text(), /private fixture/);
    }
  }
});
test('acceso restringido: credenciales válidas llegan a la aplicación y conservan rutas y métodos', async () => {
  const response = await privateVisit('/', valid());
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'private fixture');
  assert.equal(response.headers.has('WWW-Authenticate'), false);
  assert.equal((await privateVisit('/logo-lla.png', valid())).status, 200);
  assert.equal((await privateVisit('/anything', valid())).status, 404);
  assert.equal((await privateVisit('/', valid(), env, 'POST')).status, 405);
  // El esquema no distingue mayúsculas (RFC 7617).
  assert.equal((await privateVisit('/', { Authorization: valid().Authorization.replace('Basic', 'basic') })).status, 200);
  // Contraseñas con caracteres no ASCII se codifican en UTF-8, como hace el navegador.
  const utf8 = { OWNER_PASSWORD: 'ñandú-Ushuaia', PRONOIA_INSTANCE: 'tdf' };
  const bytes = new TextEncoder().encode(USERNAME + ':' + utf8.OWNER_PASSWORD);
  const header = { Authorization: 'Basic ' + btoa(String.fromCharCode(...bytes)) };
  assert.equal((await privateVisit('/', header, utf8)).status, 200);
});
test('acceso restringido: sin secreto configurado la aplicación falla cerrada', async () => {
  for (const config of [{}, { OWNER_PASSWORD: '' }, { OWNER_PASSWORD: null }, null]) {
    for (const path of ['/', '/calles-base.json', '/logo-lla.png', '/anything']) {
      const response = await privateVisit(path, valid(), config);
      assert.equal(response.status, 503);
      assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
      assert.doesNotMatch(await response.text(), /private fixture/);
    }
  }
});
test('acceso restringido: el Worker aplica el control antes de servir cualquier ruta', () => {
  const entry = readFileSync(new URL('../worker/entry.mjs', import.meta.url), 'utf8');
  // La única salida del Worker es withAuth; serve y el control de instancia quedan dentro.
  assert.match(entry, /export default \{ fetch: \(request, env\) => withAuth\(request, env, \(\) => \{/);
  assert.equal((entry.match(/serve\(/g) || []).length, 1);
  assert.match(entry, /env\.PRONOIA_INSTANCE !== 'tdf'/);
  assert.match(entry, /status:503/);
  const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  // Sin URL de vista previa por versión y sin activos estáticos servidos fuera del Worker.
  assert.match(wrangler, /"preview_urls": false/);
  assert.doesNotMatch(wrangler, /"assets"\s*:/);
  assert.doesNotMatch(wrangler, /"site"\s*:/);
});
test('acceso restringido: la política de seguridad se conserva tras autenticar', async () => {
  const csp = (await privateVisit('/', valid())).headers.get('Content-Security-Policy');
  assert.match(csp, /connect-src 'none'/);
  assert.doesNotMatch(csp, /script-src[^;]*unsafe-inline/);
  assert.equal((await privateVisit('/', valid())).headers.get('X-Robots-Tag'), 'noindex, noarchive');
});
test('caché: solo recursos estáticos no confidenciales, privada y detrás del acceso', async () => {
  const html = '<script type="application/json" id="e25-streets">{"calles":[]}</script>';
  const visitWith = (path, headers = {}, method = 'GET') => {
    const request = new Request('https://example.test' + path, { method, headers: { ...valid(), ...headers } });
    return withAuth(request, env, () => serve(request, env, html));
  };
  for (const path of ['/logo-lla.png', '/calles-base.json']) {
    const response = await visitWith(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('Cache-Control'), 'private, max-age=86400', path);
    const etag = response.headers.get('ETag');
    assert.match(etag, /^"[A-Za-z0-9+/]{27}"$/);
    const again = await visitWith(path, { 'If-None-Match': etag });
    assert.equal(again.status, 304, path);
    assert.equal(await again.text(), '');
    assert.equal((await visitWith(path, { 'If-None-Match': 'W/' + etag })).status, 304);
    assert.equal((await visitWith(path, { 'If-None-Match': '"otro"' })).status, 200);
    // Sin credenciales, ni siquiera la revalidación responde: 401 sin contenido ni ETag.
    const anonymous = await withAuth(new Request('https://example.test' + path, { headers: { 'If-None-Match': etag } }), env, () => serve(new Request('https://example.test' + path), env, html));
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.headers.has('ETag'), false);
    assert.equal(anonymous.headers.get('Cache-Control'), 'private, no-store');
  }
  // La página (con contenido interno) y la imagen del informe de hidrocarburos no se almacenan.
  for (const path of ['/', '/mapa-hidrocarburos.webp']) assert.equal((await visitWith(path)).headers.get('Cache-Control'), 'private, no-store', path);
  assert.equal((await visitWith('/favicon.ico')).headers.get('Cache-Control'), 'private, max-age=86400');
});
