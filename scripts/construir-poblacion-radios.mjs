// Construye data/poblacion-radios-2022.json a partir de las tablas versionadas en docs/fuentes/radios-2022.
// Uso: node scripts/construir-poblacion-radios.mjs   (determinístico; no descarga nada)
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const base = JSON.parse(read('data/censo2022-tdf.json'));

function parseCsv(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.length > 1);
  return body.map(r => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

const counts = {};
for (const r of parseCsv(read('docs/fuentes/radios-2022/redatam-cpv2022-tdf-radios.csv'))) {
  ((counts[r.radio] ??= {})[r.variable] ??= {})[r.categoria] = Number(r.casos);
}

// Columnas de la tabla «r» (conteos REDATAM). La posición 0 es el código, como en las tablas p y h.
const columns = [
  ['Código de radio.', null],
  ['Viviendas particulares', c => tot(c, 'VIVIENDA.CODLOC')],
  ['Viviendas particulares con personas presentes', c => cat(c, 'VIVIENDA.CONDOCUP', 'Hay personas presentes')],
  ['Viviendas particulares sin personas presentes', c => cat(c, 'VIVIENDA.CONDOCUP', 'No hay personas presentes')],
  ['Viviendas particulares ocupadas de tipo casilla o rancho', c => cat(c, 'VIVIENDA.TIPOVPO', 'Casilla') + cat(c, 'VIVIENDA.TIPOVPO', 'Rancho')],
  ['Total de hogares', c => tot(c, 'HOGAR.COMBUS')],
  ['Hogares que usan principalmente gas de red para cocinar', c => cat(c, 'HOGAR.COMBUS', 'Gas de red')],
  ['Hogares sin desagüe a red cloacal (incluye hogares sin inodoro)', c => tot(c, 'HOGAR.COMBUS') - cat(c, 'HOGAR.DESAGUE', 'A red pública (cloaca)')],
  ['Hogares en vivienda prestada, cedida por trabajo u otra situación', c => cat(c, 'HOGAR.REGTEN', 'Prestada') + cat(c, 'HOGAR.REGTEN', 'Cedida por trabajo') + cat(c, 'HOGAR.REGTEN', 'Otra situación')],
  ['Hogares con privación de recursos patrimoniales (IPMH: solo patrimonial o convergente)', c => cat(c, 'HOGAR.IPMH', 'Privación solo de recursos patrimoniales') + cat(c, 'HOGAR.IPMH', 'Privación convergente')],
  ['Hogares con privación convergente (IPMH)', c => cat(c, 'HOGAR.IPMH', 'Privación convergente')],
  ['Hogares con calidad de materiales III o IV', c => cat(c, 'HOGAR.INMAT', 'Calidad III') + cat(c, 'HOGAR.INMAT', 'Calidad IV')],
  ['Hogares con calidad de materiales conocida', c => tot(c, 'HOGAR.INMAT') - cat(c, 'HOGAR.INMAT', 'Ignorado')],
  ['Población en viviendas particulares', c => tot(c, 'PERSONA.EDADGRU')],
  ['Población de 0 a 14 años', c => cat(c, 'PERSONA.EDADGRU', 'Hasta 14 años')],
  ['Población de 15 a 64 años', c => cat(c, 'PERSONA.EDADGRU', '15 a 64 años')],
  ['Población de 14 años y más', c => tot(c, 'PERSONA.CONDACT')],
  ['Población ocupada (14 años y más)', c => cat(c, 'PERSONA.CONDACT', 'Ocupado')],
  ['Población desocupada (14 años y más)', c => cat(c, 'PERSONA.CONDACT', 'Desocupado')],
  ['Población económicamente activa (ocupada y desocupada)', c => cat(c, 'PERSONA.CONDACT', 'Ocupado') + cat(c, 'PERSONA.CONDACT', 'Desocupado')]
];
function tot(code, variable) { const v = counts[code]?.[variable]?.Total; if (!Number.isSafeInteger(v)) throw Error(`Falta total ${variable} en ${code}`); return v; }
function cat(code, variable, category) { tot(code, variable); return counts[code][variable][category] ?? 0; }
const col = label => { const i = columns.findIndex(c => c[0] === label); if (i < 1) throw Error('Columna inexistente: ' + label); return i; };

const radios = {};
for (const f of base.features) {
  if (!counts[f.code]) continue;
  const r = [null, ...columns.slice(1).map(([, fn]) => fn(f.code))];
  const loc = Object.fromEntries(Object.entries(counts[f.code]['VIVIENDA.CODLOC']).filter(([k, v]) => k !== 'Total' && v > 0));
  radios[f.code] = { r, loc };
}

const R = 'Fuente: elaboración propia con base en datos del INDEC. Censo Nacional de Población, Hogares y Viviendas 2022, procesado con Redatam 7.';
const ind = (group, label, table, n, d, unit, denominator) => ({ group, label, table, n: table === 'r' ? col(n) : n, d: d === null ? null : table === 'r' ? col(d) : d, unit, source: table === 'r' ? n : base.metadata.columns[table][n], denominator: denominator ?? (d === null ? null : table === 'r' ? d : base.metadata.columns[table][d]), origin: table === 'r' ? 'redatam' : 'poblaciones' });
const indicators = [
  ind('Población', 'Personas de 0 a 14 años', 'r', 'Población de 0 a 14 años', 'Población en viviendas particulares', '% de personas en viviendas particulares'),
  ind('Población', 'Personas de 15 a 64 años', 'r', 'Población de 15 a 64 años', 'Población en viviendas particulares', '% de personas en viviendas particulares'),
  ind('Hogares y vivienda', 'Viviendas particulares', 'r', 'Viviendas particulares', null, 'viviendas'),
  ind('Hogares y vivienda', 'Viviendas particulares sin personas presentes', 'r', 'Viviendas particulares sin personas presentes', 'Viviendas particulares', '% de viviendas particulares'),
  ind('Hogares y vivienda', 'Hogares en vivienda prestada, cedida u otra situación', 'r', 'Hogares en vivienda prestada, cedida por trabajo u otra situación', 'Total de hogares', '% de hogares'),
  ind('Servicios', 'Gas de red como combustible principal para cocinar', 'r', 'Hogares que usan principalmente gas de red para cocinar', 'Total de hogares', '% de hogares'),
  ind('Servicios', 'Sin desagüe a red cloacal (incluye hogares sin inodoro)', 'r', 'Hogares sin desagüe a red cloacal (incluye hogares sin inodoro)', 'Total de hogares', '% de hogares'),
  ind('Privaciones habitacionales', 'Privación de recursos patrimoniales (IPMH)', 'r', 'Hogares con privación de recursos patrimoniales (IPMH: solo patrimonial o convergente)', 'Total de hogares', '% de hogares'),
  ind('Privaciones habitacionales', 'Privación convergente (IPMH)', 'r', 'Hogares con privación convergente (IPMH)', 'Total de hogares', '% de hogares'),
  ind('Privaciones habitacionales', 'Viviendas ocupadas de tipo casilla o rancho', 'r', 'Viviendas particulares ocupadas de tipo casilla o rancho', 'Viviendas particulares con personas presentes', '% de viviendas particulares ocupadas'),
  ind('Privaciones habitacionales', 'Calidad de materiales III o IV', 'r', 'Hogares con calidad de materiales III o IV', 'Hogares con calidad de materiales conocida', '% de hogares con calidad conocida'),
  ind('Trabajo', 'Tasa de actividad', 'r', 'Población económicamente activa (ocupada y desocupada)', 'Población de 14 años y más', '% de personas de 14 años y más'),
  ind('Trabajo', 'Tasa de empleo', 'r', 'Población ocupada (14 años y más)', 'Población de 14 años y más', '% de personas de 14 años y más'),
  ind('Trabajo', 'Tasa de desocupación', 'r', 'Población desocupada (14 años y más)', 'Población económicamente activa (ocupada y desocupada)', '% de la población económicamente activa'),
  ind('Educación', 'Universitario completo o más (18 años y más)', 'p', 40, 7, '% de personas de 18 años y más')
];

const sum = (list, i) => list.reduce((a, x) => a + x.r[i], 0);
const all = Object.values(radios);
const localities = {};
for (const name of ['Río Grande', 'Ushuaia', 'Tolhuin']) {
  const codes = Object.keys(radios).filter(c => radios[c].loc[name]);
  const own = codes.reduce((a, c) => a + radios[c].loc[name], 0);
  const total = codes.reduce((a, c) => a + radios[c].r[col('Viviendas particulares')], 0);
  const mixed = codes.filter(c => Object.keys(radios[c].loc).length > 1);
  const others = {};
  for (const c of mixed) for (const [k, v] of Object.entries(radios[c].loc)) if (k !== name) others[k] = (others[k] ?? 0) + v;
  const describe = Object.entries(others).map(([k, v]) => v.toLocaleString('es-AR') + ' viviendas ' + (k === 'ZONA RURAL' ? 'de zona rural' : 'de ' + k)).join(' y ');
  // Etiqueta única para perfil, mapa, comparación y Asistente: un agregado con radios mixtos no se presenta como exclusivamente urbano.
  const etiqueta = 'Ciudad de ' + name + ' · localidad censal' + (mixed.length ? ' · incluye ' + mixed.length + ' radios mixtos con ' + describe : '');
  localities[name] = { radios: codes.length, viviendasLocalidad: own, viviendasEnRadios: total, viviendasOtrasLocalidades: total - own, radiosMixtos: mixed, otrasLocalidades: others, etiqueta };
}

const out = {
  metadata: {
    year: 2022,
    built: '01/12/2026',
    universe: 'Viviendas particulares. La población en viviendas colectivas y en situación de calle (774 personas) no se asigna a radios.',
    sources: {
      redatam: { title: 'INDEC, Censo Nacional de Población, Hogares y Viviendas 2022, base REDATAM de viviendas particulares', url: 'https://redatam.indec.gob.ar/', query: 'Frecuencias por radio, selección Tierra del Fuego, consultadas el 01/12/2026', citation: R },
      ide: { title: 'IPIEC, Radios censales 2022 – Indicadores sociodemográficos (IDE Tierra del Fuego, capa geonode:radios_2022_datos_pob, v1.0, 03/11/2026)', url: 'https://tiles.tierradelfuego.gob.ar/datasets/geonode:radios_2022_datos_pob/metadata_detail', license: 'Dominio público', use: 'Verificación: población, viviendas, hogares, edades y tasas laborales coinciden con REDATAM en los 235 radios.' },
      conicet: { title: 'De Grande y Salvia (2025), Indicadores del Censo 2022, CONICET Digital', url: 'http://hdl.handle.net/11336/277944', license: 'CC BY 2.5 AR', use: 'Verificación: idéntico a la base de Poblaciones ya incorporada (tablas p y h).' },
      ipiec: { title: 'IPIEC, CNPyV 2022, datos definitivos', url: 'https://ipiec.tierradelfuego.gob.ar/cnpyv-2022-datos-definitivos/', use: 'Totales de control.' }
    },
    locality: 'Ciudad = localidad censal asignada por el INDEC a cada vivienda (VIVIENDA.CODLOC). Los radios mixtos que combinan viviendas de la ciudad y de zona rural se incluyen completos y se informa la cantidad de viviendas de otras localidades. No equivale a barrios ni a límites municipales.',
    columns: { r: columns.map(c => c[0]) },
    totals: Object.fromEntries(columns.slice(1).map(([label], i) => [label, sum(all, i + 1)]))
  },
  // El indicador 13 de la base existente excluye a los hogares sin inodoro: se aclara su nombre.
  relabel: { 13: 'Inodoro sin desagüe a red cloacal' },
  indicators,
  localities,
  radios
};
writeFileSync(new URL('data/poblacion-radios-2022.json', root), JSON.stringify(out) + '\n');
console.log(Object.keys(radios).length, 'radios ·', indicators.length, 'indicadores');
console.log(out.metadata.totals);
console.log(localities);
