// Registro único de la arquitectura de PRONOIA (reestructuración aprobada el 01/12/2026).
// Define las seis secciones, su orden, sus etiquetas, el título y el rótulo de cada página, y genera el menú.
// Se aplica al final del ensamblado: reemplaza el menú armado por anclajes de cada módulo, de modo que la
// navegación se cambia en un solo lugar. Las rutas existentes se conservan; las vistas retiradas redirigen.
import { ICONS, polarGraticule } from './design-marks.mjs';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Áreas con vistas (#area, #area/politicas). La vista «datos» se integra a la principal.
export const THEMATIC_AREAS = ['educación', 'salud', 'trabajo', 'estado', 'elecciones'];
const area = (id, label, view) => ({ id, label, view });

export const SECTIONS = [
  { key: 'inicio', label: 'Inicio', link: { id: 'inicio' } },
  { key: 'preparar', label: 'Preparar', hint: 'Fichas, textos y consultas para tu IA', dot: 'tool', sets: [
    { items: [{ id: 'actividades', label: 'Ficha de actividad' }, { id: 'editorial', label: 'Contenido' }, { id: 'cuaderno', label: 'Consulta' }] }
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
    { items: [{ id: 'normativa', label: 'Normativa' }, { id: 'legislativo', label: 'Banco legislativo federal' }, { id: 'fundacion-libertad', label: 'Índice de calidad institucional' }, { id: 'fuentes', label: 'Fuentes y calidad' }] },
    { title: 'Referencia', items: [{ id: 'manual', label: 'Manual editorial' }] }
  ] }
];

// Título y rótulo de cada página según la sección a la que pertenece (null: se conserva el título actual).
export const PAGES = {
  inicio: { eyebrow: 'Tierra del Fuego' },
  actividades: { eyebrow: 'PREPARAR', title: 'Ficha de actividad' },
  editorial: { eyebrow: 'PREPARAR', title: 'Contenido' },
  cuaderno: { eyebrow: 'PREPARAR', title: 'Consulta' },
  manual: { eyebrow: 'BIBLIOTECA · REFERENCIA' },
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
  // Preparar es la acción principal: sus herramientas quedan siempre a la vista. El resto se agrupa como conocimiento.
  return '<nav id="navigation" aria-label="Secciones de PRONOIA">' + SECTIONS.map(section => {
    if (section.key === 'inicio') return '<div class="nav-group nav-primary nav-top"><a class="nav-link" data-id="inicio" href="#inicio">' + ICONS.inicio + 'Inicio</a></div>';
    if (section.key === 'preparar') return '<div class="nav-group nav-tools" data-group="preparar"><p class="nav-head">' + esc(section.label) + '</p>' +
      section.sets.flatMap(set => set.items).map(item => '<a class="nav-child" data-id="' + esc(item.id) + '" href="#' + esc(item.id) + '">' + (ICONS[item.id] || '') + esc(item.label) + '</a>').join('') + '</div><p class="nav-head">Conocimiento</p>';
    if (section.link) return '<div class="nav-group nav-primary nav-top"><a class="nav-link" data-id="' + esc(section.link.id) + '" href="#' + esc(section.link.id) + '">' + dot(section.dot) + esc(section.label) + '</a></div>';
    const items = section.sets.map(set => (set.title ? '<p class="nav-set">' + esc(set.title) + '</p>' : '') + set.items.map(linkFor).join('')).join('');
    return '<details class="nav-group nav-fold" data-group="' + section.key + '"><summary>' + label(section.dot, section.label) + '</summary><div class="nav-items">' + (section.hint ? '<p class="nav-hint">' + esc(section.hint) + '</p>' : '') + items + '</div></details>';
  }).join('') + '</nav>';
}

// Estilos propios de la navegación que no dependen del sistema de diseño (la capa visual está en worker/design.mjs).
export const navigationCss = '#navigation .nav-fold-label{display:flex;align-items:center;flex:1;text-align:left}#navigation .nav-top{margin:0}#navigation .nav-top .nav-link{display:flex;align-items:center}' +
  '#navigation .nav-dot{display:inline-block;flex:none}' +
  '.page[data-area-view="politicas"]>h3.dossier-heading[id^="sub-"][id$="-2"]{display:none}';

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
  // 2. Preparar queda siempre visible en el riel y en la barra móvil: sin acceso duplicado en la cabecera.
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

// Inicio: mesa de trabajo. Una pregunta lleva a la Consulta o al buscador; después, el pulso provincial, las
// herramientas de Preparar y las áreas de conocimiento. Las cifras de referencia se conservan con su período.
export const HOME_PULSE = [
  { area: 'Trabajo', value: '8,1%', label: 'Desocupación en Ushuaia–Río Grande', compare: 'Patagonia: 6,3%', source: 'INDEC, EPH · 2.º trim. 2026', href: 'trabajo' },
  { area: 'Industria', value: '6.845', label: 'Personas empleadas en las principales industrias', compare: '11.814 en octubre de 2023', source: 'Subsecretaría de Industria · oct. 2026', href: 'indicadores' },
  { area: 'Estado', value: '25.422', label: 'Cargos ocupados en la planta provincial', compare: '19.109 en 2019', source: 'DNAP · 2025', href: 'indicadores' },
  { area: 'Cuentas públicas', value: '−$230.578 M', label: 'Resultado financiero provincial', compare: 'Superávit de $8.307 M en 2024', source: 'DNAP · 2025 · pesos corrientes', href: 'indicadores' }
];
export const HOME_TOOLS = [
  { id: 'actividades', title: 'Ficha de actividad', text: 'Contá qué vas a hacer o qué hiciste. Pronoia arma el contexto territorial y el diagnóstico esencial.', out: 'Ficha de dos páginas' },
  { id: 'editorial', title: 'Contenido', text: 'Gacetillas, publicaciones y guiones en la voz del dirigente, o la corrección de un texto propio.', out: 'Texto listo para revisar' },
  { id: 'cuaderno', title: 'Consulta', text: 'Preguntá sobre la provincia. Pronoia reúne los datos y sus fuentes para tu propia IA.', out: 'Consulta con fuentes para tu IA' }
];
const HOME_DOMAINS = [
  { zone: 'ctx', id: 'educación', title: 'Conocer Tierra del Fuego', text: 'Diagnóstico por temas, territorio, población y elecciones.', links: [['educación', 'Educación'], ['salud', 'Salud'], ['trabajo', 'Trabajo'], ['territorio', 'Territorio y economía'], ['perfil-sociodemografico', 'Lugares y mapas'], ['geografia-electoral', 'Elecciones 2025']] },
  { zone: 'plan', id: 'marco', title: 'Plan 2027', text: 'Documento de discusión, ejes en estudio, proyectos y escenario.', links: [['marco', 'Síntesis'], ['puerta', 'Puerta Austral'], ['encuestas', 'Opinión pública']] },
  { zone: 'nac', id: 'gestion-nacional', title: 'Gestión Nacional', text: 'Medidas, discursos e indicadores del Gobierno nacional desde diciembre de 2023, con su estado.', links: [['gestion-nacional', 'Medidas, discursos e indicadores']] },
  { zone: 'lib', id: 'normativa', title: 'Biblioteca', text: 'Normas, antecedentes legislativos, estudios y calidad de las fuentes.', links: [['normativa', 'Normativa'], ['legislativo', 'Banco legislativo federal'], ['fuentes', 'Fuentes y calidad']] }
];
const HOME_TRY = [['Empleo público', '¿Cómo evolucionó el empleo público provincial?'], ['Cobertura sanitaria', '¿Qué datos hay sobre cobertura sanitaria y OSEF?'], ['Aprendizajes', '¿Qué resultados de aprendizaje hay en matemática y lengua?'], ['Exportaciones', '¿Cómo evolucionaron las exportaciones de Tierra del Fuego?']];

export function homeMarkup(agenda) {
  const h = id => '#' + esc(id);
  return '<header class="ds-brief">' + polarGraticule() +
    '<div class="ds-brief-meta"><div class="eyebrow">' + esc(PAGES.inicio.eyebrow) + '</div><p class="ds-brief-date" data-ds-today></p></div>' +
    '<h1>Mesa de trabajo</h1>' +
    '<p class="ds-brief-lead"><strong class="editorial-emphasis">Investigá la provincia, contrastá los datos</strong> y prepará documentos con sus fuentes.</p>' +
    '<div class="ds-ask" role="search"><label class="ds-visually-hidden" for="ds-ask-input">Pregunta o tema</label>' +
    '<textarea id="ds-ask-input" rows="2" maxlength="1200" placeholder="¿Qué necesitás saber sobre Tierra del Fuego?"></textarea>' +
    '<div class="ds-ask-bar"><p class="ds-ask-hint">Enter ↵ prepara la consulta</p>' +
    '<button type="button" class="ds-quiet" data-ds-ask="buscar"><span>Buscar en PRONOIA</span><small>Muestra lo que hay, al instante</small></button>' +
    '<button type="button" class="ds-go" data-ds-ask="investigar"><span>Preparar consulta para tu IA</span><small>Elige las fuentes y arma el pedido</small></button></div></div>' +
    '<div class="ds-try"><span>Probá</span>' + HOME_TRY.map(([label, q]) => '<button type="button" data-ds-try="' + esc(q) + '">' + esc(label) + '</button>').join('') + '</div>' +
    '</header>' +
    '<section class="ds-block ds-panorama" aria-labelledby="ds-panorama-title"><div class="ds-block-head"><span class="ds-index">00</span><h2 id="ds-panorama-title">La provincia en cuatro cifras</h2><p>Cada cifra lleva a su sección, con universo, fuente y limitaciones.</p></div>' +
    '<nav class="ds-pulse" aria-label="Indicadores de referencia">' + HOME_PULSE.map(m => '<a href="' + h(m.href) + '"><small>' + esc(m.area) + '</small><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span><i>' + esc(m.compare) + '</i><cite>' + esc(m.source) + '</cite></a>').join('') + '</nav></section>' +
    '<section class="ds-block"><div class="ds-block-head"><span class="ds-index">01</span><h2>Preparar</h2><p>Arma el material; la redacción final la hace tu IA con tu cuenta.</p></div>' +
    '<div class="ds-tools">' + HOME_TOOLS.map((t, i) => '<a href="' + h(t.id) + '"><span class="ds-tool-top"><span>0' + (i + 1) + '</span>' + ICONS[t.id] + '</span><strong>' + esc(t.title) + '</strong><small>' + esc(t.text) + '</small><em>' + esc(t.out) + '</em></a>').join('') + '</div></section>' +
    '<section class="ds-block"><div class="ds-block-head"><span class="ds-index">02</span><h2>Conocimiento</h2><p>Diagnóstico, plan, gestión y fuentes.</p></div>' +
    '<div class="ds-split"><div class="ds-atlas">' + HOME_DOMAINS.map(d => '<section class="ds-domain ' + d.zone + '" aria-label="' + esc(d.title) + '"><h3><a href="' + h(d.id) + '">' + esc(d.title) + '</a></h3><p>' + esc(d.text) + '</p><ul>' +
      d.links.map(([id, label]) => '<li><a href="' + h(id) + '">' + esc(label) + '</a></li>').join('') + '</ul></section>').join('') + '</div>' +
    agenda + '</div></section>';
}

function renderHome(part) {
  // La agenda la inserta su módulo (worker/agenda.mjs); sin él, la portada se arma igual.
  const agendaStart = part.indexOf('<article id="agenda-home"');
  const agendaEnd = agendaStart < 0 ? -1 : part.indexOf('</article>', agendaStart) + 10;
  const close = part.lastIndexOf('</section>');
  if (close < 0 || close < agendaEnd) throw Error('Navegación: Inicio incompleto');
  return ' id="inicio">' + homeMarkup(agendaStart < 0 ? '' : part.slice(agendaStart, agendaEnd)) + part.slice(close);
}
