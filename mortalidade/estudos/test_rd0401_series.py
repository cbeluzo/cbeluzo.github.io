from collections import Counter
from pathlib import Path
import unittest
import rd0401_series as p
import rd0401_series_stats as st

class TestSeries(unittest.TestCase):
    def test_historical_sinasc_letter_domain(self):
        import rd0401_series as series
        self.assertEqual(series.birth_raw_code('M',2014),'M')
        self.assertEqual(series.birth_raw_code('F',2014),'F')
        self.assertEqual(series.birth_raw_code('I',2014),'I')
        self.assertEqual(series.birth_raw_code('M',2015),'other_nonstandard')
        self.assertEqual(series.aggregate_sexes({'M':9,'F':8,'I':1},birth=True),{'male':9,'female':8,'unknown':1})
        self.assertEqual(series.aggregate_sexes({'M':9,'F':8,'I':1}),{'male':0,'female':0,'unknown':18})

    def test_historical_padding_and_quality(self):
        h=list(p.sim.FIELDS)
        # 2020–23 normalizations must match the original ETL, not a new filter.
        row=['2','1012020','31122019','10','P07','1','350000']
        # IDADE '10' is padded to 010 (minutes) by legacy rule.
        rows=[row,['2','01012020','01011950','470','I21','2','350000'],
              ['2','01012020','','999','R99','0','350000']]
        cube={uf:Counter() for uf in p.sim.UFS};raw={uf:Counter() for uf in p.sim.UFS};aux={uf:Counter() for uf in p.sim.UFS}
        orig=p.sim.count_records(p.observe_sim(rows,h,2020,cube,raw,aux),h,2020)
        p.sim.validate_internal(orig)
        self.assertEqual(sum(p.by_profile(cube['35'],'all')['male'].values()),1)
        self.assertEqual(sum(p.by_profile(cube['35'],'neonatal')['male'].values()),1)
        self.assertEqual(aux['35']['quality','-1','unknown','invalid_or_missing_birthdate'],1)
        self.assertEqual(aux['35']['alt','70','female','total'],1)
        for g in ('0','70','-1','neonatal'):
            field='child_quality' if g in p.CHILDREN else 'quality'
            self.assertEqual(p.sum_counter(st.aux_for_group(aux['35'],'quality',g,s) for s in p.SEXS),orig['states']['35'][field].get(g,{}))
    def test_standardization_and_zero(self):
        std,sha=st.standard_reference(p.ROOT)
        self.assertEqual(len(sha),64)
        ages=[g for g,n in std['groups']]
        data={g:{s:Counter() for s in p.SEXS} for g in [*ages,'all','-1']}
        profiles={g:{'denominator':{'male':1000,'female':2000,'unknown':None}} for g in ages}
        profiles['all']={'denominator':{'male':19000,'female':38000,'unknown':None}}
        for g in ages:
            data[g]['male']['I21']=10
            data['all']['male']['I21']+=10
        data['-1']['male']['I21']=1;data['all']['male']['I21']+=1
        n,r=st.standardize(data,profiles,std,'male')
        self.assertEqual(n,3);self.assertAlmostEqual(r['total']['rate'],10)
        self.assertEqual(r['total']['count_unknown_age'],1)
        self.assertGreater(r['total']['sensitivity'][0],10)
        self.assertEqual(r['zero_control']['rate'],0);self.assertGreater(r['zero_control']['ci95'][1],0)
        _,r2=st.standardize(data,profiles,std,'female')
        self.assertEqual(r2['total']['rate'],0);self.assertGreater(r2['total']['ci95'][1],0)
if __name__=='__main__':unittest.main()
