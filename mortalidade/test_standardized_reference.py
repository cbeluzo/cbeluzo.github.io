#!/usr/bin/env python3
"""Independent vectorized SciPy reference for every year, territory and CID-10 category.

Input: JSON array of causes on argv[1], including "total".
Output: one JSON line per verified shard, with rows in the requested cause order.
"""
import base64
import gzip
import hashlib
import json
import sys
from pathlib import Path
import numpy as np
from scipy.stats import gamma

BASE = Path(__file__).resolve().parent / "dados/territorial/v1"
MANIFEST = json.loads((BASE / "manifest.json").read_bytes())
GROUPS = [str(n) for n in range(0, 90, 5)] + ["90+"]

def load(year, code):
    meta = MANIFEST["years"][str(year)]["files"][code]
    raw = gzip.decompress(base64.b64decode(json.loads((BASE / meta["path"]).read_bytes())["data"], validate=True))
    assert len(raw) == meta["raw_bytes"] and hashlib.sha256(raw).hexdigest() == meta["raw_sha256"]
    p = json.loads(raw)
    assert str(p["year"]) == str(year) and p["code"] == code
    return p

def strata(p):
    t = p["territory"]
    by_id = {x["id"]: x for x in [*t["profiles"],t["older90plus"]]}
    return [by_id[id] for id in GROUPS]

def counts(p, causes):
    return np.asarray([p["total"] if c == "total" else p["counts"].get(c, 0) for c in causes], dtype=np.int64)

def main():
    causes = json.loads(sys.argv[1])
    source = np.array([x["denominator"] for x in strata(load(2022, "0"))], dtype=np.float64)
    assert source.sum() == 210862983
    weights = source / source.sum()
    for year in range(2010, 2026):
        for code in MANIFEST["territories"]:
            p = load(year,code)
            t = p["territory"]
            groups = strata(p)
            n = np.array([g["denominator"] for g in groups], dtype=np.float64)
            assert np.all(n > 0) and n.sum() == t["population"]
            d = np.stack([counts(g,causes) for g in groups])
            known = d.sum(axis=0)
            unknown = np.array([t["audit"]["unknown_age"] if c == "total" else t["audit"]["unknown_age_by_cause"].get(c,0) for c in causes],dtype=np.int64)
            assert np.array_equal(known + unknown, counts(t["overall"],causes))
            k = 1000 * weights / n
            rate = np.sum(k[:,None] * d, axis=0)
            variance = np.sum(k[:,None]**2 * d,axis=0)
            low = np.zeros_like(rate)
            pos = rate > 0
            low[pos] = gamma.ppf(.025, rate[pos]**2/variance[pos], scale=variance[pos]/rate[pos])
            a = rate + k.max()
            v = variance + k.max()**2
            upper = gamma.ppf(.975, a*a/v, scale=v/a)
            bounds = np.stack([rate+unknown*k.min(),rate+unknown*k.max()],axis=1)
            out = np.column_stack([known,unknown,rate,low,upper,1000*(known+unknown)/n.sum(),variance,bounds])
            print(json.dumps([year,code,out.tolist()],separators=(",",":")))

if __name__ == "__main__":
    main()
