# -*- coding: utf-8 -*-
"""Contours des communes desservies, pour la carte OpenStreetMap (Leaflet).

Source : contours des communes publiés par gregoiredavid/france-geojson (GitHub),
fichiers communes-77-seine-et-marne.geojson et communes-93-seine-saint-denis.geojson.
Usage : python3 tools/carte_data.py c77.geojson c93.geojson
Écrit site/data/carte.json (contours simplifiés, ~50 m, coordonnées à 4 décimales).
"""
import json, os, sys
from shapely.geometry import shape, mapping

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = json.load(open(os.path.join(ROOT, "site", "data", "communes_base.json"), encoding="utf-8"))
codes = {c["insee"]: c for c in base}

feats = {}
for path in sys.argv[1:]:
    for f in json.load(open(path, encoding="utf-8"))["features"]:
        if f["properties"]["code"] in codes:
            feats[f["properties"]["code"]] = f
missing = [c["name"] for k, c in codes.items() if k not in feats]
if missing:
    sys.exit("Contours manquants : " + ", ".join(missing))


def rings(geom):
    g = mapping(shape(geom).simplify(0.0005, preserve_topology=True))
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    return [[[[round(x, 4), round(y, 4)] for x, y in ring] for ring in poly] for poly in polys]


out = []
for c in base:
    out.append({"n": c["name"], "s": c["slug"], "p": c["pop"], "c": [round(c["lon"], 4), round(c["lat"], 4)], "g": rings(feats[c["insee"]]["geometry"])})
dest = os.path.join(ROOT, "site", "data", "carte.json")
json.dump(out, open(dest, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "communes,", os.path.getsize(dest) // 1024, "Ko")
