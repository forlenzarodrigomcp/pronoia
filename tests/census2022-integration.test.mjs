import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { renderCensusHtml,censusScript } from '../worker/census2022-view.mjs';
import { serve } from '../worker/serve.mjs';

const raw=readFileSync(new URL('../data/censo2022-tdf.json',import.meta.url));
const data=JSON.parse(raw);
test('Censo TDF: base exacta, cobertura y universos comprobados',()=>{
  assert.equal(createHash('sha256').update(raw).digest('hex'),'84c80d36603f82e88b29b440ee7c8aac93563fa515dd25893deabfc95f140076');
  assert.equal(data.features.length,238);
  assert.equal(new Set(data.features.map(f=>f.code)).size,238);
  const matched=data.features.filter(f=>f.stats);
  assert.equal(matched.length,235);
  assert.equal(matched.reduce((sum,f)=>sum+f.stats.p[1],0),184958);
  assert.equal(matched.reduce((sum,f)=>sum+f.stats.h[1],0),66187);
  assert.deepEqual(data.features.filter(f=>!f.stats).map(f=>f.code),['940150202','940210101','940280101']);
  assert.equal(data.indicators.length,23);
  for(const f of matched)for(const i of data.indicators){
    const n=f.stats[i.table][i.n];assert.ok(Number.isSafeInteger(n)&&n>=0);
    if(typeof i.d==='number')assert.ok(n<=f.stats[i.table][i.d]);
  }
});
test('Censo TDF: ensamblaje aislado y política CSP sin relajar conexiones',async()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const merged=renderCensusHtml(html,data);
  assert.ok(merged.includes('<nav class="geo-tabs"')&&merged.includes('id="electoral25"'));
  assert.equal((merged.match(/<nav class="geo-tabs"/g)||[]).length,2);
  assert.ok(merged.includes('id="perfil-sociodemografico"')&&merged.includes('id="census22-map-view" hidden')&&merged.includes('id="census22-comparison" class="work-block" hidden'));
  assert.ok(merged.includes('data-id="perfil-sociodemografico" href="#perfil-sociodemografico"'));
  assert.deepEqual(JSON.parse(merged.match(/<script type="application\/json" id="census22-data">([\s\S]*?)<\/script>/)[1]),data);
  const scripts=source=>[...source.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  assert.deepEqual(scripts(merged),[...scripts(html).map(s=>s.replace("if(item.referenceText)return item.referenceText+'\\nSección de Pronoia: '+location.origin+location.pathname+'#geolocalizacion';","if(item.referenceText)return item.referenceText+'\\nSección de Pronoia: '+location.origin+location.pathname+(item.sourceId==='censo2022'?'#perfil-sociodemografico':'#geolocalizacion');")),censusScript]);
  new Script(censusScript);
  const response=await serve(new Request('https://test.invalid'),{},merged);
  const csp=response.headers.get('content-security-policy');
  for(const script of scripts(merged))assert.ok(csp.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
  assert.match(csp,/connect-src 'none'/);
  assert.doesNotMatch(merged,/\son\w+="/i);
  assert.throws(()=>renderCensusHtml(html,null));
});
