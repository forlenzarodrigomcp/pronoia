import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';

const [beforePath, afterPath, outputPath] = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const before = read(beforePath);
const after = read(afterPath);
for (const run of [before, after]) {
  assert.deepEqual(run.pop(), { errors: [] });
  assert.equal(run.length, 40);
}
const results = after.map((row, i) => {
  assert.equal(row.input, before[i].input);
  const sources = item => item.rows.map(({ label, checked }) => ({ label, seleccionada: checked }));
  return { id: row.id, consulta: row.input, antes: sources(before[i]), despues: sources(row) };
});
const labels = id => results.find(r => r.id === id).despues.map(r => r.label).join('\n');
const packet = after.find(row => row.id === 'T01').packet;
assert.match(packet, /2025 · 8 % del gasto tributario/);
assert.match(packet, /Dossier/i);
assert.doesNotMatch(packet, /Régimen MiPyME/);
for (const [id, phrase] of [
  ['T05', 'Planta ocupada'], ['T10', 'Stock de deuda pública'], ['T14', 'Exportaciones (miles'],
  ['T19', 'Puestos asalariados registrados por actividad'], ['T19', 'Planta ocupada'],
  ['N1', 'Crucerismo por temporada'], ['N1', 'Ocupación hotelera'], ['N12', 'Matrícula del nivel primario']
]) assert.ok(labels(id).includes(phrase), id + ' · ' + phrase);
assert.doesNotMatch(labels('N12'), /Conocimiento de base · Economía/);
assert.doesNotMatch(labels('T20'), /Banco legislativo federal.*(?:Chaco|Chubut)/);
assert.doesNotMatch(labels('N16'), /Series estadísticas/);
assert.doesNotMatch(labels('N20'), /Cuenta ahorro-inversión/);
assert.doesNotMatch(labels('T09'), /Hechos vitales|Series estadísticas · Viviendas/);
assert.doesNotMatch(labels('T12'), /Series estadísticas/);
assert.doesNotMatch(labels('T13'), /Planta ocupada/);
for (const row of after) {
  const selected = row.rows.filter(r => r.checked && r.label.includes('Series estadísticas'));
  if (selected.length) assert.ok(['T01', 'N11'].includes(row.id), row.id);
}
writeFileSync(outputPath, JSON.stringify(results, null, 2) + '\n');
