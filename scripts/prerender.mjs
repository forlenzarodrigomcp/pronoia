// Genera build/pagina.html con la composición completa (worker/compose.mjs).
// Lo ejecuta la compilación de Wrangler (wrangler.jsonc, build.command) después de las pruebas;
// si algún anclaje falla, la compilación se detiene y no se publica nada.
// Uso: node scripts/prerender.mjs [raíz del repositorio]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

export async function prerender(root = resolve(dirname(fileURLToPath(import.meta.url)), '..')) {
  const { composePage, SOURCES } = await import(pathToFileURL(join(root, 'worker/compose.mjs')).href);
  const read = p => readFileSync(join(root, p), 'utf8');
  const data = Object.fromEntries(Object.entries(SOURCES).filter(([k]) => k !== 'html').map(([k, p]) => [k, JSON.parse(read(p))]));
  const page = composePage(read(SOURCES.html), data);
  mkdirSync(join(root, 'build'), { recursive: true });
  writeFileSync(join(root, 'build/pagina.html'), page);
  return page;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const page = await prerender(process.argv[2] ? resolve(process.argv[2]) : undefined);
  console.log('build/pagina.html', page.length.toLocaleString('es-AR'), 'caracteres');
}
