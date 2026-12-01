import test from 'node:test';
import assert from 'node:assert/strict';
// Guardia de QA aislada: esta rama nunca debe desplegarse. Falla siempre para detener el build antes de `wrangler deploy`.
test('QA aislada: guardia que impide publicar esta rama',()=>{assert.fail('Rama de QA: no publicar');});
