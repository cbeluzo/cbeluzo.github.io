"""2010–2025 isolated ETL: exact frozen SIM/SINASC/IBGE and sparse sex x CID.

Outputs aggregate territorial audit only, never individual records. No public
portal code, data manifests, existing ETL, or estimators are modified.
"""
from __future__ import annotations
from collections import Counter
import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import sys
import time
import zipfile

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
import territorial_sim as sim
import territorial_sinasc as sinasc
import territorial_ibge as ibge
import territorial_indicators as method
import build_territorial_store as store
import openpyxl
from rd0401_series_stats import observe_aux,aux_for_group,aux_value,validate_estimates,standard_reference

SEXS=('male','female','unknown')
AGES=sim.AGE_GROUPS
CHILDREN=sim.CHILD_GROUPS
RESIDUALS=('-1','infantil_sem_subperiodo')
PROFILES=('all',)+AGES+CHILDREN[:-1]+('60+','90+')
BASE_REF='070c07de8d9f75b84202cb1463aa20d43d0699dc'
BASE_MANIFEST='d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28'
PLUS_MANIFEST='828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213'

def must(ok,ctx):
    if not ok: raise ValueError(ctx)

def read(path): return json.loads(path.read_text())
def digest(path):
    with path.open('rb') as f: return hashlib.file_digest(f,'sha256').hexdigest()
def raw_code(raw):
    # Do not expose unexpected field values from individual records.
    return raw if raw in ('1','2','0','9','') else 'other_nonstandard'
def sex(raw): return {'1':'male','2':'female'}.get(raw,'unknown')
def birth_raw_code(raw,year):
    # Authenticated SINASC 2014 release has letter codes M/F/I throughout.
    # Keep literal aggregate representation; never recode the SIM or other years.
    if year==2014 and raw in ('M','F','I'):return raw
    return raw_code(raw)
def birth_sex(raw):return {'1':'male','2':'female','M':'male','F':'female'}.get(raw,'unknown')
def sum_counter(counters):
    out=Counter()
    for c in counters:out.update(c)
    return out
def positive(c): return +Counter(c)

def observe_sim(rows, header, year, cube, domains, aux):
    """Mirror only eligibility and cube dimensions; reuse frozen age/child rules.

    Simultaneously yield rows to the original reader, for independent
    reconciliation of original marginals, eligibility, cause and profiles.
    """
    idx={k:header.index(k) for k in sim.FIELDS}; y=str(year)
    must(all(header.count(k)==1 for k in sim.FIELDS),'SIM field uniqueness')
    for row in rows:
        if len(row)==len(header) and row[idx['TIPOBITO']]=='2' and row[idx['DTOBITO']][-4:]==y:
            uf=row[idx['CODMUNRES']][:2]
            if uf in sim.UF_SET:
                sx=row[idx['SEXO']];s=sex(sx);domains[uf][raw_code(sx)]+=1
                age=sim.normalize_age(row[idx['IDADE']],year);a=sim.age_value(age)
                c=row[idx['CAUSABAS']].strip().upper().replace('.','')
                c='SEM' if not c else 'INV' if not sim.CID.fullmatch(c) else c[:3]
                g=sim.age_group(a)
                cube[uf][(g,s,c)]+=1
                observe_aux(row,idx,year,s,c,a,g,aux[uf])
                if a==0:
                    labels,_=sim.infant_periods(age,sim.child_date_value(row[idx['DTOBITO']],year),sim.child_date_value(row[idx['DTNASC']],year))
                    for label in labels:
                        cube[uf][(label,s,c)]+=1
                        if not sim.child_date_value(row[idx['DTNASC']],year):aux[uf]['quality',label,s,'invalid_or_missing_birthdate']+=1
        yield row

def observe_births(rows,header,year,domains):
    keys=('DTNASC','CODMUNRES','SEXO')
    must(all(header.count(k)==1 for k in keys),'SINASC field uniqueness')
    i,j,k=(header.index(t) for t in keys);y=str(year)
    for row in rows:
        if len(row)==len(header) and row[i][-4:]==y and (uf:=row[j][:2]) in sinasc.UF_SET:
            domains[uf][birth_raw_code(row[k],year)]+=1
        yield row

def one_csv(z,ctx):
    files=[n for n in z.namelist() if not n.endswith('/') and n.lower().endswith('.csv')]
    must(len(files)==1,ctx+' CSV member count')
    return files[0]

def parse_sim(path, baseline, YEAR, *, revised=False):
    must((baseline is None)==revised and (not revised or YEAR==2025), "revision mode restricted to 2025; explicit bypass of prior edition equality")
    cube={uf:Counter() for uf in sim.UFS}; domains={uf:Counter() for uf in sim.UFS};aux={uf:Counter() for uf in sim.UFS}
    with zipfile.ZipFile(path) as z, z.open(one_csv(z,'SIM')) as f:
        header=[k.upper() for k in next(csv.reader([f.readline().decode('latin1')],delimiter=';'))]
        rows=(next(csv.reader([line.decode('latin1')],delimiter=';')) for line in f)
        original=sim.count_records(observe_sim(rows,header,YEAR,cube,domains,aux),header,YEAR)
    original.update(schema_version=1,sha256=digest(path))
    sim.validate_internal(original);summary=original if revised else sim.validate_national(original,baseline)
    checks=0
    for uf,st in original['states'].items():
        must(sum(domains[uf].values())==st['totals']['eligible'],f'{uf} SIM domain margin')
        for g in AGES+('-1',)+CHILDREN:
            field,sfield=('groups','sex') if g not in CHILDREN else ('children','child_sex')
            observed=Counter(); sx=Counter()
            for (group,s,c),n in cube[uf].items():
                if group==g: observed[c]+=n;sx[s]+=n
            expected=Counter(st[field].get(g,{}))
            must(positive(observed)==positive(expected),f'{uf}/{g} original cause margin')
            raw=st[sfield].get(g,{})
            must(all(sx[s]==(raw.get('1',0) if s=='male' else raw.get('2',0) if s=='female' else sum(raw.values())-raw.get('1',0)-raw.get('2',0)) for s in SEXS), f'{uf}/{g} original sex margin')
            checks+=2
            qfield='child_quality' if g in CHILDREN else 'quality'
            actual_q=sum_counter(aux_for_group(aux[uf],'quality',g,s) for s in SEXS)
            must(actual_q==positive(st[qfield].get(g,{})),f'{uf}/{g} original record quality')
            checks+=1
            if g not in CHILDREN:
                for k in ('alt','recovered'):
                    must(sum(aux_value(aux[uf],k,g,s) for s in SEXS)==sum(st[k].get(g,{}).values()),f'{uf}/{g}/{k} original alternative')
                    checks+=1
    return cube,domains,aux,summary,checks

def parse_births(path, baseline, YEAR, *, revised=False):
    must((baseline is None)==revised and (not revised or YEAR==2025), "revision mode restricted to 2025; explicit bypass of prior edition equality")
    domains={uf:Counter() for uf in sinasc.UFS}
    with zipfile.ZipFile(path) as z, z.open(one_csv(z,'SINASC')) as f, io.TextIOWrapper(f,encoding='latin1',newline='') as txt:
        delimiter,header=sinasc.identify_header(txt.readline())
        original=sinasc.count_records(observe_births(csv.reader(txt,delimiter=delimiter),header,YEAR,domains),header,YEAR)
    original.update(schema_version=1,sha256=digest(path),delimiter=delimiter)
    sinasc.validate_internal(original);summary=original if revised else sinasc.validate_national(original,baseline)
    for uf,st in original['states'].items():
        must(sum(domains[uf].values())==st['eligible'],f'{uf} SINASC original birth margin')
    return domains,summary

def parse_pop(path,baseline,YEAR):
    workbook=openpyxl.load_workbook(path,read_only=True,data_only=True)
    try:
        must(workbook.sheetnames==[ibge.SHEET],'IBGE worksheet set')
        data=ibge.parse_rows(workbook[ibge.SHEET].iter_rows(values_only=True),years=(YEAR,))
    finally:workbook.close()
    result={'schema_version':1,'year':YEAR,'reference_date':f'{YEAR}-07-01','source_revision':2024,
            'sha256':digest(path),'unavailable_age_groups':list(ibge.UNAVAILABLE),'geographies':data[YEAR]}
    ibge.validate_year(result);ibge.validate_national(result,baseline)
    return result['geographies']

def by_profile(cube,group):
    if group=='all': gs=set(AGES+('-1',))
    elif group=='60+': gs={str(n) for n in range(60,101,5)}
    elif group=='90+':gs={'90','95','100'}
    else:gs={group}
    result={s:Counter() for s in SEXS}
    for (g,s,c),n in cube.items():
        if g in gs:result[s][c]+=n
    return result

def aggregate_sexes(raw,birth=False):
    out=Counter()
    classifier=birth_sex if birth else sex
    for k,v in raw.items():out[classifier(k)]+=v
    return {s:out[s] for s in SEXS}

def exposure(pop,births,g,s):
    if s=='unknown': return None
    if g in CHILDREN[:-1]: return births[s] if births[s]>0 else None
    if g in ('90','95','100',*RESIDUALS): return None
    if g=='all':return pop['total'][s]
    if g=='60+':return sum(pop['population'][s][str(a)] for a in range(60,90,5))+pop['population'][s]['90+']
    return pop['population'][s][g]

def load_envelope(root,year,geo,manifest):
    meta=manifest['years'][str(year)]['files'][geo];path=root/meta['path']
    must(path.stat().st_size==meta['stored_bytes'],f'{geo} envelope bytes')
    obj=store.decode(read(path),meta)
    must(obj['year']==year and obj['code']==geo,f'{geo} envelope identity')
    return obj,meta['raw_sha256']

def project_geo(code, counts, raw_sim, raw_births, aux, pop, base_root, plus_root, bm, pm,YEAR,std,std_sha,out_dir):
    base,bsha=load_envelope(base_root,YEAR,code,bm)
    plus,psha=load_envelope(plus_root,YEAR,code,pm)
    must(plus['base_raw_sha256']==bsha,f'{code} supplement link')
    t=base['territory']
    profiles={p['id']:p for p in [t['overall'],*t['profiles'],t['older90plus'],plus['profile']]}
    must(set(profiles)==set(PROFILES),f'{code} profile coverage')
    births=aggregate_sexes(raw_births,birth=True); deaths=aggregate_sexes(raw_sim)
    must(sum(births.values())==t['births'] and sum(deaths.values())==t['deaths'],f'{code} total margins')
    must(pop['total']['both']==t['population'],f'{code} population margin')
    data={g:by_profile(counts,g) for g in (*PROFILES,*RESIDUALS)}
    payload={'schema_version':1,'year':YEAR,'territory':code,'base_raw_sha256':bsha,
             'plus_raw_sha256':psha,'source_hashes':base['source_hashes'],'data_status':base['data_status'],'standard_population_sha256':std_sha,
             'births':births,'death_sex_raw_domain':dict(raw_sim),'birth_sex_raw_domain':dict(raw_births),
             'profiles':{}}
    stats=Counter()
    sample={}
    must(base['data_status']==('preliminary' if YEAR==2025 else 'published'),f'{code} source status')
    for g in PROFILES:
        p=profiles[g]; maps=data[g]
        combined=sum_counter(maps.values());must(positive(combined)==positive(p['counts']),f'{code}/{g} frozen cause margin')
        sexcounts={s:sum(maps[s].values()) for s in SEXS}
        must(sexcounts==p['sex'],f'{code}/{g} frozen sex margin')
        stats['profiles_reconciled']+=1;stats['positive_cause_cells_reconciled']+=len(combined)
        stats['sex_marginal_checks']+=3
        den={s:exposure(pop,births,g,s) for s in SEXS}
        must(den['unknown'] is None,f'{code}/{g} unknown denominator')
        if p['denominator'] is None: must(den['male'] is None and den['female'] is None,f'{code}/{g} absent denominators')
        elif g in CHILDREN[:-1]:must(sum(births.values())==p['denominator'],f'{code}/{g} birth margin')
        else:must(den['male']+den['female']==p['denominator'],f'{code}/{g} population margin')
        stats['denominator_profiles_checked']+=1
        payload['profiles'][g]={'counts':{s:dict(maps[s]) for s in SEXS},'denominator':den,'sex_counts':sexcounts,
                              'unit':p['unit']}
        if g in ('all','0','infantil','neonatal','60+','90+','90'):
            sample[g]={s:{'deaths':sexcounts[s],'denominator':den[s],**method.estimate(sexcounts[s],den[s]),
                          'I21_deaths':maps[s]['I21'],'I21_rate':method.rate(maps[s]['I21'],den[s])} for s in SEXS}
        for s in SEXS:
            est=method.estimate(sexcounts[s],den[s]);r=est['rate'];ci=est['ci95']
            if den[s] is None:
                must(r is None and ci is None,f'{code}/{g}/{s} no exposure')
                stats['profile_sex_rates_unavailable']+=1
            else:
                must(r==1000*sexcounts[s]/den[s] and ci[0]<=r<=ci[1],f'{code}/{g}/{s} estimate')
                stats['profile_sex_rates_checked']+=1
            if sexcounts[s] == 0 and den[s] is not None:
                must(r==0 and ci[1]>0,f'{code}/{g}/{s} zero semantics')
    for g,field in zip(RESIDUALS,('unknown_age_by_cause','unknown_infant_subperiod_by_cause')):
        must(positive(sum_counter(data[g].values()))==positive(t['audit'][field]),f'{code}/{g} frozen residual')
        payload['profiles'][g]={'counts':{s:dict(data[g][s]) for s in SEXS},'denominator':{s:None for s in SEXS}}
        stats['residual_profiles_reconciled']+=1
    for s in SEXS:
        must(data['all'][s]==sum_counter(data[g][s] for g in AGES+('-1',)),f'{code}/{s} age partition')
        must(data['neonatal'][s]==data['precoce'][s]+data['tardia'][s],f'{code}/{s} neonatal partition')
        must(data['infantil'][s]==data['neonatal'][s]+data['pos'][s]+data['infantil_sem_subperiodo'][s],f'{code}/{s} infant partition')
        must(data['90+'][s]==sum_counter(data[g][s] for g in ('90','95','100')),f'{code}/{s} 90+ partition')
        must(data['60+'][s]==sum_counter(data[str(g)][s] for g in range(60,101,5)),f'{code}/{s} 60+ partition')
        stats['sex_partition_checks']+=5
    added,quality,limits,standardized=validate_estimates(data,payload['profiles'],aux,std)
    stats.update(added)
    for g in PROFILES:
        # Reconcile quality and alternate counts with the published marginal.
        q=quality[g];p=profiles[g]
        must(sum_counter(x['record_quality'] for x in q.values())==positive(p['record_quality']),f'{code}/{g} frozen record-quality margin')
        for field in ('date_based_age_total','date_recoverable_unknown_age'):
            target=p['sensitivity'][field]
            if target is not None:
                must(sum(x[field] for x in q.values())==target,f'{code}/{g}/{field} frozen alternative margin')
        payload['profiles'][g]['quality']={sex:q[sex] for sex in SEXS}
    payload['standardized_reference']=std['id']
    encoded,meta=store.encode(payload)
    must(store.decode(json.loads(encoded),meta)==payload,f'{code} serialization roundtrip')
    stats['candidate_stored_bytes']=len(encoded)
    path=out_dir/'payloads'/str(YEAR)/(code+'.json')
    store.write(path,encoded)
    meta.update(path=f'payloads/{YEAR}/{code}.json',stored_bytes=len(encoded),stored_sha256=hashlib.sha256(encoded).hexdigest())
    return data,stats,limits,meta,{'name':t['metadata']['name'],'births':births,'deaths':deaths,'birth_domain':dict(raw_births),'death_domain':dict(raw_sim),'sample':sample,'standardized':standardized,'bytes':len(encoded)}

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--year',type=int,choices=range(2010,2026),required=True);cli.add_argument('--inputs',type=Path,required=True);cli.add_argument('--output',type=Path,required=True);cli.add_argument('--repo-root',type=Path,default=ROOT)
    a=cli.parse_args(); start=time.monotonic(); root=a.repo_root;YEAR=a.year;a.output.mkdir(parents=True,exist_ok=True)
    inventory=read(root/'territorial_release_audit.json')
    wanted={f'SIM_{YEAR}.zip',f'SINASC_{YEAR}.zip','ibge_2024_quinquenal.xlsx'}
    files={s['filename']:s for s in inventory['sources'] if s['filename'] in wanted}
    must(set(files)==wanted,'inventory coverage')
    for n,s in files.items():must(digest(a.inputs/n)==s['sha256'],n+' must match frozen SHA-256')
    baseline=sim.read_baseline(root/'dados'/f'{YEAR}.js')
    print('All three frozen inputs authenticated. Counting SIM.',flush=True)
    cube,sim_domains,aux,sim_summary,sim_checks=parse_sim(a.inputs/f'SIM_{YEAR}.zip',baseline,YEAR)
    print('SIM original marginals reconciled. Counting SINASC.',flush=True)
    birth_domains,birth_summary=parse_births(a.inputs/f'SINASC_{YEAR}.zip',baseline,YEAR)
    print('SINASC original marginals reconciled. Extracting IBGE.',flush=True)
    if YEAR==2014:
        domain=sum_counter(birth_domains.values())
        must(domain==Counter({'M':1526907,'F':1451693,'I':659}),'SINASC 2014 authenticated diagnostic regression')
    population=parse_pop(a.inputs/'ibge_2024_quinquenal.xlsx',baseline,YEAR)
    br=root/'dados'/'territorial'/'v1';pr=root/'dados'/'territorial'/'60plus_r1'
    must(digest(br/'manifest.json')==BASE_MANIFEST and digest(pr/'manifest.json')==PLUS_MANIFEST,'frozen manifest hashes')
    bm=read(br/'manifest.json');pm=read(pr/'manifest.json')
    must(pm['base_manifest_sha256']==BASE_MANIFEST,'supplement manifest link')
    report={};maps={};totals=Counter();limit_counts=set();metas={};std,std_sha=standard_reference(root)
    for code in ibge.GEOGRAPHIES:
        members=[uf for uf in sim.UFS if code=='0' or uf.startswith(code)] if len(code)==1 else [code]
        maps[code],stats,lc,meta,report[code]=project_geo(code,sum_counter(cube[uf] for uf in members),
            sum_counter(sim_domains[uf] for uf in members),sum_counter(birth_domains[uf] for uf in members),
            sum_counter(aux[uf] for uf in members),population[code],br,pr,bm,pm,YEAR,std,std_sha,a.output)
        limit_counts.update(lc);metas[code]=meta
        totals.update(stats)
    for parent in ('0',*ibge.REGIONS):
        members=[uf for uf in ibge.UFS if parent=='0' or uf.startswith(parent)]
        for g in (*PROFILES,*RESIDUALS):
            for s in SEXS:
                must(maps[parent][g][s]==sum_counter(maps[uf][g][s] for uf in members),f'{parent}/{g}/{s} geographic CID reconciliation')
                totals['geographic_sex_cause_reconciliations']+=1
    for system,key in [('SIM','death_domain'),('SINASC','birth_domain')]:
        must(not report['0'][key].get('other_nonstandard',0),f'{system}: nonstandard sex domain, inspect before approval')
    result={'status':'passed','year':YEAR,'data_status':'preliminary' if YEAR==2025 else 'published','scope':'isolated candidate; not production','study_base_commit':BASE_REF,
        'verified_sources':{n:s['sha256'] for n,s in files.items()},
        'base_manifest_sha256':BASE_MANIFEST,'plus_manifest_sha256':PLUS_MANIFEST,'territories':len(report),
        'sim_original_margin_checks':sim_checks,'sim_original_audit':sim_summary,'sinasc_original_audit':birth_summary,
        'summary':dict(totals),'national':report['0'],'sp':report['35'],'territory_audit':report,
        'standard_population_sha256':std_sha,'candidate_files':metas,'limits_count':len(limit_counts),'candidate_note':'sparse real cause counts, denominators, residuals, quality/alternate age, common standard; estimates derived on demand; not published',
        'elapsed_s':round(time.monotonic()-start,2)}
    # An audit with passed status is written only after every check.
    lookup={str(n):list(method.poisson_limits(n)) for n in sorted(limit_counts)}
    store.write(a.output/'limits.json',store.canonical(lookup))
    (a.output/'audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:result[k] for k in ('status','year','territories','summary','elapsed_s')},indent=2),flush=True)
    print('National birth/sex domain:',result['national']['birth_domain'],'death/sex domain:',result['national']['death_domain'],flush=True)
    print(f'Brazil {YEAR} selected profiles:',json.dumps({g:result['national']['sample'][g] for g in ('all','infantil','neonatal','60+')},ensure_ascii=False),flush=True)

if __name__=='__main__': main()
