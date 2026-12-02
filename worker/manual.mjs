// Manual editorial de PRONOIA como documento de consulta (decisión del propietario, 01/12/2026).
// Una sola definición: el texto se arma con los mismos apartados de editorialV12 que viajan en las consultas.
// Reemplaza a la Base de conocimiento, cuyo editor de pautas se archivó en docs/historial/base-conocimiento-20261201/.
// Incluye el panel de datos que versiones anteriores dejaron en el navegador, para exportarlos antes de borrarlos.
import { editorialPronoia } from './documental/editorial.mjs';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inline = s => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const slug = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Apartados del manual en el orden de la definición: voz, formatos, ficha, piezas del equipo y análisis.
// Son exactamente los bloques que viajan en las consultas (ver coreManual en documental/nucleo.mjs).
export function manualSections() {
  const policy = editorialPronoia(), analysis = editorialPronoia(true);
  const texts = [policy.common, ...Object.values(policy.formats), policy.activity, policy.referenceBlock(Object.keys(policy.formats)), analysis.common];
  const blocks = [];
  for (const text of texts) for (const part of String(text).split(/\n\n(?=## )/)) if (/^## /.test(part) && !blocks.includes(part)) blocks.push(part);
  return blocks;
}

// Conversión mínima del formato del manual (títulos, párrafos, listas y negritas) a HTML estático.
function toHtml(markdown) {
  const out = [];
  for (const block of markdown.split(/\n{2,}/)) {
    const lines = block.split('\n');
    if (/^## /.test(lines[0])) {
      const title = lines.shift().slice(3);
      out.push('<h2 id="manual-' + slug(title) + '">' + esc(title) + '</h2>');
      if (!lines.length) continue;
    }
    if (lines.every(l => /^- /.test(l))) out.push('<ul>' + lines.map(l => '<li>' + inline(l.slice(2)) + '</li>').join('') + '</ul>');
    else out.push('<p>' + lines.map(inline).join('<br>') + '</p>');
  }
  return out.join('');
}

export const LEGACY_KEYS = [
  { key: 'pronoia:tdf:knowledge:v1', label: 'Pautas editadas en la antigua Base de conocimiento', file: 'pronoia-pautas-editadas.json' },
  { key: 'pronoia:tdf:activities:v1', label: 'Registros del antiguo calendario de actividades', file: 'pronoia-actividades-anteriores.json' }
];

export function manualMarkup() {
  const sections = manualSections();
  const index = sections.map(s => s.split('\n')[0].slice(3))
    .map(t => '<a href="#manual" data-manual-target="manual-' + slug(t) + '">' + esc(t) + '</a>').join('');
  const legacy = LEGACY_KEYS.map(k => '<div class="manual-legacy-item" data-legacy-key="' + k.key + '" data-legacy-file="' + k.file + '" hidden><p>' + esc(k.label) + '</p><div class="actions"><button type="button" data-legacy-export>Exportar</button><button type="button" class="research-secondary" data-legacy-clear>Borrar de este navegador</button></div></div>').join('');
  return '<section class="page" id="manual"><div class="eyebrow">PREPARAR · MANUAL EDITORIAL</div><h1>Manual editorial</h1>' +
    '<p class="lead">Cómo escribimos en PRONOIA: quién habla, cómo se arma y cómo suena una pieza, los formatos y las piezas reales del equipo que sirven de modelo. El Creador y la Ficha de actividad envían estos mismos apartados; el Asistente usa el último, «Cómo responder».</p>' +
    '<div class="manual-tools"><button type="button" data-handoff-manual>Copiar manual para tu IA</button> <button type="button" data-download-manual>Descargar manual (.txt)</button><p class="handoff-note" data-handoff-note role="status"></p>' +
    '<p class="manual-hint">Si lo cargás una vez en las instrucciones permanentes o en un proyecto de tu IA, podés usar la consulta abreviada. La consulta completa sigue siendo la predeterminada.</p></div>' +
    '<nav class="manual-index" aria-label="Apartados del manual">' + index + '</nav>' +
    '<article class="manual-body">' + toHtml(sections.join('\n\n')) + '</article>' +
    '<details class="manual-legacy" id="manual-legacy" hidden><summary>Datos de versiones anteriores guardados en este navegador</summary>' +
    '<p>Exportalos antes de borrarlos: no se sincronizan ni se envían a ningún servicio.</p>' + legacy + '<p id="manual-legacy-status" role="status"></p></details></section>';
}

export const manualCss = '#manual .manual-tools{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:16px 0}#manual .manual-hint{flex-basis:100%;margin:0;font-size:.88rem;color:var(--muted,#6b5d77)}' +
  '#manual .manual-index{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 20px}#manual .manual-index a{font-size:.85rem;border:1px solid var(--line,#e3dce9);border-radius:999px;padding:4px 10px;background:#fff;text-decoration:none}' +
  '#manual .manual-body{background:#fff;border:1px solid var(--line,#e3dce9);border-radius:12px;padding:8px 22px 18px;max-width:78ch}#manual .manual-body h2{font-size:1.15rem;margin:22px 0 8px}#manual .manual-body h4{margin:14px 0 4px}' +
  '#manual .manual-body p,#manual .manual-body li{line-height:1.6}#manual .manual-legacy{margin-top:20px;border:1px solid var(--line,#e3dce9);border-radius:10px;padding:10px 14px;background:#fff}#manual [hidden]{display:none!important}@media(max-width:700px){#manual .manual-index{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;-webkit-overflow-scrolling:touch}#manual .manual-index a{white-space:nowrap}#manual .manual-body{padding:4px 14px 14px}}';

export const manualScript = String.raw`(()=>{
document.querySelector("[data-download-manual]")?.addEventListener("click",()=>{
 const text=window.pronoiaManual?.text; if(!text)return;
 const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download="PRONOIA-manual-editorial-v2.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
const page=document.getElementById('manual');if(!page)return;
// La antigua ruta de la Base de conocimiento lleva al manual.
if(location.hash==='#conocimiento')location.replace('#manual');
window.addEventListener('hashchange',()=>{if(location.hash==='#conocimiento')location.replace('#manual');});
for(const link of page.querySelectorAll('[data-manual-target]'))link.addEventListener('click',e=>{e.preventDefault();document.getElementById(link.dataset.manualTarget)?.scrollIntoView({block:'start'});});
const status=document.getElementById('manual-legacy-status');let any=false;
for(const item of page.querySelectorAll('[data-legacy-key]')){
 const key=item.dataset.legacyKey;let raw=null;
 try{raw=localStorage.getItem(key);}catch(e){}
 item.hidden=raw===null;any=any||raw!==null;
 item.querySelector('[data-legacy-export]').addEventListener('click',()=>{
  try{const data=localStorage.getItem(key);if(data===null)return;const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=item.dataset.legacyFile;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Archivo exportado.';}
  catch(e){status.textContent='No se pudo exportar.';}
 });
 item.querySelector('[data-legacy-clear]').addEventListener('click',()=>{
  if(!confirm('¿Borrar estos datos de este navegador? Exportalos antes si querés conservarlos.'))return;
  try{localStorage.removeItem(key);item.hidden=true;status.textContent='Datos borrados de este navegador.';}catch(e){status.textContent='No se pudieron borrar.';}
 });
}
document.getElementById('manual-legacy').hidden=!any;
})();`;

function replaceOne(s, a, b) { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + a.length) >= 0) throw Error('Manual' + ': anclaje incompatible ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); }
export function renderManual(html) {
  const nav = '<a class="nav-link" data-id="cuaderno" href="#cuaderno">Asistente IA</a>';
  html = replaceOne(html, nav, nav + '<a class="nav-link" data-id="manual" href="#manual">Manual editorial</a>');
  html = replaceOne(html, '<section class="page" id="legislativo">', manualMarkup() + '<section class="page" id="legislativo">');
  html = replaceOne(html, '</style>', manualCss + '</style>');
  return replaceOne(html, '</body>', '<script>' + manualScript + '</script></body>');
}
