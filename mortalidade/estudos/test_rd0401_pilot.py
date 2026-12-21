"""Small synthetic fixtures only; real pilot requires authentic sources."""
from collections import Counter
from pathlib import Path
import hashlib
import tempfile
import unittest
import rd0401_pilot as p
import rd0401_sources as sources

class TestPilot(unittest.TestCase):
    def test_sim_original_margins_and_exclusions(self):
        # 2014/other year, fetal, foreign and malformed rows are excluded.
        fields=list(p.sim.FIELDS)
        def rec(kind='2',date='01012024',birth='31122023',age='201',cause='P07.1',sx='1',uf='350000'):
            return [kind,date,birth,age,cause,sx,uf]
        rows=[rec(),rec(age='460',cause='I219',sx='2'),rec(age='999',cause='',sx='0'),
              rec(age='400',birth='',cause='?',sx='9'),rec(age='495',cause='I21',sx=''),
              rec(age='501',cause='I21',sx='2'),rec(date='01012023'),rec(kind='1'),rec(uf='990000'),['x']]
        cube={uf:Counter() for uf in p.sim.UFS}; raw={uf:Counter() for uf in p.sim.UFS}
        result=p.sim.count_records(p.observe_sim(rows,fields,2024,cube,raw),fields,2024)
        p.sim.validate_internal(result)
        st=result['states']['35']; self.assertEqual(st['totals']['eligible'],6)
        self.assertEqual(raw['35'],Counter({'2':2,'1':1,'0':1,'9':1,'':1}))
        c=cube['35'];self.assertEqual(c[('precoce','male','P07')],1);self.assertEqual(c[('60','female','I21')],1)
        self.assertEqual(c[('-1','unknown','SEM')],1);self.assertEqual(c[('infantil_sem_subperiodo','unknown','INV')],1)
        self.assertEqual(p.by_profile(c,'all')['female']['I21'],2);self.assertEqual(p.by_profile(c,'90+')['unknown']['I21'],1)
        self.assertEqual(p.by_profile(c,'60+')['female']['I21'],2)
        self.assertEqual(sum(p.by_profile(c,'all')['unknown'].values()),3)
        for g in p.AGES+('-1',)+p.CHILDREN:
            f,sf=('children','child_sex') if g in p.CHILDREN else ('groups','sex')
            observed=p.by_profile(c,g)
            self.assertEqual(p.sum_counter(observed.values()),Counter(st[f].get(g,{})))
            src=st[sf].get(g,{})
            self.assertEqual(sum(observed['male'].values()),src.get('1',0))
            self.assertEqual(sum(observed['female'].values()),src.get('2',0))
    def test_births(self):
        header=['DTNASC','CODMUNRES','SEXO']
        rows=[['01012024','350000','1'],['01012024','350000','2'],['01012024','350000','0'],['01012024','350000','9'],
              ['01012024','350000',''],['01012024','350000','unexpected'],['01012024','990000','1'],['01012023','350000','1'],['x']]
        raw={uf:Counter() for uf in p.sinasc.UFS}
        original=p.sinasc.count_records(p.observe_births(rows,header,2024,raw),header,2024)
        p.sinasc.validate_internal(original)
        self.assertEqual(sum(raw['35'].values()),original['states']['35']['eligible'])
        self.assertEqual(p.aggregate_sexes(raw['35']),{'male':1,'female':1,'unknown':4})
        self.assertIn('other_nonstandard',raw['35'])
        self.assertNotIn('unexpected',raw['35'])
    def test_exposures(self):
        pop={'population':{s:{g:10 if s=='male' else 20 for g in p.ibge.AGES} for s in ('male','female')},
             'total':{'male':190,'female':380}}
        births={'male':55,'female':44,'unknown':1}
        self.assertEqual(p.exposure(pop,births,'all','male'),190)
        self.assertEqual(p.exposure(pop,births,'0','female'),20)
        self.assertEqual(p.exposure(pop,births,'infantil','male'),55)
        self.assertEqual(p.exposure(pop,births,'neonatal','female'),44)
        self.assertEqual(p.exposure(pop,births,'60+','female'),140)
        self.assertEqual(p.exposure(pop,births,'90+','male'),10)
        self.assertIsNone(p.exposure(pop,births,'90','male'))
        self.assertIsNone(p.exposure(pop,births,'all','unknown'))
        self.assertIsNone(p.exposure(pop,{'male':0},'neonatal','male'))
        self.assertIsNone(p.method.estimate(1,None)['ci95'])
        self.assertEqual(p.method.estimate(0,10)['rate'],0)
        self.assertGreater(p.method.estimate(0,10)['ci95'][1],0)
    def test_source_existing_file_hash_gate(self):
        with tempfile.TemporaryDirectory() as tmp:
            w=Path(tmp);f=w/'input.zip';f.write_bytes(b'example')
            source={'filename':f.name,'system':'SIM','url':'https://example.invalid/never-used','sha256':hashlib.sha256(b'example').hexdigest()}
            self.assertEqual(sources.acquire(source,w)['status'],'verified')
            source['sha256']='0'*64
            self.assertEqual(sources.acquire(source,w)['status'],'hash_mismatch')
            self.assertEqual(f.read_bytes(),b'example')
if __name__=='__main__': unittest.main()
