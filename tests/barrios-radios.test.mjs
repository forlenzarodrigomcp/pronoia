import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { censusScript, mergeCensusExtra, renderCensusHtml, validateCensusBarrios } from '../worker/census2022-view.mjs';
import { serve } from '../worker/serve.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url));
const json = p => JSON.parse(read(p).toString('utf8'));
const base = json('data/censo2022-tdf.json'), extra = json('data/poblacion-radios-2022.json'), crosswalk = json('data/barrios-radios-2022.json');
const merged = mergeCensusExtra(JSON.parse(JSON.stringify(base)), extra);
merged.barrios = JSON.parse(JSON.stringify(crosswalk));
const core = censusScript.match(/\/\/ CENSUS_RESEARCH_START([\s\S]*?)\/\/ CENSUS_RESEARCH_END/)[1];
const provider = new Script(core + '\ncensusResearchProvider').runInNewContext()(merged);
const sha = p => createHash('sha256').update(read(p)).digest('hex');

test('Barrios: fuentes verificadas, clases y relación geométrica sin reparto por superficie', () => {
  const m = crosswalk.metadata, B = crosswalk.barrios, codes = new Set(base.features.map(f => f.code));
  assert.equal(m.sources.provincial.sha256, sha('data/barrios_sspe.json'));
  assert.equal(m.sources.municipal.sha256, sha('docs/fuentes/barrios/ushuaia-catastro-barrio.json'));
  assert.equal(B.length, 365);
  const count = k => B.filter(b => b.clase === k).length;
  assert.deepEqual([count('equivalencia'), count('contenido_en_radio'), count('parcial'), count('sin_delimitacion')], [1, 146, 207, 11]);
  const city = { '94008': 'Río Grande', '94015': 'Ushuaia', '94011': 'Tolhuin' };
  for (const b of B) {
    assert.ok(['provincial', 'municipal', 'ninguna'].includes(b.fuente));
    assert.ok(!('poblacion' in b) && !('habitantes' in b) && !('hogares' in b), 'sin datos repartidos en ' + b.id);
    for (const r of b.radios) {
      assert.ok(codes.has(r.radio));
      assert.equal(city[r.radio.slice(0, 5)], b.ciudad, b.id);
      assert.ok(r.delBarrio >= m.method.ruido && r.delBarrio <= 1 && r.delRadio >= 0 && r.delRadio <= 1);
    }
    const inside = b.radios.filter(r => r.delRadio >= m.method.radioDentro).map(r => r.radio);
    if (b.clase === 'equivalencia') { assert.equal(inside.length, b.radios.length); assert.ok(b.radios.reduce((a, r) => a + r.delBarrio, 0) >= m.method.cobertura); }
    if (b.clase === 'contenido_en_radio') assert.equal(b.radios.length, 1);
    if (b.clase === 'parcial') { assert.ok(b.radios.length >= 2); assert.deepEqual(b.radiosContenidos, inside); }
    if (b.clase === 'sin_delimitacion') assert.equal(b.radios.length, 0);
  }
  assert.deepEqual(B.find(b => b.clase === 'equivalencia').radios.map(r => r.radio), ['940080503']);
  assert.equal(B.find(b => b.nombre === 'Margen Sur').fuente, 'ninguna');
  const tiny = B.find(b => b.radios.some(r => r.delRadio === 0));
  if (tiny) assert.match(provider.barrios.item(tiny).body, /parte del radio dentro del barrio: menos de 1 %/);
  assert.equal(B.filter(b => b.fuente === 'provincial' && b.registrosInvalidos.length && b.clase === 'sin_delimitacion').length, 8);
});

test('Barrios: reconocimiento de nombres, datos solo con equivalencia justificada y sin cruces electorales', () => {
  const one = q => provider.search(q);
  const chacra = one('¿Cómo está Chacra XIII?');
  assert.equal(chacra.length, 1);
  assert.match(chacra[0].label, /^Chacra XIII · Río Grande · capa provincial$/);
  assert.match(chacra[0].body, /Coincidencia parcial/);
  assert.match(chacra[0].body, /Parte del barrio: radios que quedan dentro de él[\s\S]*82 % de su superficie; no representan a todo el barrio/);
  assert.match(chacra[0].body, /Área censal de referencia: radios [\d, ]+940081009/);
  assert.match(chacra[0].referenceText, /barrios_sspe[\s\S]*catastro:barrio[\s\S]*radios_2022_datos_pob/);
  assert.equal(one('chacra 13 según el censo')[0].label, chacra[0].label);
  const cgt = one('NBI en el barrio CGT 2')[0];
  assert.match(cgt.body, /Equivalencia[\s\S]*Datos censales del barrio \(equivale a los radios 940080503\)[\s\S]*Hogares con NBI: 17,3 % de hogares \(76 de 439\)/);
  const centro = one('barrio Centro de Ushuaia');
  assert.deepEqual(centro.map(r => r.label).sort(), ['Centro · Ushuaia · capa provincial', 'Centro · Ushuaia · catastro municipal']);
  assert.ok(centro.every(r => /También figura en la (capa provincial|catastro municipal) con otra delimitación/.test(r.body)));
  assert.equal(one('Centro de Ushuaia').length, 0, 'un nombre de una palabra exige «barrio»');
  const margen = one('Margen Sur');
  assert.match(margen[0].body, /Sin delimitación utilizable[\s\S]*No tiene polígono/);
  assert.doesNotMatch(margen[0].body, /Población|Hogares con NBI|Tasa de/);
  const contained = crosswalk.barrios.find(b => b.clase === 'contenido_en_radio' && !b.sinNombre && b.nombre.includes(' '));
  const item = one(contained.nombre + ' ' + contained.ciudad)[0];
  assert.match(item.body, /Contenido en un radio[\s\S]*Área censal de referencia: radio \d{9}\. Incluye zonas fuera del barrio/);
  assert.doesNotMatch(item.body, /Población en hogares familiares:|Hogares con NBI:/);
  for (const q of ['votos en Chacra XIII', 'perfil electoral de Valle de Andorra', 'resultados electorales del barrio Centro de Ushuaia', 'intención de voto en Margen Sur']) assert.equal(one(q).length, 0, q);
  // Advertencia metodológica única: misma frase en ficha, Asistente, Actividades y Creador, definida una sola vez.
  const metodo = provider.barrios.metodo;
  assert.equal((censusScript.match(/no se distribuyen habitantes/g) || []).length, 1);
  for (const r of [...chacra, cgt, ...centro, ...margen]) assert.equal(r.body.split(metodo).length, 2, r.label);
  assert.match(chacra[0].body, /se consultan por el nombre del barrio en Geolocalización › Población y condiciones de vida › Barrios y sectores/);
  const d = provider.barrios.detail(crosswalk.barrios.find(b => b.nombre === 'Valle de Andorra'));
  assert.equal(d.fuenteCorta, 'catastro municipal');
  assert.ok(d.datos && d.referencia && d.mapa);
});

test('Barrios: las funciones incrustadas funcionan también empaquetadas (esbuild agrega __name)', () => {
  assert.match(censusScript, /^\(\(\)=>\{\n\/\/[^\n]*\nconst __name=f=>f;\n/);
  // Simula el empaquetado: cada función incrustada recibe llamadas a __name, como en el Worker publicado.
  const bundled = censusScript.replace(/function (\w+)\(([^)]*)\)\{/g, (m, name) => m + '__name(' + name + ',"' + name + '");');
  assert.ok(bundled.split('__name(').length > 5);
  const nodes = {}; const el = () => ({ append() {}, replaceChildren() {}, setAttribute() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null, dataset: {}, style: {}, classList: { toggle() {} }, children: [], options: [], selectedOptions: [], textContent: '', value: '' });
  const document = { getElementById: id => nodes[id] || null, createElement: el, createElementNS: el, createTextNode: el };
  assert.doesNotThrow(() => new Function('document', bundled)(document));
});

test('Barrios: ensamblaje de la pestaña, CSP y validación del cruce', async () => {
  const html = read('index.html').toString('utf8');
  const page = renderCensusHtml(html, base, { groups: [] }, extra, crosswalk);
  assert.deepEqual(JSON.parse(page.match(/<script type="application\/json" id="census22-barrios">([\s\S]*?)<\/script>/)[1]), crosswalk);
  assert.match(page, /data-view="barrios-view" aria-pressed="false">Barrios y sectores<\/button>/);
  assert.match(page, /id="census22-barrios-view" hidden><h2>Barrios y sectores<\/h2>/);
  assert.ok(page.indexOf('id="census22-barrios-view"') < page.indexOf('<section class="page" id="geolocalizacion"'), 'los barrios quedan en la pestaña sociodemográfica, separados de la electoral');
  const csp = (await serve(new Request('https://test.invalid'), {}, page)).headers.get('content-security-policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(censusScript).digest('base64') + "'"));
  assert.throws(() => validateCensusBarrios({ ...crosswalk, barrios: crosswalk.barrios.slice(1) }, base), /incompleto/);
  assert.throws(() => validateCensusBarrios({ ...crosswalk, barrios: [{ ...crosswalk.barrios[0], radios: [{ radio: '949999999', delBarrio: 1, delRadio: 1 }] }, ...crosswalk.barrios.slice(1)] }, base), /incompleto/);
  assert.equal(renderCensusHtml(html, base).includes('id="census22-barrios"'), false);
});
