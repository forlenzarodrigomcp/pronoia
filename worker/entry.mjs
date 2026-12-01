// La página se genera durante la compilación (scripts/prerender.mjs → build/pagina.html) con la misma
// composición que verifican las pruebas (worker/compose.mjs). El Worker solo la sirve: su arranque no
// recorre ni arma la página, que pesa 6 MB.
import page from '../build/pagina.html';
import { serve } from './serve.mjs';
import { withAuth } from './auth.mjs';

export default { fetch: (request, env) => withAuth(request, env, () => {
  if (env.PRONOIA_INSTANCE !== 'tdf') {
    return new Response(null, {status:503, headers:{'Cache-Control':'private, no-store'}});
  }
  return serve(request, env, page);
}) };
