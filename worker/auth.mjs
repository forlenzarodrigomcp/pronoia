// Control de acceso de PRONOIA.
// Decisión del propietario (30/11/2026): acceso público, sin usuario ni contraseña. ChatGPT Work la aplicó
// con su autorización en la versión 78 del Worker; este archivo la replica para que el próximo build de
// `main` no vuelva a pedir clave. Se conserva la función como punto único de control de acceso.
// Se mantienen el control de instancia TDF (worker/entry.mjs), las cabeceras de seguridad, CSP y noindex
// (worker/serve.mjs). El secreto OWNER_PASSWORD puede seguir configurado en Cloudflare: no se usa.
export async function withAuth(request, env, next) { return next(); }
