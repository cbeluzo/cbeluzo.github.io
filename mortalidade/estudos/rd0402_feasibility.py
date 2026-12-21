#!/usr/bin/env python3
"""RD-04.02: preliminary audit of SHA-256-verified published aggregate samples.
Run with directory containing the six uncompressed JSON payloads and catalog.json
(506 keys from territorial_cid_pt.js). No individual records are processed.
"""
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path
from scipy.stats import chi2

# Range audit only: not validation against exact ICD category membership.
# E00-E90 and S00-T98 follow MS, Coleção Visat vol. 1, Quadro 6.
RANGES = [
    ("I", "A00", "B99"), ("II", "C00", "D48"), ("III", "D50", "D89"),
    ("IV", "E00", "E90"), ("V", "F00", "F99"), ("VI", "G00", "G99"),
    ("VII", "H00", "H59"), ("VIII", "H60", "H95"), ("IX", "I00", "I99"),
    ("X", "J00", "J99"), ("XI", "K00", "K93"), ("XII", "L00", "L99"),
    ("XIII", "M00", "M99"), ("XIV", "N00", "N99"), ("XV", "O00", "O99"),
    ("XVI", "P00", "P96"), ("XVII", "Q00", "Q99"), ("XVIII", "R00", "R99"),
    ("XIX", "S00", "T98"), ("XX", "V01", "Y98"), ("XXI", "Z00", "Z99"),
    ("XXII", "U00", "U99"),
]
SAMPLES = {
    "v1_2010_12": "0b7c1b6a799223ff4103ecc32f556fd8af90b118d37170a6efdf4809c1cc126c",
    "v1_2024_35": "460c926a5629207ce6e0a58147d40f5e3ae0ccff0eed4c098808b810891b89a3",
    "v1_2025_0": "a24ef16ede1de87092f764c1960fee41911960446368275f0b8344edb33526f1",
    "sex_candidate_r2_2010_12": "9187d6d7eee757e004ef2fc18af788b9b3e9e5ab745b843ac1dfedc2bc995688",
    "sex_candidate_r2_2024_35": "9c9a9a7c09ed4294706ecabdf8831b10dc7751b63bbc505359aa8cda76b45eaf",
    "sex_candidate_r2_2025_0": "8db6abe3836738a5b7cc8df9f77ceec38000568a9d2c7da8ab30dbe3dd4e66d1",
}
def classify(code):
    if code in ("SEM", "INV"):
        return code
    candidates = [name for name, lo, hi in RANGES if lo <= code <= hi]
    assert len(candidates) <= 1
    return candidates[0] if candidates else "OUTSIDE"

def grouped(counts):
    result = Counter()
    for code, n in counts.items():
        assert isinstance(n, int) and n >= 0
        result[classify(code)] += n
    assert sum(result.values()) == sum(counts.values())
    return result

def combine(*counts):
    total = Counter()
    for c in counts:
        total.update(c)
    return +total

def table(counts, denominator):
    g = grouped(counts)
    total = sum(counts.values())
    n = g["IX"]
    ci = [(0.5*chi2.ppf(.025,2*n) if n else 0)*1000/denominator,
          0.5*chi2.ppf(.975,2*(n+1))*1000/denominator] if denominator else None
    return {
        "total": total, "denominator": denominator,
        "chapter_IX_garwood95": ci,
        "chapter_IX": g["IX"], "chapter_IX_per_1000": 1000*g["IX"]/denominator if denominator else None,
        "chapter_IX_percent": 100*g["IX"]/total if total else None,
        "chapter_X": g["X"], "chapter_II": g["II"], "chapter_XVIII": g["XVIII"],
        "SEM": g["SEM"], "INV": g["INV"], "outside": g["OUTSIDE"],
    }

def main(folder):
    catalog = set(json.loads((folder/"catalog.json").read_text()))
    assert len(catalog) == 506
    raw = {}
    result = {"scope":"sample only; range classification, not exact category validation",
              "catalog_size":len(catalog),"samples":{},"examples":{},"cross_edition_profiles":0}
    keys = set()
    for name, expected in SAMPLES.items():
        b=(folder/(name+".json")).read_bytes()
        assert hashlib.sha256(b).hexdigest()==expected
        d=json.loads(b)
        raw[name]=d
        sample={"sha256":expected,"profiles":0,"count_partitions":0}
        if name.startswith("v1"):
            t=d["territory"]
            profiles={p["id"]:p for p in [t["overall"],*t["profiles"],t["older90plus"]]}
            for p in profiles.values():
                assert sum(p["counts"].values())==p["total"]
                grouped(p["counts"])
                keys.update(p["counts"])
                sample["profiles"]+=1
                sample["count_partitions"]+=1
            overall=t["overall"]
            sample["overall"]=table(overall["counts"],overall["denominator"])
            sample["outside_codes"]={code:n for code,n in overall["counts"].items() if classify(code)=="OUTSIDE"}
            sample["outside_label_catalog_count"]=sum(n for code,n in overall["counts"].items() if code not in catalog and code not in ("SEM","INV"))
        else:
            profiles=d["profiles"]
            for p in profiles.values():
                for sex, counts in p["counts"].items():
                    if "sex_counts" in p:
                        assert sum(counts.values())==p["sex_counts"][sex]
                    grouped(counts)
                    keys.update(counts)
                    sample["count_partitions"]+=1
                merged=combine(*p["counts"].values())
                if "sex_counts" in p:
                    assert sum(merged.values())==sum(p["sex_counts"].values())
                assert grouped(merged)==sum((grouped(c) for c in p["counts"].values()),Counter())
                sample["count_partitions"]+=1
                sample["profiles"]+=1
            p=profiles["all"]
            counts=combine(*p["counts"].values())
            sample["overall"]=table(counts,sum(p["denominator"][s] for s in ("female","male")))
            sample["outside_codes"]={code:n for code,n in counts.items() if classify(code)=="OUTSIDE"}
            sample["outside_label_catalog_count"]=sum(n for code,n in counts.items() if code not in catalog and code not in ("SEM","INV"))
            # 60+ age-group identity by cause and recorded sex
            for sex in ("female","male","unknown"):
                assert combine(*(profiles[k]["counts"][sex] for k in ("60","65","70","75","80","85","90","95","100")))==Counter(profiles["60+"]["counts"][sex])
                # 19 exhaustive age strata plus unknown age equal all ages
                ids=[str(k) for k in range(0,90,5)]+["90+","-1"]
                assert combine(*(profiles[k]["counts"][sex] for k in ids))==Counter(profiles["all"]["counts"][sex])
        result["samples"][name]=sample
    for year,uf in [("2010","12"),("2024","35")]:
        t=raw[f"v1_{year}_{uf}"]["territory"]
        sex=raw[f"sex_candidate_r2_{year}_{uf}"]["profiles"]
        for p in [t["overall"],*t["profiles"],t["older90plus"]]:
            assert Counter(p["counts"])==combine(*sex[p["id"]]["counts"].values())
            result["cross_edition_profiles"]+=1
    for year,uf,profile in [("2024","35","60+"),("2025","0","all"),("2024","35","neonatal")]:
        p=raw[f"sex_candidate_r2_{year}_{uf}"]["profiles"][profile]
        result["examples"][f"{year}_{uf}_{profile}"]={s:table(p["counts"][s],p["denominator"][s]) for s in ("female","male")}
        den=sum(p["denominator"][s] for s in ("male","female"))
        if p["unit"]=="per_1000_live_births":
            den+=raw[f"sex_candidate_r2_{year}_{uf}"]["births"]["unknown"]
        result["examples"][f"{year}_{uf}_{profile}"]["all"]=table(combine(*p["counts"].values()),den)
    result["distinct_observed_codes"]=len(keys)
    result["distinct_outside_catalog_codes"]=len(keys-catalog-{"SEM","INV"})
    result["observed_outside_ranges"]=sorted(k for k in keys if classify(k)=="OUTSIDE")
    result["profile_partitions"]=sum(x["count_partitions"] for x in result["samples"].values())
    result["profile_checks"]=sum(x["profiles"] for x in result["samples"].values())
    print(json.dumps(result,ensure_ascii=False,indent=2,sort_keys=True))

if __name__=="__main__":
    main(Path(sys.argv[1]))
