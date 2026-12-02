// Genera docs/modelo-editorial-v2.md: copia legible del Manual editorial que PRONOIA entrega a la IA del usuario.
// El texto sale de la definición única (worker/documental/editorial.mjs) a través del mismo armado del navegador.
// Uso: node scripts/generar-manual-editorial.mjs   (tests/nucleo.test.mjs exige que esté al día)
import vm from 'node:vm';
import { readFileSync, writeFileSync } from 'node:fs';
import { nucleo } from '../worker/documental/nucleo.mjs';
const core = readFileSync(new URL('../data/nucleo-pronoia.json', import.meta.url), 'utf8');
const box = { window: {}, document: { getElementById: id => id === 'pronoia-nucleo' ? { textContent: core } : null } };
vm.createContext(box); vm.runInContext(nucleo, box);
const header = '<!-- ARCHIVO GENERADO por scripts/generar-manual-editorial.mjs desde worker/documental/editorial.mjs: no editar a mano. -->\n' +
  '<!-- Reemplaza a docs/historial/modelo-editorial-v1.3.md. Fundamentos y evaluación: docs/evaluacion/reforma-editorial-v2/informe.md -->\n\n';
writeFileSync(new URL('../docs/modelo-editorial-v2.md', import.meta.url), header + box.window.pronoiaManual.text + '\n');
console.log('docs/modelo-editorial-v2.md actualizado');
