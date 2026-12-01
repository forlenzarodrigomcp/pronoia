#!/usr/bin/env python3
"""Cruce entre barrios oficiales y radios censales 2022 de Tierra del Fuego.

Genera data/barrios-radios-2022.json. Es una herramienta de desarrollo: requiere shapely y pyproj
(pip install shapely pyproj) y el CSV oficial de radios de la IDE TDF, que no se versiona por tamaño:

  curl -o radios.csv "https://tiles.tierradelfuego.gob.ar/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typename=geonode%3Aradios_2022_datos_pob&outputFormat=csv&srs=EPSG%3A5344"
  python3 scripts/cruce-barrios-radios.py radios.csv

Criterios (ver docs/fuentes/barrios/README.md):
- La superficie se usa solo para clasificar la relación geométrica. No se reparte población ni ningún indicador.
- Una intersección es significativa si abarca al menos el 5 % de la superficie del barrio (umbral de ruido de digitalización).
- equivalencia: todos los radios significativos quedan dentro del barrio (>= 90 % de su superficie) y juntos cubren >= 90 % del barrio.
- contenido_en_radio: un solo radio significativo; el barrio es una parte de ese radio.
- parcial: varios radios significativos. Se informan los radios que quedan íntegramente dentro del barrio (>= 90 %).
- sin_delimitacion: geometría inválida en la fuente (no se repara) o nombre sin polígono oficial.
"""
import csv
import hashlib
import json
import math
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np

from pyproj import Transformer
from shapely import transform, wkt
from shapely.geometry import shape
from shapely.ops import unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parent.parent
RADIOS_SHA = '0592812708072b803160358b0587cd2b77b31ee98043651e48a2a510cb8d855e'
PROV_SHA = '9f0fbfcd02e6e94d07b91aa14da638b1066b5ac1648c81e2a7442822c6d27786'
MUNI_SHA = 'b8a1a49b183cbab728924422572a5579d38460808c9ac4f0afd254e90b7dd8eb'
NOISE, INSIDE, COVER = 0.05, 0.90, 0.90
CITY = {'94008': 'Río Grande', '94015': 'Ushuaia', '94011': 'Tolhuin'}
# Nombres de uso extendido sin polígono en ninguna fuente oficial revisada (no se les asigna geometría).
WITHOUT_POLYGON = [{'nombre': 'Margen Sur', 'ciudad': 'Río Grande', 'motivo': 'Denominación de uso extendido para el sector al sur del río Grande. No tiene polígono en la capa provincial de barrios ni en otra fuente oficial revisada.'}]


def proj(t):
    return lambda xy: np.column_stack(t.transform(xy[:, 0], xy[:, 1]))


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def norm(s):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFD', s or '').encode('ascii', 'ignore').decode().lower()).strip()


def main(radios_csv):
    if sha(radios_csv) != RADIOS_SHA:
        raise SystemExit('El CSV de radios no coincide con la versión verificada (SHA256).')
    prov_path, muni_path = ROOT / 'data/barrios_sspe.json', ROOT / 'docs/fuentes/barrios/ushuaia-catastro-barrio.json'
    if sha(prov_path) != PROV_SHA or sha(muni_path) != MUNI_SHA:
        raise SystemExit('Las capas de barrios no coinciden con las versiones verificadas (SHA256).')
    csv.field_size_limit(10**9)
    radios = {r['numero_radio']: wkt.loads(r['geom']) for r in csv.DictReader(open(radios_csv, encoding='utf-8'))}
    codes = sorted(radios)
    tree = STRtree([radios[c] for c in codes])

    def relate(geom):
        hits = []
        for i in tree.query(geom):
            code = codes[int(i)]
            inter = geom.intersection(radios[code]).area
            if inter > 0:
                hits.append({'radio': code, 'delBarrio': inter / geom.area, 'delRadio': inter / radios[code].area})
        sig = sorted((h for h in hits if h['delBarrio'] >= NOISE), key=lambda h: -h['delBarrio'])
        inside = [h for h in sig if h['delRadio'] >= INSIDE]
        if sig and len(inside) == len(sig) and sum(h['delBarrio'] for h in inside) >= COVER:
            clase = 'equivalencia'
        elif len(sig) == 1:
            clase = 'contenido_en_radio'
        else:
            clase = 'parcial'
        # Se trunca (no se redondea) para que los valores guardados respeten los umbrales de la clasificación.
        cut = lambda v: math.floor(min(v, 1) * 1000) / 1000
        rounded = [{'radio': h['radio'], 'delBarrio': cut(h['delBarrio']), 'delRadio': cut(h['delRadio'])} for h in sig]
        return clase, rounded, [h['radio'] for h in inside]

    out = []
    # Capa provincial (IDE TDF, DGOT/SSPE): se agrupa por ciudad y nombre, igual que la referencia de pantalla.
    prov = json.loads(prov_path.read_text(encoding='utf-8'))
    groups = {}
    for f in prov['features']:
        p = f['properties']
        name = p['nam'].strip()
        unnamed = bool(re.fullmatch(r's/n|s/ord\.', name, re.I))
        key = p['dep'] + '|' + name + ('|' + str(p['ogc_fid']) if unnamed else '')
        g = groups.setdefault(key, {'id': key, 'nombre': name, 'ciudad': p['dep'], 'fuente': 'provincial', 'tipo': set(), 'registros': [], 'invalidos': [], 'geoms': [], 'sinNombre': unnamed})
        g['tipo'].add(p['gna'])
        g['registros'].append(p['ogc_fid'])
        geom = shape(f['geometry'])
        (g['geoms'] if geom.is_valid else g['invalidos']).append(geom if geom.is_valid else p['ogc_fid'])
    # Capa municipal de Ushuaia (GeoServer municipal, catastro:barrio, EPSG:22172 -> EPSG:5344).
    to5344 = Transformer.from_crs(22172, 5344, always_xy=True)
    muni = json.loads(muni_path.read_text(encoding='utf-8'))
    muni_paths = {}
    to_display = Transformer.from_crs(5344, 4326, always_xy=True)
    for f in muni['features']:
        name = (f['properties'].get('nombre') or '').strip()
        name = re.sub(r'\s+', ' ', name)
        fid = int(f['id'].split('.')[-1])
        unnamed = not name
        key = 'Ushuaia|' + (name or 'S/N') + '|municipal' + ('|' + str(fid) if unnamed else '')
        g = groups.setdefault(key, {'id': key, 'nombre': name or 'S/N', 'ciudad': 'Ushuaia', 'fuente': 'municipal', 'tipo': {'Barrio (catastro municipal)'}, 'registros': [], 'invalidos': [], 'geoms': [], 'sinNombre': unnamed})
        g['registros'].append(fid)
        geom = transform(shape(f['geometry']), proj(to5344))
        if geom.is_valid:
            g['geoms'].append(geom)
            lonlat = transform(geom, proj(to_display))
            rings = [lonlat.exterior, *lonlat.interiors]
            path = ' '.join('M' + ' L'.join(f'{round(x * .6, 7)} {round(-y, 7)}' for x, y in ring.coords) + 'Z' for ring in rings)
            muni_paths.setdefault(key, []).append(path)
        else:
            g['invalidos'].append(fid)

    for key, g in sorted(groups.items()):
        item = {k: g[k] for k in ('id', 'nombre', 'ciudad', 'fuente', 'registros', 'sinNombre')}
        item['tipo'] = sorted(g['tipo'])
        item['registrosInvalidos'] = g['invalidos']
        if not g['geoms']:
            item.update(clase='sin_delimitacion', motivo='Geometría inválida en la fuente: no se repara ni se estima.', radios=[], radiosContenidos=[])
        else:
            geom = unary_union(g['geoms'])
            clase, rel, inside = relate(geom)
            item.update(clase=clase, superficieHa=round(geom.area / 1e4, 2), radios=rel, radiosContenidos=inside)
            if g['invalidos']:
                item['nota'] = 'Se analizan solo los registros con geometría válida; ' + str(len(g['invalidos'])) + ' registro(s) inválido(s) quedan fuera.'
        if g['fuente'] == 'municipal':
            item['paths'] = muni_paths.get(key, [])
            pts = [tuple(map(float, xy.split())) for path in item['paths'] for xy in re.findall(r'[ML](-?[\d.]+ -?[\d.]+)', path)]
            item['bounds'] = [min(x for x, _ in pts), min(y for _, y in pts), max(x for x, _ in pts), max(y for _, y in pts)] if pts else None
        out.append(item)
    for s in WITHOUT_POLYGON:
        out.append({'id': s['ciudad'] + '|' + s['nombre'] + '|sin-poligono', 'nombre': s['nombre'], 'ciudad': s['ciudad'], 'fuente': 'ninguna', 'tipo': ['Sector de uso extendido'], 'registros': [], 'registrosInvalidos': [], 'sinNombre': False, 'clase': 'sin_delimitacion', 'motivo': s['motivo'], 'radios': [], 'radiosContenidos': []})

    # Las ciudades de cada radio salen de su código; un barrio no puede vincularse a radios de otro departamento.
    for item in out:
        for r in item['radios']:
            if CITY.get(r['radio'][:5]) not in (item['ciudad'], None):
                item.setdefault('advertencias', []).append('El radio ' + r['radio'] + ' pertenece a otro departamento.')
    meta = {
        'built': '01/12/2026',
        'method': {'ruido': NOISE, 'radioDentro': INSIDE, 'cobertura': COVER, 'crs': 'EPSG:5344 (POSGAR 2007, faja 2)', 'nota': 'La superficie solo clasifica la relación geométrica. No se distribuyen habitantes ni indicadores por superficie.'},
        'sources': {
            'provincial': {'title': 'IDE Tierra del Fuego, capa barrios_sspe (DGOT/SSPE), publicación 24/04/2024, dominio público', 'url': 'https://tiles.tierradelfuego.gob.ar/datasets/geonode_data:geonode:barrios_sspe/metadata_detail', 'sha256': PROV_SHA},
            'municipal': {'title': 'Municipalidad de Ushuaia, GeoServer municipal, capa catastro:barrio «Barrios de la ciudad de Ushuaia» (EPSG:22172), descargada el 01/12/2026; sin fecha ni licencia declaradas', 'url': 'https://mapas.ushuaia.gob.ar/geoserver/wfs', 'sha256': MUNI_SHA},
            'radios': {'title': 'IPIEC, IDE TDF, capa radios_2022_datos_pob (geometría completa, EPSG:5344)', 'url': 'https://tiles.tierradelfuego.gob.ar/datasets/geonode:radios_2022_datos_pob/metadata_detail', 'sha256': RADIOS_SHA}
        }
    }
    data = {'metadata': meta, 'barrios': out}
    (ROOT / 'data/barrios-radios-2022.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    from collections import Counter
    print(len(out), 'barrios y sectores')
    print(Counter((x['ciudad'], x['fuente'], x['clase']) for x in out))


if __name__ == '__main__':
    main(sys.argv[1])
