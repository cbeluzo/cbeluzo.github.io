import unittest
from pathlib import Path
import rd0401_revision_2025 as r
import rd0401_series as p
class RevisionTests(unittest.TestCase):
    def test_signed_delta(self):
        self.assertEqual(r.diffmap({'I21':2,'J10':4},{'I21':3,'A00':1}),{'A00':1,'I21':1,'J10':-4})
        self.assertEqual(r.pair(None,None),{'old':None,'new':None,'delta':None})
    def test_no_implicit_historical_bypass(self):
        for reader in (p.parse_sim,p.parse_births):
            with self.assertRaises(ValueError):reader(Path('absent'),None,2024,revised=True)
            with self.assertRaises(ValueError):reader(Path('absent'),None,2025)
            with self.assertRaises(ValueError):reader(Path('absent'),{},2025,revised=True)
    def test_revision_source_scope(self):
        self.assertEqual(set(r.SOURCE_REV),set(r.OLD))
        self.assertEqual({n for n in r.OLD if r.OLD[n]!=r.SOURCE_REV[n]},{'SIM_2025.zip','SINASC_2025.zip'})
if __name__=='__main__':unittest.main()
