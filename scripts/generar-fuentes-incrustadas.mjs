// Genera worker/generado/fuentes-incrustadas.mjs: el texto de las funciones que se incrustan en los scripts
// del navegador, como cadenas literales. El empaquetado de Wrangler reescribe el texto de las funciones
// (toString), y la página se genera en Node durante la compilación: con cadenas literales, el script de la
// página y el que usa la política de seguridad para su hash son idénticos en los dos entornos.
// Uso: node scripts/generar-fuentes-incrustadas.mjs   (la prueba tests/fuentes-incrustadas.test.mjs exige que esté al día)
import { readFileSync, writeFileSync } from 'node:fs';
import { editorialPronoia } from '../worker/documental/editorial.mjs';
import { censusBarrios, initBarriosView, mergeCensusExtra } from '../worker/census2022-view.mjs';
export const FUNCTIONS = { editorialPronoia, censusBarrios, initBarriosView, mergeCensusExtra };
export function generated() {
  return '// ARCHIVO GENERADO por scripts/generar-fuentes-incrustadas.mjs: no editar a mano.\n' +
    Object.entries(FUNCTIONS).map(([name, fn]) => 'export const ' + name + 'Source = ' + JSON.stringify(fn.toString()) + ';').join('\n') + '\n';
}
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
  writeFileSync(new URL('../worker/generado/fuentes-incrustadas.mjs', import.meta.url), generated());
  console.log('worker/generado/fuentes-incrustadas.mjs actualizado');
  // La copia autónoma de index.html (Creador sin Worker) lleva la misma definición editorial.
  const page = new URL('../index.html', import.meta.url), html = readFileSync(page, 'utf8');
  const start = html.indexOf('function editorialPronoia(analysis = false) {'), end = html.indexOf('\nfunction creatorPrompt(', start);
  if (start < 0 || end < 0) throw Error('index.html: anclaje de la definición editorial no encontrado');
  writeFileSync(page, html.slice(0, start) + editorialPronoia.toString() + html.slice(end));
  console.log('index.html: definición editorial actualizada');
}
