"""Statistical and methodological regression tests for territorial indicators."""
from collections import Counter
import copy
import math
import unittest

import territorial_sim as sim
import territorial_ibge as ibge
from territorial_indicators import (
    AGE_IDS, PROFILE_IDS, cause_top, estimate, merge_state, poisson_limits,
    profile, rate, territory, validate_year, verify_profile
)


def row(age,cause='I219',uf='35',birth='01012000'):
    return ['2','01012025',birth,age,cause,'1',uf+'0000']


def synthetic_result():
    """Simple, exact denominators with 33 geographies and disjoint state records."""
    rows=[row('401','P369'),row('201','P369',birth='31122024'),
          row('490'),row('499'),row('500'),row('999','R99'),
          row('465','I219','33','01011960')]
    result=sim.count_records(rows,list(sim.FIELDS),2025)
    territories={}
    for code in ibge.GEOGRAPHIES:
        ufs=ibge.UFS if code=='0' else tuple(x for x in ibge.UFS if x.startswith(code)) if code in ibge.REGIONS else (code,)
        n=len(ufs)
        geo={'metadata':{'code':code},'population':{'both':{age:1000*n for age in ibge.AGES}},
             'total':{'both':19*1000*n}}
        territories[code]=territory(code,merge_state(result['states'],ufs),100*n,geo)
    return {'schema_version':1,'year':2025,'data_status':'preliminary','population_reference_date':'2025-07-01','territories':territories}


class TerritorialIndicators(unittest.TestCase):
    def test_poisson_exact_and_zero(self):
        lower,upper=poisson_limits(0)
        self.assertEqual(lower,0)
        self.assertAlmostEqual(upper,-math.log(.025),12)
        self.assertEqual(estimate(0,1000)['precision_flag'],'zero_count')
        self.assertEqual(estimate(0,1000)['rate'],0)
        self.assertAlmostEqual(estimate(10,1000)['ci95'][0],4.7953887,6)
        self.assertAlmostEqual(estimate(10,1000)['ci95'][1],18.390356,6)
        self.assertEqual(estimate(19,1000)['precision_flag'],'small_count')
        self.assertEqual(estimate(20,1000)['precision_flag'],'none')
        self.assertIsNone(estimate(2,None)['ci95'])
        self.assertIsNone(estimate(2,None)['rate'])
        with self.assertRaises(ValueError):
            rate(1,0)

    def test_cause_sensitivity_and_ranking(self):
        c=Counter({'I21':4,'R99':2,'SEM':1,'INV':1})
        u=Counter({'I21':1,'J18':2})
        p=profile('5',c,1000,'per_1000_population',{'1':8},{},u)
        verify_profile(p,'synthetic',u)
        self.assertEqual(p['top'][0]['code'],'I21')
        self.assertEqual([x['code'] for x in p['top']],['I21','R99','INV','SEM'])
        self.assertEqual(p['sensitivity']['count_bounds'],[8,11])
        self.assertEqual(p['sensitivity']['rate_bounds'],[8,11])
        self.assertEqual(p['cause_quality']['unclear_cause'],4)
        first=p['top'][0]
        self.assertEqual(first['age_uncertainty_share_bounds'][0],40)
        self.assertAlmostEqual(first['age_uncertainty_share_bounds'][1],100*5/9)
        self.assertEqual(first['age_uncertainty_rate_bounds'],[4,5])
        self.assertEqual(first['unclear_cause_proportional_scenario']['count'],8)
        self.assertEqual(first['unclear_cause_rate_bounds'],[4,8])
        self.assertIsNone(p['top'][1]['unclear_cause_proportional_scenario'])
        p['top'][0]['age_uncertainty_share_bounds'][0]=1
        with self.assertRaises(ValueError):
            verify_profile(p,'corrupt sensitivity',u)

    def test_geographic_estimates_and_denominator_policy(self):
        r=synthetic_result()
        validate_year(r)
        t=r['territories']['35']
        ps={p['id']:p for p in t['profiles']}
        self.assertEqual(tuple(ps),PROFILE_IDS)
        self.assertEqual(ps['0']['total'],2)
        self.assertEqual(ps['0']['denominator'],1000)
        self.assertEqual(ps['0']['rate'],2)
        self.assertEqual(ps['0']['legacy_0_4_ratio_per_1000_births'],20)
        self.assertEqual(ps['infantil']['denominator'],100)
        self.assertEqual(ps['infantil']['rate'],10)
        self.assertEqual(ps['neonatal']['rate'],10)
        for g in ('90','95','100'):
            self.assertIsNone(ps[g]['denominator'])
            self.assertIsNone(ps[g]['rate'])
            self.assertIsNone(ps[g]['ci95'])
        self.assertEqual(t['older90plus']['total'],3)
        self.assertEqual(t['older90plus']['denominator'],1000)
        self.assertEqual(t['older90plus']['rate'],3)
        self.assertEqual(t['audit']['unknown_age'],1)
        self.assertEqual(t['overall']['total'],6)
        self.assertEqual(r['territories']['3']['deaths'],7)
        self.assertAlmostEqual(r['territories']['3']['overall']['rate'],1000*7/(4*19000))
        self.assertEqual(ps['infantil']['sensitivity']['possible_unassigned_age_or_infant_subperiod'],1)
        self.assertEqual(ps['neonatal']['sensitivity']['possible_unassigned_age_or_infant_subperiod'],1)

    def test_inconsistent_national_or_uf_rejected(self):
        r=synthetic_result()
        r['territories']['0']['profiles'][0]['rate']+=1
        with self.assertRaises(ValueError):
            validate_year(r)
        r=synthetic_result()
        r['territories']['35']['profiles'][0]['counts']['P36']+=1
        with self.assertRaises(ValueError):
            validate_year(r)


if __name__=='__main__':
    unittest.main()
