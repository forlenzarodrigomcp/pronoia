// Control de acceso de PRONOIA: punto único, aplicado a todas las rutas por worker/entry.mjs.
// Decisión del propietario (01/12/2026): acceso restringido en toda la aplicación, incluidos los recursos
// (imágenes, datos descargables, favicon) y las rutas inexistentes, para que ningún contenido interno pueda
// recuperarse sin credenciales. Reemplaza la apertura pública del 30/11/2026.
// Usuario fijo y contraseña en el secreto OWNER_PASSWORD de Cloudflare (nunca en el repositorio).
// Sin secreto configurado, la aplicación no entrega contenido (falla cerrada).
const encoder = new TextEncoder();
export const USERNAME = 'rodrigo';
const MAX_HEADER = 4096;
const deniedHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
  'Content-Type': 'text/plain; charset=utf-8'
};

async function sameSecret(received, expected) {
  // Comparación de resúmenes de igual longitud: el tiempo no depende de dónde difieren las credenciales.
  const a = new Uint8Array(await crypto.subtle.digest('SHA-256', received));
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', expected));
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
  return difference === 0;
}

export async function withAuth(request, env, next) {
  const password = env?.OWNER_PASSWORD;
  if (typeof password !== 'string' || !password) {
    return new Response(request.method === 'HEAD' ? null : 'Acceso temporalmente no disponible.', { status: 503, headers: deniedHeaders });
  }
  const header = request.headers.get('Authorization') || '';
  const match = header.length <= MAX_HEADER ? header.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i) : null;
  if (match) {
    try {
      const received = Uint8Array.from(atob(match[1]), c => c.charCodeAt(0));
      if (await sameSecret(received, encoder.encode(USERNAME + ':' + password))) return next();
    } catch {
      // Credenciales malformadas: no se entrega contenido.
    }
  }
  return new Response(request.method === 'HEAD' ? null : 'Ingresá tu usuario y contraseña de PRONOIA.', {
    status: 401,
    headers: { ...deniedHeaders, 'WWW-Authenticate': 'Basic realm="PRONOIA", charset="UTF-8"' }
  });
}
