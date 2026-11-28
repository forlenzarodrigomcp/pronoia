// Temporary isolated QA: no production deployment can pass this guard.
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire, registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
test('REAL CHROMIUM: estabilidad integral del bundle Wrangler', {timeout:300000},async()=>{
 const tmp=mkdtempSync(join(tmpdir(),'pronoia-stability-qa-'));
 const configFile=resolve('wrangler.qa-temporal.json');
 let browser,server;
 try{
  execFileSync('npm',['install','--prefix',tmp,'--no-save','--no-package-lock','--ignore-scripts','wrangler@4.169.0','playwright@1.56.1','@sparticuz/chromium@141.0.0'],{stdio:'inherit',timeout:150000});
  const config=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
  delete config.build;
  writeFileSync(configFile,JSON.stringify(config));
  const out=join(tmp,'bundle');
  execFileSync(process.execPath,[join(tmp,'node_modules/wrangler/bin/wrangler.js'),'deploy','--dry-run','--config',configFile,'--outdir',out],{stdio:'inherit',timeout:90000,env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
  const filename=readdirSync(out).find(name=>/\.(js|mjs)$/.test(name));
  assert.ok(filename,'No se encontró el bundle real');
  writeFileSync(join(out,'package.json'),'{"type":"module"}');
  const require=createRequire(join(tmp,'package.json'));
  const packed=require('@sparticuz/chromium');const portable=packed.default||packed;
  const executablePath=await portable.executablePath();
  const args=[...portable.args.filter(a=>!['--disable-web-security','--allow-running-insecure-content'].includes(a)),'--no-sandbox','--disable-dev-shm-usage'];
  execFileSync(process.execPath,['scripts/qa-knowledge-browser.mjs'],{stdio:'inherit',timeout:180000,env:{...process.env,PRONOIA_QA_BUNDLE:join(out,filename),PLAYWRIGHT_PATH:join(tmp,'node_modules/playwright'),CHROMIUM_PATH:executablePath,PRONOIA_CHROMIUM_ARGS:JSON.stringify(args)}});
 }finally{
  rmSync(configFile,{force:true});rmSync(tmp,{recursive:true,force:true});
 }
});
test('MANDATORY STOP: isolated QA never publishes',()=>{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');});
