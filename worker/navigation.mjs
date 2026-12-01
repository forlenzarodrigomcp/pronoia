// Registro único de la arquitectura de PRONOIA (reestructuración aprobada el 01/12/2026).
// Define las seis secciones, su orden, sus etiquetas, el título y el rótulo de cada página, y genera el menú.
// Se aplica al final del ensamblado: reemplaza el menú armado por anclajes de cada módulo, de modo que la
// navegación se cambia en un solo lugar. Las rutas existentes se conservan; las vistas retiradas redirigen.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Áreas con vistas (#area, #area/politicas). La vista «datos» se integra a la principal.
export const THEMATIC_AREAS = ['educación', 'salud', 'trabajo', 'estado', 'elecciones'];
const area = (id, label, view) => ({ id, label, view });

export const SECTIONS = [
  { key: 'inicio', label: 'Inicio', link: { id: 'inicio' } },
  { key: 'preparar', label: 'Preparar', hint: 'Fichas, textos y consultas para tu IA', dot: 'tool', sets: [
    { items: [{ id: 'actividades', label: 'Ficha de actividad' }, { id: 'editorial', label: 'Contenido' }, { id: 'cuaderno', label: 'Consulta' }, { id: 'manual', label: 'Manual editorial' }] }
  ] },
  { key: 'conocer', label: 'Conocer Tierra del Fuego', dot: 'ctx', sets: [
    { title: 'Temas', items: [area('educación', 'Educación', 'diagnostico'), area('salud', 'Salud', 'diagnostico'), area('trabajo', 'Trabajo', 'diagnostico'), area('estado', 'Estado', 'diagnostico'), { id: 'empleo', label: 'Empleo público' }, { id: 'territorio', label: 'Territorio y economía' }, { id: 'hidrocarburos', label: 'Energía e hidrocarburos' }] },
    { title: 'Política y elecciones', items: [area('elecciones', 'Panorama electoral', 'diagnostico'), { id: 'historia', label: 'Historial electoral' }, { id: 'geografia-electoral', label: 'Elecciones 2025' }] },
    { title: 'Lugares y mapas', items: [{ id: 'perfil-sociodemografico', label: 'Población y condiciones de vida' }, { id: 'geolocalizacion', label: 'Mapa electoral 2025' }] },
    { title: 'Datos y agenda', items: [{ id: 'indicadores', label: 'Indicadores' }, { id: 'agenda', label: 'Agenda y efemérides' }] }
  ] },
  { key: 'plan', label: 'Plan 2027', dot: 'plan', sets: [
    { items: [{ id: 'marco', label: 'Síntesis' }] },
    { title: 'Ejes', items: [area('educación', 'Educación', 'politicas'), area('salud', 'Salud', 'politicas'), area('trabajo', 'Trabajo', 'politicas'), area('estado', 'Rol del Estado', 'politicas')] },
    { title: 'Proyectos', items: [{ id: 'puerta', label: 'Puerta Austral' }] },
    { title: 'Escenario', items: [{ id: 'encuestas', label: 'Opinión pública' }, { id: 'actores', label: 'Imagen de dirigentes' }] }
  ] },
  { key: 'nacion', label: 'Gestión Nacional', dot: 'nac', link: { id: 'gestion-nacional' } },
  { key: 'biblioteca', label: 'Biblioteca', dot: 'lib', sets: [
    { items: [{ id: 'normativa', label: 'Normativa' }, { id: 'legislativo', label: 'Banco legislativo federal' }, { id: 'fundacion-libertad', label: 'Índice de calidad institucional' }, { id: 'fuentes', label: 'Fuentes y calidad' }] }
  ] }
];

// Título y rótulo de cada página según la sección a la que pertenece (null: se conserva el título actual).
export const PAGES = {
  inicio: { eyebrow: 'Tierra del Fuego' },
  actividades: { eyebrow: 'PREPARAR', title: 'Ficha de actividad' },
  editorial: { eyebrow: 'PREPARAR', title: 'Contenido' },
  cuaderno: { eyebrow: 'PREPARAR', title: 'Consulta' },
  manual: { eyebrow: 'PREPARAR' },
  educación: { eyebrow: 'CONOCER TIERRA DEL FUEGO · TEMA' }, salud: { eyebrow: 'CONOCER TIERRA DEL FUEGO · TEMA' },
  trabajo: { eyebrow: 'CONOCER TIERRA DEL FUEGO · TEMA' }, estado: { eyebrow: 'CONOCER TIERRA DEL FUEGO · TEMA' },
  elecciones: { eyebrow: 'CONOCER TIERRA DEL FUEGO · POLÍTICA Y ELECCIONES', title: 'Panorama electoral' },
  empleo: { eyebrow: 'CONOCER TIERRA DEL FUEGO · ESTADO' },
  territorio: { eyebrow: 'CONOCER TIERRA DEL FUEGO · TEMA' },
  hidrocarburos: { eyebrow: 'CONOCER TIERRA DEL FUEGO · ENERGÍA · CORTE 20/11/2026', title: 'Energía e hidrocarburos' },
  historia: { eyebrow: 'CONOCER TIERRA DEL FUEGO · POLÍTICA Y ELECCIONES' },
  'geografia-electoral': { eyebrow: 'CONOCER TIERRA DEL FUEGO · POLÍTICA Y ELECCIONES', title: 'Elecciones 2025' },
  'perfil-sociodemografico': { eyebrow: 'CONOCER TIERRA DEL FUEGO', title: 'Lugares y mapas' },
  geolocalizacion: { eyebrow: 'CONOCER TIERRA DEL FUEGO', title: 'Lugares y mapas' },
  indicadores: { eyebrow: 'CONOCER TIERRA DEL FUEGO · DATOS', title: 'Indicadores' },
  agenda: { eyebrow: 'CONOCER TIERRA DEL FUEGO · AGENDA' },
  marco: { eyebrow: 'PLAN 2027 · DOCUMENTO DE DISCUSIÓN DEL 12/11/2026', title: 'Plan 2027', zone: 'plan' },
  puerta: { eyebrow: 'PLAN 2027 · PROYECTOS · SEPTIEMBRE 2026', zone: 'plan' },
  encuestas: { eyebrow: 'PLAN 2027 · ESCENARIO · ESTUDIOS PRIVADOS', zone: 'plan' },
  actores: { eyebrow: 'PLAN 2027 · ESCENARIO', zone: 'plan' },
  'gestion-nacional': { eyebrow: 'GESTIÓN NACIONAL', zone: 'nac' },
  normativa: { eyebrow: 'BIBLIOTECA · NORMAS', title: 'Normativa' },
  legislativo: { eyebrow: 'BIBLIOTECA · OTRAS JURISDICCIONES · REVISIÓN 26/11/2026' },
  'fundacion-libertad': { eyebrow: 'BIBLIOTECA · ESTUDIOS · FUNDACIÓN LIBERTAD 2026', title: 'Índice de calidad institucional' },
  fuentes: { eyebrow: 'BIBLIOTECA' }
};

const linkFor = item => {
  const thematic = THEMATIC_AREAS.includes(item.id) && item.view;
  const href = '#' + item.id + (thematic && item.view !== 'diagnostico' ? '/' + item.view : '');
  const attrs = thematic ? (item.view === 'diagnostico' ? 'data-id="' + esc(item.id) + '"' : 'data-area="' + esc(item.id) + '"') + ' data-view="' + item.view + '"' : 'data-id="' + esc(item.id) + '"';
  return '<a class="nav-child" ' + attrs + ' href="' + esc(href) + '">' + esc(item.label) + '</a>';
};
const dot = d => d ? '<span class="nav-dot nav-dot-' + d + '" aria-hidden="true"></span>' : '';
const label = (d, text) => '<span class="nav-fold-label">' + dot(d) + esc(text) + '</span>';

export function navigationMarkup() {
  return '<nav id="navigation" aria-label="Secciones de PRONOIA">' + SECTIONS.map(section => {
    if (section.link) return '<div class="nav-group nav-primary nav-top"><a class="nav-link" data-id="' + esc(section.link.id) + '" href="#' + esc(section.link.id) + '">' + dot(section.dot) + esc(section.label) + '</a></div>';
    const items = section.sets.map(set => (set.title ? '<p class="nav-set">' + esc(set.title) + '</p>' : '') + set.items.map(linkFor).join('')).join('');
    return '<details class="nav-group nav-fold" data-group="' + section.key + '"><summary>' + label(section.dot, section.label) + '</summary><div class="nav-items">' + (section.hint ? '<p class="nav-hint">' + esc(section.hint) + '</p>' : '') + items + '</div></details>';
  }).join('') + '</nav>';
}

export const navigationCss = '#navigation .nav-fold-label{display:flex;align-items:center;flex:1;text-align:left}#navigation .nav-fold>summary{justify-content:flex-start}#navigation .nav-fold>summary::after{margin-left:auto}#navigation .nav-set{margin:10px 0 2px;padding:0 12px;font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#a99bb8}' +
  '#navigation .nav-hint{margin:2px 0 6px;padding:0 12px;font-size:.78rem;color:#a99bb8}' +
  '#navigation .nav-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:9px;vertical-align:middle;flex:none;background:#8f7da1}' +
  '#navigation .nav-dot-tool{background:#fff}#navigation .nav-dot-ctx{background:#55b3aa}#navigation .nav-dot-plan{background:#e7a43b}#navigation .nav-dot-nac{background:#b98be0}#navigation .nav-dot-lib{background:#c9c1d3}' +
  '#navigation .nav-top{margin:0}#navigation .nav-top .nav-link{display:flex;align-items:center}' +
  '.top .top-cta{flex:none;display:inline-flex;align-items:center;gap:6px;padding:10px 16px;border-radius:10px;background:var(--brand,#6e269d);color:#fff!important;font-weight:700;text-decoration:none;white-space:nowrap;min-height:44px}' +
  '.top .top-cta:hover{background:var(--brand-deep,#4f176f)}.top .top-cta:focus-visible{outline:3px solid #b98be0;outline-offset:2px}' +
  '.page.zone-plan>.eyebrow,.page[data-area-view="politicas"]>.eyebrow{color:#8f5200}' +
  '.page.zone-plan>h1::before,.page[data-area-view="politicas"]>h1::before{content:"";display:block;width:56px;height:5px;border-radius:3px;background:#c47a12;margin-bottom:12px}' +
  '.page.zone-nac>h1::before{content:"";display:block;width:56px;height:5px;border-radius:3px;background:#6e269d;margin-bottom:12px}' +
  '.page[data-area-view="politicas"]>h3.dossier-heading[id^="sub-"][id$="-2"]{display:none}'+
  '#inicio .shortcuts-main a{border-left:4px solid var(--brand,#6e269d)}' +
  '@media(max-width:760px){.top .top-cta{width:44px;padding:0;justify-content:center;font-size:1.4rem}.top .top-cta .cta-text{display:none}}';

export const navigationScript = String.raw`(()=>{
const nav=document.getElementById('navigation');if(!nav)return;
const areas=new Set(${JSON.stringify(THEMATIC_AREAS)});
function current(){let raw='';try{raw=decodeURIComponent(location.hash.slice(1));}catch(e){}const [id,view]=raw.split('/');return {id,view};}
// Rutas anteriores: la vista de datos se integró a la principal y las políticas de Elecciones se archivaron.
function alias(){const {id,view}=current();if(areas.has(id)&&(view==='datos'||(id==='elecciones'&&view==='politicas'))){location.replace('#'+id);return true;}return false;}
function sync(){
 if(alias())return;
 const active=nav.querySelector('a.active');
 // Un solo grupo abierto: el de la página actual.
 for(const group of nav.querySelectorAll('details.nav-fold'))group.open=!!(active&&group.contains(active));
 for(const id of areas){
  const page=document.getElementById(id),eyebrow=page&&page.querySelector(':scope>.eyebrow');if(!eyebrow)continue;
  const plan=page.dataset.areaView==='politicas';
  eyebrow.textContent=plan?'PLAN 2027 · EJE · OPCIONES EN ESTUDIO':(id==='elecciones'?'CONOCER TIERRA DEL FUEGO · POLÍTICA Y ELECCIONES':'CONOCER TIERRA DEL FUEGO · TEMA');
 }
}
// En la vista principal del tema, el resumen va antes que los datos (el HTML original los alterna).
for(const id of areas){
 const page=document.getElementById(id),lead=page&&page.querySelector(':scope>.lead');if(!lead)continue;
 let after=lead;for(const node of page.querySelectorAll(':scope>[data-area-content="diagnostico"]')){after.after(node);after=node;}
}
function top(){requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}));}
window.addEventListener('hashchange',()=>{sync();top();});
sync();
if(location.hash)window.addEventListener('load',top,{once:true});
})();`;

// Capa común de legibilidad (01/12/2026): unifica tamaños mínimos entre módulos sin cambiar la jerarquía.
// Texto de lectura ≥ 13 px; rótulos en mayúsculas ≥ 12 px; en celular, objetivos táctiles de 44 px.
export const legibilityCss =
  '.page .source,.page .gn-meta,.page .leg-meta,.page .agenda-meta,.page .data-row span,.page small,.page .stat .lbl,.page .stat .sub,' +
  '.page .territorial-help,.page .territorial-limit,.page legend,.page details>summary,.page details>p,.page .risk .when,.page .e25-legend span,' +
  '.page .research-intro span,.page .research-examples span,.page .subnav a,#electoral25 #e25-votes table{font-size:13px!important}' +
  '.page .eyebrow,.page .summary-kicker,.page .data-kicker,.page .territory-kicker,.page .area-view-heading span,.page .image-cell span,' +
  '.page .hc-chart-row span,.page .hc-chart-row b,.page figcaption,.page .data-export,.page .data-scale span{font-size:12px!important}' +
  '@media(max-width:760px){.page details>summary{min-height:44px;align-content:center}' +
  '.page .subnav a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px}' +
  '.page a.normative-official,.page .agenda-card a{display:inline-flex;align-items:center;min-height:44px}}';

function replaceOne(s, a, b) { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + a.length) >= 0) throw Error('Navegación' + ': anclaje incompatible ' + a.slice(0, 80)); return s.slice(0, i) + b + s.slice(i + a.length); }

// Ajusta título y rótulo al comienzo de una página según el registro. Trabaja solo sobre el comienzo
// de la sección: el arranque del Worker no debe recorrer ni copiar la página completa por cada sección.
function applyHead(part, id, spec) {
  const cut = Math.min(part.length, 4000);
  let head = part.slice(0, cut);
  if (spec.eyebrow) {
    const at = head.search(/<div class="eyebrow">[^<]*<\/div>/);
    const h1 = head.indexOf('<h1');
    if (at >= 0 && (h1 < 0 || at < h1)) head = head.replace(/<div class="eyebrow">[^<]*<\/div>/, '<div class="eyebrow">' + esc(spec.eyebrow) + '</div>');
    else if (h1 >= 0) head = head.slice(0, h1) + '<div class="eyebrow">' + esc(spec.eyebrow) + '</div>' + head.slice(h1);
  }
  if (spec.title) head = head.replace(/<h1>[^<]*<\/h1>/, '<h1>' + esc(spec.title) + '</h1>');
  return head + part.slice(cut);
}

const SECTION = '<section class="page"';
const SECTION_OPEN = '<section class="page';
export function renderNavigation(html) {
  // Una sola división por secciones: parts[0] es la cabecera (estilos, menú y búsqueda).
  // Cada parte empieza con ` id="…">`; la etiqueta se rearma al unir.
  const parts = html.split(SECTION);
  let shell = parts[0];
  // 1. Menú generado desde el registro.
  const navStart = shell.indexOf('<nav id="navigation">'), navEnd = shell.indexOf('</nav>', navStart);
  if (navStart < 0 || navEnd < 0) throw Error('Navegación: falta el menú');
  shell = shell.slice(0, navStart) + navigationMarkup() + shell.slice(navEnd + 6);
  // 2. Acceso permanente a Preparar en la cabecera.
  shell = replaceOne(shell, 'id="search" placeholder="Buscar temas, cifras o expedientes…" type="search"/>', 'id="search" placeholder="Buscar temas, cifras o expedientes…" type="search"/><a class="top-cta" href="#actividades" aria-label="Preparar una ficha de actividad"><span aria-hidden="true">+</span><span class="cta-text">Preparar ficha</span></a>');
  shell = replaceOne(shell, '</style>', navigationCss + legibilityCss + '</style>');
  parts[0] = shell;
  // 3. Títulos y rótulos de cada página, e Inicio por tareas.
  const seen = new Set();
  for (let n = 1; n < parts.length; n++) {
    const id = parts[n].match(/^ id="([^"]+)">/)?.[1];
    if (!id) continue;
    seen.add(id);
    if (PAGES[id]) parts[n] = applyHead(parts[n], id, PAGES[id]);
    if (id === 'inicio') parts[n] = renderHome(parts[n]);
  }
  for (const id of Object.keys(PAGES)) if (!seen.has(id)) throw Error('Navegación: falta la página ' + id);
  // 4. Script de navegación al final del documento.
  parts[parts.length - 1] = replaceOne(parts[parts.length - 1], '</body>', '<script>' + navigationScript + '</script></body>');
  // Una sola unión: las zonas (Plan 2027, Gestión Nacional) suman su clase a la etiqueta de la sección.
  return parts[0] + parts.slice(1).map(p => {
    const zone = PAGES[p.match(/^ id="([^"]+)">/)?.[1]]?.zone;
    return SECTION_OPEN + (zone ? ' zone-' + zone : '') + '"' + p;
  }).join('');
}

// Inicio: accesos por tarea, sin el directorio que duplicaba el menú.
function renderHome(part) {
  const start = part.indexOf('<h2 class="home-heading">Accesos rápidos</h2><div class="shortcuts">');
  if (start < 0) throw Error('Navegación: faltan los accesos de Inicio');
  const end = part.indexOf('</div>', start) + 6;
  part = part.slice(0, start) +
    '<h2 class="home-heading">Preparar</h2><div class="shortcuts shortcuts-main"><a href="#actividades">Ficha de actividad ↗<small>Dos páginas: información y comunicación</small></a><a href="#editorial">Contenido ↗<small>Gacetillas, publicaciones, guiones y correcciones</small></a><a href="#cuaderno">Consulta ↗<small>Preguntá con fuentes y llevalo a tu IA</small></a></div>' +
    '<h2 class="home-heading">Consultar</h2><div class="shortcuts"><a href="#perfil-sociodemografico">Lugares y mapas ↗<small>Ciudades, barrios, radios y mapa electoral</small></a><a href="#indicadores">Indicadores ↗<small>Trabajo, exportaciones y series</small></a><a href="#gestion-nacional">Gestión Nacional ↗<small>Medidas e indicadores, con su estado</small></a><a href="#marco">Plan 2027 ↗<small>Síntesis, ejes y proyectos</small></a><a href="#normativa">Normativa ↗<small>Normas y antecedentes legislativos</small></a></div>' +
    part.slice(end);
  const directory = part.indexOf('<h2 class="home-heading">Explorar la base</h2>');
  const reference = part.indexOf('<details class="home-reference">', directory);
  if (directory < 0 || reference < 0) throw Error('Navegación: falta el directorio de Inicio');
  return part.slice(0, directory) + part.slice(reference);
}
