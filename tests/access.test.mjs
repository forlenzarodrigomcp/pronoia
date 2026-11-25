import test from 'node:test';
import assert from 'node:assert/strict';
import { serve } from '../worker/serve.mjs';

const visit = (path = '/', env = {}, method = 'GET', headers = {}) =>
  serve(new Request('https://example.test' + path, { method, headers }), env, 'public fixture');

test('anonymous visitors receive the application without credentials', async () => {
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
