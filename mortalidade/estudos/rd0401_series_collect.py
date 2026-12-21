"""Validate candidate completeness and consolidate only aggregate artifacts."""
from pathlib import Path
from collections import Counter
import argparse, hashlib, json, math, shutil, statistics
import rd0401_pilot as p
import rd0401_series_stats as st

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--artifacts',type=Path,required=True);ap.add_argument('--output',type=Path,required=True);a=ap.parse_args()
    a.output.mkdir(parents=True,exist_ok=True)
    root=p.ROOT;bm=p.read(root/'dados/territorial/v1/manifest.json');pm=p.read(root/'dados/territorial/60plus_r1/manifest.json')
    p.must(p.digest(root/'dados/territorial/v1/manifest.json')==p.BASE_MANIFEST and p.digest(root/'dados/territorial/60plus_r1/manifest.json')==p.PLUS_MANIFEST,'frozen manifest hashes')
    inv={s['filename']:s for s in p.read(root/'territorial_release_audit.json')['sources']}
    std,standard_sha=st.standard_reference(root)
    manifest={'schema_version':1,'version':'territorial-sex-candidate-r1','status':'candidate_not_published',
        'base_manifest_sha256':p.BASE_MANIFEST,'plus_manifest_sha256':p.PLUS_MANIFEST,
        'standard_population_sha256':standard_sha,'years':{}}
    summary={'status':'incomplete','approved_years':[],'failed_years':{},'years':{},'totals':{}}
    totals=Counter();all_limits={};sizes=[];total_deaths=Counter();total_births=Counter()
    all_audit=[]
    for y in range(2010,2026):
        path=a.artifacts/f'rd0401-series-{y}'
        try:
            source=p.read(path/'sources.json')
            p.must(source['passed'] and source['year']==y,'sources incomplete')
            files={s['filename']:s for s in source['sources']}
            p.must(set(files)=={f'SIM_{y}.zip',f'SINASC_{y}.zip','ibge_2024_quinquenal.xlsx'},'source inventory')
            p.must(all(s['status']=='verified' and s['actual_sha256']==s['expected_sha256']==inv[n]['sha256'] for n,s in files.items()),'source SHA-256')
            d=p.read(path/'audit.json')
            p.must(d['status']=='passed' and d['year']==y and d['territories']==33,'annual audit completeness')
            p.must(d['verified_sources']=={n:s['actual_sha256'] for n,s in files.items()},'audit source binding')
            p.must(d['base_manifest_sha256']==p.BASE_MANIFEST and d['plus_manifest_sha256']==p.PLUS_MANIFEST and d['standard_population_sha256']==standard_sha,'audit manifest binding')
            p.must(d['data_status']==('preliminary' if y==2025 else 'published'),'annual status')
            p.must(set(d['candidate_files'])==set(p.ibge.GEOGRAPHIES),'geo coverage')
            p.must(d['summary']['profiles_reconciled']==957,'profile coverage')
            ls=p.read(path/'limits.json');p.must(len(ls)==d['limits_count'] and '0' in ls,'Garwood lookup')
            for n,b in ls.items():
                p.must(str(int(n))==n and int(n)>=0 and len(b)==2 and 0<=b[0]<=int(n)<=b[1] and b[1]>0,'Garwood lookup bounds')
                if n in all_limits:p.must(all(math.isclose(v,w,abs_tol=1e-12,rel_tol=1e-12) for v,w in zip(b,all_limits[n])),'lookup mismatch across years')
            year_size=[]
            for geo,m in d['candidate_files'].items():
                f=path/m['path'];raw=f.read_bytes()
                p.must(len(raw)==m['stored_bytes'] and hashlib.sha256(raw).hexdigest()==m['stored_sha256'],'candidate stored bytes/hash')
                obj=p.store.decode(json.loads(raw),m)
                p.must(obj['year']==y and obj['territory']==geo and obj['data_status']==d['data_status'],'candidate identity')
                p.must(obj['base_raw_sha256']==bm['years'][str(y)]['files'][geo]['raw_sha256'] and obj['plus_raw_sha256']==pm['years'][str(y)]['files'][geo]['raw_sha256'],'candidate frozen binding')
                p.must(obj['standard_population_sha256']==standard_sha and set(obj['profiles'])==set(p.PROFILES+p.RESIDUALS),'candidate content')
                for k,pr in obj['profiles'].items():
                    p.must(set(pr['counts'])==set(p.SEXS) and set(pr['denominator'])==set(p.SEXS) and pr['denominator']['unknown'] is None,'candidate sex shape')
                    if k not in p.RESIDUALS:
                        for s in p.SEXS:
                            p.must(sum(pr['counts'][s].values())==pr['sex_counts'][s],'candidate marginal')
                            if pr['denominator'][s] is not None:
                                p.must(str(pr['sex_counts'][s]) in ls and all(str(n) in ls for n in pr['counts'][s].values()),'Garwood count coverage')
                year_size.append(len(raw))
            p.must(sum(year_size)==d['summary']['candidate_stored_bytes'],'year byte sum')
            # Check actual 2024 published pilot rates/counts remain identical.
            if y==2024:
                pilot=p.read(root/'estudos/rd0401_pilot_2024_audit.json')
                p.must(d['national']['sample']==pilot['national']['sample'] and d['sp']['sample']==pilot['sp']['sample'],'pilot regression')
                summary['pilot_2024_regression']='passed'
            dest=a.output/'audit'/str(y);dest.mkdir(parents=True,exist_ok=True)
            for name in ('sources.json','audit.json','limits.json'):shutil.copyfile(path/name,dest/name)
            for geo,m in d['candidate_files'].items():p.store.write(a.output/m['path'],(path/m['path']).read_bytes())
            all_limits.update(ls);totals.update(d['summary']);sizes.extend(year_size)
            total_deaths.update(d['national']['deaths']);total_births.update(d['national']['births'])
            summary['approved_years'].append(y)
            summary['years'][str(y)]={'data_status':d['data_status'],'national_deaths':d['national']['deaths'],'national_births':d['national']['births'],'national_death_domain':d['national']['death_domain'],'national_birth_domain':d['national']['birth_domain'],'national_sample':d['national']['sample'],
                 'national_standardized':d['national']['standardized'],'summary':d['summary'],'sim_original_margin_checks':d['sim_original_margin_checks'],'source_hashes':d['verified_sources'],'elapsed_s':d['elapsed_s']}
            manifest['years'][str(y)]={'data_status':d['data_status'],'files':d['candidate_files'],'verified_sources':d['verified_sources']}
        except Exception as e:
            summary['failed_years'][str(y)]=f'{type(e).__name__}: {e}'
            # Preserve source outcome even if the annual analysis failed or hash diverged.
            if (path/'sources.json').is_file():
                dest=a.output/'failed'/str(y);dest.mkdir(parents=True,exist_ok=True)
                shutil.copyfile(path/'sources.json',dest/'sources.json')
    summary['totals']=dict(totals);summary['national_deaths']=dict(total_deaths);summary['national_births']=dict(total_births)
    summary['payload_size']={'sum':sum(sizes),'min':min(sizes) if sizes else None,'median':statistics.median(sizes) if sizes else None,'max':max(sizes) if sizes else None}
    if summary['failed_years']:
        p.store.write(a.output/'summary.json',p.store.canonical(summary))
        print(json.dumps({k:v for k,v in summary.items() if k!='years'},ensure_ascii=False,indent=2),flush=True)
        raise SystemExit('Incomplete 2010–2025 candidate; no complete manifest')
    p.must(len(sizes)==528 and totals['profiles_reconciled']==15312,'complete coverage')
    p.must(sum(total_deaths.values())==21940562 and total_deaths['unknown']==9428,'prior frozen national reconciliation')
    summary['status']='passed';summary['garwood_distinct_counts']=len(all_limits)
    lookup=p.store.canonical(all_limits);p.store.write(a.output/'poisson_counts.json',lookup)
    manifest['poisson_counts_sha256']=hashlib.sha256(lookup).hexdigest()
    manifest['summary']=summary['totals'];manifest['summary_sha256']=hashlib.sha256(p.store.canonical(summary)).hexdigest()
    p.store.write(a.output/'manifest.json',p.store.canonical(manifest))
    p.store.write(a.output/'summary.json',p.store.canonical(summary))
    print(json.dumps({k:v for k,v in summary.items() if k!='years'},ensure_ascii=False,indent=2),flush=True)
if __name__=='__main__':main()
