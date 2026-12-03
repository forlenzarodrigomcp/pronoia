import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
test('inline JavaScript compiles and its referenced controls exist', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length);
  for (const [, source] of scripts) {
    new Script(source);
    for (const [, id] of source.matchAll(/(?:getElementById|\bel)\('([^']+)'\)/g)) assert.ok(html.includes('id="' + id + '"'), id);
  }
});
test('navigation reaches all sections', () => {
  const sections = [...html.matchAll(/<section class="page" id="([^"]+)"/g)].map(match => match[1]);
  assert.ok(sections.includes('inicio') && sections.includes('encuestas'));
  for (const id of sections) assert.ok(html.includes('data-id="' + id + '"'), id);
});

test('la política permite el script de la aplicación y bloquea conexiones externas', async () => {
  const { createHash } = await import('node:crypto');
  const { serve } = await import('../worker/serve.mjs');
  const response = await serve(new Request('https://test.invalid'), {}, html);
  const policy = response.headers.get('content-security-policy');
  for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const digest = createHash('sha256').update(script.replace(/\r\n?/g, '\n')).digest('base64');
    assert.ok(policy.includes("'sha256-" + digest + "'"));
  }
  assert.match(policy, /connect-src 'none'/);
  assert.doesNotMatch(html, /\son\w+="/i);
});

test('v08 conserva tablas y añade gráficos con fuente y exportación', () => {
  assert.ok(html.includes('<h1>Imagen de dirigentes</h1>'));
  assert.equal([...html.matchAll(/<figure class="data-chart">/g)].length, 13);
  assert.equal([...html.matchAll(/class="image-profile"/g)].length, 14);
  // 68 hasta el 01/12/2026: las 14 tablas que repetían cada perfil de imagen se reemplazaron por una comparativa.
  assert.equal([...html.matchAll(/<table\b/g)].length, 55);
  assert.equal([...html.matchAll(/<table class="image-comparison">/g)].length, 1);
  for (const [figure] of html.matchAll(/<figure class="data-chart">[\s\S]*?<\/figure>/g)) {
    assert.match(figure, /<figcaption>[^<]+<\/figcaption>/);
    assert.match(figure, /download="[^"]+\.csv"/);
    assert.match(figure, /href="data:text\/csv;charset=utf-8,/);
  }
  assert.match(html, /class="trend-svg"/);
});

test('asistente recupera antecedentes de preguntas naturales sin inventar coincidencias', () => {
  const core=html.match(/\/\/ RESEARCH_CORE_START([\s\S]*?)\/\/ RESEARCH_CORE_END/);
  assert.ok(core);
  const rank=new Script(core[1]+'\nrankResearch').runInNewContext();
  const items=[
    {title:'Empleo público histórico',label:'Planta provincial',body:'Serie de empleo público: 19.004 agentes en 2019 y 25.618 en 2024.'},
    {title:'Salud',label:'Cobertura sanitaria',body:'OSEF y cobertura sanitaria de la población provincial.'},
    {title:'Educación',label:'Aprender',body:'Matemática y lengua en secundaria.'}
  ];
  assert.equal(rank('¿Cómo evolucionó el empleo público provincial entre 2019 y 2024?',items)[0].title,'Empleo público histórico');
  assert.equal(rank('¿Qué datos hay sobre cobertura sanitaria y OSEF?',items)[0].title,'Salud');
  assert.equal(rank('¿Qué resultados de aprendizaje hay en matemática y lengua?',items)[0].title,'Educación');
  assert.equal(rank('¿Qué sabemos de los ornitorrincos?',items).length,0);
  assert.equal(rank('¿Qué hay?',items).length,0);
  assert.equal(rank('empleo público',[items[0],items[0]]).length,1);
});
test('asistente conserva cuaderno manual y abre ChatGPT sin transmitir datos en la URL', () => {
  for(const id of ['research-question','research-find','research-results','research-sources','research-open','packet','prepare','clippings','export-notes','copy-packet']) assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(html, /id="research-chat-link" href="https:\/\/chatgpt\.com\/"/);
  assert.match(html, /<h1>Asistente IA<\/h1>/);
});

test('IA explica el flujo copiar, abrir, pegar y enviar en ambos módulos',()=>{
  assert.equal([...html.matchAll(/Copiar consulta y abrir ChatGPT ↗/g)].length,2);
  assert.equal([...html.matchAll(/El texto no se envía automáticamente\./g)].length,2);
  assert.match(html,/id="copy-packet"/);
  assert.match(html,/id="creator-copy"/);
  assert.doesNotMatch(html,/chatgpt\.com\/\?prompt=/);
});

test('creador editorial simplificado interpreta el pedido y añade contexto optativo', () => {
  const core=html.match(/\/\/ CREATOR_CORE_START([\s\S]*?)\/\/ CREATOR_CORE_END/);
  assert.ok(core);
  const {creatorPrompt:prompt,creatorSearchQuery}=new Script(core[1]+'\n({creatorPrompt,creatorSearchQuery})').runInNewContext();
  assert.equal(creatorSearchQuery('Redactá una gacetilla breve sobre población de Ushuaia'),'una sobre poblacion de Ushuaia');
  assert.equal(prompt('Libre','   '),'');
  const p=prompt('Gacetilla de prensa','Conservar la fecha.');
  assert.match(p,/^Necesito una gacetilla de prensa/);
  assert.match(p,/Título en una línea, en pasado/);
  assert.match(p,/Entre 200 y 300 palabras/);
  assert.ok(p.endsWith('PEDIDO\nConservar la fecha.'));
  assert.doesNotMatch(p,/DATOS DE PRONOIA/);
  assert.match(prompt('Libre','Corregí únicamente la ortografía.'),/Corrección: corregí solo ortografía/);
  const q=prompt('Libre','Explicá la cobertura sanitaria.',['Censo 2022: fuente de prueba']);
  assert.match(q,/FUENTE 1\nCenso 2022: fuente de prueba\n\nPEDIDO\n/);
  for(const id of ['creator-material','creator-context','creator-prepare','creator-packet','creator-open','creator-copy','creator-sources','creator-source-list'])assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(html,/<h1>Creador de contenido<\/h1>/);
  assert.match(html,/class="creator-legacy"/);
});

test('Fundación Libertad conserva ranking completo, dimensiones, indicadores y fuentes',()=>{
  const section=html.match(/<section class="page" id="fundacion-libertad">[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.match(section,/<h1>Fundación Libertad<\/h1>/);
  assert.match(section,/<tr class="fl-highlight"><td>7<\/td><td>Tierra del Fuego<\/td><td>7,23<\/td><td>5,30<\/td><td>8,00<\/td><td>6,84<\/td>/);
  assert.match(section,/<td>24<\/td><td>Formosa<\/td>/);
  const tables=[...section.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)];
  assert.deepEqual(tables.map(t=>[...t[1].matchAll(/<tr\b/g)].length),[24,5,5,20]);
  assert.match(section,/Cargos públicos \/ universo laboral comparable/);
  assert.match(section,/67,1%/);
  assert.match(section,/31\/12\/2025/);
  assert.match(section,/Ficha Tierra del Fuego, p\. 3/);
  assert.match(section,/Ficha del conjunto provincial, p\. 4/);
  for(const id of ['panorama','ranking','politica','fiscal','transparencia','contexto','metodo'])assert.ok(section.includes('id="fl-'+id+'"')&&section.includes('data-target="fl-'+id+'"'));
  assert.match(html,/data-id="fundacion-libertad"/);
  assert.match(html,/<a class="tile" href="#fundacion-libertad">/);
});

test('hidrocarburos integra 22 apartados, 14 tablas, cuatro gráficos y mapa',async()=>{
  const section=html.match(/<section class="page" id="hidrocarburos">[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.equal([...section.matchAll(/class="dossier-heading hc-heading"/g)].length,22);
  assert.equal([...section.matchAll(/<table\b/g)].length,14);
  assert.equal([...section.matchAll(/class="hc-chart"/g)].length,4);
  assert.equal([...section.matchAll(/class="hc-chart-year"/g)].length,32);
  assert.match(section,/530,8/);assert.match(section,/6.986,2/);
  assert.match(section,/2026\* enero–septiembre, año incompleto/);
  assert.match(section,/31\/12\/2025/);
  assert.match(section,/src="\/mapa-hidrocarburos.webp"/);
  assert.match(section,/NC = no confirmado/);
  assert.match(html,/data-id="hidrocarburos"/);
  assert.match(html,/<a class="tile" href="#hidrocarburos">/);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
  assert.equal(new Set(ids).size,ids.length,'IDs únicos');
  const {serve}=await import('../worker/serve.mjs');
  const response=await serve(new Request('https://test.invalid/mapa-hidrocarburos.webp'),{},html);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('content-type'),'image/webp');
  const bytes=Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.length,121760);
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  assert.equal(bytes.subarray(8,12).toString(),'WEBP');
  const head=await serve(new Request('https://test.invalid/mapa-hidrocarburos.webp',{method:'HEAD'}),{},html);
  assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
  assert.equal((await serve(new Request('https://test.invalid/mapa-hidrocarburos.webp',{method:'POST'}),{},html)).status,405);
});

test('menú lateral agrupa las páginas en cuatro grupos plegables',()=>{
  const nav=html.match(/<nav id="navigation">[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav);
  const folds=[...nav.matchAll(/<details class="nav-group nav-fold" data-group="([^"]+)"><summary>([^<]+)<\/summary><div class="nav-items">([\s\S]*?)<\/div><\/details>(?=<details class="nav-group|<\/nav>|$)/g)];
  assert.deepEqual(folds.map(x=>x[2]),['Plan 2027','Economía y producción','Análisis y datos','Herramientas']);
  assert.deepEqual(folds.map(x=>[...x[3].matchAll(/data-id="([^"]+)"/g)].map(m=>m[1])),[
    ['marco','educación','salud','trabajo','estado','elecciones'],
    ['puerta','territorio','hidrocarburos'],
    ['encuestas','actores','empleo','historia','geografia-electoral','fundacion-libertad'],
    ['legislativo','editorial','fuentes']
  ]);
  assert.equal([...nav.matchAll(/data-id="/g)].length,23);
  assert.match(nav,/data-id="marco" href="#marco">Vista general/);
  assert.doesNotMatch(nav,/<details[^>]*\bopen\b/);
  assert.match(html,/const group=a\.closest\('\.nav-fold'\);if\(group\)group\.open=true/);
});

test('identidad visual violeta mantiene contraste, navegación y categorías documentales',()=>{
  const css=html.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  assert.ok(css);
  assert.match(css,/--brand:#6e269d/);
  assert.match(css,/aside\{background:#211329/);
  assert.match(css,/\.workspace-hero\{background:linear-gradient/);
  assert.match(css,/button\{background:var\(--brand\);color:white\}/);
  assert.match(html,/<summary>Economía y producción<\/summary>/);
  assert.equal([...html.matchAll(/<section class="page" id=/g)].length,23);
  assert.match(html,/class="image-track"><i style="width:[^"]+;background:#347d80"/);
});

test('logo LLA se ubica al lado del buscador, fuera del hero',async()=>{
  const header=html.match(/<div class="top">[\s\S]*?<\/div>/)?.[0];
  assert.ok(header);
  assert.match(header,/id="search"[^>]*\/><img class="top-brand-logo"/);
  assert.match(header,/alt="La Libertad Avanza"/);
  assert.match(header,/referrerpolicy="no-referrer"/);
  assert.equal([...html.matchAll(/class="top-brand-logo"/g)].length,1);
  const logo=header.match(/src="([^"]+)"/)[1];
  const {serve}=await import('../worker/serve.mjs');
  const response=await serve(new Request('https://test.invalid'),{},html);
  assert.equal(logo,'/logo-lla.png');
  assert.ok(response.headers.get('content-security-policy').includes("img-src 'self';"));
  const png=await serve(new Request('https://test.invalid'+logo),{},html);
  assert.equal(png.status,200);
  assert.equal(png.headers.get('content-type'),'image/png');
  const bytes=Buffer.from(await png.arrayBuffer());
  assert.equal(bytes.length,115339);
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1000);
  assert.equal(bytes.readUInt32BE(20),443);
  assert.equal(bytes[25],6,'PNG RGBA con canal alfa');
  assert.match(html,/object-fit:contain;background:transparent;flex:0 0 auto/);
  const head=await serve(new Request('https://test.invalid'+logo,{method:'HEAD'}),{},html);
  assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
  assert.equal((await serve(new Request('https://test.invalid'+logo,{method:'POST'}),{},html)).status,405);
});

test('énfasis editorial selectivo en las secciones',()=>{
  const sections=[...html.matchAll(/<section class="page" id="([^"]+)">([\s\S]*?)<\/section>/g)];
  assert.equal(sections.length,23);
  let count=0;
  for(const [,id,section] of sections){
    // The normative catalog uses its own semantic headings, not editorial emphasis.
    if(id==='normativa')continue;
    const emphasis=[...section.matchAll(/<strong class="editorial-emphasis">([^<>]+)<\/strong>/g)];
    assert.ok(emphasis.length>0,id);
    count+=emphasis.length;
  }
  assert.equal(count,198); // 16 resaltados duplicados retirados al consolidar las fichas; 1 más con las políticas genéricas de Elecciones, archivadas el 01/12/2026.
  assert.match(html,/\.page \.editorial-emphasis\{font-weight:730/);
  assert.equal([...html.matchAll(/<table\b/g)].length,55);
});

test('En pocas palabras: titular separado, negritas en línea y puntuación continua',()=>{
  const summaries=[...html.matchAll(/<div class="summary-kicker">EN POCAS PALABRAS<\/div><p class="summary-headline"><strong>([^<>]+)<\/strong><\/p><p class="summary-context">([\s\S]*?)<\/p><\/div>/g)];
  assert.equal(summaries.length,18);
  for(const [,headline,context] of summaries){
    assert.ok(headline.trim().endsWith('.'));
    assert.doesNotMatch(context,/;/);
    assert.ok(context.replace(/<[^>]+>/g,'').trim().endsWith('.'));
    assert.ok([...context.matchAll(/<strong\b/g)].length<=2);
  }
  const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.doesNotMatch(css,/\.exec-summary strong\s*\{/);
  assert.match(css,/\.page \.exec-summary \.summary-context strong\{display:inline;font-size:inherit;line-height:inherit/);
});

test('resúmenes sin elementos de bloque anidados y monto de Salud intacto',()=>{
  const summaries=[...html.matchAll(/<p class="summary-context">([\s\S]*?)<\/p>/g)];
  assert.equal(summaries.length,18);
  assert.equal([...html.matchAll(/<div[^>]*class="exec-summary"/g)].length,18);
  for(const [,context] of summaries) assert.doesNotMatch(context,/<(?:div|p|section)\b/);
  const salud=html.match(/<section class="page" id="salud">([\s\S]*?)<\/section>/)[1];
  assert.match(salud,/<p class="summary-context">[^]*?El reclamo de \$15\.416 millones por aportes adeudados/);
});

test('firma de autor visible debajo de PRONOIA',()=>{
  assert.match(html,/<aside><strong>PRONOIA<\/strong><span class="pronoia-author">@RodrigoForlenza<\/span><small>TIERRA DEL FUEGO \/ 2027<\/small>/);
  assert.match(html,/aside>\.pronoia-author\{display:block/);
});

test('Salud: cobertura completa y padrones no aditivos',()=>{
  const s=html.match(/<section class="page" id="salud">([\s\S]*?)<\/section>/)[1];
  for(const x of ['135.016','21.569','28.373','49.942','78.731','53.577','25.154','60.679','14.000','sub-salud-cobertura','sub-salud-padrones','sub-salud-demanda']) assert.ok(s.includes(x),x);
  assert.equal(135016+21569+28373,184958);
  assert.equal(21569+28373,49942);
  assert.equal(53577+25154,78731);
  assert.match(s,/No son categorías excluyentes ni un padrón provincial consolidado/);
  assert.match(s,/no porcentajes de habitantes de la provincia/);
  assert.match(s,/El reclamo de \$15\.416 millones/);
  assert.equal([...s.matchAll(/<figure class="data-chart">/g)].length,2);
});

test('vistas territoriales: provincia por defecto, cuatro ámbitos y datos con alcance explícito',()=>{
  const sections=[...html.matchAll(/<section class="page" id="([^"]+)">([\s\S]*?)<\/section>/g)];
  const expected=['educación','salud','trabajo','elecciones','territorio','puerta','actores','historia','indicadores'];
  const actual=sections.filter(([,id,s])=>s.includes('class="territorial-control"')).map(([,id])=>id);
  assert.deepEqual(actual,expected);
  for(const [,id,s] of sections.filter(([,id])=>expected.includes(id))){
    const control=s.match(/<fieldset class="territorial-control">([\s\S]*?)<\/fieldset>/)[1];
    const values=[...control.matchAll(/value="([^"]+)"( checked)?\/>/g)].map(m=>[m[1],Boolean(m[2])]);
    assert.deepEqual(values,[['prov',true],['ush',false],['rg',false],['tol',false]],id);
    assert.deepEqual([...s.matchAll(/class="territorial-panel" data-territory="([^"]+)"/g)].map(m=>m[1]),['prov','ush','rg','tol'],id);
  }
  const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
  for(const k of ['prov','ush','rg','tol'])assert.ok(css.includes('input[value="'+k+'"]:checked)~.territorial-panel[data-territory="'+k+'"]{display:block}'));
  assert.match(html,/if\(previousTerritoryPage!==id \|\|/);
  assert.match(html,/if\(province\)province.checked=true/);
  assert.match(html,/item\.node\.closest\('\.territorial-panel'\)/);
  const work=sections.find(([,id])=>id==='trabajo')[2];
  for(const v of ['102.095','90.915','11.180','45.458','41.479','3.979','53.509','46.535','6.974','3.128','2.901','227'])assert.ok(work.includes(v),v);
  assert.match(work,/No son datos EPH 2026/);
  assert.match(work,/cuadros 1.23 y 2.23/);
  const education=sections.find(([,id])=>id==='educación')[2];
  for(const v of ['68.743','28.917','37.526','2.300'])assert.ok(education.includes(v),v);
  assert.match(education,/No es tasa de escolarización obligatoria/);
  const actors=sections.find(([,id])=>id==='actores')[2];
  assert.equal([...actors.matchAll(/data-territory-record="ush"/g)].length,2);
  assert.equal([...actors.matchAll(/data-territory-record="rg"/g)].length,2);
  assert.equal([...actors.matchAll(/data-territory-record="prov"/g)].length,10);
  assert.match(actors,/No hay fichas con medición exclusiva de Tolhuin/);
  assert.equal([...html.matchAll(/<table\b/g)].length,55);
});

test('Plan 2027 contiene cinco áreas con tres vistas y rutas independientes',()=>{
  const nav=html.match(/<nav id="navigation">[\s\S]*?<\/nav>/)[0];
  const ids=['educación','salud','trabajo','estado','elecciones'];
  const areas=[...nav.matchAll(/<details class="nav-area" data-area="([^"]+)"><summary>[^<]+<\/summary><div class="nav-subviews">([\s\S]*?)<\/div><\/details>/g)];
  assert.deepEqual(areas.map(m=>m[1]),ids);
  for(const [,id,links] of areas){
    assert.deepEqual([...links.matchAll(/data-view="([^"]+)" href="([^"]+)">([^<]+)/g)].map(m=>m.slice(1)),[
      ['diagnostico','#'+id,'Diagnóstico'],
      ['datos','#'+id+'/datos','Datos e indicadores'],
      ['politicas','#'+id+'/politicas','Posibles políticas públicas']]);
    const page=html.match(new RegExp('<section class="page" id="'+id+'">([\\s\\S]*?)</section>'))[1];
    // Las «posibles políticas» genéricas de Elecciones se archivaron el 01/12/2026 (decisión del propietario).
    if(id==='elecciones'){
      assert.ok(!page.includes('class="policy-development"')&&!page.includes('id="sub-elecciones-2"'));
      assert.match(readFileSync(new URL('../docs/historial/elecciones-posibles-politicas-20261201.html',import.meta.url),'utf8'),/Integridad estadística/);
      continue;
    }
    assert.ok(page.includes('class="policy-development"'));
    assert.ok(page.includes('data-area-content="politicas"'));
    // Desde el 03/12/2026 (pedido del propietario) la cabecera de opciones presenta el mensaje central del eje, marcado como borrador,
    // y las fichas como «Líneas en estudio»; se retiró la aclaración repetida «No constituyen decisiones adoptadas».
    assert.match(page,/<div class="area-view-heading axis-heading" data-area-content="politicas"><span>Eje [^<]+ · Mensaje central <em class="axis-draft">Borrador<\/em><\/span><h2>[^<]+<\/h2><p>El Plan [^<]+<\/p><p class="axis-pending"><b>Falta determinar:<\/b> [^<]+<\/p><\/div>/);
    assert.ok(page.includes('<h3>Líneas en estudio</h3>'));
  }
  const core=html.match(/\/\/ AREA_VIEWS_START([\s\S]*?)\/\/ AREA_VIEWS_END/)[1];
  const parse=new Script('const pages=[];'+core+'\nparseAreaRoute').runInNewContext();
  for(const id of ids){
    assert.equal(parse(id).view,'diagnostico');
    assert.equal(parse(id+'/datos').view,'datos');
    assert.equal(parse(id+'/politicas').view,'politicas');
  }
  assert.equal(parse('historia/politicas').view,'diagnostico');
  // 19 fichas hasta el 01/12/2026; las 3 de Elecciones se archivaron con sus políticas genéricas.
  assert.equal([...html.matchAll(/<b>Instrumento:<\/b>/g)].length,16);
  assert.equal([...html.matchAll(/<b>Evaluación:<\/b>/g)].length,16);
  assert.match(html,/item\.node\.closest\('\[data-area-content\]'\)/);
  assert.match(html,/\.page\[data-area-view="diagnostico"\]>\[data-area-content\]:not/);
});

test('Geografía electoral: cuatro categorías definitivas y referencias oficiales',()=>{
  const s=html.match(/<section class="page" id="geografia-electoral">([\s\S]*?)<\/section>/)[1];
  assert.equal([...s.matchAll(/<table\b/g)].length,7);
  for(const id of ['geo-comparacion','geo-senado','geo-diputados','geo-gobernacion','geo-legislatura','geo-cartografia'])assert.ok(s.includes('id="'+id+'"'),id);
  for(const v of ['154.189','108.565','455','101.332','96.804','80.218','74.916','40.118','37.310','52.438','25.380'])assert.ok(s.includes(v),v);
  assert.match(s,/cne_sige/);
  assert.match(s,/Acta 8/);
  assert.match(s,/voto, que es secreto/);
  assert.equal(101332+2707+4526,108565);
  assert.equal(96804+7648+4113,108565);
  assert.equal(80218+22083+2528,104829);
  assert.equal(74916+25380+3884,104180);
});

test('CSV provisorios 2025: inventario y control de integridad separados del definitivo',()=>{
  const s=html.match(/<section class="page" id="geografia-electoral">([\s\S]*?)<\/section>/)[1];
  for(const v of ['geo-base2025','11.325','153.123','67','453','35','906','100.614','96.240','108.049','107.877','latitud y longitud están vacíos'])assert.ok(s.includes(v),v);
  assert.equal(201+233+18+1,453);
  assert.equal(30+34+2+1,67);
  assert.equal(68415+78368+6099+241,153123);
  assert.equal(100614+2747+4443+8+237,108049);
  assert.equal(96240+7550+3941+8+138,107877);
  assert.match(s,/escrutinio provisorio 2025/);
});
test('mapa de referencia 2025 conserva geometrías, opciones y advertencias', () => {
  const matches=[...html.matchAll(/<path data-feature="(f\d+)" data-code="(\d{5})" data-view="([^"]+)" d="([^"]+)"/g)];
  const ids=new Set(matches.map(m=>m[1]));
  assert.equal(matches.length,65);
  assert.equal(ids.size,65);
  assert.equal(new Set(matches.map(m=>m[2])).size,63);
  assert.equal(matches.filter(m=>m[2]==='00000').length,3);
  const options=[...html.matchAll(/<option value="(f\d+)">/g)];
  assert.equal(options.length,65);
  assert.ok(options.every(m=>ids.has(m[1])));
  for(const m of matches){
    const v=m[3].split(' ').map(Number);
    assert.equal(v.length,4);
    assert.ok(v.every(Number.isFinite) && v[2]>0 && v[3]>0);
    assert.doesNotMatch(m[4],/NaN|Infinity/);
    assert.match(m[4],/^M/);
  }
  for(const phrase of ['Mapa de referencia · circuitos 2025','CC BY 4.0','d000285461a76269a6432c600bfb945351d2784a','no se atribuyen votos, electores ni establecimientos a polígonos.','geo-ref-region','geo-ref-feature','geo-ref-svg','geo-ref-info'])assert.ok(html.includes(phrase),phrase);
});

test('Geolocalización es una página independiente, enlazada desde el menú y la sección histórica',()=>{
  const map=html.match(/<section class="page" id="geolocalizacion">([\s\S]*?)<\/section>/)[1];
  const history=html.match(/<section class="page" id="geografia-electoral">([\s\S]*?)<\/section>/)[1];
  assert.match(html,/<a class="nav-link" data-id="geolocalizacion" href="#geolocalizacion">Geolocalización<\/a>/);
  assert.match(map,/<h1>Geolocalización<\/h1>/);
  assert.match(map,/id="electoral25"/);
  assert.doesNotMatch(history,/id="electoral25"/);
  assert.match(history,/href="#geolocalizacion"/);
  assert.equal([...html.matchAll(/id="electoral25"/g)].length,1);
});


test('portada compacta conserva los accesos y organiza módulos con expansión progresiva',()=>{
  const home=html.match(/<section class="page" id="inicio">[\s\S]*?<\/section>/)?.[0];
  assert.ok(home);
  const groups=[...home.matchAll(/<details class="home-group"><summary><span class="home-group-label"><strong>([^<]+)<\/strong>[\s\S]*?<\/details>/g)];
  assert.deepEqual(groups.map(g=>g[1]),['Plan 2027','Territorio y economía','Datos y estudios','Herramientas y fuentes']);
  assert.deepEqual(groups.map(g=>[...g[0].matchAll(/<a class="tile" href="#([^"]+)">/g)].length),[6,3,8,4]);
  assert.doesNotMatch(home,/<details[^>]*\bopen\b/);
  const pages=[...html.matchAll(/<section class="page" id="([^"]+)"/g)].map(m=>m[1]);
  const tiles=[...home.matchAll(/<a class="tile" href="#([^"]+)">/g)].map(m=>m[1]);
  assert.equal(new Set(tiles).size,21);
  assert.deepEqual(tiles.slice().sort(),pages.filter(p=>!['inicio','cuaderno'].includes(p)).sort());
  const shortcuts=home.match(/<div class="shortcuts">[\s\S]*?<\/div>/)?.[0];
  // Las tres herramientas principales primero; después los accesos existentes.
  assert.deepEqual([...shortcuts.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]),['actividades','cuaderno','editorial','indicadores','legislativo','geolocalizacion']);
  assert.match(home,/<details class="home-reference"><summary>Indicadores de referencia<\/summary>/);
  for(const n of ['8,1%','USD 490 M','77,68%','25.618'])assert.ok(home.includes(n));
});

test('ChatGPT handoff waits for full clipboard copy before navigation', async()=>{
  const core=html.match(/\/\/ CHAT_HANDOFF_START([\s\S]*?)\/\/ CHAT_HANDOFF_END/);
  const handoff=new Script(core[1]+'\n handoffChatPacket').runInNewContext();
  const value='Consulta con fuentes completas\n'+'é'.repeat(8000);
  const field={value},status={textContent:''};
  const events=[];
  const link={href:'https://chatgpt.com/',click(){events.push(['open',this.href]);}};
  let resolve;
  const pending=handoff(field,status,link,text=>{events.push(['copy',text]);return new Promise(r=>resolve=r);});
  assert.deepEqual(events,[['copy',value]]);
  resolve(true);
  await pending;
  assert.deepEqual(events,[['copy',value],['open','https://chatgpt.com/']]);
  assert.match(status.textContent,/copiada completa/);
  events.length=0;
  field.value='¿Qué pasó?';
  await handoff(field,status,link,async text=>{events.push(['copy',text]);return true;});
  assert.equal(events[0][0],'copy');
  assert.deepEqual(events,[['copy',field.value],['open','https://chatgpt.com/']]);
  assert.equal(link.href,'https://chatgpt.com/');
  events.length=0;
  field.closest=()=>({open:false});
  field.focus=()=>events.push(['focus']);
  field.select=()=>events.push(['select']);
  await handoff(field,status,link,async()=>false);
  assert.deepEqual(events,[['focus'],['select']]);
  assert.match(status.textContent,/No se pudo copiar/);
});

test('IA incorpora datos geográficos documentados y limita coincidencias irrelevantes',()=>{
  const core=html.match(/\/\/ RESEARCH_CORE_START([\s\S]*?)\/\/ RESEARCH_CORE_END/)[1];
  const geo=html.match(/\/\/ RESEARCH_GEO_START([\s\S]*?)\/\/ RESEARCH_GEO_END/)[1];
  const api=new Script(core+geo+'\n({rankResearch,makeGeoResearch})').runInNewContext();
  const data=JSON.parse(html.match(/<script type="application\/json" id="e25-data">([\s\S]*?)<\/script>/)[1]);
  const directory=data.shapes.map(s=>({code:s.code,section:s.section,city:data.sections[s.section],zone:s.code==='00218'?'Margen Sur':'Zona de prueba',detail:'Referencia vial de prueba'}));
  const items=api.makeGeoResearch(data,directory);
  assert.equal(items.filter(x=>x.kind==='circuit').length,35);
  assert.equal(items.filter(x=>x.kind==='site').length,67);
  assert.equal(items.filter(x=>x.kind==='section').length,4);
  assert.match(api.rankResearch('calles del circuito 00218',items)[0].label,/00218/);
  assert.equal(api.rankResearch('cobertura sanitaria OSEF',items).length,0);
  assert.equal(api.rankResearch('ornitorrincos',items).length,0);
  assert.ok(items.every(x=>x.referenceText.includes('recuento provisorio DINE')));
  assert.match(html,/getAssistantCorpus\(\)/);
});

test('IA conserva la selección explícita del visor con su categoría, tabla y limitaciones',()=>{
  const core=html.match(/\/\/ RESEARCH_MAP_START([\s\S]*?)\/\/ RESEARCH_MAP_END/)[1];
  const describe=new Script(core+'\ndescribeMapSelection').runInNewContext();
  const item=describe({filters:[['Circuito','00101'],['Categoría','SENADOR NACIONAL']],title:'Circuito 00101',meta:'Sedes',count:'Universo de prueba',rows:[['Tipo de prueba','12','10 %']]});
  assert.match(item.body,/Circuito: 00101/);
  assert.match(item.body,/Categoría: SENADOR NACIONAL/);
  assert.match(item.body,/Tipo de prueba \| 12 \| 10 %/);
  assert.match(item.referenceText,/recuento provisorio DINE/);
  assert.match(item.referenceText,/No equivale al definitivo/);
  for(const id of ['e25-ask-ai','research-map-context','research-map-summary','research-map-clear'])assert.ok(html.includes('id="'+id+'"'));
});


test('Políticas públicas: fichas desplegables y referencias sin simulador genérico',()=>{
  const ids=['educación','salud','trabajo','estado'];
  for(const id of ids){
    const page=html.match(new RegExp('<section class="page" id="'+id+'">([\\s\\S]*?)</section>'))[1];
    const cards=[...page.matchAll(/<article id="(policy-[^"]+)" class="policy-case">(?:<p class="policy-gist">[^<]+<\/p>)?<details><summary>([^<]+)<\/summary>([\s\S]*?)<\/details><\/article>/g)];
    assert.equal(cards.length,4);
    assert.equal((page.match(/<p class="policy-gist">/g)||[]).length,4,'cada ficha muestra su línea de síntesis');
    for(const [,key,title,body] of cards){
      for(const phrase of ['Diagnóstico documentado','Instrumento','Implementación por etapas','Componentes de costo','Información faltante y límites','Evaluación','Antecedente comparable','Consultar en PRONOIA'])assert.ok(body.includes(phrase),title+' '+phrase);
      assert.ok(body.includes('data-policy-ask="'+key+'"'));
      assert.ok(body.includes('href="#'+id+'/datos"'));
    }
    assert.doesNotMatch(page,/policy-budget|data-budget-/);
    assert.doesNotMatch(page,/policy-summary|Ver síntesis de alternativas anteriores/);
  }
  assert.doesNotMatch(html,/policyBudget|POLICY_CORE_START/);
  assert.match(html,/mapResearchContext=\{page,title,label,body:readable\(node\),node\}/);
});


test('Políticas públicas: antecedentes útiles consolidados en las fichas vigentes',()=>{
  for(const [id,phrases] of Object.entries({'edu-1':['asistencia, horas efectivas','jornadas recuperadas'],'edu-3':['intervenciones concluidas'],'salud-1':['sostenibilidad actuarial','hallazgos de auditoría subsanados'],'salud-3':['guardias, vacantes','reintegros','cobertura efectiva por especialidad'],'trabajo-1':['SIPA, EPH y registros sectoriales','empleo formal por rama y transiciones laborales'],'estado-1':['jurisdicción, organismo, modalidad contractual'],'estado-3':['proporción de concursos competitivos']})){
    const card=html.match(new RegExp('<article id="policy-'+id+'" class="policy-case">([\\s\\S]*?)</article>'))[1];
    for(const phrase of phrases)assert.ok(card.includes(phrase),id+': '+phrase);
  }
  assert.doesNotMatch(html,/policy-summary|Ver síntesis de alternativas anteriores/);
});


test('Biblioteca normativa: catálogo y referencias recuperables sin dictamen automático',()=>{
  const catalog=JSON.parse(readFileSync(new URL('../data/normativa-tdf.json',import.meta.url),'utf8'));
  const section=html.match(/<section class="page" id="normativa">[\s\S]*?<\/section>/)[0];
  const ids=[...section.matchAll(/data-normative-id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,catalog.items.length);
  assert.equal(new Set(ids).size,ids.length);
  for(const item of catalog.items){
    assert.ok(ids.includes(item.id));
    const card=section.match(new RegExp('<article data-normative-id="'+item.id+'"[\\s\\S]*?</article>'))[0];
    assert.ok(card.includes(item.url.replace(/&/g,'&amp;')));
    assert.ok(card.includes(item.title));
    assert.ok(card.includes('Vigencia integral y reformas posteriores pendientes de cotejo'));
  }
  const core=html.match(/function normativeNormalize[\s\S]*?(?=function normativeItem)/)[0];
  const score=new Script("const norm=s=>s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();"+core+'\nnormativeScore').runInNewContext();
  const items=catalog.items.map(i=>({id:i.id,title:i.title,terms:i.keywords}));
  const matches=q=>items.filter(i=>score(q,i)>0).map(i=>i.id);
  for(const [q,id] of [['Ley 201','201'],['Ley 19.640','19640'],['propuesta de financiamiento de OSEF','1071'],['proyecto de educación','1018'],['modificar contrataciones públicas','1015'],['carta orgánica Tolhuin','892'],['constitución provincial','constitucion-tdf']])assert.ok(matches(q).includes(id),q);
  assert.ok(matches('propuesta de financiamiento de OSEF').includes('495'));
  for(const q of ['ornitorrincos','evolución de la matrícula','mesa 201'])assert.equal(matches(q).length,0,q);
  assert.match(html,/registerAssistantSource\('normativa'/);
  assert.match(html,/id="normative-alert"/);
  assert.match(html,/no implica contradicción ni confirma vigencia/);
  assert.match(html,/distinguí coincidencia temática de conflicto jurídico demostrado/);
});
test('Biblioteca normativa: combina coincidencias jurídicas con antecedentes sin perder consultas de mesa',()=>{
  const core=html.match(/function searchAssistantSources[\s\S]*?(?=\/\/ ASSISTANT_REGISTRY_END)/)[0];
  const api=new Script(core+'\nsearchAssistantSources').runInNewContext({
    registeredResearch:(q,l,only)=>only?[{sourceId:only}]:q==='nada'?[]:[{sourceId:'normativa',label:'ley'}],
    electoralTableNumber:q=>q.includes('mesa')?'201':null,
    rankResearch:()=>[{label:'datos'}],getAssistantCorpus:()=>[]
  });
  assert.equal(api('proyecto',8).map(x=>x.label).join(','),'ley,datos');
  assert.equal(api('mesa 201',8)[0].sourceId,'mesa-electoral');
  assert.equal(api('nada',8)[0].label,'datos');
  assert.equal(api('proyecto',8,'normativa')[0].sourceId,'normativa');
});
