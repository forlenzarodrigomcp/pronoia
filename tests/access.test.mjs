import test from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../worker/serve.mjs';
import { withAuth } from '../worker/auth.mjs';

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

const env = {OWNER_PASSWORD:'test-only-password'};
const auth = (username='rodrigo', password=env.OWNER_PASSWORD) => ({Authorization:'Basic '+btoa(username+':'+password)});
const privateVisit = (path='/', credentials={}, config=env, method='GET') => {
  const request = new Request('https://example.test'+path,{method,headers:credentials});
  return withAuth(request, config, () => serve(request, config, 'private fixture'));
};
test('all routes deny anonymous requests including downloadable data and images', async () => {
  for(const path of ['/', '/index.html', '/calles-base.json','/logo-lla.png','/mapa-hidrocarburos.webp','/favicon.ico','/anything']) {
    for(const method of ['GET','HEAD','POST']) {
      const response = await privateVisit(path,{},env,method);
      assert.equal(response.status,401);
      assert.match(response.headers.get('WWW-Authenticate'), /^Basic /);
      assert.equal(response.headers.get('Cache-Control'),'private, no-store');
      assert.doesNotMatch(await response.text(), /private fixture/);
    }
  }
});
test('valid credentials reach the application and incorrect credentials are rejected', async () => {
  for (const credentials of [auth('wrong'),auth('rodrigo','wrong'),{Authorization:'Basic !!!'},{Authorization:'Bearer x'}]) {
    assert.equal((await privateVisit('/',credentials)).status,401);
  }
  const response = await privateVisit('/',auth());
  assert.equal(response.status,200);
  assert.equal(await response.text(),'private fixture');
  assert.equal((await privateVisit('/logo-lla.png',auth())).status,200);
  assert.equal((await privateVisit('/anything',auth())).status,404);
  assert.equal((await privateVisit('/',auth(),env,'POST')).status,405);
});
test('missing credentials configuration fails closed', async () => {
  for (const config of [{},{OWNER_PASSWORD:''}]) {
    assert.equal((await privateVisit('/',auth(),config)).status,503);
    assert.equal((await privateVisit('/calles-base.json',auth(),config)).status,503);
  }
});
