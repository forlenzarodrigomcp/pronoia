// Captura los prototipos en PNG (escritorio 1440 px y móvil 390 px) con el Chromium preinstalado.
// Uso: node docs/reestructuracion/prototipos/generar.mjs && node docs/reestructuracion/prototipos/capturar.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'capturas'); mkdirSync(out, { recursive: true });
const desktop = { '00-mapa':'full', '01-inicio':'full', '02-conocer-tema':'full', '03-lugar':'full', '04-plan-2027':'full', '05-preparar':'full', '06-gestion-nacional':'full', '07-busqueda':'view' };
const mobile = { 'm1-inicio':'full', 'm2-tema':'full', 'm3-preparar':'full', 'm4-menu':'view' };
const browser = await chromium.launch();
async function shoot(pages, opts){
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  // Sin red: los prototipos solo cargan archivos locales.
  await ctx.route(/^https?:/, r => r.abort());
  for (const [name, mode] of Object.entries(pages)) {
    await page.goto(pathToFileURL(join(here, name + '.html')).href);
    await page.evaluate(() => document.fonts?.ready);
    if (mode === 'full') {
      // Se agranda la ventana a la altura del documento para que los elementos fijos
      // (barra inferior, botón persistente) queden en su lugar real.
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width: opts.viewport.width, height: h });
    }
    await page.screenshot({ path: join(out, name + '.png') });
    await page.setViewportSize(opts.viewport);
    console.log('captura', name);
  }
  await ctx.close();
}
await shoot(desktop, { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await shoot(mobile, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await browser.close();
