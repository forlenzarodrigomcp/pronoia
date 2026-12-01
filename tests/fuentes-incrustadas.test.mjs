import test from 'node:test';
import assert from 'node:assert/strict';
import * as generadas from '../worker/generado/fuentes-incrustadas.mjs';
import { FUNCTIONS, generated } from '../scripts/generar-fuentes-incrustadas.mjs';
import { readFileSync } from 'node:fs';

test('Fuentes incrustadas: el texto generado coincide con las funciones (correr scripts/generar-fuentes-incrustadas.mjs si falla)', () => {
  for (const [name, fn] of Object.entries(FUNCTIONS)) assert.equal(generadas[name + 'Source'], fn.toString(), name);
  assert.equal(readFileSync(new URL('../worker/generado/fuentes-incrustadas.mjs', import.meta.url), 'utf8'), generated());
  // Ningún script del navegador vuelve a armarse con toString(): el paquete reescribe el texto de las funciones.
  for (const file of ['worker/census2022-view.mjs', 'worker/documental/nucleo.mjs']) assert.doesNotMatch(readFileSync(new URL('../' + file, import.meta.url), 'utf8'), /\.toString\(\)/, file);
});
