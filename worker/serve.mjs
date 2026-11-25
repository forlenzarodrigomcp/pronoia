const decoder = new TextDecoder();
const encoder = new TextEncoder();
const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };

function decode(part) {
  if (!/^[A-Za-z0-9_-]+$/.test(part)) throw new Error('Invalid encoding');
  return Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
}

async function authorized(request, env, fetchKeys) {
  const issuer = env.ACCESS_ISSUER;
  const audience = env.ACCESS_AUD;
  if (!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer) || !audience) return false;
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || '';
  const parts = token.split('.');
  if (token.length > 16384 || parts.length !== 3) return false;
  const [header, payload, signature] = parts;
  const { alg, kid, crit } = JSON.parse(decoder.decode(decode(header)));
  const claims = JSON.parse(decoder.decode(decode(payload)));
  const now = Date.now() / 1000;
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (alg !== 'RS256' || typeof kid !== 'string' || !kid || crit !== undefined ||
      claims.iss !== issuer || !audiences.includes(audience) ||
      !Number.isFinite(claims.exp) || claims.exp <= now ||
      (claims.nbf !== undefined && (!Number.isFinite(claims.nbf) || claims.nbf > now))) return false;
  const response = await fetchKeys(issuer + '/cdn-cgi/access/certs', {
    redirect: 'error', cf: { cacheEverything: true, cacheTtl: 60 }
  });
  if (!response.ok) return false;
  const { keys } = await response.json();
  const jwk = keys.find(key => key.kty === 'RSA' && key.kid === kid && (!key.alg || key.alg === alg));
  if (!jwk) return false;
  const key = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  return crypto.subtle.verify(algorithm, key, decode(signature), encoder.encode(header + '.' + payload));
}

async function validOwnerPassword(request, password) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Basic ') || header.length > 2048) return false;
  const supplied = atob(header.slice(6));
  const digest = value => crypto.subtle.digest('SHA-256', encoder.encode(value));
  const [actual, expected] = await Promise.all([digest(supplied), digest('rodrigo:' + password)]);
  const expectedBytes = new Uint8Array(expected);
  let difference = 0;
  new Uint8Array(actual).forEach((byte, i) => { difference |= byte ^ expectedBytes[i]; });
  return difference === 0;
}

export async function serve(request, env, html, fetchKeys = fetch) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, noarchive',
    'Content-Security-Policy': "default-src 'none'; script-src 'sha256-zv+JvzhvngpqXvVVFU+WGjw59OxWDlKuiVDQtgcfpS4='; style-src 'unsafe-inline'; connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"
  };
  try {
    const ownerOnly = !env.ACCESS_AUD && !env.ACCESS_ISSUER && typeof env.OWNER_PASSWORD === 'string' && /^[!-~]{24,128}$/.test(env.OWNER_PASSWORD);
    if (ownerOnly) {
      if (!await validOwnerPassword(request, env.OWNER_PASSWORD)) {
        return new Response(null, { status: 401, headers: { ...headers, 'WWW-Authenticate': 'Basic realm="Pronoia"' } });
      }
    } else if (!await authorized(request, env, fetchKeys)) return new Response(null, { status: 403, headers });
  } catch {
    return new Response(null, { status: 403, headers });
  }
  if (!['/', '/index.html'].includes(new URL(request.url).pathname)) return new Response(null, { status: 404, headers });
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(request.method === 'HEAD' ? null : html, { headers });
}
