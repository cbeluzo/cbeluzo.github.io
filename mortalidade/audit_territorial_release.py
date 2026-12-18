#!/usr/bin/env python3
"""Verify the released aggregates and create a deterministic national audit summary.

No microdata or network access is required. --input-dir additionally checks the
33 archived raw source files (SIM, SINASC, IBGE) before a full ETL rerun.
"""
import argparse
import base64
from collections import Counter
import gzip
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "dados/territorial/v1"
OUT = ROOT / "territorial_release_audit.json"
YEARS = range(2010, 2026)
UFS = ("11","12","13","14","15","16","17","21","22","23","24","25","26","27","28","29","31","32","33","35","41","42","43","50","51","52","53")
GEOS = ("0","1","2","3","4","5",*UFS)
AGES = tuple(str(n) for n in range(0, 105, 5))
CHILD = ("infantil","neonatal","precoce","tardia","pos")
IDS = (*AGES,*CHILD,"all","90+")
UNAVAILABLE = ("90","95","100")
FROZEN = {
    "dados/territorial/v1/manifest.json": "d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28",
    "dados/territorial/map_v1/uf_paths.json": "dc045f5b9aa1e644f9500a18fe80ba15dad3a05600794c6b9ccc99061fb68a58",
    "dados/territorial/comparison_v1/poisson_counts.json": "b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5",
    "standard_population.js": "06045a045d7ef9b8b8131e18f5745fb7edeb4e65f64a34580884973ad38b379a",
}


def require(condition, context):
    if not condition:
        raise ValueError(context)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def counts(profile):
    return Counter(profile["counts"])


def merge_counters(items):
    result = Counter()
    for item in items:
        result.update(item)
    return result


def profiles(t):
    return {p["id"]: p for p in [*t["profiles"], t["overall"], t["older90plus"]]}


def verify_profile(p, context):
    d, e = p["total"], p["denominator"]
    require(type(d) is int and d >= 0, context+" invalid total")
    require(all(type(n) is int and n > 0 for n in p["counts"].values()), context+" invalid counts")
    require(sum(p["counts"].values()) == d == sum(p["sex"].values()), context+" counts or sex")
    expected = sorted(p["counts"].items(), key=lambda kv: (-kv[1], kv[0]))[:10]
    require([(r["code"], r["count"]) for r in p["top"]] == expected, context+" ranking")
    q = p["cause_quality"]
    unclear = sum(n for c,n in p["counts"].items() if c.startswith("R") or c in ("SEM","INV"))
    require(unclear == q["unclear_cause"] == q["ill_defined"]+q["cause_missing"]+q["cause_invalid_format"], context+" cause quality")
    if e is None:
        require(p["rate"] is None and p["ci95"] is None, context+" missing rate")
        require(all(r["rate"] is None and r["ci95"] is None for r in p["top"]), context+" missing cause rate")
    else:
        require(type(e) is int and e > 0, context+" denominator")
        for row,n in [(p,d),*((r,r["count"]) for r in p["top"])]:
            require(math.isclose(row["rate"], 1000*n/e, rel_tol=1e-12, abs_tol=1e-12), context+" rate")
            low,high = row["ci95"]
            require(0 <= low <= row["rate"] <= high and high > 0, context+" interval")


def verify_territory(t, year, code):
    ctx = f"{year}/{code}"
    ps = profiles(t)
    require(set(ps) == set(IDS) and len(t["profiles"]) == 26, ctx+" profile identity")
    for g,p in ps.items():
        verify_profile(p,ctx+"/"+g)
        require(p["unit"] == ("per_1000_live_births" if g in CHILD else "per_1000_population"), ctx+" unit")
        if g in CHILD:
            require(p["denominator"] == t["births"], ctx+" live births")
        elif g in UNAVAILABLE:
            require(p["denominator"] is None, ctx+" missing denominator")
        else:
            require(p["denominator"] is not None, ctx+" population")
    a = t["audit"]
    unknown = Counter(a["unknown_age_by_cause"])
    unknown_child = Counter(a["unknown_infant_subperiod_by_cause"])
    require(sum(unknown.values()) == a["unknown_age"], ctx+" unknown age")
    require(sum(unknown_child.values()) == a["unknown_infant_subperiod"], ctx+" unknown subperiod")
    require(merge_counters(counts(ps[g]) for g in AGES)+unknown == counts(ps["all"]), ctx+" all age partition")
    require(counts(ps["precoce"])+counts(ps["tardia"]) == counts(ps["neonatal"]), ctx+" neonatal partition")
    require(counts(ps["neonatal"])+counts(ps["pos"])+unknown_child == counts(ps["infantil"]), ctx+" infant partition")
    require(merge_counters(counts(ps[g]) for g in UNAVAILABLE) == counts(ps["90+"]), ctx+" 90+ partition")
    require(sum(ps[g]["denominator"] for g in AGES if g not in UNAVAILABLE)+ps["90+"]["denominator"] == t["population"] == ps["all"]["denominator"], ctx+" population partition")
    require(ps["all"]["total"] == t["deaths"], ctx+" overall deaths")
    return ps


def create_audit():
    for filename,expected in FROZEN.items():
        require(digest(ROOT/filename) == expected, filename+" differs from frozen release")
    baseline = read(ROOT/"baseline-v2.5.json")
    for f,h in baseline["annual_files"].items():
        require(digest(ROOT/f) == h, f+" changed national legacy")
    m = read(DATA/"manifest.json")
    require(m["version"] == "territorial-v1" and set(m["territories"]) == set(GEOS), "manifest geographies")
    require(set(m["years"]) == {str(y) for y in YEARS}, "manifest years")
    audits = {name:read(ROOT/f"territorial_{name}_audit.json") for name in ("sim","sinasc","ibge","indicators")}
    refs = {name:{r["year"]:r for r in audit["annual"]} for name,audit in audits.items()}
    sources = []
    annual = []
    files = {"manifest.json"}
    totals = Counter()
    categories = set()
    for year in YEARS:
        y = m["years"][str(year)]
        sim, sinasc, ibge, ind = [refs[name][year] for name in ("sim","sinasc","ibge","indicators")]
        h = {k:refs[k][year]["sha256"] for k in ("sim","sinasc","ibge")}
        require(y["source_hashes"] == h == ind["source_hashes"], f"{year} source hashes")
        require(y["population_reference_date"] == ibge["reference_date"] == f"{year}-07-01", f"{year} reference date")
        require(y["data_status"] == sinasc["data_status"] == ind["data_status"] == ("preliminary" if year==2025 else "published"), f"{year} status")
        require(y["source_audit"] == {"sim":sim["source_audit"],"sinasc":sinasc["source_audit"]}, f"{year} source audit")
        require(set(y["files"]) == set(GEOS), f"{year} file coverage")
        for name in ("sim","sinasc"):
            sources.append({"system":name.upper(),"year":year,"filename":f"{name.upper()}_{year}.zip",
                            "url":audits[name]["source_url_pattern"].format(year=year),"sha256":h[name]})
        terr, ps = {}, {}
        for code in GEOS:
            meta = y["files"][code]; rel = f"{year}/{code}.json"
            require(meta["path"] == rel, rel+" path")
            files.add(rel)
            stored = (DATA/rel).read_bytes()
            envelope = json.loads(stored)
            require(envelope["encoding"] == "gzip+base64", rel+" encoding")
            zipped = base64.b64decode(envelope["data"], validate=True)
            raw = gzip.decompress(zipped)
            require((len(stored), len(zipped),len(raw)) == (meta["stored_bytes"],meta["gzip_bytes"],meta["raw_bytes"]), rel+" lengths")
            require(sha(raw) == meta["raw_sha256"], rel+" SHA-256")
            obj = json.loads(raw)
            require((obj["year"],obj["code"],obj["schema_version"],obj["data_status"],obj["population_reference_date"],obj["source_hashes"]) == (year,code,1,y["data_status"],y["population_reference_date"],h), rel+" identity")
            t = terr[code] = obj["territory"]
            require(t["metadata"] == m["territories"][code], rel+" geography metadata")
            ps[code] = verify_territory(t,year,code)
            totals["shards"] += 1
            totals["profiles"] += len(ps[code])
            totals["profiles_without_denominator"] += sum(p["denominator"] is None for p in ps[code].values())
            totals["profile_rank_rows"] += sum(len(p["top"]) for p in ps[code].values())
            totals["profiles_positive_under_20"] += sum(0<p["total"]<20 for p in ps[code].values())
            categories.update(c for p in ps[code].values() for c in p["counts"])
            if code in UFS:
                require((t["deaths"],t["births"],t["population"],ps[code]["90+"]["denominator"]) == (sim["state_totals"][code],sinasc["state_totals"][code],ibge["state_totals"][code],ibge["state_population_90plus"][code]), rel+" source totals")
        for code in GEOS[:6]:
            members = [k for k in UFS if code=="0" or k.startswith(code)]
            for field in ("population","deaths","births"):
                require(terr[code][field] == sum(terr[k][field] for k in members), f"{year}/{code} {field} sum")
            for g,p in ps[code].items():
                require(counts(p) == merge_counters(counts(ps[k][g]) for k in members), f"{year}/{code}/{g} cause sum")
                if p["denominator"] is not None:
                    require(p["denominator"] == sum(ps[k][g]["denominator"] for k in members), f"{year}/{code}/{g} denominator sum")
                totals["parent_profile_reconciliations"] += 1
        br = terr["0"]; p = ps["0"]; a = br["audit"]; q = p["all"]["cause_quality"]
        require((br["deaths"],br["births"],br["population"],p["90+"]["denominator"]) == (ind["national_deaths"],ind["national_births"],ibge["national_population"],ibge["national_population_90plus"]), f"{year} national totals")
        require((a["unknown_age"],a["unknown_infant_subperiod"],p["infantil"]["total"],p["neonatal"]["total"]) == (sim["unknown_age"],sim["unknown_infant_subperiod"],sim["infant"],sim["neonatal"]), f"{year} national quality")
        require((q["cause_missing"],q["cause_invalid_format"]) == (sim["missing_cause"],sim["invalid_cause_format"]), f"{year} national cause quality")
        row = {
            "year":year,"status":y["data_status"],"source_hashes":h,
            "deaths":br["deaths"],"live_births":br["births"],"population":br["population"],
            "infant_deaths":p["infantil"]["total"],"neonatal_deaths":p["neonatal"]["total"],
            "unknown_age":a["unknown_age"],"unknown_infant_subperiod":a["unknown_infant_subperiod"],
            "unknown_sex":p["all"]["sex"]["unknown"],"ill_defined_cause":q["ill_defined"],
            "missing_cause":q["cause_missing"],"invalid_cause_format":q["cause_invalid_format"],
            "invalid_or_missing_birthdate":a["sim"].get("invalid_or_missing_birthdate",0),
            "date_age_group_disagreement":a["sim"].get("group_diff",0),
            "sim_source_audit":sim["source_audit"],"sinasc_source_audit":sinasc["source_audit"],
        }
        annual.append(row)
        for field in ("deaths","live_births","infant_deaths","neonatal_deaths","unknown_age","unknown_infant_subperiod","unknown_sex","ill_defined_cause","missing_cause","invalid_cause_format","invalid_or_missing_birthdate","date_age_group_disagreement"):
            totals[field] += row[field]
    require({p.relative_to(DATA).as_posix() for p in DATA.rglob("*.json")} == files, "unexpected or missing JSON files")
    require(totals["shards"] == m["summary"]["shards"] == 528, "shard total")
    require(totals["profiles"] == 528*28 and totals["profiles_without_denominator"] == 528*3, "profile coverage")
    require(totals["deaths"] == audits["sim"]["totals"]["eligible_deaths"] == 21940562, "death total")
    require(totals["live_births"] == audits["sinasc"]["totals"]["eligible"] == 44509941, "birth total")
    sources.append({"system":"IBGE","revision":2024,"filename":"ibge_2024_quinquenal.xlsx","url":audits["ibge"]["source_url"],"sha256":audits["ibge"]["sha256"]})
    require(len(sources) == 33, "source inventory")
    return {
        "schema_version":1,"release":"territorial-v1","status":"publication_candidate",
        "scope":"Checks of frozen published aggregates, not a new microdata extraction or scientific certification.",
        "national_reference_commit":baseline["source_commit"],
        "territorial_data_parent_commit":"12ca6cf88151066b9347195e8ee1df6b77f47614",
        "frozen_artifact_sha256":FROZEN,
        "historical_source_audits_sha256":{f"territorial_{name}_audit.json":digest(ROOT/f"territorial_{name}_audit.json") for name in audits},
        "sources":sources,
        "summary":dict(totals,years=len(annual),territories=len(GEOS),cause_categories_in_complete_counts=len(categories),national_legacy_files=len(baseline["annual_files"])),
        "annual_national":annual,
    }


def verify_inputs(directory,sources):
    for s in sources:
        p=directory/s["filename"]
        require(p.is_file(),f"Missing raw input: {p}")
        require(digest(p)==s["sha256"],f"{p}: unexpected edition/SHA-256; do not overwrite frozen baseline")
    print(f"Verified {len(sources)} raw input files.")


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify",action="store_true",help="Check the saved audit instead of writing it")
    parser.add_argument("--input-dir",type=Path,help="Optional directory containing the 33 original archived input files")
    args=parser.parse_args()
    audit=create_audit()
    if args.input_dir:
        verify_inputs(args.input_dir,audit["sources"])
    raw=(json.dumps(audit,ensure_ascii=False,sort_keys=True,indent=2,allow_nan=False)+"\n").encode()
    if args.verify:
        require(OUT.read_bytes()==raw,"Saved release audit differs from verified aggregates")
    else:
        OUT.write_bytes(raw)
    print(json.dumps(audit["summary"],sort_keys=True))


if __name__=="__main__":
    main()
