import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { serve } from '../worker/serve.mjs';

const env = { ACCESS_ISSUER: 'https://test.cloudflareaccess.com', ACCESS_AUD: 'pronoia-test' };
const keys = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...keys.publicKey.export({ format: 'jwk' }), kid: 'test' };
const getKeys = () => Response.json({ keys: [jwk] });
function signed(claims = {}, header = {}) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const data = encode({ alg: 'RS256', kid: 'test', ...header }) + '.' +
    encode({ iss: env.ACCESS_ISSUER, aud: [env.ACCESS_AUD], exp: Date.now()/1000 + 120, ...claims });
  return data + '.' + sign('RSA-SHA256', Buffer.from(data), keys.privateKey).toString('base64url');
}
function visit(token, path = '/', bindings = env, lookup = getKeys, method = 'GET') {
  const headers = token ? { 'Cf-Access-Jwt-Assertion': token } : {};
  return serve(new Request('https://example.test' + path, { headers, method }), bindings, 'private fixture', lookup);
}

test('anonymous traffic cannot read any entry point', async () => {
  for (const path of ['/', '/index.html', '/.git/config', '/anything']) {
    const response = await visit(null, path);
    assert.equal(response.status, 403);
    assert.equal(await response.text(), '');
  }
});

test('rejects invalid credentials and configuration', async () => {
  const valid = signed();
  for (const response of await Promise.all([
    visit('invalid'), visit(signed({ exp: 1 })), visit(signed({ nbf: Date.now()/1000 + 3600 })),
    visit(signed({ iss: 'other' })), visit(signed({ aud: ['other'] })), visit(signed({}, { alg: 'none' })),
    visit(signed({}, { kid: 'missing' })), visit(valid.split('.').slice(0, 2).join('.') + '.AAAA'),
    visit(valid, '/', {}), visit(valid, '/', env, () => { throw Error('offline'); })
  ])) {
    assert.equal(response.status, 403);
    assert.equal(await response.text(), '');
  }
});

test('valid session receives only the app, with private caching', async () => {
  const token = signed();
  for (const path of ['/', '/index.html']) {
    const response = await visit(token, path);
    assert.equal(response.status, 200);
    assert.equal(await response.text(), 'private fixture');
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  }
  assert.equal((await visit(token, '/worker/entry.mjs')).status, 404);
  assert.equal((await visit(token, '/', env, getKeys, 'POST')).status, 405);
  assert.equal(await (await visit(token, '/', env, getKeys, 'HEAD')).text(), '');
});

test('private owner access requires a configured long password and the matching credentials', async () => {
  const bindings = { OWNER_PASSWORD: 'a-long-password-for-tests-only' };
  const visitAs = async (user, pass, config = bindings) => serve(new Request('https://example.test/index.html', {
    headers: { Authorization: 'Basic ' + Buffer.from(user + ':' + pass).toString('base64') }
  }), config, 'private fixture');
  assert.equal((await visitAs('rodrigo', bindings.OWNER_PASSWORD)).status, 200);
  assert.equal((await visitAs('rodrigo', bindings.OWNER_PASSWORD, { ...bindings, ACCESS_AUD: 'partial' })).status, 403);
  assert.equal((await visitAs('rodrigo', 'short', { OWNER_PASSWORD: 'short' })).status, 403);
  for (const response of [await visit(null, '/', bindings), await visitAs('other', bindings.OWNER_PASSWORD), await visitAs('rodrigo', 'wrong')]) {
    assert.equal(response.status, 401);
    assert.equal(await response.text(), '');
    assert.ok(response.headers.has('WWW-Authenticate'));
  }
});
