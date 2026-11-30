import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { renderStatisticalSeries } from '../worker/statistical-series.mjs';
const read = path => JSON.parse(readFileSync(path,'utf8'));
const groups=read('data/series-estadisticas-tdf.json');
const national=read('data/gestion-nacional.json');
test('PR63: catalog references and numeric series integrity',()=>{
 assert.equal(national.records.length,185); assert.equal(national.sources.length,101);
 const ids=new Set(national.records.map(x=>x.id)), sources=new Set(national.sources.map(x=>x.id));
 assert.equal(ids.size,185);assert.equal(sources.size,101);
 for(const r of national.records){assert.ok(r.sources.every(s=>sources.has(s)));assert.ok(r.topics.every(t=>national.topics.includes(t)));assert.ok((r.related||[]).every(s=>ids.has(s)));}
 assert.equal(groups.length,15);let count=0,observations=0,missing=0;
 for(const g of groups){assert.ok(g.source&&g.limits&&g.url.startsWith('https://'));for(const s of g.series){count++;assert.equal(s.values.length,g.periods.length);assert.ok(s.label&&s.unit);for(const v of s.values){if(v===null)missing++;else{assert.ok(Number.isFinite(v));observations++;}}}}
 assert.equal(count,87);assert.equal(observations,517);assert.equal(missing,2);
});
test('PR63: new series rendered in real HTML and missing values remain missing',()=>{
 const html=renderStatisticalSeries(readFileSync('index.html','utf8'),groups);
 assert.equal((html.match(/<details data-territory-record><summary>/g)||[]).length-(readFileSync('index.html','utf8').match(/<details data-territory-record><summary>/g)||[]).length,87);
 assert.ok(html.includes('Sin dato numérico'));assert.ok(html.includes('Series estadísticas y fuentes'));
});
test('PR63: Wrangler dry run only; size and bundling', {timeout: 180000},()=>{
 const cfg=read('wrangler.jsonc');delete cfg.build;
 const file='wrangler.qa-pr63.json';const out=mkdtempSync(join(tmpdir(),'pr63-'));
 try{writeFileSync(file,JSON.stringify(cfg));const r=spawnSync('npx',['--yes','wrangler','deploy','--dry-run','--config',file,'--outdir',out],{encoding:'utf8',timeout:150000});console.log(r.stdout||'');console.log(r.stderr||'');assert.equal(r.status,0);assert.match(r.stdout+r.stderr,/gzip/i);}finally{rmSync(file,{force:true});rmSync(out,{recursive:true,force:true});}
});
test('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK',()=>{assert.fail('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK — never deploy this branch');});
