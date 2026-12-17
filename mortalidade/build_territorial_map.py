#!/usr/bin/env python3
"""Build compact SVG paths from the actual 2024 official IBGE UF mesh.
Requires GDAL Python bindings/ogr2ogr and Mapshaper 0.8.23.
Example: /usr/bin/python3 build_territorial_map.py BR_UF_2024.zip --mapshaper /path/to/mapshaper
"""
import argparse
import hashlib
import itertools
import json
import math
import pathlib
import subprocess
import tempfile
import zipfile
from osgeo import ogr

SOURCE_URL = "https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2024/Brasil/BR_UF_2024.zip"
SOURCE_SHA = "be61a1e11bf86b265098b5a0b02eb836237421ad73354b1f0892fb6be4598866"
OUT = pathlib.Path(__file__).resolve().parent / "dados/territorial/map_v1/uf_paths.json"
CODES = "11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53".split()
PROJECTION = 5880  # SIRGAS 2000 / Brazil Polyconic, meters.
TOLERANCE = 5000  # Douglas-Peucker interval on shared arcs, meters.
MAPSHAPER_VERSION = "0.8.23"

def sha(data):
    return hashlib.sha256(data).hexdigest()

def polygons(g):
    if g.GetGeometryName() == "POLYGON":
        return [g]
    assert g.GetGeometryName() == "MULTIPOLYGON", g.GetGeometryName()
    return [g.GetGeometryRef(i) for i in range(g.GetGeometryCount())]

def read_shapes(path):
    data = ogr.Open(str(path))
    assert data is not None
    layer = data.GetLayer()
    geoms = {}
    for feature in layer:
        code = feature.GetField("CD_UF")
        assert code in CODES and code not in geoms
        g = feature.GetGeometryRef().Clone()
        assert g.IsValid() and not g.IsEmpty(), code
        geoms[code] = g
    assert set(geoms) == set(CODES)
    return geoms

def generate(archive,mapshaper):
    assert sha(archive.read_bytes()) == SOURCE_SHA, "Unexpected IBGE archive SHA-256"
    assert subprocess.check_output([mapshaper,"-v"],text=True).strip() == MAPSHAPER_VERSION
    with tempfile.TemporaryDirectory() as directory:
        directory = pathlib.Path(directory)
        with zipfile.ZipFile(archive) as z:
            for suffix in ("shp", "shx", "dbf", "prj", "cpg"):
                name = "BR_UF_2024." + suffix
                (directory / name).write_bytes(z.read(name))
        src, projected, simplified = [directory / p for p in ("BR_UF_2024.shp","projected.shp","simplified.shp")]
        subprocess.run(["ogr2ogr","-t_srs",f"EPSG:{PROJECTION}",str(projected),str(src)],check=True)
        # IBGE source does not pass strict edge-match validation; Mapshaper
        # snaps near-coincident vertices, cleans the mosaic and simplifies shared arcs.
        subprocess.run([mapshaper,str(projected),"snap","-clean","-simplify","dp",
                        f"interval={TOLERANCE}","keep-shapes","-o","format=shapefile","force",str(simplified)],check=True)
        originals, geoms = read_shapes(projected), read_shapes(simplified)
        for code in CODES:
            g, original = geoms[code], originals[code]
            # Guard against swapped codes, vanished or severely distorted states.
            assert g.Intersection(original).GetArea()/original.GetArea() > .96, code
            assert abs(g.GetArea()/original.GetArea()-1) < .04, code
        for a,b in itertools.combinations(CODES,2):
            intersection=geoms[a].Intersection(geoms[b])
            assert intersection.GetArea() < 1, (a,b)
        # One uniform projected display scale; preserve relative positions.
        envelopes=[g.GetEnvelope() for g in geoms.values()]
        minx,maxx,miny,maxy=min(e[0] for e in envelopes),max(e[1] for e in envelopes),min(e[2] for e in envelopes),max(e[3] for e in envelopes)
        scale = 710 / max(maxx-minx, maxy-miny)
        width = math.ceil((maxx-minx)*scale+70)
        height = math.ceil((maxy-miny)*scale+50)
        def point(x, y):
            return [round(22+(x-minx)*scale, 2), round(20+(maxy-y)*scale, 2)]
        def number(x): return f"{x:.2f}".rstrip("0").rstrip(".")
        paths = []
        for code in CODES:
            g = geoms[code]
            parts = polygons(g)
            path = []
            for polygon in parts:
                for j in range(polygon.GetGeometryCount()):
                    ring = polygon.GetGeometryRef(j)
                    points = [point(ring.GetX(i),ring.GetY(i)) for i in range(ring.GetPointCount())]
                    # Display quantization may merge sub-pixel vertices; remove duplicates.
                    points = [p for i,p in enumerate(points) if i==0 or p != points[i-1]]
                    if len(points)<4: continue
                    assert points[0]==points[-1]
                    path.append("M"+"L".join(",".join(number(v) for v in p) for p in points[:-1])+"Z")
            assert path, code
            main = max(parts, key=lambda p:p.GetArea())
            label = main.PointOnSurface()
            paths.append({"code":code,"path":"".join(path),"label":point(label.GetX(),label.GetY())})
        return {"schema_version":1,"source_url":SOURCE_URL,"source_sha256":SOURCE_SHA,
                "boundary_year":2024,"projection_epsg":PROJECTION,"simplification_m":TOLERANCE,
                "mapshaper_version":MAPSHAPER_VERSION,"view_box":[0,0,width,height],"features":paths}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("archive",type=pathlib.Path)
    parser.add_argument("--mapshaper",default="mapshaper")
    parser.add_argument("--verify",action="store_true")
    args=parser.parse_args()
    ogr.UseExceptions()
    data=generate(args.archive.resolve(),args.mapshaper)
    raw=(json.dumps(data,ensure_ascii=False,separators=(",",":"))+"\n").encode()
    if args.verify:
        assert OUT.read_bytes()==raw,"Map artifact mismatch"
    else:
        OUT.parent.mkdir(parents=True,exist_ok=True)
        OUT.write_bytes(raw)
    print(json.dumps({"features":len(data["features"]),"bytes":len(raw),"sha256":sha(raw),"view_box":data["view_box"]}))
if __name__=="__main__": main()
