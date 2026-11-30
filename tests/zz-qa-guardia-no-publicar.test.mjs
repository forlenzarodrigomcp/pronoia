// RAMA QA ÚNICAMENTE: esta prueba falla siempre para que Workers Builds ejecute la suite
// sin llegar nunca al paso de despliegue. Nunca fusionar esta rama.
import test from 'node:test';
test('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK',()=>{throw new Error('QA_ONLY_INTENTIONAL_DEPLOY_BLOCK: rama de validación, no publicar');});
