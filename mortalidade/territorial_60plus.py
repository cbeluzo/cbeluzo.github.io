"""OM-CR-008 prototype: derive the 60+ profile from verified territorial-v1.

This module neither modifies the frozen v1 envelopes nor changes the portal.
Run with the original manifest and all 528 shards for the release audit.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path

import build_territorial_store as store
import territorial_indicators as method

HERE = Path(__file__).parent
V1_MANIFEST_SHA256 = "d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28"
V1_LIMITS_SHA256 = "b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5"
SUBGROUPS = tuple(str(n) for n in range(60, 101, 5))
DENOMINATOR_GROUPS = SUBGROUPS[:6]
DATE_FIELDS = ("date_based_age_total", "date_recoverable_unknown_age")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sum_maps(profiles, field):
    out = Counter()
    for p in profiles:
        out.update(p[field])
    return dict(+out)


def sum_date(profiles, field):
    values = [p["sensitivity"][field] for p in profiles]
    require(all(type(n) is int and n >= 0 for n in values), f"Missing {field}")
    return sum(values)


def derive(territory):
    """Recompute the original profile contract for the overlapping 60+ group.

    The alternative-date scenario in v1 publishes only profile-level totals.
    Their disjoint union is sufficient for the same scenario (not for
    cause-specific alternative-date counts, which v1 never publishes).
    """
    indexed = method.get_profiles(territory)
    require(tuple(indexed) == method.PROFILE_IDS, "Unexpected source profile IDs")
    groups = [indexed[g] for g in SUBGROUPS]
    older = territory["older90plus"]
    unknown = Counter(territory["audit"]["unknown_age_by_cause"])
    require(sum(unknown.values()) == territory["audit"]["unknown_age"], "Unknown-age pool mismatch")
    for p in groups + [older]:
        method.verify_profile(p, "source " + p["id"], unknown)
    require(older["id"] == "90+", "Missing aggregate 90+")
    for field in ("counts", "sex", "record_quality"):
        require(sum_maps(groups[-3:], field) == dict(+Counter(older[field])),
                "90+ " + field + " mismatch")
    for field in DATE_FIELDS:
        require(sum_date(groups[-3:], field) == older["sensitivity"][field],
                "90+ " + field + " mismatch")
    require(all(p["denominator"] is None for p in groups[-3:]),
            "Unexpected separate denominator for 90-94, 95-99 or 100+")
    denominators = [indexed[g]["denominator"] for g in DENOMINATOR_GROUPS] + [older["denominator"]]
    require(all(type(n) is int and n > 0 for n in denominators),
            "Missing or invalid 60+ exposure component; do not estimate")
    counts = sum_maps(groups, "counts")
    sex = sum_maps(groups, "sex")
    # profile() uses the sums of alternate and recovered dictionaries only.
    # These labeled aggregate totals deliberately do not assert CID counts.
    alternative = {"profile_total": sum_date(groups, DATE_FIELDS[0])}
    recovered = {"profile_total": sum_date(groups, DATE_FIELDS[1])}
    result = method.profile("60+", counts, sum(denominators), "per_1000_population",
                            {"1": sex.get("male", 0), "2": sex.get("female", 0),
                             "9": sex.get("unknown", 0)},
                            sum_maps(groups, "record_quality"), unknown,
                            alternative, recovered)
    method.verify_profile(result, "derived 60+", unknown)
    require(result["total"] == sum(p["total"] for p in groups), "60+ deaths mismatch")
    require(result["total"] + territory["audit"]["unknown_age"] <= territory["deaths"],
            "60+ exceeds eligible deaths")
    require(result["denominator"] <= territory["population"], "60+ exposure exceeds population")
    require(sum_date(groups, DATE_FIELDS[1]) <= territory["audit"]["unknown_age"],
            "Recovered age exceeds unknown age")
    require(sum_date(groups, DATE_FIELDS[0]) <= territory["deaths"], "Date-based age total exceeds deaths")
    return result


def load_manifest(root):
    raw = (root / "manifest.json").read_bytes()
    require(hashlib.sha256(raw).hexdigest() == V1_MANIFEST_SHA256,
            "Manifest differs from the frozen territorial-v1 reference")
    data = json.loads(raw)
    require(data["schema_version"] == 1 and data["version"] == "territorial-v1", "Unexpected manifest")
    require(set(data["years"]) == set(map(str, store.YEARS)), "Year coverage mismatch")
    for year in data["years"].values():
        require(set(year["files"]) == set(store.GEOS), "Territory coverage mismatch")
    return data


def read_territory(root, manifest, year, code):
    annotated = manifest["years"][str(year)]
    meta = annotated["files"][code]
    require(meta["path"] == f"{year}/{code}.json", "Unexpected shard path")
    raw = (root / meta["path"]).read_bytes()
    require(len(raw) == meta["stored_bytes"], "Stored size mismatch")
    payload = store.decode(json.loads(raw), meta)
    require(payload["schema_version"] == 1 and payload["year"] == year and payload["code"] == code,
            "Shard identity mismatch")
    for key in ("source_hashes", "data_status", "population_reference_date"):
        require(payload[key] == annotated[key], key + " mismatch")
    require(payload["territory"]["metadata"] == manifest["territories"][code], "Territory identity mismatch")
    return payload["territory"]


def reconcile(year, derived):
    """Compare each aggregate against the same-year sum of disjoint UFs."""
    for code in ("0", "1", "2", "3", "4", "5"):
        members = [derived[uf] for uf in method.UFS if code == "0" or uf.startswith(code)]
        parent = derived[code]
        for field in ("total", "denominator"):
            require(parent[field] == sum(p[field] for p in members), f"{year}/{code}: {field} UF sum")
        for field in ("counts", "sex", "record_quality"):
            require(dict(+Counter(parent[field])) == sum_maps(members, field),
                    f"{year}/{code}: {field} UF sum")
        for field in DATE_FIELDS + ("possible_unassigned_age_or_infant_subperiod",):
            require(parent["sensitivity"][field] == sum_date(members, field),
                    f"{year}/{code}: {field} UF sum")
    return 6


def read_count_limits(path):
    raw = path.read_bytes()
    require(hashlib.sha256(raw).hexdigest() == V1_LIMITS_SHA256, "Unexpected Garwood lookup hash")
    data = json.loads(raw)
    require(data["schema_version"] == 1 and data["territorial_manifest_sha256"] == V1_MANIFEST_SHA256,
            "Garwood lookup manifest mismatch")
    lookup = {row[0] for row in data["count_limits"]}
    require(len(lookup) == 4717 and 0 in lookup, "Garwood lookup count mismatch")
    return lookup


def measure_extension(profile, year, code, base_raw_hash, lookup):
    """Measure a trial supplemental envelope without writing or publishing it."""
    trial = {"schema_version": 1, "version": "60plus-r1-prototype",
             "year": year, "code": code, "base_raw_sha256": base_raw_hash,
             "profile": profile}
    encoded, meta = store.encode(trial)
    require(store.decode(json.loads(encoded), meta) == trial, "Trial supplement roundtrip")
    top = {row["code"] for row in profile["top"]}
    missing = {n for cid, n in profile["counts"].items() if cid not in top and n not in lookup}
    return len(encoded), missing


def audit(root, lookup_path=None):
    manifest = load_manifest(root)
    shards = comparisons = supplement_bytes = 0
    missing_limits = set()
    lookup = read_count_limits(lookup_path) if lookup_path is not None else None
    for year in store.YEARS:
        results = {code: derive(read_territory(root, manifest, year, code)) for code in store.GEOS}
        comparisons += reconcile(year, results)
        if lookup is not None:
            for code, p in results.items():
                size, missing = measure_extension(p, year, code, manifest["years"][str(year)]["files"][code]["raw_sha256"], lookup)
                supplement_bytes += size
                missing_limits.update(missing)
        shards += len(results)
        print(f"{year}: {len(results)} profiles verified, 6 geographic reconciliations", flush=True)
    report = {"manifest_sha256": V1_MANIFEST_SHA256, "shards": shards,
              "geographic_reconciliations": comparisons}
    if lookup is not None:
        report.update(trial_supplement_stored_bytes=supplement_bytes,
                      additional_garwood_count_values=len(missing_limits),
                      lookup_base_count_values=len(lookup))
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=HERE / "dados" / "territorial" / "v1")
    parser.add_argument("--measure-extension", action="store_true", help="Measure trial envelope size and missing comparison Garwood limits")
    parser.add_argument("--year", type=int, choices=store.YEARS)
    parser.add_argument("--territory", choices=store.GEOS)
    args = parser.parse_args()
    if (args.year is None) != (args.territory is None):
        parser.error("--year and --territory must be supplied together")
    if args.year is None:
        lookup_path = args.root.parent / "comparison_v1" / "poisson_counts.json" if args.measure_extension else None
        print(json.dumps(audit(args.root, lookup_path), sort_keys=True))
    else:
        if args.measure_extension:
            parser.error("--measure-extension requires the complete edition")
        manifest = load_manifest(args.root)
        p = derive(read_territory(args.root, manifest, args.year, args.territory))
        print(json.dumps(p, ensure_ascii=False, sort_keys=True, allow_nan=False))


if __name__ == "__main__":
    main()
