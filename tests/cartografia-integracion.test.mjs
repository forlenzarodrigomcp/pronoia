import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {integrate} from '../scripts/integrar-cartografia-base.mjs';
import {serve} from '../worker/serve.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const worker=readFileSync(new URL('../worker/serve.mjs',import.meta.url),'utf8');
const base={version:1,projection:'x=lon*600; y=-lat*1000',layers:Object.fromEntries([1,2,5].map(section=>[section,{
  city:'Prueba',source:'https://example.invalid/fixture',license:'ODbL-1.0',attribution:'OpenStreetMap contributors (fixture)',
  sha256:'0'.repeat(64),paths:['M-40634,53790L-40626,53790'],labels:[{name:'CALLE FICTICIA',x:-40632,y:53790}]
}]))};
const data=h=>h.match(/<script type="application\/json" id="e25-data">([\s\S]*?)<\/script>/)[1];
test('integración vial: conserva JSON electoral, CSP y datos viales separados',()=>{
  const out={html,worker};
  const actual=JSON.parse(html.match(/<script type="application\/json" id="e25-streets">([\s\S]*?)<\/script>/)[1]);
  const expected=JSON.parse(readFileSync(new URL('../data/cartografia-urbana/calles-base.json',import.meta.url),'utf8'));
  assert.deepEqual(actual,expected);
  assert.equal(Object.values(actual.layers).reduce((n,l)=>n+l.paths.length,0),10185);
  assert.equal(JSON.parse(data(html)).tables.length,453);
  assert.ok(out.html.includes('id="e25-street-toggle"'));
  assert.ok(out.worker.includes("connect-src 'none'"));
  for(const [,s] of out.html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
    new Script(s);
    assert.ok(out.worker.includes('sha256-'+createHash('sha256').update(s.replace(/\r\n?/g,'\n')).digest('base64')));
  }
  assert.match(out.worker,/\/calles-base\.json/);
  assert.throws(()=>integrate(out.html,out.worker,base));
});
test('integración vial: rechaza geometría, licencia o cobertura inválida',()=>{
  assert.throws(()=>integrate(html,worker,{...base,layers:{}}));
  const invalid=structuredClone(base);invalid.layers['1'].paths=['<script>'];
  assert.throws(()=>integrate(html,worker,invalid));
  invalid.layers['1'].paths=base.layers['1'].paths;invalid.layers['1'].license='unknown';
  assert.throws(()=>integrate(html,worker,invalid));
});

test('descarga local de cartografía derivada: GET, HEAD y rechazo POST',async()=>{
  const url='https://test.invalid/calles-base.json';
  const get=await serve(new Request(url),{},html);
  assert.equal(get.status,200);
  assert.match(get.headers.get('Content-Type'),/application\/json/);
  assert.deepEqual(await get.json(),JSON.parse(readFileSync(new URL('../data/cartografia-urbana/calles-base.json',import.meta.url),'utf8')));
  const head=await serve(new Request(url,{method:'HEAD'}),{},html);
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
  assert.equal((await serve(new Request(url,{method:'POST'}),{},html)).status,405);
});
