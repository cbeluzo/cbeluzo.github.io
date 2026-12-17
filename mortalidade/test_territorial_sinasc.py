"""Tests of SINASC residence, historical delimiters and denominator eligibility."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import zipfile

from territorial_sinasc import (
    UFS, aggregate, count_records, digest, identify_header,
    normalize_date, validate_internal, validate_national, verify_sim_pairing
)


def row(residence='355030',birth='01012022',occurrence='330455'):
    return [occurrence,residence,birth]


HEADER = ('CODMUNNASC','CODMUNRES','DTNASC')


class TerritorialSINASC(unittest.TestCase):
    def test_historical_delimiters_and_order(self):
        self.assertEqual(identify_header(' "ignored", CODMUNRES ,DTNASC\n')[0],',')
        self.assertEqual(identify_header('DTNASC;CODMUNRES;CODMUNNASC\n')[0],';')
        with self.assertRaises(ValueError):
            identify_header('DTNASC;CODMUNNASC\n')

    def test_residence_and_quality(self):
        r = count_records([
            row(), row('330455','1012022','355030'),
            row('355030','32122022'), row('35x'),
            row(''), row('990000'), row(birth='01012021'),
            row(birth=''), ['355030'],
            row('355030',' 1012022')
        ],HEADER,2022)
        validate_internal(r)
        validate_internal(json.loads(json.dumps(r)))
        self.assertEqual(set(r['states']),set(UFS))
        a=r['source_audit']
        self.assertEqual(a['total'],10)
        self.assertEqual(a['eligible'],5)
        self.assertEqual(a['ragged_row'],1)
        self.assertEqual(a['other_year'],2)
        self.assertEqual(a['blank_birth_date'],1)
        self.assertEqual(a['outside_or_unknown'],2)
        self.assertEqual(a['residence_blank'],1)
        self.assertEqual(a['residence_invalid_or_outside'],1)
        self.assertEqual(a['invalid_date'],1)
        self.assertEqual(a['strict_invalid_date'],2)
        self.assertEqual(a['legacy_date_validity_diff'],1)
        self.assertEqual(a['date_zeropad'],1)
        self.assertEqual(a['residence_format_flag'],1)
        self.assertEqual(r['states']['35']['eligible'],4)
        self.assertEqual(r['states']['33']['eligible'],1)
        self.assertEqual(r['states']['11']['eligible'],0)

    def test_edition_specific_date_normalization(self):
        self.assertEqual(normalize_date('1012022',2022),'01012022')
        self.assertEqual(normalize_date('1012025',2025),'1012025')

    def test_corrupt_totals_rejected(self):
        r=count_records([row()],HEADER,2022)
        r['states']['35']['eligible']+=1
        with self.assertRaises(ValueError):
            validate_internal(r)

    def test_sim_pairing(self):
        def report():
            return {'annual':[{'year':y,'state_totals':{uf:1 for uf in UFS}} for y in range(2010,2026)]}
        births,deaths = report(),report()
        verify_sim_pairing(births,deaths)
        births['annual'][0]['state_totals']['11'] = 0
        with self.assertRaises(ValueError):
            verify_sim_pairing(births,deaths)
        births['annual'][0]['state_totals']['11'] = 1
        del deaths['annual'][0]['state_totals']['11']
        with self.assertRaises(ValueError):
            verify_sim_pairing(births,deaths)

    def test_archive_and_national_hash_gate(self):
        with TemporaryDirectory() as directory:
            path=Path(directory)
            archive=path/'SINASC_2022.zip'
            with zipfile.ZipFile(archive,'w') as z:
                z.writestr('births.csv','CODMUNNASC;DTNASC;CODMUNRES\n330455;01012022;355030\n')
            baseline={'year':2022,'births':1,'birthAudit':{'total':1,'eligible':1},
                      'hashes':{'SINASC_2022.zip':digest(archive)}}
            b=path/'2022.js'
            b.write_text('window.MORTALIDADE_DATA[2022]='+json.dumps(baseline)+';\n')
            result,summary=aggregate(archive,2022,b)
            self.assertEqual(summary['state_totals']['35'],1)
            self.assertEqual(summary['state_totals']['33'],0)
            self.assertEqual(summary['validation'],'passed')
            baseline['births']=2
            with self.assertRaises(ValueError):
                validate_national(result,baseline)
            baseline['hashes']['SINASC_2022.zip']='0'*64
            b.write_text('window.MORTALIDADE_DATA[2022]='+json.dumps(baseline)+';\n')
            with self.assertRaises(ValueError):
                aggregate(archive,2022,b)


if __name__=='__main__':
    unittest.main()
