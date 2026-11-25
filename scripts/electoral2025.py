"""python scripts/electoral2025.py SOURCE_DIR OUT.json (Python 3.10+).
Inputs: electoral-2025.zip (DINE), locales_votacion_2025.geojson and
circuitos_electorales.geojson (CNE sigE district 24), educacion.geojson (IDE TDF).
"""
import csv
import io
import json
import sys
import zipfile
from collections import Counter
from pathlib import Path

root, output = map(Path, sys.argv[1:])
archive = zipfile.ZipFile(root / "electoral-2025.zip")
sections, sites, tables, categories = {}, {}, {}, {}
raw_totals = Counter()
identities = set()
counts = Counter()

def rows(name):
    with archive.open(name + ".csv") as file:
        for r in csv.DictReader(io.TextIOWrapper(file, encoding="utf-8-sig")):
            counts[name] += 1
            if r["distrito_id"] == "24" and r["año"] == "2025":
                yield r

def key(r):
    return int(r["seccion_id"]), int(r["mesa_id"]), r["mesa_tipo"]

for r in rows("ambitosElectorales"):
    sections[int(r["seccion_id"])] = r["seccion_nombre"]

for r in rows("localesDeVotacionyMesas"):
    assert (r["eleccion_tipo"], r["recuento_tipo"]) == ("LEGISLATIVAS", "PROVISORIOS")
    section, number, _ = k = key(r)
    assert k not in tables and sections[section] == r["seccion_nombre"]
    site = r["localvotacion_codigo"]
    meta = dict(name=r["localvotacion_nombre"], address=r["localvotacion_direccion"],
                section=section, locality=r["localvotacion_localidad"])
    assert sites.setdefault(site, meta) == meta
    tables[k] = dict(id=number, site=site, electors=int(r["mesa_electores"]), votes={})

for r in rows("resultados2025"):
    assert (r["eleccion_tipo"], r["recuento_tipo"], r["padron_tipo"], r["estado_final"]) == (
        "GENERALES", "PROVISORIO", "NORMAL", "ESCRUTADO")
    k = key(r)
    table = tables[k]
    assert table["electors"] == int(r["mesa_electores"])
    assert table.setdefault("circuit", r["circuito_id"]) == r["circuito_id"]
    cat = r["cargo_nombre"]
    label = r["agrupacion_nombre"] if r["votos_tipo"] == "POSITIVO" else r["votos_tipo"]
    identity = (k, cat, label)
    assert identity not in identities
    identities.add(identity)
    count = int(r["votos_cantidad"])
    assert count >= 0 and label
    categories.setdefault(cat, {}).setdefault(label, r["votos_tipo"])
    table["votes"].setdefault(cat, {})[label] = count
    raw_totals[cat, label] += count

derived = Counter()
for table in tables.values():
    assert set(table["votes"]) == categories.keys()
    for cat, votes in table["votes"].items():
        assert votes.keys() == categories[cat].keys()
        derived.update({(cat, label): n for label, n in votes.items()})
        table["votes"][cat] = [votes[label] for label in categories[cat]]
assert derived == raw_totals

def features(name):
    return json.loads((root / (name + ".geojson")).read_text(encoding="utf8"))["features"]

# Reviewed school identity and address in the provincial education layer.
education_ids = {1:176,3:94,4:63,5:85,7:36,8:24,9:75,12:15,13:106,14:12,
                 15:83,16:34,17:87,18:14,19:37,20:74,21:88,24:126,25:159,
                 28:123,29:61,30:128,34:189,36:50,39:169,53:44,55:104,
                 58:115,59:175,63:220,46:67,56:43}
edu = {f["properties"]["cueanexo"]: f for f in features("educacion")}
points = features("locales_votacion_2025")
for site, meta in sites.items():
    local = [t for t in tables.values() if t["site"] == site]
    nums = [t["id"] for t in local]
    circuits = {t["circuit"] for t in local}
    candidates = []
    for f in points:
        p = f["properties"]
        xy = f["geometry"]["coordinates"]
        if (int(p["secc"].split("_")[1]) == meta["section"] and int(p["desde"]) == min(nums)
            and int(p["hasta"]) >= max(nums) and p["circu"].zfill(5) in circuits
            and all(isinstance(v, (float,int)) and not float(v).is_integer() for v in xy)):
            candidates.append(f)
    if len(candidates) == 1 and meta["section"] != 3:
        f = candidates[0]
        meta.update(point=f["geometry"]["coordinates"], source="CNE sigE · RPL " + f["properties"]["id_sge"])
    elif int(site) in education_ids:
        cue = "94%05d00" % education_ids[int(site)]
        f = edu[cue]
        meta.update(point=f["geometry"]["coordinates"], source="IDE provincial · CUE anexo " + cue)

# ENACOM Resolución 99/2021, anexo: mismo nombre y Bahía de los Abrigos 2732.
sites["00002"].update(point=[-(68+21/60+48.4/3600), -(54+49/60+52.16/3600)],
                      source="ENACOM · Resolución 99/2021, anexo de sitios educativos")

# Douglas–Peucker for display only. Preserve polygon rings and holes.
def simplify(line, tolerance=.00015):
    if len(line) <= 2:
        return line
    (x,y), (u,v) = line[0][:2], line[-1][:2]
    dx,dy = u-x,v-y
    length = dx*dx + dy*dy
    maximum, pivot = 0, 0
    for i,(a,b,*_) in enumerate(line[1:-1],1):
        t = max(0,min(1,((a-x)*dx+(b-y)*dy)/length)) if length else 0
        distance = (a-x-t*dx)**2+(b-y-t*dy)**2
        if distance > maximum:
            maximum,pivot = distance,i
    if maximum <= tolerance**2:
        return [line[0],line[-1]]
    return simplify(line[:pivot+1],tolerance)[:-1]+simplify(line[pivot:],tolerance)

shapes = []
active_codes = {t["circuit"] for t in tables.values()}
for f in features("circuitos_electorales"):
    p = f["properties"]
    assert p["indra_p"] == "24"
    code = p["circuito"].zfill(5)
    if code not in active_codes:
        continue
    paths = []
    for polygon in f["geometry"]["coordinates"]:
        for ring in polygon:
            line = simplify(ring)
            if len(line) < 4:
                line = ring
            paths.append("M"+" ".join(f"{x*600:.2f},{-y*1000:.2f}" for x,y,*_ in line)+"Z")
    shapes.append(dict(code=code, section=int(p["indra_d"]), path="".join(paths)))
assert {t["circuit"] for t in tables.values()} <= {s["code"] for s in shapes}
data = dict(sections=sections, sites=sites, categories=categories,
            tables=sorted(tables.values(),key=lambda t:t["id"]), shapes=shapes)
output.write_text(json.dumps(data, ensure_ascii=False,separators=(",",":")),encoding="utf8")
print("CSV rows:", dict(counts), "district results:", len(identities), "sites:", len(sites),
      "tables:",len(tables),"electors:",sum(t["electors"] for t in tables.values()),
      "circuits:",len({t["circuit"] for t in tables.values()}),"points:",sum("point" in s for s in sites.values()))
for cat in categories:
    print(cat, sum(raw_totals[cat,l] for l in categories[cat]), dict((l,raw_totals[cat,l]) for l in categories[cat]))
