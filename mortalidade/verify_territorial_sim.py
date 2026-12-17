"""Verify locally generated SIM territorial aggregates against the published audit."""
from pathlib import Path
import argparse
import hashlib
import json

from territorial_sim import validate_internal, validate_national, read_baseline, check


def build_report(output_dir, baseline_dir):
    annual = []
    for year in range(2010,2026):
        data_file = output_dir/f'sim_uf_{year}.json'
        result = json.loads(data_file.read_text(encoding='utf-8'))
        validate_internal(result)
        summary = validate_national(result,read_baseline(baseline_dir/f'{year}.js'))
        recorded = json.loads((output_dir/f'sim_uf_audit_{year}.json').read_text(encoding='utf-8'))
        check(summary,recorded,f'{year} saved summary')
        with data_file.open('rb') as f:
            summary['aggregate_sha256'] = hashlib.file_digest(f,'sha256').hexdigest()
        annual.append(summary)
    totals = {
        'years':len(annual), 'state_years':len(annual)*27,
        'national_profiles_checked':sum(x['national_profiles_checked'] for x in annual),
        'eligible_deaths':sum(x['source_audit']['eligible'] for x in annual),
        'outside_or_unknown_residence':sum(x['source_audit'].get('outside_or_unknown',0) for x in annual),
        **{k:sum(x[k] for x in annual) for k in (
            'unknown_age','unknown_infant_subperiod','infant','neonatal',
            'legacy_child_death_date_validity_diff','legacy_child_birth_date_validity_diff'
        )}
    }
    return {
        'schema_version':1,
        'national_reference_commit':'b734c3f1acc38a5261fd01f3947ab73308bd169f',
        'source_url_pattern':'https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_{year}_csv.zip',
        'totals':totals,'annual':annual
    }


def main():
    here = Path(__file__).parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--baseline-dir',type=Path,default=here/'dados')
    parser.add_argument('--reference',type=Path,default=here/'territorial_sim_audit.json')
    args = parser.parse_args()
    report = build_report(args.output_dir,args.baseline_dir)
    expected = json.loads(args.reference.read_text(encoding='utf-8'))
    check(report,expected,'territorial SIM audit and aggregate hashes')
    print(f"Verified {report['totals']['years']} years, {report['totals']['state_years']} UF-years and {report['totals']['eligible_deaths']:,} deaths against the audit manifest.")


if __name__ == '__main__':
    main()
