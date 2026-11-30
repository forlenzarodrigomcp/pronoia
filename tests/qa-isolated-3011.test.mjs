import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
test('Recaptura de consultas finales de etapa 4, sin despliegue', {timeout:180000}, () => {
 try{
  const prefix='/tmp/pronoia-qa-3011';
  execFileSync('npm',['install','--prefix',prefix,'--no-save','playwright','@sparticuz/chromium'],{stdio:'inherit',timeout:90000});
  const binary=execFileSync(process.execPath,['--input-type=module','-e',"import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';const require=createRequire('/tmp/pronoia-qa-3011/package.json');const m=await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href);console.log(await m.default.executablePath())"],{encoding:'utf8',timeout:90000}).trim();
  const env={...process.env,PLAYWRIGHT_PATH:join(prefix,'node_modules/playwright'),CHROMIUM_PATH:binary,LD_LIBRARY_PATH:'/tmp/al2023/lib:/tmp/lib:'+String(process.env.LD_LIBRARY_PATH||''),PRONOIA_CHROMIUM_ARGS:'["--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--no-zygote","--disable-setuid-sandbox"]'};
  execFileSync(process.execPath,['scripts/capture-final-3011.mjs'],{stdio:'inherit',env,timeout:90000});
 }finally{throw Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK');}
});
