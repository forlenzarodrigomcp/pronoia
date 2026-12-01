// Genera los prototipos estáticos de la propuesta de reestructuración.
// Uso: node docs/reestructuracion/prototipos/generar.mjs  (escribe los .html en esta carpeta)
// No forma parte de la aplicación: no lo importa el Worker ni las pruebas.
// Todas las cifras provienen de material ya publicado en PRONOIA (núcleo, Gestión Nacional,
// Agenda, Banco legislativo, fichas de Salud y síntesis del Plan 2027).
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));

const NAV = [
  { id:'inicio', label:'Inicio', dot:'', sub:[] },
  { id:'preparar', label:'Preparar', dot:'tool', sub:['Ficha de actividad','Contenido','Consulta','Calendario','Manual editorial'] },
  { id:'conocer', label:'Conocer Tierra del Fuego', dot:'ctx', sub:['Panorama','Temas','Lugares','Mapas','Indicadores'] },
  { id:'plan', label:'Plan 2027', dot:'plan', sub:['Síntesis','Ejes','Proyectos','Escenario','Documentos'] },
  { id:'nacion', label:'Gestión Nacional', dot:'nac', sub:['En Tierra del Fuego','Medidas','Indicadores','Discursos y documentos','Fuentes'] },
  { id:'biblioteca', label:'Biblioteca', dot:'', sub:['Normas','Documentos y estudios','Fuentes y calidad'] },
];

function side(active, activeSub){
  const items = NAV.map(n => {
    const on = n.id===active;
    const sub = on && n.sub.length ? '<div class="sub">'+n.sub.map(s=>'<a href="#"'+(s===activeSub?' class="on"':'')+'>'+s+'</a>').join('')+'</div>' : '';
    return '<a href="#" class="'+(on?'on':'')+'"><span class="dot '+n.dot+'"></span>'+n.label+'</a>'+sub;
  }).join('');
  return '<aside class="side"><div class="brand"><b>PRONOIA</b><span>Tierra del Fuego</span></div><nav>'+items+'</nav>'+
    '<div class="foot"><a href="#">Manual editorial v1.2</a><a href="#">Fuentes y calidad</a><span>@RodrigoForlenza</span></div></aside>';
}
function top(place='Provincia', sel=3){
  return '<header class="top"><div class="search">⌕ Buscar temas, lugares, medidas, normas o cifras… <kbd>Ctrl K</kbd></div>'+
    '<div class="place"><small>Lugar</small><b>'+place+'</b> ▾</div>'+
    '<span class="btn">Selección <span class="count">'+sel+'</span></span>'+
    '<span class="btn primary">+ Preparar</span>'+
    '<img src="logo-lla.png" alt="La Libertad Avanza" style="height:38px;margin-left:6px"></header>';
}
function doc(title, body, {mobile=false}={}){
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+title+' · prototipo PRONOIA</title><link rel="stylesheet" href="estilos.css"></head><body'+(mobile?' class="m"':'')+'>'+body+
    '<div class="proto-label">Prototipo · no es la aplicación</div></body></html>';
}
const shell = (active, activeSub, place, content) => doc(active, '<div class="app">'+side(active, activeSub)+'<div class="main">'+top(place)+'<main class="page">'+content+'</main></div></div>');
const mshell = (active, title, content, extra='') => doc(title, '<div class="app"><div class="main"><div class="mtop"><b>PRONOIA</b><div class="ic"><span>⌕</span><span>◫<sup style="font-size:10px">3</sup></span><span>☰</span></div></div><main class="page">'+content+'</main></div></div>'+bnav(active)+extra, {mobile:true});
function bnav(active){
  const it=[['inicio','Inicio'],['conocer','Conocer'],['preparar','Preparar'],['plan','Plan 2027'],['nacion','Nación']];
  return '<nav class="bnav">'+it.map(([id,l])=>'<a href="#" class="'+(id==='preparar'?'cta ':'')+(id===active?'on':'')+'"><i></i>'+l+'</a>').join('')+'</nav>';
}
const kpi=(v,l,d,s,cmp='')=>'<div class="card kpi"><div class="v">'+v+'</div><div class="l">'+l+'</div>'+(d?'<div class="d">'+d+'</div>':'')+(cmp?'<div class="cmp">'+cmp+'</div>':'')+'<div class="s"><span>'+s+'</span><span class="copy">Copiar</span></div></div>';
const date=(d,m)=>'<div class="date">'+d+'<small>'+m+'</small></div>';

/* ---------------- Datos reales usados en los prototipos ---------------- */
const AGENDA=[
  ['1','dic','Firma del Tratado Antártico','Provincial · Efeméride · hoy'],
  ['—','dic','Fiesta del Róbalo','Río Grande · primera o segunda semana de diciembre (fecha variable)'],
  ['13','dic','Día Nacional del Petróleo','Provincial · Efeméride'],
  ['3','ene','Aniversario de la ocupación británica de Malvinas','Provincial · Duelo provincial'],
];
const GN_TDF=[
  ['19/11/2026','Medida aprobada','Agencia Nacional de Puertos y Navegación','Plan de obras del Puerto de Ushuaia','La Resolución 69/2026 aprobó un plan de obras del puerto y prorrogó las medidas de la Resolución 4/2026.'],
  ['30/06/2026','Indicador','INDEC / IPIEC','Mercado laboral del aglomerado Ushuaia–Río Grande, 2.º trimestre 2026','Actividad 48,5%; empleo 44,5%; desocupación 8,1%; subocupación 4,4%.'],
  ['22/01/2026','Medida aprobada','Agencia Nacional de Puertos y Navegación','Puerto de Ushuaia: intervención administrativa nacional','La Resolución 4/2026 dispuso una intervención administrativa en materia de infraestructura portuaria.'],
  ['15/01/2026','Implementada','Ministerio de Economía','Arancel cero para posiciones de teléfonos celulares','El Decreto 333/2025 fijó en cero el derecho de importación extrazona de determinados teléfonos.'],
  ['31/12/2025','Documento','Vialidad Nacional','Ruta Nacional 3: inventario de tramos para el seguimiento provincial','Inventario oficial de tramos para ubicar la ruta y verificar proyectos viales.'],
  ['31/12/2025','Indicador','INDEC','Exportaciones de bienes de origen fueguino en 2025','USD 490 millones, +18,2% interanual; combustibles y energía, 71,6%.'],
  ['18/07/2025','Implementada','Ministerio de Economía','Régimen simplificado de pequeños envíos desde Tierra del Fuego','Canal simplificado para adquirir productos de empresas fueguinas en plataformas de venta en línea.'],
  ['31/12/2024','Indicador','EITI Argentina','Participación fueguina en la producción argentina de gas, 2024','Entre 5% en el primer trimestre y 3,6% en el cuarto.'],
  ['20/09/2024','Documento','TotalEnergies','Fénix comenzó a producir gas frente a Tierra del Fuego','El operador informó el inicio de producción; la decisión de inversión data de septiembre de 2022.'],
];
const stateTag = s => ({'Medida aprobada':'nac','Implementada':'ok','Indicador':'neutral','Documento':'neutral'})[s];

/* ---------------- 00 · Mapa de la arquitectura ---------------- */
const mapa = shell('inicio','', 'Provincia', `
<div class="crumb">Propuesta de reestructuración</div>
<div class="phead"><div><h1>Arquitectura propuesta</h1><p class="lead">Seis secciones en dos niveles. Tres planos de información, cada uno con su color y su rótulo: contexto (lo que sabemos de Tierra del Fuego), gestión (lo que hace el Gobierno nacional) y propuesta (el Plan 2027). Las herramientas trabajan sobre los tres.</p></div></div>
<div class="map">
 <div class="col"><h3>Inicio</h3><p>Mesa de trabajo diaria</p><ul><li>Preparar (3 accesos)<small>antes: accesos rápidos</small></li><li>Esta quincena<small>antes: Agenda (próximas fechas)</small></li><li>Novedades de Gestión Nacional</li><li>Tierra del Fuego en cifras<small>antes: indicadores de referencia</small></li><li>Plan 2027 · ejes</li><li>Continuar trabajo (sesión)</li></ul></div>
 <div class="col tool"><h3>Preparar</h3><p>Un espacio, tres modos</p><ul><li>Ficha de actividad<small>antes: Preparación de actividades</small></li><li>Contenido<small>antes: Creador de contenido</small></li><li>Consulta<small>antes: Asistente IA</small></li><li>Calendario<small>antes: Agenda y efemérides</small></li><li>Manual editorial<small>antes: Base de conocimiento (editor retirado)</small></li></ul></div>
 <div class="col ctx"><h3>Conocer Tierra del Fuego</h3><p>Contexto · por tema y por lugar</p><ul><li>Panorama<small>núcleo provincial + tablero</small></li><li>Temas (11)<small>uno por área del núcleo · absorben diagnósticos y datos de las áreas del Plan, Territorio y economía, Hidrocarburos, Empleo público, Historial y Geografía electoral</small></li><li>Lugares<small>Ushuaia · Río Grande · Tolhuin · barrios · radios (antes: Población y condiciones de vida)</small></li><li>Mapas<small>social por radio · electoral 2025 (antes: Geolocalización)</small></li><li>Indicadores<small>antes: Indicadores públicos</small></li></ul></div>
 <div class="col plan"><h3>Plan 2027</h3><p>Proyecto de campaña · zona propia</p><ul><li>Síntesis<small>antes: Plan 2027 › Vista general</small></li><li>Ejes<small>Educación · Salud · Trabajo · Rol del Estado: planteo + opciones en estudio</small></li><li>Proyectos<small>antes: Puerta Austral</small></li><li>Escenario<small>antes: Opinión pública, Imagen de dirigentes</small></li><li>Documentos<small>documento del 12/11, organización del equipo</small></li></ul></div>
 <div class="col nac"><h3>Gestión Nacional</h3><p>Lo que hace el Gobierno nacional</p><ul><li>En Tierra del Fuego (9)</li><li>Medidas (134)</li><li>Indicadores (28)</li><li>Discursos y documentos (23)</li><li>Fuentes (101)</li></ul></div>
 <div class="col"><h3>Biblioteca</h3><p>Referencia completa</p><ul><li>Normas<small>Tierra del Fuego (antes: Biblioteca Normativa) · otras jurisdicciones (antes: Banco legislativo)</small></li><li>Documentos y estudios<small>informe de hidrocarburos, índice de Fundación Libertad, compilaciones</small></li><li>Fuentes y calidad</li></ul></div>
</div>
<div class="sec-h"><h2>Funciones transversales (en todas las páginas)</h2></div>
<div class="grid g4">
 <div class="card pad"><h3>Búsqueda Ctrl K</h3><p class="sm muted">Resultados agrupados por plano y sección; abrir, copiar dato con fuente o sumar a la selección.</p></div>
 <div class="card pad"><h3>Lugar</h3><p class="sm muted">Provincia, Ushuaia, Río Grande o Tolhuin. Muestra el dato local o dice «sin dato local»; nunca vacía la página.</p></div>
 <div class="card pad"><h3>Selección de trabajo</h3><p class="sm muted">Lo que el usuario marca en cualquier sección llega a Preparar. Explícita, visible y removible.</p></div>
 <div class="card pad"><h3>Copiar dato con fuente</h3><p class="sm muted">«15,7 % de hogares con NBI en Río Grande (INDEC, Censo 2022)», listo para un texto.</p></div>
</div>
<div class="sec-h"><h2>Planos de información</h2></div>
<div class="chips"><span class="tag ctx">Contexto TDF</span><span class="tag nac">Gestión Nacional</span><span class="tag plan">Plan 2027</span><span class="tag neutral">Biblioteca</span><span class="muted sm" style="align-self:center">Cada tarjeta, ficha y fragmento que viaja a la IA lleva su plano: el usuario y la IA saben si leen un dato, una medida de gestión o una propuesta.</span></div>
`);

/* ---------------- 01 · Inicio ---------------- */
const inicio = shell('inicio','', 'Provincia', `
<div class="phead"><div><div class="crumb">Martes 1 de diciembre de 2026</div><h1 style="font-size:var(--fs-display)">Mesa de trabajo</h1></div>
<div class="acts"><span class="note sm">Continuar: <b>Ficha · Visita al Hospital Regional de Ushuaia</b> — consulta lista, sin copiar · <a href="#">Retomar</a></span></div></div>
<div class="grid g3">
 <div class="card pad"><span class="tag neutral">Preparar</span><h3 style="margin-top:8px">Ficha de actividad</h3><p class="sm muted" style="margin:4px 0 12px">Describí la visita o reunión. PRONOIA suma el lugar, el tema, el Plan 2027 y la gestión nacional.</p><span class="btn primary sm">Nueva ficha</span></div>
 <div class="card pad"><span class="tag neutral">Preparar</span><h3 style="margin-top:8px">Contenido</h3><p class="sm muted" style="margin:4px 0 12px">Gacetilla, publicación para redes, guion de video o pedido libre, con el manual editorial.</p><span class="btn sm">Redactar</span></div>
 <div class="card pad"><span class="tag neutral">Preparar</span><h3 style="margin-top:8px">Consulta</h3><p class="sm muted" style="margin:4px 0 12px">Preguntá sobre la provincia y llevá la consulta, con sus fuentes, a tu propia IA.</p><span class="btn sm">Preguntar</span></div>
</div>
<div class="grid g2" style="margin-top:8px">
 <div><div class="sec-h"><h2>Esta quincena</h2><a href="#">Calendario completo</a></div><div class="card">
  ${AGENDA.map(([d,m,t,meta])=>'<div class="row">'+date(d,m)+'<div class="body"><div class="t">'+t+'</div><div class="meta">'+meta+'</div></div><div class="acts"><span class="btn sm">Preparar publicación</span></div></div>').join('')}
 </div></div>
 <div><div class="sec-h"><h2>Gestión Nacional · Tierra del Fuego</h2><a href="#">Ver las 185 fichas</a></div><div class="card">
  ${GN_TDF.slice(0,4).map(([f,s,o,t])=>'<div class="row plane-nac"><div class="body"><div class="meta"><span>'+f+'</span><span class="tag '+stateTag(s)+'">'+s+'</span><span>'+o+'</span></div><div class="t">'+t+'</div></div><div class="acts"><span class="btn ghost sm">+ Selección</span></div></div>').join('')}
 </div></div>
</div>
<div class="sec-h"><h2>Tierra del Fuego en cifras</h2><a href="#">Panorama completo</a></div>
<div class="grid g6">
 ${kpi('185.732','Habitantes','Río Grande 53,4% · Ushuaia 43,3%','Censo 2022')}
 ${kpi('8,1 %','Desocupación','Ushuaia–Río Grande · Patagonia 6,3%','EPH 2T 2026')}
 ${kpi('31,2 mil','Asalariados privados registrados','39,2 mil en junio de 2023','SIPA · jun 2026')}
 ${kpi('6.845','Personal industrial','11.814 en octubre de 2023','IPIEC · oct 2026')}
 ${kpi('25.422','Cargos de planta provincial','19.109 en 2019','2025')}
 ${kpi('USD 490 M','Exportaciones de bienes','71,6% combustibles y energía','INDEC · 2025')}
</div>
<div class="sec-h"><h2>Plan 2027</h2><a href="#">Ir al Plan</a></div>
<div class="grid g4">
 ${[['Educación','Continuidad de clases y aprendizajes'],['Salud','OSEF: financiamiento, prestaciones y personal'],['Trabajo','Empleo existente y diversificación productiva'],['Rol del Estado','Servicios esenciales y composición de la planta']].map(([t,d])=>'<div class="card pad-sm plane-plan"><span class="tag plan">Eje</span><h3 style="margin-top:6px">'+t+'</h3><p class="sm muted">'+d+'</p></div>').join('')}
</div>
`);

/* ---------------- 02 · Conocer › Tema: Salud (lugar Río Grande) ---------------- */
const tema = shell('conocer','Temas','Río Grande', `
<div class="crumb"><a href="#">Conocer Tierra del Fuego</a> › <a href="#">Temas</a> › Salud</div>
<div class="phead"><div><span class="tag ctx">Contexto TDF</span><h1 style="margin-top:8px">Salud</h1><p class="lead">Cobertura, acceso efectivo y financiamiento son tres problemas distintos. Tener cobertura no garantiza recibir atención.</p></div>
<div class="acts"><span class="btn">Copiar enlace</span><span class="btn">Preguntar sobre Salud</span><span class="btn primary">Usar en Preparar</span></div></div>
<div class="tabs"><a class="on" href="#">Panorama</a><a href="#">Datos</a><a href="#">Normas</a><a href="#">Fuentes</a></div>
<div class="split"><div>
 <div class="note" style="margin-bottom:14px">Lugar: <b>Río Grande</b> (departamento, no ejido). Se muestra el dato local cuando existe y el provincial como referencia. <a href="#">Cambiar lugar</a></div>
 <div class="grid g4">
  ${kpi('18 %','Depende solo de la salud pública','Río Grande','Censo 2022','Provincia: 15,3 %')}
  ${kpi('73 %','Con obra social o prepaga','Incluye PAMI','Censo 2022','Río Grande: sin dato en el núcleo')}
  ${kpi('≈ 59.000','Afiliados a OSEF','Declaración, junio de 2026','Provincial · sin dato local')}
  ${kpi('$15.416 M','Reclamo por aportes adeudados a OSEF','Al 30/10/2026 · afirmación atribuida, no auditoría','Provincial')}
 </div>
 <div class="card pad" style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>Lo esencial</h3><span class="tag neutral">Núcleo · también lo recibe la IA</span></div>
  <div class="prose" style="margin-top:10px"><p>OSEF, la obra social provincial (Ley 1071), es el problema central: cerca de 59.000 afiliados según declaraciones de junio de 2026 y un reclamo de $15.416 millones por aportes y contribuciones adeudados al 30/10/2026.</p><p>Las dimensiones son distintas: financiamiento, prestaciones efectivas (turnos, derivaciones, medicamentos) y recursos humanos (especialidades, guardias, salarios). En Río Grande y Tolhuin la dependencia del sistema público es mayor que en Ushuaia.</p></div>
  <div class="src">IPIEC/INDEC, Censo 2022 · documento Tierra del Fuego 2027 (pp. 16–20) · Ley 1071 · Ministerio de Salud TDF, Hechos Vitales 2025</div></div>
 <div class="card pad" style="margin-top:16px"><h3>Con obra social o prepaga, por departamento</h3>
  <div style="margin-top:10px">
   <div class="bar"><span>Ushuaia</span><i style="--w:75.5%"></i><b>75,5 %</b></div>
   <div class="bar ref"><span>Provincia</span><i style="--w:73%"></i><b>73,0 %</b></div>
   <div class="bar"><span>Tolhuin</span><i style="--w:59.1%"></i><b>59,1 %</b></div>
   <div class="bar"><span><b>Río Grande</b></span><span class="sm muted">sin dato en el núcleo · ver Lugares › Río Grande</span><b>—</b></div>
  </div><div class="src">Censo 2022, departamentos. «—» indica dato faltante, no cero.</div></div>
 <div class="sec-h"><h2><span class="tag nac" style="margin-right:8px">Gestión Nacional</span>Qué hizo la Nación en salud</h2><a href="#">25 fichas</a></div>
 <div class="card">
  ${[['02/09/2026','Resultado informado','Ministerio de Salud','Discapacidad: exposición sobre prestaciones y aranceles'],['31/12/2025','Implementada','Ministerio de Salud','Eliminación de aranceles de matriculación sanitaria nacional'],['31/12/2025','Implementada','Ministerio de Salud','Buscador de precios de medicamentos en farmacias']].map(([f,s,o,t])=>'<div class="row plane-nac"><div class="body"><div class="meta"><span>'+f+'</span><span class="tag '+(s==='Implementada'?'ok':'neutral')+'">'+s+'</span><span>'+o+'</span></div><div class="t">'+t+'</div></div><div class="acts"><span class="btn ghost sm">+ Selección</span></div></div>').join('')}
 </div>
 <div class="sec-h"><h2><span class="tag plan" style="margin-right:8px">Plan 2027</span>Qué plantea el Plan</h2><a href="#">Eje Salud</a></div>
 <div class="card pad plane-plan"><p>El documento ordena el problema en <b>finanzas de OSEF, prestación y personal</b>. Queda por determinar: balances, turnos, derivaciones y salarios.</p><p class="sm muted" style="margin-top:6px">3 opciones en estudio (no son compromisos): conciliación financiera de OSEF · recuperación de costos en hospitales · acceso a especialistas y medicamentos.</p></div>
 <div class="sec-h"><h2>Vacíos de información</h2></div>
 <p class="prose">Faltan balances auditados, deuda por organismo, tiempos de espera y disponibilidad por especialidad.</p>
</div>
<aside class="toc"><div class="card pad-sm"><b class="sm">En esta página</b><a class="on" href="#">Cifras clave</a><a href="#">Lo esencial</a><a href="#">Cobertura por departamento</a><a href="#">Gestión Nacional</a><a href="#">Plan 2027</a><a href="#">Vacíos de información</a></div>
<div class="card pad-sm"><b class="sm">Cómo leer estos datos</b><p class="sm muted" style="margin-top:6px">Cobertura nominal no equivale a atención. El reclamo de deuda es una afirmación atribuida, no una auditoría. Departamento no equivale a ejido municipal.</p></div>
<div class="card pad-sm"><b class="sm">Temas</b><p class="sm" style="margin-top:6px;line-height:1.9">Economía y trabajo · Industria y Ley 19.640 · Energía e hidrocarburos · Turismo, puerto y conectividad · Educación · <b>Salud</b> · Vivienda y condiciones sociales · Estado y finanzas públicas · Seguridad · Malvinas, Antártida y defensa · Política e instituciones</p></div></aside>
</div>
`);

/* ---------------- 03 · Lugar: Río Grande ---------------- */
const lugar = shell('conocer','Lugares','Río Grande', `
<div class="crumb"><a href="#">Conocer Tierra del Fuego</a> › <a href="#">Lugares</a> › Río Grande</div>
<div class="phead"><div><span class="tag ctx">Contexto TDF</span><h1 style="margin-top:8px">Río Grande</h1><p class="lead">La mayor población de la provincia y su centro industrial.</p></div>
<div class="acts"><span class="btn">Comparar con…</span><span class="btn primary">Preparar actividad en Río Grande</span></div></div>
<div class="tabs"><a class="on" href="#">Resumen</a><a href="#">Condiciones de vida</a><a href="#">Barrios</a><a href="#">Mapa por radio</a><a href="#">Resultados electorales</a></div>
<div class="grid g6">
 ${kpi('99.241','Habitantes','53,4% de la provincia','Censo 2022')}
 ${kpi('34.738','Hogares','','Censo 2022')}
 ${kpi('15,7 %','Hogares con NBI','','Censo 2022','Provincia: 13,4 %')}
 ${kpi('29,4 %','Hogares inquilinos','','Censo 2022','Provincia: 32,3 %')}
 ${kpi('4,6 %','Hogares sin cloaca','','Censo 2022','Provincia: 9,2 %')}
 ${kpi('18 %','Solo salud pública','','Censo 2022','Provincia: 15,3 %')}
</div>
<p class="src">Departamento Río Grande (no ejido municipal). Margen Sur y las chacras forman parte de la ciudad; no hay datos oficiales separados para ellos en estos indicadores.</p>
<div class="grid g2" style="margin-top:18px">
 <div class="card pad"><h3>Barrios</h3><div class="input" style="margin:10px 0;color:var(--faint)">Buscar barrio: Margen Sur, Chacra XIII…</div><p class="sm muted">Cada barrio muestra su coincidencia con los radios censales (completa, parcial o sin delimitación) y, cuando no hay equivalencia, el área censal de referencia con su advertencia.</p></div>
 <div class="card pad plane-nac"><div style="display:flex;justify-content:space-between"><h3>Gestión Nacional con impacto local</h3><span class="tag nac">Nación</span></div>
  <div class="row" style="padding:10px 0"><div class="body"><div class="meta">15/01/2026 · <span class="tag ok">Implementada</span></div><div class="t">Arancel cero para posiciones de teléfonos celulares</div><p class="sm muted">Decreto 333/2025. Presiona sobre la industria local.</p></div></div>
  <div class="row" style="padding:10px 0"><div class="body"><div class="meta">18/07/2025 · <span class="tag ok">Implementada</span></div><div class="t">Régimen simplificado de pequeños envíos desde Tierra del Fuego</div></div></div></div>
 <div class="card pad plane-plan"><div style="display:flex;justify-content:space-between"><h3>Plan 2027 y proyectos</h3><span class="tag plan">Propuesta</span></div>
  <p style="margin-top:10px"><b>Puerto de Río Grande y corredor marítimo · 2030–2031</b></p><p class="sm muted">Iniciativa del plan Puerta Austral (30/09/2026). Propuesta de equipo: no aprobada ni financiada.</p>
  <p class="sm" style="margin-top:10px"><a href="#">Ver la cartera de 15 iniciativas</a></p></div>
 <div class="card pad"><h3>Agenda local</h3>
  <div class="row" style="padding:10px 0">${date('—','dic')}<div class="body"><div class="t">Fiesta del Róbalo</div><div class="meta">Primera o segunda semana de diciembre</div></div></div>
  <div class="row" style="padding:10px 0">${date('—','mar')}<div class="body"><div class="t">Fiesta Provincial del Ovejero</div><div class="meta">Primer domingo de marzo</div></div></div>
  <div class="row" style="padding:10px 0">${date('11','jul')}<div class="body"><div class="t">Aniversario de Río Grande</div></div></div></div>
</div>
<div class="note" style="margin-top:16px">Los <b>resultados electorales</b> de Río Grande están en su pestaña y no se cruzan con los datos sociales: se mantiene la separación vigente.</div>
`);

/* ---------------- 04 · Plan 2027 › Eje Salud ---------------- */
const plan = shell('plan','Ejes','Provincia', `
<div class="plan-band"><div><div class="mark">PLAN <span>2027</span></div><p>Proyecto de campaña para Tierra del Fuego · documento de discusión del 12/11/2026</p></div><div style="display:flex;gap:8px"><span class="tag lock">Acceso reservado</span><span class="tag">Propuesta</span></div></div>
<div class="tabs"><a href="#">Síntesis</a><a class="on" href="#">Ejes</a><a href="#">Proyectos</a><a href="#">Escenario</a><a href="#">Documentos</a></div>
<div class="chips" style="margin-bottom:18px"><span class="chip">Educación</span><span class="chip on">Salud</span><span class="chip">Trabajo</span><span class="chip">Rol del Estado</span></div>
<div class="split"><div>
 <h1>Salud</h1><p class="lead" style="margin:6px 0 16px;color:var(--ink-2)">Finanzas de OSEF, prestación y personal.</p>
 <div class="card pad plane-plan"><div style="display:flex;justify-content:space-between"><h3>Planteo del documento</h3><span class="pill-state">Planteo documentado</span></div>
  <table style="margin-top:10px"><tr><th>Planteo existente</th><th>Evidencia que respalda</th><th>Qué falta determinar</th></tr><tr><td>Finanzas de OSEF, prestación y personal</td><td>Cobertura censal, afiliados informados, reclamo de deuda</td><td>Balances, turnos, derivaciones, salarios</td></tr></table>
  <div class="src">Tierra del Fuego 2027, pp. 16–20</div></div>
 <div class="sec-h"><h2>Opciones en estudio</h2><span class="sm muted">Alternativas analíticas: no son compromisos del Plan</span></div>
 <div class="card">
  ${[['Conciliación financiera de OSEF','Inventario de aportes y contribuciones por organismo, saldos, vencimientos y pagos; procedimiento de conciliación y revisión independiente.','Porcentaje conciliado, saldo vencido, plazo de pago a prestadores.'],
     ['Recuperación de costos en hospitales','Identificación de cobertura, facturación a financiadores y seguimiento de cobro por prestaciones elegibles. La atención no se condiciona al cobro.','Prestaciones facturables identificadas, tasa de recupero, plazo de cobro.'],
     ['Acceso a especialistas y medicamentos','Relevar oferta, guardias, vacantes y listas de espera; turnos coordinados y tablero de turnos, derivaciones y medicamentos.','Mediana y percentil 90 de espera, recetas completas, derivaciones resueltas.']]
   .map(([t,i,e])=>'<div class="row"><div class="body"><div class="meta"><span class="pill-state">En estudio</span></div><div class="t">'+t+'</div><p class="sm" style="color:var(--ink-2)"><b>Instrumento:</b> '+i+'</p><p class="sm muted"><b>Cómo medir:</b> '+e+'</p></div><div class="acts" style="flex-direction:column"><span class="btn sm">Ver ficha</span><span class="btn ghost sm">+ Selección</span></div></div>').join('')}
 </div>
 <div class="sec-h"><h2><span class="tag neutral" style="margin-right:8px">Biblioteca</span>Antecedentes en otras provincias</h2><a href="#">9 en Salud</a></div>
 <div class="card">
  ${[['Agencia de recupero de costos hospitalarios','Santa Cruz','30/04/2026','Proyecto registrado'],['Recupero de costos sanitarios de no residentes','Santa Fe','07/2026','Presentación informada'],['Atención pediátrica especializada y derivaciones','Neuquén','16/11/2026','Proyecto registrado']]
   .map(([t,j,d,s])=>'<div class="row"><div class="body"><div class="t">'+t+'</div><div class="meta">'+j+' · '+d+' · '+s+'</div></div><div class="acts"><span class="btn ghost sm">+ Selección</span></div></div>').join('')}
 </div>
</div>
<aside class="toc">
 <div class="card pad-sm plane-ctx"><div style="display:flex;justify-content:space-between"><b class="sm">Evidencia</b><span class="tag ctx">Contexto</span></div>
  <p class="sm" style="margin-top:8px"><b>15,3 %</b> depende solo del sistema público (Censo 2022)</p><p class="sm"><b>≈ 59.000</b> afiliados a OSEF (jun. 2026, declaración)</p><p class="sm"><b>$15.416 M</b> reclamo por aportes adeudados (afirmación atribuida)</p><p class="sm" style="margin-top:8px"><a href="#">Tema Salud completo</a></p></div>
 <div class="card pad-sm"><b class="sm">Estados de una propuesta</b><p class="sm muted" style="margin-top:6px">En estudio → Planteo del Plan → Compromiso de campaña. Los define el equipo; PRONOIA no los asigna ni los infiere.</p></div>
 <div class="card pad-sm"><span class="btn primary" style="width:100%;justify-content:center">Preparar contenido sobre el eje</span></div>
</aside></div>
`);

/* ---------------- 05 · Preparar › Ficha de actividad ---------------- */
const srcItem=(on,tag,t,p)=>'<div class="src-item"><span class="cb'+(on?' on':'')+'"></span><div><div class="meta" style="font-size:12.5px">'+tag+'</div><div class="t">'+t+'</div>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
const preparar = shell('preparar','Ficha de actividad','Ushuaia', `
<div class="crumb"><a href="#">Preparar</a> › Ficha de actividad</div>
<div class="phead"><div><h1>Ficha de actividad</h1><p class="lead">Dos páginas: información y comunicación. PRONOIA arma la consulta con fuentes; la redacción ocurre en tu cuenta de IA.</p></div>
<div class="seg"><span class="on">Actividad</span><span>Contenido</span><span>Consulta</span></div></div>
<div class="steps"><div class="step done"><b>✓</b>Actividad</div><div class="step on"><b>2</b>Contexto</div><div class="step"><b>3</b>Consulta</div><div class="step"><b>4</b>Resultado (opcional)</div></div>
<div class="split"><div class="stack">
 <div class="card pad"><div style="display:flex;justify-content:space-between"><h3>1 · La actividad</h3><a class="sm" href="#">Editar</a></div>
  <p style="margin:8px 0 12px">Visité el Hospital Regional de Ushuaia con el director para hablar de las demoras en turnos de especialistas.</p>
  <div class="grid g4"><div class="field"><label>Lugar</label><div class="select">Ushuaia <span class="cap">detectado</span></div></div><div class="field"><label>Tema</label><div class="select">Salud <span class="cap">detectado</span></div></div><div class="field"><label>¿Ya ocurrió?</label><div class="seg"><span class="on">Sí</span><span>No</span></div></div><div class="field"><label>¿Participó el dirigente?</label><div class="seg"><span class="on">Consta</span><span>No consta</span></div></div></div></div>
 <div class="card"><div class="pad" style="padding-bottom:6px"><h3>2 · Contexto que va a recibir tu IA</h3><p class="sm muted">Solo viaja lo marcado. Podés sumar elementos desde cualquier sección con «+ Selección».</p></div>
  <div class="grp pad-sm cap" style="font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding-left:14px">Automático · núcleo</div>
  ${srcItem(true,'<span class="tag ctx">Contexto TDF</span>','Panorama de Salud','Cobertura, OSEF, prestaciones y recursos humanos; vacíos de información.')}
  ${srcItem(true,'<span class="tag ctx">Contexto TDF</span>','Ushuaia · contexto local','80.371 habitantes y 29.234 hogares; 10,5% con NBI; 75,5% con obra social o prepaga.')}
  <div class="cap" style="font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:10px 14px 0">De tu selección</div>
  ${srcItem(true,'<span class="tag plan">Plan 2027</span> En estudio','Acceso a especialistas y medicamentos','')}
  ${srcItem(true,'<span class="tag nac">Gestión Nacional</span> Implementada · 31/12/2025','Buscador de precios de medicamentos en farmacias','')}
  ${srcItem(false,'<span class="tag ctx">Dato</span> Otro lugar: Río Grande','18 % depende solo de la salud pública','Quedó sin marcar porque la actividad es en Ushuaia.')}
  <div class="cap" style="font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:10px 14px 0">Detalle disponible · sin marcar</div>
  ${srcItem(false,'<span class="tag neutral">Biblioteca</span> Norma provincial','Ley 1071 — Obra Social provincial','')}
  ${srcItem(false,'<span class="tag neutral">Biblioteca</span> Neuquén · Proyecto registrado','Atención pediátrica especializada y derivaciones','')}
 </div>
 <div class="card pad"><div style="display:flex;justify-content:space-between;align-items:center"><h3>3 · Consulta</h3><span class="cap">≈ 12.000 caracteres · 4 fuentes marcadas</span></div>
  <div class="preview" style="margin:10px 0">FICHA DE ACTIVIDAD
Actividad: Visité el Hospital Regional de Ushuaia con el director para hablar de las demoras en turnos de especialistas.
Lugar: Ushuaia · Tema: Salud · Ya ocurrió · Consta la participación del dirigente.

Página 1 — Información: qué es la actividad, contexto del lugar y del tema con fuentes…
Página 2 — Comunicación: idea central, guion audiovisual breve y copy para redes…</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="btn primary">Copiar y abrir ChatGPT ▾</span><span class="btn">Solo copiar</span><label class="sm" style="display:flex;gap:6px;align-items:center;margin-left:auto"><span class="cb"></span>Ya cargué el manual en mi proyecto de IA (consulta más corta)</label></div></div>
 <div class="card pad" style="border-style:dashed"><h3>4 · Resultado (opcional)</h3><p class="sm muted" style="margin-top:4px">Pegá la respuesta de tu IA para obtener la ficha imprimible con las fuentes usadas. No se guarda ni se envía.</p></div>
</div>
<aside class="toc"><div class="card pad-sm tray"><div style="display:flex;justify-content:space-between;align-items:center"><b class="sm">Selección de trabajo</b><span class="count">3</span></div>
  <div class="it"><span class="tag plan">Plan</span><span>Acceso a especialistas y medicamentos</span><span class="x">✕</span></div>
  <div class="it"><span class="tag nac">Nación</span><span>Buscador de precios de medicamentos</span><span class="x">✕</span></div>
  <div class="it"><span class="tag ctx">Dato</span><span>18 % solo salud pública · Río Grande</span><span class="x">✕</span></div>
  <p class="cap" style="margin-top:8px">Vive solo en esta pestaña del navegador. Se vacía al cerrarla.</p></div>
 <div class="card pad-sm"><b class="sm">Manual editorial v1.2</b><p class="sm muted" style="margin-top:4px">Voz, fidelidad y formatos de la ficha. <a href="#">Leer</a></p></div>
 <div class="card pad-sm"><b class="sm">PRONOIA no ejecuta IA</b><p class="sm muted" style="margin-top:4px">La consulta se comparte solo cuando la pegás en tu cuenta. Revisala antes.</p></div></aside>
</div>
`);

/* ---------------- 06 · Gestión Nacional › En Tierra del Fuego ---------------- */
const gestion = shell('nacion','En Tierra del Fuego','Provincia', `
<div class="crumb"><a href="#">Gestión Nacional</a> › En Tierra del Fuego</div>
<div class="phead"><div><span class="tag nac">Gestión Nacional</span><h1 style="margin-top:8px">Gestión Nacional</h1><p class="lead">Medidas, indicadores y discursos del Gobierno nacional desde el 10/12/2023. Última verificación: 30/11/2026.</p></div></div>
<div class="tabs"><a class="on" href="#">En Tierra del Fuego · 9</a><a href="#">Medidas · 134</a><a href="#">Indicadores · 28</a><a href="#">Discursos y documentos · 23</a><a href="#">Fuentes · 101</a></div>
<div class="split"><div>
 <div class="grid" style="grid-template-columns:2fr 1fr 1fr 1fr;margin-bottom:14px"><div class="input" style="color:var(--faint)">Buscar en las fichas…</div><div class="select">Tema: todos ▾</div><div class="select">Estado: todos ▾</div><div class="select">Año: todos ▾</div></div>
 <div class="card">
  ${GN_TDF.map(([f,s,o,t,d])=>'<div class="row plane-nac"><div class="body"><div class="meta"><span>'+f+'</span><span class="tag '+stateTag(s)+'">'+s+'</span><span>'+o+'</span></div><div class="t">'+t+'</div><p class="sm muted">'+d+'</p></div><div class="acts"><span class="btn ghost sm">+ Selección</span><span class="btn sm">Usar ▾</span></div></div>').join('')}
 </div>
 <p class="cap" style="margin-top:10px">9 de 9 fichas · En las pestañas largas se muestran 20 y luego «Mostrar 20 más».</p>
</div>
<aside class="toc"><div class="card pad-sm"><b class="sm">Cómo leer el estado</b><p class="sm muted" style="margin-top:6px">Anuncio, medida aprobada, implementada y resultado medido son etapas distintas. Cada ficha indica organismo, fecha y estado; no se presentan como resultados locales.</p></div>
<div class="card pad-sm"><b class="sm">Por tema en Conocer TDF</b><p class="sm" style="margin-top:6px;line-height:1.9">Cada tema muestra sus fichas de Gestión Nacional en un bloque propio, enlazado, sin copiar el contenido.</p></div></aside></div>
`);

/* ---------------- 07 · Búsqueda Ctrl K (sobre Inicio) ---------------- */
const res=(t,d,tag,sel=false,acts='<span class="btn sm">Abrir</span><span class="btn ghost sm">+ Selección</span>')=>'<div class="res'+(sel?' sel':'')+'">'+tag+'<div><div class="t">'+t+'</div><div class="d">'+d+'</div></div><div class="a">'+acts+'</div></div>';
const busqueda = inicio.replace('</body>', `<div class="scrim"></div><div class="palette"><div class="q">⌕ <b>OSEF</b><span class="kbd" style="margin-left:auto">Esc</span></div>
<div class="grp">Datos</div>${res('≈ 59.000 afiliados a OSEF','Declaración de junio de 2026 · Contexto TDF › Salud','<span class="tag ctx">Dato</span>',true,'<span class="btn sm">Copiar con fuente</span><span class="btn ghost sm">+ Selección</span>')}
${res('$15.416 millones de reclamo por aportes adeudados','Al 30/10/2026 · afirmación atribuida, no auditoría','<span class="tag ctx">Dato</span>',false,'<span class="btn sm">Copiar con fuente</span><span class="btn ghost sm">+ Selección</span>')}
<div class="grp">Conocer Tierra del Fuego</div>${res('Salud','Tema · OSEF, cobertura, prestaciones y recursos humanos','<span class="tag ctx">Tema</span>')}
<div class="grp">Plan 2027</div>${res('Conciliación financiera de OSEF','Eje Salud · opción en estudio','<span class="tag plan">Plan</span>')}
<div class="grp">Biblioteca</div>${res('Ley 1071 — Obra Social provincial','Norma provincial · reformada por la Ley 1596','<span class="tag neutral">Norma</span>')}
<div class="foot"><span>↑↓ moverse</span><span>Enter abrir</span><span>Ctrl Enter sumar a la selección</span><span style="margin-left:auto">5 de 29 resultados · agrupados por sección</span></div></div></body>`);

/* ---------------- Móvil ---------------- */
const m_inicio = mshell('inicio','Inicio', `
<div class="cap">Martes 1 de diciembre de 2026</div><h1 style="margin:2px 0 14px">Mesa de trabajo</h1>
<div class="grid one" style="gap:10px"><span class="btn primary" style="justify-content:space-between;padding:14px">Nueva ficha de actividad <span>›</span></span><div class="grid g2" style="gap:10px"><span class="btn" style="justify-content:center;padding:12px">Redactar</span><span class="btn" style="justify-content:center;padding:12px">Preguntar</span></div></div>
<div class="sec-h"><h2>Esta quincena</h2><a href="#">Calendario</a></div>
<div class="card">${AGENDA.slice(0,3).map(([d,m,t,meta])=>'<div class="row">'+date(d,m)+'<div class="body"><div class="t">'+t+'</div><div class="meta">'+meta.split(' · ')[0]+'</div></div></div>').join('')}</div>
<div class="sec-h"><h2>Nación en TDF</h2><a href="#">Todo</a></div>
<div class="card">${GN_TDF.slice(0,2).map(([f,s,o,t])=>'<div class="row plane-nac"><div class="body"><div class="meta"><span>'+f+'</span><span class="tag '+stateTag(s)+'">'+s+'</span></div><div class="t">'+t+'</div></div></div>').join('')}</div>
<div class="sec-h"><h2>En cifras</h2><a href="#">Panorama</a></div>
<div class="grid g2" style="gap:10px">${kpi('185.732','Habitantes','','Censo 2022')}${kpi('8,1 %','Desocupación','Ush.–RG','EPH 2T 2026')}${kpi('31,2 mil','Asalariados privados','','jun 2026')}${kpi('USD 490 M','Exportaciones','','2025')}</div>
`);
const m_tema = mshell('conocer','Salud', `
<div class="crumb">Conocer › Temas</div>
<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0"><span class="tag ctx">Contexto TDF</span><span class="place" style="padding:6px 10px"><small>Lugar</small><b>Río Grande</b> ▾</span></div>
<h1>Salud</h1><p class="sm" style="color:var(--ink-2);margin-top:4px">Cobertura, acceso efectivo y financiamiento son tres problemas distintos.</p>
<div class="tabs" style="margin-top:12px"><a class="on" href="#">Panorama</a><a href="#">Datos</a><a href="#">Normas</a><a href="#">Fuentes</a></div>
<div class="grid g2" style="gap:10px">${kpi('18 %','Solo salud pública','Río Grande','Censo 2022','Prov.: 15,3 %')}${kpi('≈ 59.000','Afiliados a OSEF','jun. 2026','Provincial')}</div>
<div class="card pad" style="margin-top:12px"><div style="display:flex;justify-content:space-between;gap:8px"><h3>Lo esencial</h3><span class="tag neutral">Núcleo</span></div><p class="sm" style="margin-top:8px">OSEF es el problema central: ≈ 59.000 afiliados y un reclamo de $15.416 millones por aportes adeudados (afirmación atribuida). Las dimensiones son financiamiento, prestaciones y recursos humanos.</p></div>
<div class="sec-h"><h2>Gestión Nacional</h2><a href="#">25</a></div>
<div class="card"><div class="row plane-nac"><div class="body"><div class="meta">31/12/2025 <span class="tag ok">Implementada</span></div><div class="t">Buscador de precios de medicamentos en farmacias</div></div></div></div>
<div class="sec-h"><h2>Plan 2027</h2><a href="#">Eje</a></div>
<div class="card pad plane-plan"><p class="sm">Finanzas de OSEF, prestación y personal · 3 opciones en estudio.</p></div>
<div class="sticky-cta"><span class="btn">Preguntar</span><span class="btn primary">Usar en Preparar</span></div>
`);
const m_preparar = mshell('preparar','Preparar', `
<div class="crumb">Preparar</div><h1 style="margin:2px 0 10px">Ficha de actividad</h1>
<div class="seg" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);text-align:center;margin-bottom:12px"><span class="on">Actividad</span><span>Contenido</span><span>Consulta</span></div>
<div class="steps"><div class="step done"><b>✓</b>Actividad</div><div class="step on"><b>2</b>Contexto</div><div class="step"><b>3</b>Consulta</div><div class="step"><b>4</b>Resultado</div></div>
<div class="card pad-sm"><p class="sm">Visité el Hospital Regional de Ushuaia con el director para hablar de las demoras en turnos de especialistas.</p><div class="chips" style="margin-top:8px"><span class="chip">Ushuaia</span><span class="chip">Salud</span><span class="chip">Ya ocurrió</span><span class="chip">Consta participación</span></div></div>
<div class="card" style="margin-top:12px"><div class="pad-sm"><h3>Contexto para tu IA</h3><p class="cap">Solo viaja lo marcado</p></div>
${srcItem(true,'<span class="tag ctx">Núcleo</span>','Panorama de Salud','')}
${srcItem(true,'<span class="tag ctx">Núcleo</span>','Ushuaia · contexto local','')}
${srcItem(true,'<span class="tag plan">Plan 2027</span>','Acceso a especialistas y medicamentos','')}
${srcItem(true,'<span class="tag nac">Nación</span>','Buscador de precios de medicamentos','')}
${srcItem(false,'<span class="tag neutral">Biblioteca</span>','Ley 1071 — Obra Social provincial','')}
</div>
<div class="sticky-cta"><span class="btn primary">Copiar y abrir ChatGPT</span></div>
`);
const m_menu = mshell('inicio','Menú', `
<div class="cap">Martes 1 de diciembre de 2026</div><h1 style="margin:2px 0 14px">Mesa de trabajo</h1>
<div class="card pad" style="height:420px"></div>
`, `<div class="scrim"></div><div class="sheet"><div class="grab"></div>
<a href="#"><span class="dot nac"></span><span>Gestión Nacional<small>En TDF · Medidas · Indicadores · Discursos</small></span></a>
<a href="#"><span class="dot"></span><span>Biblioteca<small>Normas · Documentos y estudios · Fuentes</small></span></a>
<a href="#"><span class="dot tool"></span><span>Calendario<small>Agenda y efemérides</small></span></a>
<a href="#"><span class="dot"></span><span>Manual editorial<small>Voz, fidelidad y formatos</small></span></a>
<a href="#"><span class="dot ctx"></span><span>Mapas<small>Social por radio · Electoral 2025</small></span></a></div>`);

const pages = { '00-mapa':mapa,'01-inicio':inicio,'02-conocer-tema':tema,'03-lugar':lugar,'04-plan-2027':plan,'05-preparar':preparar,'06-gestion-nacional':gestion,'07-busqueda':busqueda,
  'm1-inicio':m_inicio,'m2-tema':m_tema,'m3-preparar':m_preparar,'m4-menu':m_menu };
for (const [name, html] of Object.entries(pages)) writeFileSync(join(here, name+'.html'), html);
console.log('Prototipos generados:', Object.keys(pages).join(', '));
