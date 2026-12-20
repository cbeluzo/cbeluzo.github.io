"""Build/verify immutable 60+ supplement, leaving territorial v1 untouched."""
from __future__ import annotations
import argparse
import json
from pathlib import Path
import build_territorial_store as store
from territorial_60plus import (HERE, V1_MANIFEST_SHA256, V1_LIMITS_SHA256,
    load_manifest, read_territory, derive, reconcile, read_count_limits, require)
from territorial_indicators import poisson_limits

VERSION = "territorial-v1+60plus-r1"
DEFAULT_ROOT = HERE / "dados" / "territorial"
DEFAULT_OUTPUT = DEFAULT_ROOT / "60plus_r1"


def build(root, output, verify=False):
    base = root / "v1"
    original = load_manifest(base)
    limits = read_count_limits(root / "comparison_v1" / "poisson_counts.json")
    require(output.resolve() != base.resolve() and base.resolve() not in output.resolve().parents,
            "Cannot overwrite or add files to frozen v1")
    manifest = {"schema_version": 1, "version": VERSION, "encoding": store.ENCODING,
                "base_manifest_sha256": V1_MANIFEST_SHA256, "years": {},
                "summary": {"shards": 0, "geographic_reconciliations": 0, "stored_bytes": 0}}
    missing = set()
    expected = {"manifest.json", "poisson_counts.json"}

    def emit(relative, data):
        path = output / relative
        if verify:
            require(path.read_bytes() == data, f"Reproducibility mismatch: {relative}")
        else:
            store.write(path, data)

    for year in store.YEARS:
        year_ref = original["years"][str(year)]
        data = {code: derive(read_territory(base, original, year, code)) for code in store.GEOS}
        manifest["summary"]["geographic_reconciliations"] += reconcile(year, data)
        entry = {"data_status": year_ref["data_status"], "files": {}}
        for code, profile in data.items():
            base_sha = year_ref["files"][code]["raw_sha256"]
            payload = {"schema_version": 1, "version": VERSION, "year": year, "code": code,
                       "data_status": year_ref["data_status"], "base_raw_sha256": base_sha,
                       "profile": profile}
            packed, meta = store.encode(payload)
            require(store.decode(json.loads(packed), meta) == payload, "Supplement roundtrip")
            relative = f"{year}/{code}.json"
            meta.update(path=relative, stored_bytes=len(packed), base_raw_sha256=base_sha)
            emit(relative, packed)
            expected.add(relative)
            entry["files"][code] = meta
            manifest["summary"]["shards"] += 1
            manifest["summary"]["stored_bytes"] += len(packed)
            ranked = {r["code"] for r in profile["top"]}
            missing.update(n for cid, n in profile["counts"].items()
                           if cid not in ranked and n not in limits)
        manifest["years"][str(year)] = entry
        print(f"{year}: {len(data)} envelopes, 6 reconciliações", flush=True)
    require(len(missing) == 924, "Unexpected supplementary count coverage")
    lookup = {"schema_version": 1, "version": VERSION,
              "base_manifest_sha256": V1_MANIFEST_SHA256,
              "base_count_limits_sha256": V1_LIMITS_SHA256,
              "count_limits": [[n, *poisson_limits(n)] for n in sorted(missing)]}
    raw = store.canonical(lookup)
    emit("poisson_counts.json", raw)
    manifest["count_limits"] = {"path": "poisson_counts.json", "sha256": store.sha(raw),
                                "count": len(missing), "base_sha256": V1_LIMITS_SHA256}
    manifest["summary"]["lookup_bytes"] = len(raw)
    manifest_bytes = store.canonical(manifest)
    emit("manifest.json", manifest_bytes)
    require({x.relative_to(output).as_posix() for x in output.rglob("*.json")} == expected,
            "Unexpected or missing supplement files")
    print(json.dumps({**manifest["summary"], "manifest_sha256": store.sha(manifest_bytes),
                      "lookup_sha256": store.sha(raw), "lookup_count": len(missing),
                      "manifest_bytes": len(manifest_bytes)}, sort_keys=True), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    build(args.root, args.output, args.verify)
