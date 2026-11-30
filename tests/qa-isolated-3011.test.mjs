import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
test('QA aislada: navegador y banco, bloqueo incondicional de despliegue', {timeout:420000}, () => {
 const run=(cmd,args,env={})=>execFileSync(cmd,args,{stdio:'inherit',env:{...process.env,...env},timeout:180000});
 try{
  const prefix='/tmp/pronoia-qa-3011';
  run('npm',['install','--prefix',prefix,'--no-save','playwright','@sparticuz/chromium']);
  const binary=execFileSync(process.execPath,['--input-type=module','-e',"import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';const require=createRequire('/tmp/pronoia-qa-3011/package.json');const m=await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href);console.log(await m.default.executablePath())"],{encoding:'utf8',timeout:90000}).trim();
  const env={PLAYWRIGHT_PATH:join(prefix,'node_modules/playwright'),CHROMIUM_PATH:binary,LD_LIBRARY_PATH:'/tmp/al2023/lib:/tmp/lib:'+String(process.env.LD_LIBRARY_PATH||''),PRONOIA_CHROMIUM_ARGS:'["--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--no-zygote","--disable-setuid-sandbox"]'};
  run(process.execPath,['scripts/qa-knowledge-browser.mjs'],env);
  console.log('QA_BROWSER_OK');
  const fixtures=['tests/fixtures/retrieval.json',...readdirSync('docs/evaluacion').filter(f=>/^reserva.*\.json$/.test(f)).map(f=>'docs/evaluacion/'+f)];
  console.log('QA_FIXTURES',JSON.stringify(fixtures));
  for(const [i,f] of fixtures.entries()){
   if(!existsSync(f))continue;
   const rows=JSON.parse(readFileSync(f,'utf8')); if(!Array.isArray(rows)||!rows.every(c=>c.query&&c.essential&&c.useful&&c.forbidden))continue;
   const outfile=join(prefix,'result-'+i+'.json');
   run(process.execPath,['scripts/eval-retrieval.mjs',outfile],{...env,PRONOIA_FIXTURES:f});
   const report=JSON.parse(readFileSync(outfile,'utf8'));
   console.log('QA_RETRIEVAL',f,rows.length,JSON.stringify(Object.fromEntries(Object.entries(report.screens).map(([k,v])=>[k,{summary:v.summary,critical:v.rows.filter(r=>r.critical===true||r.criticalFailure===true||r.criticalFailures?.length).map(r=>r.id)}]))));
  }
 }finally{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');}
});
