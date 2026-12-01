import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { censusScript, mergeCensusExtra, renderCensusHtml, validateCensusExtra } from '../worker/census2022-view.mjs';
import { serve } from '../worker/serve.mjs';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const base = JSON.parse(read('data/censo2022-tdf.json'));
const extra = JSON.parse(read('data/poblacion-radios-2022.json'));
const merged = mergeCensusExtra(JSON.parse(JSON.stringify(base)), extra);
const cols = extra.metadata.columns.r;
const col = label => { const i = cols.indexOf(label); assert.ok(i > 0, label); return i; };
function csv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.length > 1);
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const redatam = {};
for (const r of csv(read('docs/fuentes/radios-2022/redatam-cpv2022-tdf-radios.csv'))) ((redatam[r.radio] ??= {})[r.variable] ??= {})[r.categoria] = Number(r.casos);
const ide = Object.fromEntries(csv(read('docs/fuentes/radios-2022/ipiec-radios-2022-datos-pob.csv')).map(r => [r.numero_radio, r]));

test('Radios 2022: totales oficiales, universos y localidades censales', () => {
  assert.equal(Object.keys(extra.radios).length, 235);
  assert.equal(extra.indicators.length, 15);
  const t = extra.metadata.totals;
  assert.equal(t['Viviendas particulares'], 69757);
  assert.equal(t['Viviendas particulares con personas presentes'], 65535);
  assert.equal(t['Viviendas particulares ocupadas de tipo casilla o rancho'], 5913);
  assert.equal(t['Total de hogares'], 66187);
  assert.equal(t['Población en viviendas particulares'], 184958);
  assert.equal(t['Población de 14 años y más'], 145489);
  assert.equal(t['Población desocupada (14 años y más)'], 11180);
  assert.deepEqual(Object.fromEntries(Object.entries(extra.localities).map(([k, v]) => [k, [v.radios, v.viviendasLocalidad, v.viviendasOtrasLocalidades]])), { 'Río Grande': [108, 35525, 328], Ushuaia: [100, 30511, 0], Tolhuin: [12, 2623, 69] });
  assert.ok(!('940150202' in extra.radios) && !('940210101' in extra.radios) && !('940280101' in extra.radios));
});

test('Radios 2022: cada conteo sale de REDATAM y coincide con la base existente y con la capa del IPIEC', () => {
  for (const [code, x] of Object.entries(extra.radios)) {
    const f = base.features.find(f => f.code === code), src = redatam[code], r = ide[code];
    assert.ok(f?.stats, code);
    assert.equal(x.r[col('Total de hogares')], f.stats.h[1]);
    assert.equal(x.r[col('Población en viviendas particulares')], f.stats.p[1]);
    assert.equal(x.r[col('Viviendas particulares')], src['VIVIENDA.CODLOC'].Total);
    assert.equal(x.r[col('Viviendas particulares')], Number(r.viviendas));
    assert.equal(x.r[col('Población en viviendas particulares')], Number(r.poblacion_total));
    assert.equal(x.r[col('Hogares que usan principalmente gas de red para cocinar')], src['HOGAR.COMBUS']['Gas de red'] ?? 0);
    assert.equal(x.r[col('Población desocupada (14 años y más)')], src['PERSONA.CONDACT'].Desocupado ?? 0);
    const p14 = x.r[col('Población de 14 años y más')], pea = x.r[col('Población económicamente activa (ocupada y desocupada)')], des = x.r[col('Población desocupada (14 años y más)')];
    if (p14) assert.equal(Math.round(10000 * pea / p14) / 100, Number(r.tasa_actividad), code);
    if (pea) assert.equal(Math.round(10000 * des / pea) / 100, Number(r.tasa_desocupacion), code);
    const pop = x.r[col('Población en viviendas particulares')];
    if (pop) assert.equal(Math.round(10000 * x.r[col('Población de 0 a 14 años')] / pop) / 100, Number(r.pob_hasta_14_anos), code);
    assert.deepEqual(x.loc, Object.fromEntries(Object.entries(src['VIVIENDA.CODLOC']).filter(([k, v]) => k !== 'Total' && v > 0)));
    for (const d of extra.indicators) {
      const row = d.table === 'r' ? x.r : f.stats[d.table], n = row[d.n];
      assert.ok(Number.isSafeInteger(n) && n >= 0, d.label);
      if (d.d !== null) assert.ok(n <= row[d.d], d.label + ' ' + code);
    }
  }
});

test('Radios 2022: comparación con la ciudad por cociente de sumas y asistente territorial sin cruces electorales', () => {
  const core = censusScript.match(/\/\/ CENSUS_RESEARCH_START([\s\S]*?)\/\/ CENSUS_RESEARCH_END/)[1];
  const provider = new Script(core + '\ncensusResearchProvider').runInNewContext()(merged);
  const ush = provider.search('tasa de desocupación en la ciudad de Ushuaia según el censo');
  assert.match(ush[0].label, /Tasa de desocupación · Ciudad de Ushuaia · localidad censal/);
  assert.match(ush[0].body, /8,72 % de la población económicamente activa/);
  assert.match(ush[0].body, /Numerador: 3\.937/);
  assert.match(ush[0].body, /Denominador: 45\.127/);
  assert.match(ush[0].body, /Cociente de sumas/);
  assert.match(ush[0].referenceText, /procesado con Redatam 7/);
  const rg = provider.search('hogares con gas de red en Río Grande, censo');
  assert.match(rg[0].label, /Ciudad de Río Grande/);
  assert.match(rg[0].body, /29\.353/);
  assert.match(rg[0].body, /328 viviendas de zona rural/);
  assert.match(provider.search('censo casillas y ranchos en el departamento Tolhuin')[0].label, /Departamento Tolhuin/);
  assert.ok(provider.search('privación habitacional IPMH en Tolhuin censo').some(r => /IPMH.*Ciudad de Tolhuin/.test(r.label)));
  assert.ok(provider.search('radio 940150101').some(r => /Tasa de desocupación/.test(r.label)));
  for (const q of ['desocupación y votos en Río Grande', 'perfil electoral de los radios con privación en Ushuaia', 'censo del barrio margen sur', 'desocupación en la zona norte de Río Grande', 'intención de voto por radio censal'])
    assert.equal(provider.search(q).length, 0, q);
  assert.ok(provider.search('planificación de políticas públicas: hacinamiento en la ciudad de Río Grande según el censo').some(r => /Hacinamiento.*Ciudad de Río Grande/.test(r.label)));
  const f = merged.features.find(f => f.code === '940080301');
  const ref = provider.reference(f);
  assert.equal(ref.city, 'Río Grande');
  assert.equal(ref.list.length, 108);
  const d = merged.indicators[36], item = provider.selection(ref.list, d, ref.label);
  const n = ref.list.reduce((a, x) => a + x.stats.r[d.n], 0), den = ref.list.reduce((a, x) => a + x.stats.r[d.d], 0);
  assert.equal(n, 6929); assert.equal(den, 53237);
  assert.match(item.body, /13,02 %/);
  const rural = provider.reference(merged.features.find(f => f.code === '940080201'));
  assert.equal(rural.city, null);
  assert.match(rural.label, /^Departamento Río Grande$/);
});

test('Radios 2022: los agregados de ciudad con radios mixtos se identifican como tales en todas las salidas', () => {
  const L = extra.localities;
  assert.equal(L['Río Grande'].etiqueta, 'Ciudad de Río Grande · localidad censal · incluye 2 radios mixtos con 328 viviendas de zona rural');
  assert.equal(L.Tolhuin.etiqueta, 'Ciudad de Tolhuin · localidad censal · incluye 2 radios mixtos con 69 viviendas de zona rural');
  assert.equal(L.Ushuaia.etiqueta, 'Ciudad de Ushuaia · localidad censal');
  for (const [name, l] of Object.entries(L)) {
    const codes = Object.keys(extra.radios).filter(c => extra.radios[c].loc[name]);
    const mixed = codes.filter(c => Object.keys(extra.radios[c].loc).length > 1);
    assert.deepEqual(l.radiosMixtos, mixed);
    assert.equal(mixed.reduce((a, c) => a + Object.entries(extra.radios[c].loc).filter(([k]) => k !== name).reduce((b, [, v]) => b + v, 0), 0), l.viviendasOtrasLocalidades);
    for (const c of mixed) assert.equal(base.features.find(f => f.code === c).type, 'M', c);
  }
  const core = censusScript.match(/\/\/ CENSUS_RESEARCH_START([\s\S]*?)\/\/ CENSUS_RESEARCH_END/)[1];
  const provider = new Script(core + '\ncensusResearchProvider').runInNewContext()(merged);
  for (const [q, city] of [['tasa de actividad en Río Grande, censo', 'Río Grande'], ['censo: hogares con NBI en Tolhuin', 'Tolhuin'], ['censo: hogares con NBI en Ushuaia', 'Ushuaia']]) {
    const r = provider.search(q)[0], mixed = L[city].radiosMixtos.length > 0;
    assert.ok(r.label.endsWith(L[city].etiqueta), r.label);
    assert.equal(/radios mixtos/.test(r.label), mixed);
    assert.equal(/No es una cifra exclusivamente urbana/.test(r.body), mixed);
    if (mixed) for (const c of L[city].radiosMixtos) assert.ok(r.body.includes(c));
  }
  assert.equal(provider.reference(merged.features.find(f => f.code === '940080301')).label, L['Río Grande'].etiqueta);
  const profile = censusScript.includes('data.localities[d].etiqueta') && censusScript.includes('data.localities[id.split(\'|\')[0]].etiqueta');
  assert.ok(profile);
  assert.doesNotMatch(censusScript, /zonas urbanas|área urbana censal/);
});

test('Radios 2022: ensamblaje en Geolocalización, pestañas, CSP y validación', async () => {
  const html = read('index.html');
  const page = renderCensusHtml(html, base, { groups: [] }, extra);
  assert.deepEqual(JSON.parse(page.match(/<script type="application\/json" id="census22-extra">([\s\S]*?)<\/script>/)[1]), extra);
  assert.equal((page.match(/<nav class="geo-tabs"/g) || []).length, 2);
  assert.match(page, /<h1>Geolocalización<\/h1><nav class="geo-tabs"[^>]*><a href="#geolocalizacion" aria-current="page">Resultados electorales 2025<\/a><a href="#perfil-sociodemografico">Población y condiciones de vida<\/a><\/nav>/);
  assert.match(page, /<a href="#perfil-sociodemografico" aria-current="page">Población y condiciones de vida<\/a>/);
  assert.match(page, /class="nav-link nav-sublink" data-id="perfil-sociodemografico"/);
  const response = await serve(new Request('https://test.invalid'), {}, page);
  const csp = response.headers.get('content-security-policy');
  assert.ok(csp.includes("'sha256-" + createHash('sha256').update(censusScript).digest('base64') + "'"));
  assert.match(csp, /connect-src 'none'/);
  assert.throws(() => validateCensusExtra({ ...extra, metadata: { ...extra.metadata, totals: { ...extra.metadata.totals, 'Total de hogares': 1 } } }), /incompleta/);
  assert.equal(renderCensusHtml(html, base).includes('id="census22-extra"'), false);
});
