// Arma, con el código vigente, las consultas editoriales de un banco de casos (docs/evaluacion/reforma-editorial-v2/).
// Las consultas se entregan a una instancia de modelo nueva, sin contexto previo, y la pieza completa se evalúa a mano.
// Uso: node scripts/eval-editorial.mjs <casos.json> <carpeta de salida> [reservadas]
//   «reservadas» excluye de los modelos las piezas del corpus que sirven de patrón de comparación (casos H*).
// Herramientas: creator (Creador sin datos), creator-context (Creador con «Incorporar datos»), activity, research.
import vm from 'node:vm';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { nucleo } from '../worker/documental/nucleo.mjs';
export const RESERVADAS = ['SP-1725', 'SP-2238', 'SP-2342', 'NG-0033', 'SP-2447', 'SP-1360', 'SP-2198', 'NG-0180'];
const [casesFile, out, mode] = process.argv.slice(2);
if (!casesFile || !out) { console.error('Uso: node scripts/eval-editorial.mjs <casos.json> <salida> [reservadas]'); process.exit(1); }
const core = readFileSync(new URL('../data/nucleo-pronoia.json', import.meta.url), 'utf8');
const box = { window: {}, document: { getElementById: id => id === 'pronoia-nucleo' ? { textContent: core } : null } };
vm.createContext(box); vm.runInContext(nucleo, box);
const pc = box.window.pronoiaCore, exclude = mode === 'reservadas' ? RESERVADAS : [];
mkdirSync(out, { recursive: true });
for (const c of JSON.parse(readFileSync(casesFile, 'utf8'))) {
  let p;
  if (c.tool === 'creator') p = pc.creator(c.format, c.material, [], [], { exclude });
  else if (c.tool === 'creator-context') p = pc.creator(c.format, c.material, pc.context(c.material, { places: false }), []);
  else if (c.tool === 'activity') { const r = pc.activity(c.material); p = r.question + '\n\n' + r.referenceText; }
  else p = pc.packet(c.material, pc.context(c.material), []);
  writeFileSync(out + '/' + c.id + '.txt', p);
  console.log(c.id, p.length.toLocaleString('es-AR'), 'caracteres');
}
