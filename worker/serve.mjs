import logoBase64 from './logo-lla-png.mjs';
import mapBase64 from './hidrocarburos-map.mjs';

export async function serve(request, _env, html) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, noarchive',
    'Content-Security-Policy': "default-src 'none'; script-src 'sha256-apD6MR1p4gVuwip4zc/TV+wqrV44sYEOmXW2zQnEUAU=' 'sha256-mtj7OW9smPNOU2bq2j35M3zEk2w473v2Zj7aihM8xD4=' 'sha256-8ajf6lj66+yCdcJ4D7tmhR+UevLfHtUvaEvAPujsKBw=' 'sha256-iTWfOxdrtVGzOoc8+6tqCzboTkL3n6cynvCihuV2F2E=' 'sha256-pcbqTNPBcpJ2dTJmM0NjnauS8AfpAxcBP6yfP/6VdtE=' 'sha256-31HoubYb6DaqbDQoa8FJlPBH+tPh6JM2W9BHubfuEGE=' 'sha256-v3gByfeCNkirJY9JdOZtQdHyws5CinB0h9to3coKOZg=' 'sha256-S9WEWB8mUTh6d4LQ+ysLRPf73n1qk4iX485x1LB7yUM='; style-src 'unsafe-inline'; img-src 'self'; connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"
  };
  if (new URL(request.url).pathname === '/favicon.ico' && ['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 204, headers });
  }
  if (new URL(request.url).pathname === '/logo-lla.png') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(logoBase64), c => c.charCodeAt(0)), { headers: { ...headers, 'Content-Type': 'image/png', 'Content-Disposition': 'inline', 'Cross-Origin-Resource-Policy': 'same-origin' } });
  }
  if (new URL(request.url).pathname === '/mapa-hidrocarburos.webp') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(mapBase64), c => c.charCodeAt(0)), { headers: { ...headers, 'Content-Type': 'image/webp', 'Content-Disposition': 'inline', 'Cross-Origin-Resource-Policy': 'same-origin' } });
  }
  if (new URL(request.url).pathname === '/calles-base.json') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
    const data=html.match(/<script type="application\/json" id="e25-streets">([\s\S]*?)<\/script>/)?.[1];
    if(!data)return new Response(null,{status:404,headers});
    return new Response(request.method==='HEAD'?null:data,{headers:{...headers,'Content-Type':'application/json; charset=utf-8','Content-Disposition':'attachment; filename="calles-base.json"'}});
  }
  if (!['/', '/index.html'].includes(new URL(request.url).pathname)) return new Response(null, { status: 404, headers });
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(request.method === 'HEAD' ? null : html, { headers });
}
