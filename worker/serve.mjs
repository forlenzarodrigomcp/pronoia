export async function serve(request, _env, html) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, noarchive',
    'Content-Security-Policy': "default-src 'none'; script-src 'sha256-KMTV46KQrlUPYfWQWYTsRs87cJpfOeUMVipbr9dztcQ='; style-src 'unsafe-inline'; connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"
  };
  if (!['/', '/index.html'].includes(new URL(request.url).pathname)) return new Response(null, { status: 404, headers });
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(request.method === 'HEAD' ? null : html, { headers });
}
