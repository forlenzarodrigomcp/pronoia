import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
test('QA aislada de etapas 3 y 4: bloqueo de despliegue incondicional', {timeout:420000}, () => {
 const run=(cmd,args,env={})=>execFileSync(cmd,args,{stdio:'inherit',env:{...process.env,...env},timeout:180000});
 try{
  const prefix='/tmp/pronoia-qa-3011';
  run('npm',['install','--prefix',prefix,'--no-save','playwright']);
  const env={PLAYWRIGHT_PATH:join(prefix,'node_modules/playwright'),PLAYWRIGHT_BROWSERS_PATH:join(prefix,'browsers'),PRONOIA_CHROMIUM_ARGS:'["--no-sandbox"]'};
  run(process.execPath,[join(prefix,'node_modules/playwright/cli.js'),'install','chromium','--only-shell'],env);
  const sha='290d3cb8487ba9a90ea598a9a7f4d4250b03fcc3';
  // Worktree only if ancestor available. Always validate current stage 4.
  try{
   run('git',['worktree','add','--detach','/tmp/pronoia-stage3',sha]);
   run(process.execPath,['scripts/qa-knowledge-browser.mjs'],{...env,PRONOIA_EVAL_ROOT:'/tmp/pronoia-stage3'});
   console.log('QA_STAGE3_BROWSER_OK');
  }catch(e){console.log('QA_STAGE3_BROWSER_BLOCKED',e.message);}
  run(process.execPath,['scripts/qa-knowledge-browser.mjs'],env);
  console.log('QA_STAGE4_BROWSER_OK');
  const fixtures=['tests/fixtures/retrieval.json',...readdirSync('docs/evaluacion').filter(f=>/^reserva.*\.json$/.test(f)).map(f=>'docs/evaluacion/'+f)];
  for(const [i,f] of fixtures.entries()){
   if(!existsSync(f))continue;
   const rows=JSON.parse(requireRead(f)); if(!Array.isArray(rows)||!rows.every(c=>c.query&&c.essential&&c.useful&&c.forbidden))continue;
   const outfile=join(prefix,'result-'+i+'.json');
   run(process.execPath,['scripts/eval-retrieval.mjs',outfile],{...env,PRONOIA_FIXTURES:f});
   const report=JSON.parse(requireRead(outfile));
   console.log('QA_STAGE4_RETRIEVAL',f,rows.length,JSON.stringify(Object.fromEntries(Object.entries(report.screens).map(([k,v])=>[k,{summary:v.summary,critical:v.rows.filter(r=>r.critical||r.criticalFailure||r.criticalFailures?.length).map(r=>r.id)}]))));
  }
 }finally{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');}
});
import {readFileSync} from 'node:fs';
const requireRead=f=>readFileSync(f,'utf8');
