// Real Chromium against the production entry point, confined to loopback.
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire, registerHooks } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium, devices } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const appRoot = process.env.PRONOIA_EVAL_ROOT ? pathToFileURL(resolve(process.env.PRONOIA_EVAL_ROOT)+'/').href : new URL('../', import.meta.url).href;
const bundle = process.env.PRONOIA_QA_BUNDLE;
const bundleRoot = bundle ? pathToFileURL(dirname(bundle)+'/').href : null;
registerHooks({
  load(url, context, nextLoad) {
    if ((url.startsWith(appRoot) || (bundleRoot && url.startsWith(bundleRoot))) && /\.(html|json)$/.test(url)) {
      const raw = JSON.stringify(readFileSync(new URL(url), 'utf8'));
      const source = url.endsWith('.json') ? 'JSON.parse('+raw+')' : raw;
      return {format:'module', shortCircuit:true, source:'export default '+source+';'};
    }
    return nextLoad(url, context);
  }
});
// Desde el 01/12/2026 la página se genera en la compilación: sin paquete, se genera antes de importar el Worker.
if (!bundle) {
  const prerenderScript = new URL('scripts/prerender.mjs', appRoot);
  if (existsSync(prerenderScript)) await (await import(prerenderScript.href)).prerender(fileURLToPath(appRoot));
}
const { default: app } = await import(bundle ? pathToFileURL(bundle).href : new URL('worker/entry.mjs',appRoot).href);
const bindings = JSON.parse(readFileSync(new URL('wrangler.jsonc',appRoot),'utf8')).vars;
const username = 'rodrigo';
const password = randomBytes(24).toString('hex');
const server = createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url, 'http://127.0.0.1'), {method:req.method, headers:req.headers});
    const response = await app.fetch(request, {...bindings, OWNER_PASSWORD:password});
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((resolve,reject) => {
  server.once('error',reject);
  server.listen(0,'127.0.0.1',resolve);
});
const base = 'http://127.0.0.1:'+server.address().port;
const contextOptions = {httpCredentials:{username,password,origin:base},serviceWorkers:'block'};
// Desde la PR 91 la «Redacción experimental» es la modalidad inicial sin preferencia guardada. Cada recorrido elige
// la que verifica con el selector visible del Creador, que actualiza los tres selectores y guarda la preferencia.
const writingModeKey = 'pronoia:tdf:redaccion';
async function chooseWritingMode(page, mode) {
  await page.evaluate(() => { location.hash = 'editorial'; });
  await page.locator('#editorial.active').waitFor({state:'visible'});
  await page.locator('[data-writing-mode="creator-material"]').selectOption(mode);
  const chosen = await page.evaluate(key => ({
    selectors: [...document.querySelectorAll('select[data-writing-mode]')].map(s => s.value),
    saved: localStorage.getItem(key)
  }), writingModeKey);
  if (chosen.selectors.length !== 3 || chosen.selectors.some(v => v !== mode) || chosen.saved !== mode)
    throw new Error('Modalidad de redacción no aplicada: ' + JSON.stringify(chosen));
}
export { chromium, devices, bindings, app, username, password, server, base, contextOptions, chooseWritingMode, writingModeKey };
