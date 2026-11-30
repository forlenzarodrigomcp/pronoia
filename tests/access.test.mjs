import test from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../worker/serve.mjs';
import { withAuth } from '../worker/auth.mjs';
import { readFileSync } from 'node:fs';

const visit = (path = '/', env = {}, method = 'GET', headers = {}) =>
  serve(new Request('https://example.test' + path, { method, headers }), env, 'public fixture');

test('internal serve retains application response and security headers', async () => {
  for (const path of ['/', '/index.html']) {
    for (const env of [{}, { OWNER_PASSWORD: 'obsolete' }, { ACCESS_AUD: 'obsolete', ACCESS_ISSUER: 'obsolete' }]) {
      const response = await visit(path, env);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), 'public fixture');
      assert.equal(response.headers.has('WWW-Authenticate'), false);
      assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
      assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff');
    }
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

// Acceso público autorizado por el propietario el 30/11/2026: ninguna ruta pide credenciales.
const publicVisit = (path='/', config={}, method='GET', headers={}) => {
  const request = new Request('https://example.test'+path,{method,headers});
  return withAuth(request, config, () => serve(request, config, 'public fixture'));
};
test('acceso público: ninguna ruta pide usuario ni contraseña, con o sin secreto configurado', async () => {
  for (const config of [{},{OWNER_PASSWORD:'obsoleto'}]) {
    for (const path of ['/','/index.html','/calles-base.json','/logo-lla.png','/mapa-hidrocarburos.webp','/favicon.ico']) {
      const response = await publicVisit(path,config,'GET');
      assert.notEqual(response.status,401,path);
      assert.equal(response.headers.has('WWW-Authenticate'),false,path);
      assert.equal(response.headers.get('Cache-Control'),'private, no-store');
    }
    assert.equal(await (await publicVisit('/',config)).text(),'public fixture');
  }
});
test('acceso público: rutas, métodos y cabeceras de seguridad se conservan', async () => {
  assert.equal((await publicVisit('/anything')).status,404);
  assert.equal((await publicVisit('/',{},'POST')).status,405);
  const csp=(await publicVisit('/')).headers.get('Content-Security-Policy');
  assert.match(csp,/connect-src 'none'/);
  assert.doesNotMatch(csp,/script-src[^;]*unsafe-inline/);
  assert.equal((await publicVisit('/')).headers.get('X-Robots-Tag'),'noindex, noarchive');
});
test('acceso público: el control de instancia TDF sigue activo', () => {
  const entry=readFileSync(new URL('../worker/entry.mjs',import.meta.url),'utf8');
  assert.match(entry,/env\.PRONOIA_INSTANCE !== 'tdf'/);
  assert.match(entry,/status:503/);
});
