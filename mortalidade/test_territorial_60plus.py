"""Independent regression checks of OM-CR-008 against a frozen v1 shard."""
import copy
from collections import Counter
import unittest

from scipy.stats import gamma
from territorial_60plus import HERE, load_manifest, read_territory, derive, measure_extension


class Age60PlusTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        root = HERE / "dados" / "territorial" / "v1"
        cls.source = read_territory(root, load_manifest(root), 2024, "35")

    def test_sp2024_reference(self):
        before = copy.deepcopy(self.source)
        profile = derive(self.source)
        self.assertEqual(self.source, before, "The 28 published profiles must remain unchanged")
        self.assertEqual(profile["id"], "60+")
        self.assertEqual(profile["total"], 261810)
        self.assertEqual(profile["denominator"], 7919357)
        self.assertAlmostEqual(profile["rate"], 33.059502179280464, places=10)
        self.assertEqual(profile["sex"], {"female": 133163, "male": 128633, "unknown": 14})
        self.assertEqual(profile["sensitivity"]["count_bounds"], [261810, 262162])
        self.assertEqual(profile["sensitivity"]["date_based_age_total"], 261810)
        self.assertEqual(profile["sensitivity"]["date_recoverable_unknown_age"], 0)
        self.assertEqual(profile["cause_quality"]["unclear_cause"], 8401)
        self.assertEqual([(r["code"], r["count"]) for r in profile["top"][:3]],
                         [("J18", 19343), ("I21", 19225), ("J44", 10150)])
        n, den = profile["total"], profile["denominator"]
        lo, hi = 1000*gamma.ppf(.025, a=n)/den, 1000*gamma.ppf(.975, a=n+1)/den
        self.assertAlmostEqual(profile["ci95"][0], lo, places=10)
        self.assertAlmostEqual(profile["ci95"][1], hi, places=10)

    def test_disjoint_deaths_and_denominators(self):
        p = derive(self.source)
        groups = {x["id"]: x for x in self.source["profiles"]}
        raw = Counter(self.source["older90plus"]["counts"])
        for age in range(60, 90, 5):
            raw.update(groups[str(age)]["counts"])
        self.assertEqual(p["counts"], raw)
        expected = self.source["older90plus"]["denominator"] + sum(
            groups[str(age)]["denominator"] for age in range(60, 90, 5))
        self.assertEqual(p["denominator"], expected)
        self.assertEqual(p["sensitivity"]["possible_unassigned_age_or_infant_subperiod"],
                         self.source["audit"]["unknown_age"])
        self.assertEqual(sum(p["counts"].values()), sum(p["sex"].values()))
        for r in p["top"]:
            self.assertAlmostEqual(r["share_percent"], 100*r["count"]/p["total"])
            self.assertAlmostEqual(r["rate"], 1000*r["count"]/p["denominator"])

    def test_trial_extension_does_not_change_profile(self):
        p = derive(self.source)
        before = copy.deepcopy(p)
        lookup = set(p["counts"].values()) - {3919}
        size, missing = measure_extension(p, 2024, "35", "a"*64, lookup)
        self.assertEqual(missing, {3919})
        self.assertGreater(size, 0)
        self.assertEqual(p, before)

    def test_invalid_source_denominator_rejected(self):
        territory = copy.deepcopy(self.source)
        next(p for p in territory["profiles"] if p["id"] == "60")["denominator"] = None
        with self.assertRaises(ValueError):
            derive(territory)

    def test_inconsistent_unknown_age_rejected(self):
        territory = copy.deepcopy(self.source)
        territory["audit"]["unknown_age"] += 1
        with self.assertRaises(ValueError):
            derive(territory)

    def test_inconsistent_90plus_rejected(self):
        territory = copy.deepcopy(self.source)
        territory["older90plus"]["total"] += 1
        with self.assertRaises(ValueError):
            derive(territory)


if __name__ == "__main__":
    unittest.main()
