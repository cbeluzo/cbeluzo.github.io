"""Extract and reconcile IBGE Revision 2024 five-year population denominators."""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path

import openpyxl

HERE = Path(__file__).parent
YEARS = tuple(range(2010,2026))
UFS = ('11','12','13','14','15','16','17','21','22','23','24','25','26','27',
       '28','29','31','32','33','35','41','42','43','50','51','52','53')
REGIONS = ('1','2','3','4','5')
GEOGRAPHIES = ('0',)+REGIONS+UFS
AGES = tuple(str(age) for age in range(0,90,5))+('90+',)
AGE_LABELS = {**{f'{age:02d}-{age+4:02d}':str(age) for age in range(0,90,5)},'90+':'90+'}
SEXES = {'Ambos':'both','Homens':'male','Mulheres':'female'}
SOURCE_NAME = 'ibge_2024_quinquenal.xlsx'
SOURCE_URL = 'https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx'
SOURCE_REFERENCE = 'b734c3f1acc38a5261fd01f3947ab73308bd169f'
SHEET = '2) POP_GRUPO QUINQUENAL'
UNAVAILABLE = ('90','95','100','-1')


def check(value, expected, context):
    if value != expected:
        raise ValueError(f'{context}: {value!r} != {expected!r}')


def digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def read_baseline(path):
    return json.loads(Path(path).read_text(encoding='utf-8').split(']=',1)[1].rstrip(';\n'))


def parse_rows(rows, years=YEARS):
    """Resolve columns by year/field names; reject incomplete or duplicate cells."""
    rows = iter(rows)
    for header in rows:
        if header[:5] == ('GRUPO ETÁRIO','SEXO','CÓD.','SIGLA','LOCAL'):
            break
    else:
        raise ValueError('IBGE population header not found')
    cols = {}
    for year in years:
        check(header.count(year),1,f'{year} workbook header')
        cols[year] = header.index(year)
    meta, seen = {},set()
    results = {year:{} for year in years}
    for row in rows:
        if not any(cell is not None for cell in row):
            continue
        age_raw, sex_raw, code_raw, abbr, name = row[:5]
        if not isinstance(age_raw,str) or age_raw.strip() not in AGE_LABELS or sex_raw not in SEXES:
            raise ValueError('Unexpected IBGE population row')
        age,sex,code = AGE_LABELS[age_raw.strip()],SEXES[sex_raw],str(code_raw)
        check(code in GEOGRAPHIES,True,f'IBGE geography {code}')
        check(isinstance(abbr,str) and bool(abbr.strip()) and isinstance(name,str) and bool(name.strip()),True,f'IBGE geography label {code}')
        info = {'code':code,'abbr':abbr,'name':name,'kind':'country' if code=='0' else 'region' if code in REGIONS else 'uf'}
        if code in meta:
            check(info,meta[code],f'IBGE geography metadata {code}')
        else:
            meta[code] = info
        key = (code,sex,age)
        check(key in seen,False,f'duplicate IBGE cell {key}')
        seen.add(key)
        for year,col in cols.items():
            value = row[col]
            check(type(value) is int and value>0,True,f'{year} {key} expected positive integer population')
            geo = results[year].setdefault(code,{'metadata':info,'population':{}})
            geo['population'].setdefault(sex,{})[age]=value
    expected = {(code,sex,age) for code in GEOGRAPHIES for sex in SEXES.values() for age in AGES}
    check(seen,expected,'IBGE worksheet cell coverage')
    for geos in results.values():
        for geo in geos.values():
            geo['total']={sex:sum(groups.values()) for sex,groups in geo['population'].items()}
    return results


def validate_year(result):
    geos, y = result['geographies'],result['year']
    check(result['schema_version'],1,f'{y} schema version')
    check(result['source_revision'],2024,f'{y} source revision')
    check(set(geos),set(GEOGRAPHIES),f'{y} geography coverage')
    check(result['unavailable_age_groups'],list(UNAVAILABLE),f'{y} missing denominator policy')
    check(result['reference_date'],f'{y}-07-01',f'{y} reference date')
    for code,geo in geos.items():
        p=geo['population']; totals=geo['total']
        check(geo['metadata']['code'],code,f'{y} geography code')
        kind='country' if code=='0' else 'region' if code in REGIONS else 'uf'
        check(geo['metadata']['kind'],kind,f'{y} geography kind')
        check(set(p),set(SEXES.values()),f'{y} {code} sex coverage')
        check(set(totals),set(SEXES.values()),f'{y} {code} total sex coverage')
        for sex,ages in p.items():
            check(set(ages),set(AGES),f'{y} {code} {sex} age coverage')
            check(all(type(n) is int and n>0 for n in ages.values()),True,f'{y} {code} {sex} positive populations')
            check(totals[sex],sum(ages.values()),f'{y} {code} {sex} age total')
        for age in AGES:
            check(p['both'][age],p['male'][age]+p['female'][age],f'{y} {code} {age} sex sum')
        check(totals['both'],totals['male']+totals['female'],f'{y} {code} sex total')
    for sex in SEXES.values():
        for age in AGES:
            for region in REGIONS:
                check(sum(geos[uf]['population'][sex][age] for uf in UFS if uf.startswith(region)),
                      geos[region]['population'][sex][age],f'{y} region {region} {sex} {age} UF sum')
            national=geos['0']['population'][sex][age]
            check(sum(geos[uf]['population'][sex][age] for uf in UFS),national,f'{y} {sex} {age} UF sum')
            check(sum(geos[reg]['population'][sex][age] for reg in REGIONS),national,f'{y} {sex} {age} region sum')


def validate_national(result,baseline):
    year=result['year']
    check(year,baseline['year'],'baseline year')
    check(result['sha256'],baseline['hashes'][SOURCE_NAME],f'{year} edition SHA-256')
    p=result['geographies']['0']['population']['both']
    profiles={profile['id']:profile for profile in baseline['profiles']}
    for age in range(5,90,5):
        g=str(age)
        check(p[g],profiles[g]['denominator'],f'{year} national denominator {g}')
        check(profiles[g]['unit'],'habitantes',f'{year} national denominator unit {g}')
    check(p['90+'],baseline['population90'],f'{year} national 90+ denominator')
    for g in ('90','95','100'):
        check(profiles[g]['denominator'],None,f'{year} unavailable subgroup {g}')
    # The national 0–4 display historically uses births, not this age population.
    # Keep the true 0–4 population separately for later methodological review.
    check(profiles['0']['denominator'],baseline['births'],f'{year} historic 0–4 denominator')
    check(profiles['0']['unit'],'nascidos vivos',f'{year} historic 0–4 denominator unit')
    geos=result['geographies']
    return {
        'year':year,'reference_date':result['reference_date'],'sha256':result['sha256'],
        'national_population':geos['0']['total']['both'],
        'national_population_90plus':p['90+'],
        'national_population_0_4':p['0'],
        'national_population_denominators_checked':18,
        'region_totals':{code:geos[code]['total']['both'] for code in REGIONS},
        'state_totals':{code:geos[code]['total']['both'] for code in UFS},
        'state_population_90plus':{code:geos[code]['population']['both']['90+'] for code in UFS},
        'validation':'passed'
    }


def extract(input_file,baseline_dir):
    sha=digest(input_file)
    baselines={y:read_baseline(baseline_dir/f'{y}.js') for y in YEARS}
    for year,b in baselines.items():
        check(sha,b['hashes'][SOURCE_NAME],f'{year} edition SHA-256')
    workbook=openpyxl.load_workbook(input_file,read_only=True,data_only=True)
    try:
        check(workbook.sheetnames,[SHEET],'IBGE worksheet')
        data=parse_rows(workbook[SHEET].iter_rows(values_only=True))
    finally:
        workbook.close()
    for year in YEARS:
        result={
            'schema_version':1,'year':year,'reference_date':f'{year}-07-01',
            'source_revision':2024,'sha256':sha,
            'unavailable_age_groups':list(UNAVAILABLE),'geographies':data[year]
        }
        validate_year(result)
        yield result,validate_national(result,baselines[year])


def write_json(path,value):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n',encoding='utf-8')
    tmp.replace(path)


def build_report(output_dir,baseline_dir):
    annual=[]
    for year in YEARS:
        file=output_dir/f'ibge_uf_{year}.json'
        result=json.loads(file.read_text(encoding='utf-8'))
        validate_year(result)
        summary=validate_national(result,read_baseline(baseline_dir/f'{year}.js'))
        recorded=json.loads((output_dir/f'ibge_uf_audit_{year}.json').read_text(encoding='utf-8'))
        check(summary,recorded,f'{year} saved summary')
        summary['aggregate_sha256']=digest(file)
        annual.append(summary)
    return {
        'schema_version':1,'source_revision':2024,'national_reference_commit':SOURCE_REFERENCE,
        'source_url':SOURCE_URL,'sha256':annual[0]['sha256'],
        'unavailable_age_groups':list(UNAVAILABLE),'available_age_groups':list(AGES),
        'totals':{
            'years':len(annual),'state_years':len(annual)*len(UFS),
            'geography_years':len(annual)*len(GEOGRAPHIES),
            'population_cells_all_sexes':len(annual)*len(GEOGRAPHIES)*len(AGES)*len(SEXES),
            'population_cells_both_sexes':len(annual)*len(GEOGRAPHIES)*len(AGES),
            'national_population_denominators_checked':sum(a['national_population_denominators_checked'] for a in annual)
        },
        'annual':annual
    }


def verify_pairing(report,other,name):
    available={a['year']:set(a['state_totals']) for a in report['annual']}
    compare={a['year']:set(a['state_totals']) for a in other['annual']}
    check(set(available),set(YEARS),'IBGE years')
    check(set(compare),set(YEARS),f'{name} years')
    for year in YEARS:
        check(available[year],set(UFS),f'{year} IBGE UFs')
        check(compare[year],available[year],f'{year} {name} UF keys')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',type=Path)
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--baseline-dir',type=Path,default=HERE/'dados')
    parser.add_argument('--reference',type=Path,default=HERE/'territorial_ibge_audit.json')
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('--sim-audit',type=Path)
    parser.add_argument('--sinasc-audit',type=Path)
    args=parser.parse_args()
    if args.verify:
        if args.input:
            parser.error('Use --input only for extraction')
        report=build_report(args.output_dir,args.baseline_dir)
        check(report,json.loads(args.reference.read_text(encoding='utf-8')),'IBGE audit and aggregate hashes')
        for path,name in ((args.sim_audit,'SIM'),(args.sinasc_audit,'SINASC')):
            if path:
                verify_pairing(report,json.loads(path.read_text(encoding='utf-8')),name)
                print(f'IBGE-{name}: all UF-year keys match.')
        print(f"Verified {report['totals']['years']} years and {report['totals']['population_cells_all_sexes']:,} population cells.")
        return
    if not args.input or args.sim_audit or args.sinasc_audit:
        parser.error('Specify --input for extraction; use pairing options only with --verify')
    args.output_dir.mkdir(parents=True,exist_ok=True)
    for result,summary in extract(args.input,args.baseline_dir):
        y=result['year']
        write_json(args.output_dir/f'ibge_uf_{y}.json',result)
        write_json(args.output_dir/f'ibge_uf_audit_{y}.json',summary)
        print(f"{y}: {summary['national_population']:,} inhabitants; all UFs, regions and national denominators reconciled.",flush=True)


if __name__=='__main__':
    main()
