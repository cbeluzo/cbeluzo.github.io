"""Aggregate SIM deaths by residence UF without retaining individual records.

The national v2.5 eligibility and age/cause rules are deliberately preserved.
This stage calculates counts, not denominators, rates or analytical rankings.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import csv
from datetime import date
import hashlib
import json
from pathlib import Path
import re
import zipfile

UFS = ('11','12','13','14','15','16','17','21','22','23','24','25','26','27',
       '28','29','31','32','33','35','41','42','43','50','51','52','53')
UF_SET = frozenset(UFS)
AGE_GROUPS = tuple(str(g) for g in range(0, 101, 5))
CHILD_GROUPS = ('infantil','neonatal','precoce','tardia','pos','infantil_sem_subperiodo')
AGE_LIMITS = {0:59, 1:23, 2:29, 3:11}
CID = re.compile(r'[A-Z][0-9]{2}[0-9]?')
FIELDS = ('TIPOBITO','DTOBITO','DTNASC','IDADE','CAUSABAS','SEXO','CODMUNRES')


def date_value(raw, year):
    if 2020 <= year <= 2023 and len(raw) == 7 and raw.isdigit():
        raw = raw.zfill(8)
    if len(raw) != 8 or not raw.isdigit():
        return None
    try:
        return date(int(raw[4:]), int(raw[2:4]), int(raw[:2]))
    except ValueError:
        return None


def child_date_value(raw, year):
    # The published neonatal ETL historically lacked the eight-digit check.
    # Retain its result for v2.5 comparability and audit divergent validity.
    if 2020 <= year <= 2023 and len(raw) == 7 and raw.isdigit():
        raw = raw.zfill(8)
    try:
        return date(int(raw[4:]), int(raw[2:4]), int(raw[:2]))
    except ValueError:
        return None


def normalize_age(raw, year):
    if 2020 <= year <= 2023 and 1 <= len(raw) < 3 and raw.isdigit() and int(raw) <= 59:
        return raw.zfill(3)
    return raw


def age_value(raw):
    if len(raw) != 3 or not raw.isdigit():
        return None
    unit, n = int(raw[0]), int(raw[1:])
    if unit in AGE_LIMITS and n <= AGE_LIMITS[unit]:
        return 0
    if unit == 4:
        return n
    if unit == 5:
        return 100+n
    return None


def age_group(age):
    return '-1' if age is None else str(min(100, age//5*5))


def date_age(death, birth):
    if not death or not birth or birth > death:
        return None
    a = death.year-birth.year-((death.month,death.day)<(birth.month,birth.day))
    return a if 0 <= a <= 124 else None


def infant_periods(raw, death, birth):
    """Only infants identified by the original recorded-age rule are eligible."""
    if age_value(raw) != 0:
        return (), None
    u, n = int(raw[0]), int(raw[1:])
    if u in (0, 1):
        days = 0
    elif u == 2:
        days = n
    elif u == 3 and n >= 1:
        days = 30
    else:
        # 300 or 400: dates used only to determine subperiod, not to add infants.
        days = (death-birth).days if death and birth else None
        days = days if days is not None and 0 <= days <= 364 else None
    if days is None:
        return ('infantil','infantil_sem_subperiodo'), 'unassigned_subperiod'
    sub = 'recovered_subperiod' if raw in ('300','400') else None
    if days < 7:
        return ('infantil','neonatal','precoce'), sub
    if days < 28:
        return ('infantil','neonatal','tardia'), sub
    return ('infantil','pos'), sub


def new_state():
    return {
        'totals':Counter(), 'groups':defaultdict(Counter),
        'alt':defaultdict(Counter), 'recovered':defaultdict(Counter),
        'sex':defaultdict(Counter), 'quality':defaultdict(Counter),
        'children':defaultdict(Counter), 'child_sex':defaultdict(Counter),
        'child_quality':defaultdict(Counter), 'subperiod_audit':Counter()
    }


def count_records(rows, header, year):
    """Count all source lines once; preserve the v2.5 national filter exactly."""
    ix = {field:header.index(field) for field in FIELDS}
    totals = Counter()
    states = {uf:new_state() for uf in UFS}
    y = str(year)
    era = 2020 <= year <= 2023
    for row in rows:
        totals['source_rows'] += 1
        if len(row) != len(header):
            totals['ragged_row'] += 1
            continue
        totals['records'] += 1
        if row[ix['TIPOBITO']] != '2':
            totals['not_nonfetal'] += 1
            continue
        raw_death = row[ix['DTOBITO']]
        if raw_death[-4:] != y:
            totals['not_year'] += 1
            continue
        residence = row[ix['CODMUNRES']]
        uf = residence[:2]
        if uf not in UF_SET:
            totals['outside_or_unknown'] += 1
            totals['residence_blank' if not residence.strip() else 'residence_invalid_or_outside'] += 1
            continue

        st = states[uf]
        t = st['totals']
        t['eligible'] += 1
        if len(residence) not in (6,7) or not residence.isdigit():
            # This flags format only; no attempt to validate all municipality codes.
            t['residence_format_flag'] += 1
        raw_age = row[ix['IDADE']]
        raw_birth = row[ix['DTNASC']]
        x = normalize_age(raw_age, year)
        if era:
            t['age_zeropad'] += x != raw_age
            t['death_date_zeropad'] += len(raw_death) == 7 and raw_death.isdigit()
            t['birth_date_zeropad'] += len(raw_birth) == 7 and raw_birth.isdigit()
        a = age_value(x)
        g = age_group(a)
        code = row[ix['CAUSABAS']].strip().upper().replace('.','')
        if not code:
            t['empty_cause'] += 1
            c = 'SEM'
        elif not CID.fullmatch(code):
            t['invalid_cause_format'] += 1
            c = 'INV'
        else:
            c = code[:3]
        sx = row[ix['SEXO']]
        d = date_value(raw_death, year)
        b = date_value(raw_birth, year)
        aa = date_age(d,b)
        gg = age_group(aa)
        q = st['quality'][g]
        if a is None:
            t['unknown_age'] += 1
        elif a >= 120:
            t['age120plus'] += 1
            q['age120plus'] += 1
        if not d:
            t['invalid_death_date'] += 1
            q['invalid_death_date'] += 1
        if not b:
            t['invalid_or_missing_birthdate'] += 1
            q['invalid_or_missing_birthdate'] += 1
        if aa is None:
            t['date_age_unusable'] += 1
            q['date_age_unusable'] += 1
        elif a is None:
            t['unknown_age_recoverable'] += 1
            st['recovered'][gg][c] += 1
        else:
            t['both_ages'] += 1
            if a != aa:
                t['age_year_diff'] += 1
                q['age_year_diff'] += 1
            if g != gg:
                t['group_diff'] += 1
                q['group_diff'] += 1
        st['groups'][g][c] += 1
        st['alt'][gg if aa is not None else g][c] += 1
        st['sex'][g][sx] += 1
        if a == 0:
            child_d = child_date_value(raw_death,year)
            child_b = child_date_value(raw_birth,year)
            if bool(child_d) != bool(d):
                st['subperiod_audit']['legacy_death_date_validity_diff'] += 1
            if bool(child_b) != bool(b):
                st['subperiod_audit']['legacy_birth_date_validity_diff'] += 1
            labels, audit = infant_periods(x,child_d,child_b)
            if audit:
                st['subperiod_audit']['zero_month_age'] += 1
                st['subperiod_audit'][audit] += 1
            for child in labels:
                st['children'][child][c] += 1
                st['child_sex'][child][sx] += 1
                if not child_b:
                    st['child_quality'][child]['invalid_or_missing_birthdate'] += 1
    totals['eligible'] = sum(st['totals'].get('eligible',0) for st in states.values())
    return {'year':year,'source_audit':totals,'states':states}


def collapse(states, field, group):
    out = Counter()
    for st in states.values():
        out.update(st[field].get(group, {}))
    return out


def collapse_totals(states):
    out = Counter()
    for st in states.values():
        out.update(st['totals'])
    return out


def count_sum(mapping):
    return sum(mapping.values())


def ranked(counts):
    return sorted(counts.items(), key=lambda pair:(-pair[1],pair[0]))[:10]


def check(actual, expected, context):
    if actual != expected:
        raise ValueError(f'{context}: {actual!r} != {expected!r}')


def validate_internal(result):
    states = result['states']
    y = result['year']
    check(set(states), set(UFS), f'{y} UF coverage')
    a = result['source_audit']
    check(a.get('source_rows',0), a.get('records',0)+a.get('ragged_row',0), f'{y} source rows')
    check(a.get('records',0),sum(a.get(k,0) for k in ('eligible','not_nonfetal','not_year','outside_or_unknown')),f'{y} eligibility')
    check(a.get('outside_or_unknown',0), a.get('residence_blank',0)+a.get('residence_invalid_or_outside',0),f'{y} excluded UF')
    national = collapse_totals(states)
    check(national['eligible'],a['eligible'],f'{y} state sum')

    for uf, st in states.items():
        p = f'{y} UF {uf}'
        g = st['groups']; ch = st['children']
        get = lambda x,k: Counter(x.get(k,{}))
        check(set(g).issubset(set(AGE_GROUPS)|{'-1'}), True, p+' age groups')
        check(sum(count_sum(v) for v in g.values()),st['totals'].get('eligible',0),p+' age total')
        check(count_sum(get(g,'-1')),st['totals'].get('unknown_age',0),p+' unknown age')
        check(sum(count_sum(v) for v in st['alt'].values()),st['totals'].get('eligible',0),p+' alternative age total')
        check(sum(count_sum(v) for v in st['recovered'].values()),st['totals'].get('unknown_age_recoverable',0),p+' recovered age')
        check(get(ch,'neonatal'),get(ch,'precoce')+get(ch,'tardia'),p+' neonatal components by cause')
        check(get(ch,'infantil'),get(ch,'neonatal')+get(ch,'pos')+get(ch,'infantil_sem_subperiodo'),p+' infant components by cause')
        check(all(n<=get(g,'0')[c] for c,n in get(ch,'infantil').items()),True,p+' infant subset')
        for groups, sex in ((g,st['sex']),(ch,st['child_sex'])):
            for gid,counts in groups.items():
                check(count_sum(counts),count_sum(sex.get(gid,{})),p+' sex '+gid)
        check(count_sum(get(ch,'infantil_sem_subperiodo')),st['subperiod_audit'].get('unassigned_subperiod',0),p+' unknown infant subperiod')


def read_baseline(path):
    content = Path(path).read_text(encoding='utf-8')
    return json.loads(content.split(']=',1)[1].rstrip(';\n'))


def validate_national(result, baseline):
    """Compare reconstructed national results to the published fixed edition."""
    y = result['year']; states = result['states']; source = result['source_audit']
    check(y, baseline['year'], 'baseline year')
    check(result['sha256'], baseline['hashes'][f'SIM_{y}.zip'], f'{y} edition SHA-256')
    check(source['eligible'], baseline['total'], f'{y} total')
    national = collapse_totals(states)
    unknown = collapse(states,'groups','-1')
    check(count_sum(unknown),baseline['unknown'],f'{y} unknown age')
    check(national['unknown_age_recoverable'],baseline['unknownRecoverable'],f'{y} recoverable age')
    check(count_sum(collapse(states,'children','infantil_sem_subperiodo')),baseline['infantUnknown'],f'{y} unknown infant subperiod')
    check(national['empty_cause'],baseline['missingCause'],f'{y} empty cause')
    check(national['invalid_cause_format'],baseline['invalidCount'],f'{y} invalid cause')
    causes = Counter(unknown)
    for g in AGE_GROUPS:
        causes.update(collapse(states,'groups',g))
    check(ranked(causes),[(r[0],r[2]) for r in baseline['national']],f'{y} overall ranking')
    check(sum(n for k,n in causes.items() if k.startswith('R')),baseline['cmd'],f'{y} R codes')
    check(causes['R99'],baseline['r99'],f'{y} R99')
    old_audit = baseline['quality']
    for k in ('records','ragged_row','not_nonfetal','not_year','outside_or_unknown','eligible'):
        check(source.get(k,0),old_audit.get(k,0),f'{y} audit {k}')
    for k in ('unknown_age','age120plus','invalid_death_date','invalid_or_missing_birthdate','date_age_unusable',
              'unknown_age_recoverable','both_ages','age_year_diff','group_diff','age_zeropad','death_date_zeropad','birth_date_zeropad'):
        check(national[k],old_audit.get(k,0),f'{y} audit {k}')

    for profile in baseline['profiles']:
        g = profile['id']; age = profile['kind']=='age'
        counts = collapse(states,'groups' if age else 'children',g)
        check(count_sum(counts),profile['total'],f'{y} {g} count')
        check(ranked(counts),[(r[0],r[2]) for r in profile['top']],f'{y} {g} ranking')
        check(sum(n for k,n in counts.items() if k.startswith('R')),profile['cmd'],f'{y} {g} R codes')
        sex = collapse(states,'sex' if age else 'child_sex',g)
        check([sex['1'],sex['2'],count_sum(sex)-sex['1']-sex['2']],profile['sex'],f'{y} {g} sex')
        quality = collapse(states,'quality' if age else 'child_quality',g)
        check(+quality, +Counter(profile['quality']),f'{y} {g} quality')
        if age:
            check(count_sum(collapse(states,'alt',g)),profile['alt'],f'{y} {g} alternative')
    return {
        'year':y,'sha256':result['sha256'],'source_audit':dict(source),
        'state_totals':{uf:st['totals'].get('eligible',0) for uf,st in states.items()},
        'unknown_age':national['unknown_age'],'unknown_age_recoverable':national['unknown_age_recoverable'],
        'unknown_infant_subperiod':baseline['infantUnknown'],
        'missing_cause':national['empty_cause'],'invalid_cause_format':national['invalid_cause_format'],
        'residence_format_flags':national['residence_format_flag'],
        'legacy_child_death_date_validity_diff':sum(st['subperiod_audit'].get('legacy_death_date_validity_diff',0) for st in states.values()),
        'legacy_child_birth_date_validity_diff':sum(st['subperiod_audit'].get('legacy_birth_date_validity_diff',0) for st in states.values()),
        'infant':next(p['total'] for p in baseline['profiles'] if p['id']=='infantil'),
        'neonatal':next(p['total'] for p in baseline['profiles'] if p['id']=='neonatal'),
        'national_profiles_checked':len(baseline['profiles']), 'validation':'passed'
    }


def aggregate(archive, year, baseline_path):
    baseline = read_baseline(baseline_path)
    with Path(archive).open('rb') as f:
        digest = hashlib.file_digest(f,'sha256').hexdigest()
    check(digest,baseline['hashes'][f'SIM_{year}.zip'],f'{year} edition SHA-256')
    with zipfile.ZipFile(archive) as z:
        members = [name for name in z.namelist() if not name.endswith('/') and name.lower().endswith('.csv')]
        check(len(members),1,f'{year} CSV archive member count')
        with z.open(members[0]) as f:
            header = [k.upper() for k in next(csv.reader([f.readline().decode('latin1')],delimiter=';'))]
            rows = (next(csv.reader([line.decode('latin1')],delimiter=';')) for line in f)
            result = count_records(rows,header,year)
    result['sha256'] = digest
    result['schema_version'] = 1
    validate_internal(result)
    summary = validate_national(result,baseline)
    return result, summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('year',type=int,choices=range(2010,2026),metavar='2010..2025')
    parser.add_argument('--input-dir',type=Path,default=Path('.'))
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--baseline-dir',type=Path,default=Path(__file__).parent/'dados')
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True,exist_ok=True)
    result, summary = aggregate(args.input_dir/f'SIM_{args.year}.zip',args.year,args.baseline_dir/f'{args.year}.js')
    for filename,data in ((f'sim_uf_{args.year}.json',result),(f'sim_uf_audit_{args.year}.json',summary)):
        target = args.output_dir/filename
        temp = target.with_suffix('.tmp')
        temp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'),sort_keys=True)+'\n',encoding='utf-8')
        temp.replace(target)
    print(f"{args.year}: {summary['source_audit']['eligible']:,} deaths, 27 UFs, 26 national profiles verified",flush=True)


if __name__ == '__main__':
    main()
