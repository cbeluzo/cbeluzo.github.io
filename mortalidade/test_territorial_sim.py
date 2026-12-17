"""Regression tests for residence attribution and SIM age/infant boundaries."""
import json
import unittest

from territorial_sim import (
    FIELDS, UFS, age_group, age_value, count_records, infant_periods,
    normalize_age, validate_internal
)


def row(age, cause='P369', residence='355030', death='01012022', birth='31122021',
        sex='1', tipo='2'):
    return [tipo, death, birth, age, cause, sex, residence]


class TerritorialSIM(unittest.TestCase):
    def test_age_boundaries(self):
        for code, expected in [('000',0),('059',0),('060',None),('123',0),
                               ('124',None),('229',0),('230',None),('311',0),
                               ('312',None),('400',0),('404',4),('405',5),
                               ('499',99),('500',100),('520',120),('999',None)]:
            with self.subTest(code=code):
                self.assertEqual(age_value(code),expected)
        self.assertEqual(normalize_age('5',2022),'005')
        self.assertEqual(normalize_age('5',2025),'5')
        self.assertEqual(age_group(120),'100')
        self.assertEqual(age_group(None),'-1')
        self.assertEqual(infant_periods('206',None,None)[0],('infantil','neonatal','precoce'))
        self.assertEqual(infant_periods('207',None,None)[0],('infantil','neonatal','tardia'))
        self.assertEqual(infant_periods('227',None,None)[0],('infantil','neonatal','tardia'))
        self.assertEqual(infant_periods('228',None,None)[0],('infantil','pos'))

    def test_residence_and_subperiods(self):
        rows = [
            row('201'), row('207'), row('227'), row('228'), row('301'),
            row('300',birth='25122021'), # recovered exact age seven days
            row('400',birth=''),         # infant, missing subperiod
            row('5',death='1012022'),    # edition-specific leading zero
            row('465','I219','330455',birth='01011957',sex='2'),
            row('999','R99','330455',birth='01011960'),
            row('520','',birth='01011902',sex='2'),
            row('405','INVALID','35x'), # retain known UF, flag residence format
            row('400',residence=''), row('400',residence='990000'),
            row('400',tipo='1'), row('400',death='01012021'), ['2']
        ]
        r = count_records(rows,list(FIELDS),2022)
        validate_internal(r)
        self.assertEqual(set(r['states']),set(UFS))
        self.assertEqual(r['source_audit']['source_rows'],17)
        self.assertEqual(r['source_audit']['records'],16)
        self.assertEqual(r['source_audit']['eligible'],12)
        self.assertEqual(r['source_audit']['ragged_row'],1)
        self.assertEqual(r['source_audit']['outside_or_unknown'],2)
        self.assertEqual(r['source_audit']['residence_blank'],1)
        self.assertEqual(r['source_audit']['residence_invalid_or_outside'],1)
        sp,rj = r['states']['35'],r['states']['33']
        self.assertEqual(sp['totals']['eligible'],10)
        self.assertEqual(rj['totals']['eligible'],2)
        self.assertEqual(sp['children']['infantil']['P36'],8)
        self.assertEqual(sp['children']['precoce']['P36'],2)
        self.assertEqual(sp['children']['tardia']['P36'],3)
        self.assertEqual(sp['children']['pos']['P36'],2)
        self.assertEqual(sp['children']['infantil_sem_subperiodo']['P36'],1)
        self.assertEqual(sp['subperiod_audit']['zero_month_age'],2)
        self.assertEqual(sp['subperiod_audit']['recovered_subperiod'],1)
        self.assertEqual(sp['subperiod_audit']['unassigned_subperiod'],1)
        self.assertEqual(sp['totals']['age_zeropad'],1)
        self.assertEqual(sp['totals']['death_date_zeropad'],1)
        self.assertEqual(sp['totals']['residence_format_flag'],1)
        self.assertEqual(sp['groups']['100']['SEM'],1)
        self.assertEqual(sp['groups']['5']['INV'],1)
        self.assertEqual(rj['groups']['-1']['R99'],1)
        self.assertEqual(rj['recovered']['60']['R99'],1)
        self.assertEqual(rj['sex']['65']['2'],1)
        self.assertEqual(r['states']['11']['totals']['eligible'],0)

    def test_unknown_age_not_imputed_into_primary_groups(self):
        r = count_records([row('999',birth='31122021')],list(FIELDS),2022)
        validate_internal(r)
        sp = r['states']['35']
        self.assertEqual(sp['groups']['-1']['P36'],1)
        self.assertEqual(sp['alt']['0']['P36'],1)
        self.assertFalse(sp['children'])
        self.assertEqual(sp['recovered']['0']['P36'],1)

    def test_legacy_neonatal_date_rule_is_explicit(self):
        # Synthetic seven-character DTNASC: the old neonatal parser accepts
        # it as a calendar date, unlike the eight-digit general parser.
        r = count_records([row('201',death='01012014',birth='3112213')],list(FIELDS),2014)
        sp = r['states']['35']
        self.assertEqual(sp['quality']['0']['invalid_or_missing_birthdate'],1)
        self.assertEqual(sp['child_quality']['infantil']['invalid_or_missing_birthdate'],0)
        self.assertEqual(sp['subperiod_audit']['legacy_birth_date_validity_diff'],1)
        self.assertEqual(sp['children']['precoce']['P36'],1)
        validate_internal(json.loads(json.dumps(r)))

    def test_inconsistent_state_totals_fail(self):
        r = count_records([row('201')],list(FIELDS),2022)
        r['states']['35']['groups']['0']['P36'] += 1
        with self.assertRaises(ValueError):
            validate_internal(r)


if __name__ == '__main__':
    unittest.main()
