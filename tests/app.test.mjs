import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { rankResearch as rank, creatorPrompt as prompt } from '../worker/logic.mjs';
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
  assert.match(policy, /connect-src 'self'/);
  assert.doesNotMatch(html, /\son\w+="/i);
});

test('v08 conserva tablas y añade gráficos con fuente y exportación', () => {
  assert.ok(html.includes('<h1>Imagen de dirigentes</h1>'));
  assert.equal([...html.matchAll(/<figure class="data-chart">/g)].length, 12);
  assert.equal([...html.matchAll(/class="image-profile"/g)].length, 14);
  assert.equal([...html.matchAll(/<table\b/g)].length, 41);
  for (const [figure] of html.matchAll(/<figure class="data-chart">[\s\S]*?<\/figure>/g)) {
    assert.match(figure, /<figcaption>[^<]+<\/figcaption>/);
    assert.match(figure, /download="[^"]+\.csv"/);
    assert.match(figure, /href="data:text\/csv;charset=utf-8,/);
  }
  assert.match(html, /class="trend-svg"/);
});

test('asistente recupera antecedentes de preguntas naturales sin inventar coincidencias', () => {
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

test('ChatGPT handoff encodes complete prompt and preserves fallback for long queries', () => {
  const core=html.match(/\/\/ CHAT_HANDOFF_START([\s\S]*?)\/\/ CHAT_HANDOFF_END/);
  assert.ok(core);
  const link=new Script(core[1]+'\nchatHandoffUrl').runInNewContext();
  const prompt='¿Qué datos hay sobre educación?\nFuente: TDF & Censo 2022 #1';
  const url=new URL(link(prompt));
  assert.equal(url.origin,'https://chatgpt.com');
  assert.equal(url.searchParams.get('q'),prompt);
  assert.equal(link('   '),null);
  assert.equal(link('é'.repeat(8000)),null);
  assert.equal(link('abc',10),null);
  assert.match(html, /Consultar en ChatGPT ↗/);
  assert.match(html, /id="copy-packet"/);
});

test('creador editorial simplificado interpreta el pedido y añade contexto optativo', () => {
  assert.equal(prompt('Libre','   '),'');
  const p=prompt('Gacetilla de prensa','Conservar la fecha.');
  assert.match(p,/Título informativo/);
  assert.match(p,/Conservar la fecha\./);
  assert.match(p,/Ejemplo ficticio/);
  assert.doesNotMatch(p,/ANTECEDENTES DOCUMENTALES DE PRONOIA/);
  assert.match(prompt('Libre','Corregí únicamente la ortografía.'),/no reescribas todo/);
  const q=prompt('Libre','Explicá la cobertura sanitaria.',['Censo 2022: fuente de prueba']);
  assert.match(q,/ANTECEDENTE 1\nCenso 2022: fuente de prueba/);
  for(const id of ['creator-material','creator-context','creator-prepare','creator-packet','creator-open','creator-copy','creator-sources','creator-source-list'])assert.ok(html.includes('id="'+id+'"'),id);
  assert.match(html,/<h1>Creador de contenido<\/h1>/);
  assert.match(html,/class="creator-legacy"/);
});

test('la página inicial no incluye el corpus completo ni las reglas internas',async()=>{
  const {makeCorpus}=await import('../worker/corpus.mjs');
  const corpus=makeCorpus(html);
  assert.equal(corpus.sections.size,18);
  assert.ok(corpus.records.length>70);
  assert.ok(corpus.shell.length<html.length*.55);
  assert.equal([...corpus.shell.matchAll(/data-deferred="true"/g)].length,15);
  assert.doesNotMatch(corpus.shell,/<h1>Opinión pública<\/h1>/);
  assert.doesNotMatch(corpus.shell,/<h1>Plan 2027<\/h1>/);
  assert.doesNotMatch(corpus.shell,/function rankResearch|function creatorPrompt|Ejemplo ficticio de estructura/);
  assert.ok(corpus.records.some(r=>r.page==='empleo'&&r.body.includes('25.618')));
  assert.ok(corpus.records.some(r=>r.page==='encuestas'));
});
test('API recupera una sección o resultados limitados, sin descargar la base completa',async()=>{
  const {makeCorpus}=await import('../worker/corpus.mjs');
  const {serve}=await import('../worker/serve.mjs');
  const corpus=makeCorpus(html);
  const visit=(path,options={})=>serve(new Request('https://test.invalid'+path,options),{},html,corpus);
  const section=await visit('/api/section?id=encuestas');
  assert.equal(section.status,200);
  const body=await section.text();assert.match(body,/<h1>Opinión pública<\/h1>/);
  assert.doesNotMatch(body,/<h1>Plan 2027<\/h1>/);
  assert.equal((await visit('/api/section?id=invalid')).status,404);
  const query=(input,headers={})=>visit('/api/query',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(input)});
  const response=await query({mode:'research',query:'empleo público 2024'});
  assert.equal(response.status,200);
  const result=await response.json();assert.ok(result.items.length>0&&result.items.length<=8);
  assert.ok(result.items.every(item=>item.ref&&item.path&&item.id));
  const editorial=await query({mode:'compose',query:'Redactá este texto.',format:'Libre',ids:[]});
  assert.match((await editorial.json()).prompt,/CRITERIOS EDITORIALES/);
  assert.equal((await query({mode:'invalid',query:'empleo'})).status,400);
  assert.equal((await query({mode:'search',query:'empleo'},{Origin:'https://other.invalid'})).status,403);
  assert.equal((await visit('/api/query')).status,405);
});
