const encoder = new TextEncoder();
const USERNAME = 'rodrigo';
const securityHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, noarchive',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Type': 'text/plain; charset=utf-8'
};

export async function withAuth(request, env, next) {
  const password = env?.OWNER_PASSWORD;
  if (typeof password !== 'string' || !password) {
    return new Response('Acceso temporalmente no disponible.', {status:503,headers:securityHeaders});
  }
  const match = request.headers.get('Authorization')?.match(/^Basic ([A-Za-z0-9+/]+={0,2})$/i);
  if (match && match[1].length <= 4096) {
    try {
      const received = Uint8Array.from(atob(match[1]), c => c.charCodeAt(0));
      const expected = encoder.encode(USERNAME + ':' + password);
      const a = new Uint8Array(await crypto.subtle.digest('SHA-256', received));
      const b = new Uint8Array(await crypto.subtle.digest('SHA-256', expected));
      let difference = 0;
      for (let i = 0; i < a.length; i++) difference |= a[i] ^ b[i];
      if (difference === 0) return next();
    } catch {
      // Credenciales malformadas: no entregar contenido.
    }
  }
  return new Response(request.method === 'HEAD' ? null : 'Ingresá tu usuario y contraseña de Pronoia.', {
    status:401, headers:{...securityHeaders,'WWW-Authenticate':'Basic realm="Pronoia", charset="UTF-8"'}
  });
}
