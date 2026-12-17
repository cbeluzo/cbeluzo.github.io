"""Count live births by maternal residence UF, preserving the national v2.5 edition."""
from __future__ import annotations

import argparse
from collections import Counter
import csv
from datetime import date
import hashlib
import io
import json
from pathlib import Path
import zipfile

UFS = ('11','12','13','14','15','16','17','21','22','23','24','25','26','27',
       '28','29','31','32','33','35','41','42','43','50','51','52','53')
UF_SET = frozenset(UFS)
YEARS = range(2010,2026)
SOURCE_URL = 'https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_{year}_csv.zip'
REFERENCE_COMMIT = 'b734c3f1acc38a5261fd01f3947ab73308bd169f'
HERE = Path(__file__).parent


def check(actual, expected, context):
    if actual != expected:
        raise ValueError(f'{context}: {actual!r} != {expected!r}')


def digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def read_baseline(path):
    return json.loads(Path(path).read_text(encoding='utf-8').split(']=',1)[1].rstrip(';\n'))


def identify_header(line):
    for delimiter in (';', ','):
        fields = [k.strip().upper() for k in next(csv.reader([line],delimiter=delimiter))]
        if 'DTNASC' in fields and 'CODMUNRES' in fields:
            return delimiter, fields
    raise ValueError('Cabeçalho SINASC não reconhecido')


def normalize_date(raw, year):
    if 2020 <= year <= 2023 and len(raw) == 7 and raw.isdigit():
        return raw.zfill(8)
    return raw


def valid_legacy_date(raw):
    """The national neonatal ETL parses these three slices without a length check."""
    try:
        date(int(raw[4:]),int(raw[2:4]),int(raw[:2]))
        return True
    except ValueError:
        return False


def count_records(rows, header, year):
    """Apply the national birth filter and count by residence, never occurrence."""
    i, j = header.index('DTNASC'), header.index('CODMUNRES')
    states = {uf:Counter() for uf in UFS}
    audit = Counter()
    y = str(year)
    for row in rows:
        audit['total'] += 1
        if len(row) != len(header):
            audit['ragged_row'] += 1
            continue
        raw_date = row[i]
        if raw_date[-4:] != y:
            audit['other_year'] += 1
            if not raw_date.strip():
                audit['blank_birth_date'] += 1
            continue
        residence = row[j]
        uf = residence[:2]
        if uf not in UF_SET:
            audit['outside_or_unknown'] += 1
            audit['residence_blank' if not residence.strip() else 'residence_invalid_or_outside'] += 1
            continue
        counts = states[uf]
        counts['eligible'] += 1
        if len(residence) not in (6,7) or not residence.isdigit():
            counts['residence_format_flag'] += 1
        normalized = normalize_date(raw_date,year)
        if normalized != raw_date:
            counts['date_zeropad'] += 1
        valid = valid_legacy_date(normalized)
        strict_valid = valid and len(normalized)==8 and normalized.isdigit()
        if not valid:
            counts['invalid_date'] += 1
        if not strict_valid:
            counts['strict_invalid_date'] += 1
        if valid != strict_valid:
            counts['legacy_date_validity_diff'] += 1
    audit.update({key:sum(st.get(key,0) for st in states.values()) for key in (
        'eligible','invalid_date','strict_invalid_date','legacy_date_validity_diff',
        'date_zeropad','residence_format_flag'
    )})
    return {'year':year,'source_audit':audit,'states':states}


def validate_internal(result):
    states, a, y = result['states'],result['source_audit'],result['year']
    check(set(states),set(UFS),f'{y} UF coverage')
    check(a.get('total',0),sum(a.get(k,0) for k in ('eligible','ragged_row','other_year','outside_or_unknown')),f'{y} total rows')
    check(a.get('outside_or_unknown',0),a.get('residence_blank',0)+a.get('residence_invalid_or_outside',0),f'{y} excluded residence')
    check(a.get('blank_birth_date',0)<=a.get('other_year',0),True,f'{y} blank birth date subset')
    for key in ('eligible','invalid_date','strict_invalid_date','legacy_date_validity_diff','date_zeropad','residence_format_flag'):
        check(a.get(key,0),sum(st.get(key,0) for st in states.values()),f'{y} UF sum {key}')
    for uf, counts in states.items():
        total = counts.get('eligible',0)
        for key,value in counts.items():
            check(type(value) is int and 0<=value<=total,True,f'{y} UF {uf} {key} valid count')
        check(counts.get('strict_invalid_date',0),counts.get('invalid_date',0)+counts.get('legacy_date_validity_diff',0),f'{y} UF {uf} stricter date audit')


def validate_national(result,baseline):
    y = result['year']; a = result['source_audit']
    check(y,baseline['year'],'baseline year')
    check(result['sha256'],baseline['hashes'][f'SINASC_{y}.zip'],f'{y} edition SHA-256')
    check(a['eligible'],baseline['births'],f'{y} live births')
    for key in ('total','eligible','ragged_row','other_year','outside_or_unknown','invalid_date'):
        check(a.get(key,0),baseline['birthAudit'].get(key,0),f'{y} national audit {key}')
    return {
        'year':y,'sha256':result['sha256'],'delimiter':result['delimiter'],
        'data_status':'preliminary' if y==2025 else 'published',
        'source_audit':dict(a),
        'state_totals':{uf:st.get('eligible',0) for uf,st in result['states'].items()},
        'national_births_checked':baseline['births'],'validation':'passed'
    }


def aggregate(archive, year, baseline_path):
    baseline = read_baseline(baseline_path)
    sha = digest(archive)
    check(sha,baseline['hashes'][f'SINASC_{year}.zip'],f'{year} edition SHA-256')
    with zipfile.ZipFile(archive) as z:
        members = [name for name in z.namelist() if not name.endswith('/') and name.lower().endswith('.csv')]
        check(len(members),1,f'{year} CSV archive member count')
        with z.open(members[0]) as f, io.TextIOWrapper(f,encoding='latin1',newline='') as src:
            delimiter, header = identify_header(src.readline())
            result = count_records(csv.reader(src,delimiter=delimiter),header,year)
    result.update({'schema_version':1,'sha256':sha,'delimiter':delimiter})
    validate_internal(result)
    summary = validate_national(result,baseline)
    return result,summary


def write_json(path,value):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n',encoding='utf-8')
    tmp.replace(path)


def build_report(output_dir, baseline_dir):
    annual = []
    for year in YEARS:
        file = output_dir/f'sinasc_uf_{year}.json'
        data = json.loads(file.read_text(encoding='utf-8'))
        validate_internal(data)
        summary = validate_national(data,read_baseline(baseline_dir/f'{year}.js'))
        recorded = json.loads((output_dir/f'sinasc_uf_audit_{year}.json').read_text(encoding='utf-8'))
        check(summary,recorded,f'{year} saved summary')
        summary['aggregate_sha256'] = digest(file)
        annual.append(summary)
    return {
        'schema_version':1,'national_reference_commit':REFERENCE_COMMIT,'source_url_pattern':SOURCE_URL,
        'totals':{
            'years':len(annual),'state_years':len(annual)*len(UFS),
            **{key:sum(x['source_audit'].get(key,0) for x in annual) for key in (
                'total','eligible','ragged_row','other_year','outside_or_unknown','invalid_date',
                'strict_invalid_date','legacy_date_validity_diff','date_zeropad','residence_format_flag'
            )}
        },
        'annual':annual
    }


def verify_sim_pairing(sinasc_report,sim_report):
    births = {a['year']:a['state_totals'] for a in sinasc_report['annual']}
    deaths = {a['year']:a['state_totals'] for a in sim_report['annual']}
    check(set(births),set(YEARS),'SINASC years')
    check(set(deaths),set(YEARS),'SIM years')
    for year in YEARS:
        check(set(births[year]),UF_SET,f'{year} SINASC UF set')
        check(set(deaths[year]),UF_SET,f'{year} SIM UF set')
        check(all(n>0 for n in births[year].values()),True,f'{year} positive birth denominators')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('year',type=int,choices=YEARS,metavar='2010..2025',nargs='?')
    parser.add_argument('--input-dir',type=Path,default=Path('.'))
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--baseline-dir',type=Path,default=HERE/'dados')
    parser.add_argument('--reference',type=Path,default=HERE/'territorial_sinasc_audit.json')
    parser.add_argument('--verify',action='store_true',help='Recheck all local intermediates against the committed audit')
    parser.add_argument('--sim-audit',type=Path,help='Optionally verify identical SIM and SINASC UF-year keys')
    args = parser.parse_args()
    if args.verify:
        if args.year is not None:
            parser.error('Use --verify without a year')
        report = build_report(args.output_dir,args.baseline_dir)
        check(report,json.loads(args.reference.read_text(encoding='utf-8')),'SINASC audit and aggregate hashes')
        if args.sim_audit:
            verify_sim_pairing(report,json.loads(args.sim_audit.read_text(encoding='utf-8')))
            print('SIM-SINASC UF-year keys match; all birth denominators are positive.')
        print(f"Verified {report['totals']['years']} years, {report['totals']['state_years']} UF-years and {report['totals']['eligible']:,} births.")
        return
    if args.sim_audit:
        parser.error('Use --sim-audit only with --verify')
    if args.year is None:
        parser.error('Specify a year or --verify')
    args.output_dir.mkdir(parents=True,exist_ok=True)
    result,summary = aggregate(args.input_dir/f'SINASC_{args.year}.zip',args.year,args.baseline_dir/f'{args.year}.js')
    write_json(args.output_dir/f'sinasc_uf_{args.year}.json',result)
    write_json(args.output_dir/f'sinasc_uf_audit_{args.year}.json',summary)
    print(f"{args.year}: {summary['national_births_checked']:,} live births, 27 UFs, national audit verified.",flush=True)


if __name__=='__main__':
    main()
