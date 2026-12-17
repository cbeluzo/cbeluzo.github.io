"""Tests of IBGE table parsing, geography reconciliation and denominator policy."""
import copy
import unittest

from territorial_ibge import (
    AGE_LABELS, AGES, GEOGRAPHIES, REGIONS, SEXES, UFS, UNAVAILABLE, YEARS,
    parse_rows, validate_year, validate_national, verify_pairing
)

YEAR=2025
HEADER=('GRUPO ETÁRIO','SEXO','CÓD.','SIGLA','LOCAL',2024,YEAR)


def fixture_rows():
    rows=[('metadata',),HEADER]
    for code in GEOGRAPHIES:
        units=len(UFS) if code=='0' else sum(uf.startswith(code) for uf in UFS) if code in REGIONS else 1
        for sex in SEXES:
            multiplier=3 if sex=='Ambos' else 1 if sex=='Homens' else 2
            for i,age in enumerate(AGE_LABELS,1):
                rows.append((age,sex,int(code),'G'+code,'Geo '+code,units*multiplier*i+1,units*multiplier*i))
    return rows


def fixture_result():
    geos=parse_rows(fixture_rows(),years=(YEAR,))[YEAR]
    return {'schema_version':1,'source_revision':2024,'year':YEAR,'reference_date':f'{YEAR}-07-01',
            'sha256':'a'*64,'unavailable_age_groups':list(UNAVAILABLE),'geographies':geos}


class TerritorialIBGE(unittest.TestCase):
    def test_extract_by_year_and_geographic_hierarchy(self):
        r=fixture_result()
        validate_year(r)
        p=r['geographies']
        self.assertEqual(len(p),33)
        self.assertEqual(set(p['35']['population']['both']),set(AGES))
        self.assertEqual(p['35']['population']['both']['0'],3)
        self.assertEqual(p['0']['population']['both']['0'],81)
        self.assertEqual(p['3']['population']['both']['0'],12)
        self.assertEqual(p['35']['population']['both']['90+'],57)
        self.assertNotIn('90',p['35']['population']['both'])
        self.assertNotIn('95',p['35']['population']['both'])
        self.assertNotIn('100',p['35']['population']['both'])

    def test_coverage_and_input_errors(self):
        rows=fixture_rows()
        for invalid in (rows[:-1], rows+[rows[-1]], [rows[0],HEADER[:-1]+(2024,)]+rows[2:]):
            with self.subTest(length=len(invalid)):
                with self.assertRaises(ValueError):
                    parse_rows(invalid,years=(YEAR,))
        malformed=rows.copy()
        malformed[-1]=malformed[-1][:-1]+(None,)
        with self.assertRaises(ValueError):
            parse_rows(malformed,years=(YEAR,))

    def test_inconsistent_state_or_region_fails(self):
        r=fixture_result()
        r['geographies']['35']['population']['both']['0']+=1
        r['geographies']['35']['population']['male']['0']+=1
        r['geographies']['35']['total']['both']+=1
        r['geographies']['35']['total']['male']+=1
        with self.assertRaises(ValueError):
            validate_year(r)
        r=fixture_result()
        r['geographies']['3']['population']['female']['90+']+=1
        with self.assertRaises(ValueError):
            validate_year(r)

    def test_validate_national_existing_policy(self):
        r=fixture_result()
        p=r['geographies']['0']['population']['both']
        b={'year':YEAR,'hashes':{'ibge_2024_quinquenal.xlsx':'a'*64},
           'births':42,'population90':p['90+'],'profiles':[
               {'id':g,'denominator':p[g],'unit':'habitantes'} for g in AGES[1:-1]
           ]+[
               {'id':'0','denominator':42,'unit':'nascidos vivos'},
               *[{'id':g,'denominator':None,'unit':'habitantes'} for g in ('90','95','100')]
           ]}
        self.assertEqual(validate_national(r,b)['national_population_denominators_checked'],18)
        self.assertEqual(validate_national(r,b)['national_population_0_4'],p['0'])
        altered=copy.deepcopy(b)
        altered['population90']+=1
        with self.assertRaises(ValueError):
            validate_national(r,altered)
        altered=copy.deepcopy(b)
        next(profile for profile in altered['profiles'] if profile['id']=='90')['denominator']=p['90+']
        with self.assertRaises(ValueError):
            validate_national(r,altered)
        altered=copy.deepcopy(b)
        altered['hashes']['ibge_2024_quinquenal.xlsx']='b'*64
        with self.assertRaises(ValueError):
            validate_national(r,altered)

    def test_pairing(self):
        r={'annual':[{'year':y,'state_totals':{uf:1 for uf in UFS}} for y in YEARS]}
        verify_pairing(r,copy.deepcopy(r),'SIM')
        missing=copy.deepcopy(r)
        del missing['annual'][0]['state_totals']['11']
        with self.assertRaises(ValueError):
            verify_pairing(r,missing,'SIM')


if __name__=='__main__':
    unittest.main()
