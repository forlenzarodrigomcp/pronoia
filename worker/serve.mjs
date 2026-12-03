import logoBase64 from './logo-lla-png.mjs';
import mapBase64 from './hidrocarburos-map.mjs';

import { nationalScript } from './national-management.mjs';
import { activityScript } from './activities.mjs';
import { contextScript } from './context-budget.mjs';
import { bankScript } from './legislative-bank.mjs';
import { censusScript } from './census2022-view.mjs';
import { handoffScript } from './handoff.mjs';
import { manualScript } from './manual.mjs';
import { navigationScript } from './navigation.mjs';
import { designScript } from './design.mjs';
let navigationHashPromise;
function navigationHash(){return navigationHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(navigationScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let designHashPromise;
function designHash(){return designHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(designScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let manualHashPromise;
function manualHash(){return manualHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(manualScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let handoffHashPromise;
function handoffHash(){return handoffHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(handoffScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let censusHashPromise;
function censusHash(){return censusHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(censusScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let bankHashPromise;
function bankHash(){return bankHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(bankScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}
let contextHashPromise;
function contextHash(){return contextHashPromise??=crypto.subtle.digest('SHA-256',new TextEncoder().encode(contextScript)).then(d=>"'sha256-"+btoa(String.fromCharCode(...new Uint8Array(d)))+"'");}

// Hash del script exacto emitido por el mismo módulo, incluso tras el bundling de Wrangler.
let nationalHashPromise;
function nationalHash() {
  return nationalHashPromise ??= crypto.subtle.digest('SHA-256', new TextEncoder().encode(nationalScript)).then(digest => "'sha256-"+btoa(String.fromCharCode(...new Uint8Array(digest)))+"'");
}

let activityHashPromise;
function activityHash() {
  return activityHashPromise ??= crypto.subtle.digest('SHA-256', new TextEncoder().encode(activityScript)).then(digest => "'sha256-"+btoa(String.fromCharCode(...new Uint8Array(digest)))+"'");
}

let contextualActivityHashPromise;
function contextualActivityHash(html) {
  const script=html.match(/<script id="pronoia-activity-context-script">([\s\S]*?)<\/script>/)?.[1];
  if(!script)return Promise.resolve('');
  return contextualActivityHashPromise ??= crypto.subtle.digest('SHA-256',new TextEncoder().encode(script)).then(digest=>" 'sha256-"+btoa(String.fromCharCode(...new Uint8Array(digest)))+"'");
}

// Recursos estáticos no confidenciales (logo y calles de referencia de fuentes públicas): el navegador puede
// reutilizarlos de forma privada, siempre detrás del control de acceso, y revalidarlos con ETag.
// El HTML y la imagen del informe de hidrocarburos siguen sin almacenarse (no-store).
const STATIC_MAX_AGE=86400;
const etagCache=new Map();
function staticEtag(key,text){
  if(!etagCache.has(key))etagCache.set(key,crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)).then(d=>'"'+btoa(String.fromCharCode(...new Uint8Array(d))).slice(0,27)+'"'));
  return etagCache.get(key);
}
function staticResponse(request,headers,etag,body,type,extra={}){
  const out={...headers,'Cache-Control':'private, max-age='+STATIC_MAX_AGE,'ETag':etag,'Content-Type':type,...extra};
  const match=request.headers.get('If-None-Match');
  if(match&&match.split(',').map(x=>x.trim().replace(/^W\//,'')).includes(etag))return new Response(null,{status:304,headers:out});
  return new Response(request.method==='HEAD'?null:body(),{headers:out});
}
export async function serve(request, _env, html) {
  const headers = {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, noarchive',
    'Content-Security-Policy': "default-src 'none'; script-src 'sha256-C7lHVGNa7eK6+vqPNPeTz+RMMtZf/ZleNKXuQOOOBus=' 'sha256-3MuNcJjCsPy990YiiHBtTIxYgxjQQHnXdbJPcNiD8RY=' 'sha256-8ajf6lj66+yCdcJ4D7tmhR+UevLfHtUvaEvAPujsKBw=' 'sha256-iTWfOxdrtVGzOoc8+6tqCzboTkL3n6cynvCihuV2F2E=' 'sha256-pcbqTNPBcpJ2dTJmM0NjnauS8AfpAxcBP6yfP/6VdtE=' 'sha256-owCt26gUTjIx11AGsm4NIIT4wK+lOsWyiipxeiYiwa8=' "+(await nationalHash())+" "+(await activityHash())+(await contextualActivityHash(html))+" "+(await contextHash())+" "+(await bankHash())+" "+(await censusHash())+" "+(await handoffHash())+" "+(await manualHash())+" "+(await navigationHash())+" "+(await designHash())+"; style-src 'unsafe-inline'; img-src 'self'; connect-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"
  };
  if (new URL(request.url).pathname === '/favicon.ico' && ['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 204, headers: { ...headers, 'Cache-Control': 'private, max-age=' + STATIC_MAX_AGE } });
  }
  if (new URL(request.url).pathname === '/logo-lla.png') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
    return staticResponse(request, headers, await staticEtag('logo', logoBase64), () => Uint8Array.from(atob(logoBase64), c => c.charCodeAt(0)), 'image/png', { 'Content-Disposition': 'inline', 'Cross-Origin-Resource-Policy': 'same-origin' });
  }
  if (new URL(request.url).pathname === '/mapa-hidrocarburos.webp') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(mapBase64), c => c.charCodeAt(0)), { headers: { ...headers, 'Content-Type': 'image/webp', 'Content-Disposition': 'inline', 'Cross-Origin-Resource-Policy': 'same-origin' } });
  }
  if (new URL(request.url).pathname === '/calles-base.json') {
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{...headers,Allow:'GET, HEAD'}});
    const data=html.match(/<script type="application\/json" id="e25-streets">([\s\S]*?)<\/script>/)?.[1];
    if(!data)return new Response(null,{status:404,headers});
    return staticResponse(request,headers,await staticEtag('calles',data),()=>data,'application/json; charset=utf-8',{'Content-Disposition':'attachment; filename="calles-base.json"'});
  }
  if (!['/', '/index.html'].includes(new URL(request.url).pathname)) return new Response(null, { status: 404, headers });
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(request.method === 'HEAD' ? null : html, { headers });
}
