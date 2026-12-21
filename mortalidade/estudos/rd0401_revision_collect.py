"""Combine validated 2010–24 artifact and revised 2025; retain mixed-edition provenance."""
from pathlib import Path
from collections import Counter
import argparse,json,math,shutil
import rd0401_revision_2025 as r
import rd0401_series as p
PARTIAL_SHA='140c51d055b3c16b61b681db4cdf48060f48ad17ebbc79f3e451b211bc4ba08a'
def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--partial',type=Path,required=True);a.add_argument('--revised',type=Path,required=True);a.add_argument('--output',type=Path,required=True);a=a.parse_args()
    old=a.partial;new=a.revised;out=a.output;out.mkdir(parents=True,exist_ok=True)
    p.must(p.digest(old/'summary.json')==PARTIAL_SHA,'prior validated artifact summary SHA')
    old_summary=p.read(old/'summary.json');p.must(old_summary['approved_years']==list(range(2010,2025)) and set(old_summary['failed_years'])=={'2025'},'prior coverage')
    source=p.read(new/'sources.json');p.must(source['passed'] and {x['filename']:x['actual_sha256'] for x in source['sources']}==r.SOURCE_REV,'new source authentication')
    bmroot=p.ROOT/'dados/territorial/v1';pmroot=p.ROOT/'dados/territorial/60plus_r1'
    p.must(p.digest(bmroot/'manifest.json')==p.BASE_MANIFEST and p.digest(pmroot/'manifest.json')==p.PLUS_MANIFEST,'published hashes')
    bm=p.read(bmroot/'manifest.json');pm=p.read(pmroot/'manifest.json')
    nbroot=new/'revised_base';nproot=new/'revised_60plus';nb=p.read(nbroot/'manifest.json');np=p.read(nproot/'manifest.json')
    na=p.read(new/'audit.json');p.must(na['status']=='passed' and na['verified_sources']==r.SOURCE_REV and na['revision']==r.VERSION,'new annual audit')
    p.must(p.digest(nbroot/'manifest.json')==na['base_manifest_sha256']==np['base_manifest_sha256'] and p.digest(nproot/'manifest.json')==na['plus_manifest_sha256'],'new manifest binding')
    p.must(na['comparison_sha256']==p.digest(new/'comparison.json'),'comparison hash')
    cmp=p.read(new/'comparison.json')
    p.must(cmp['old_source_hashes']==r.OLD and cmp['new_source_hashes']==r.SOURCE_REV,'comparison sources')
    stdsha=na['standard_population_sha256'];totals=Counter();deaths=Counter();births=Counter();limits={};all_sizes=[]
    manifest={'schema_version':1,'version':'territorial-sex-candidate-r2','status':'experimental_not_published',
        'scope':'2010–2024 original frozen edition; 2025 revised preliminary candidate',
        'standard_population_sha256':stdsha,'frozen_base_manifest_sha256':p.BASE_MANIFEST,
        'frozen_plus_manifest_sha256':p.PLUS_MANIFEST,'revised_2025_base_manifest_sha256':na['base_manifest_sha256'],
        'revised_2025_plus_manifest_sha256':na['plus_manifest_sha256'],'years':{}}
    inv={s['filename']:s['sha256'] for s in p.read(p.ROOT/'territorial_release_audit.json')['sources']}
    for year in range(2010,2026):
        yy=str(year);is_new=year==2025
        srcdir=new if is_new else old/'audit'/yy
        d=p.read(srcdir/'audit.json');sources=p.read(srcdir/'sources.json')
        file_hashes={n:inv[n] for n in (f'SIM_{year}.zip',f'SINASC_{year}.zip','ibge_2024_quinquenal.xlsx')} if not is_new else r.SOURCE_REV
        p.must(d['verified_sources']==file_hashes and sources['passed'] and {x['filename']:x['actual_sha256'] for x in sources['sources']}==file_hashes,'year source hash')
        p.must(d['status']=='passed' and d['year']==year and d['summary']['profiles_reconciled']==957 and d['territories']==33 and d['standard_population_sha256']==stdsha,'annual audit')
        b,plus=(nb,np) if is_new else (bm,pm)
        bh,ph=(na['base_manifest_sha256'],na['plus_manifest_sha256']) if is_new else (p.BASE_MANIFEST,p.PLUS_MANIFEST)
        p.must(d['base_manifest_sha256']==bh and d['plus_manifest_sha256']==ph,'annual manifest hash')
        cand=new if is_new else old
        ls=p.read(srcdir/'limits.json');p.must(len(ls)==d['limits_count'] and '0' in ls,'lookup coverage')
        for k,v in ls.items():
            n=int(k);p.must(str(n)==k and 0<=v[0]<=n<=v[1] and v[1]>0,'lookup interval')
            if k in limits:p.must(all(math.isclose(x,y,rel_tol=1e-12,abs_tol=1e-12) for x,y in zip(v,limits[k])),'lookup consistency')
        limits.update(ls)
        p.must(set(d['candidate_files'])==set(p.ibge.GEOGRAPHIES),'geography coverage')
        sizes=[]
        for geo,m in d['candidate_files'].items():
            path=cand/m['path'];raw=path.read_bytes();p.must(p.store.sha(raw)==m['stored_sha256'] and len(raw)==m['stored_bytes'],'candidate bytes')
            obj=p.store.decode(json.loads(raw),m)
            p.must(obj['year']==year and obj['territory']==geo and obj['data_status']==d['data_status'] and obj['source_hashes']=={k:file_hashes[n] for k,n in [('sim',f'SIM_{year}.zip'),('sinasc',f'SINASC_{year}.zip'),('ibge','ibge_2024_quinquenal.xlsx')]},'payload source identity')
            p.must(obj['base_raw_sha256']==b['years'][yy]['files'][geo]['raw_sha256'] and obj['plus_raw_sha256']==plus['years'][yy]['files'][geo]['raw_sha256'],'payload dependency')
            p.must(set(obj['profiles'])==set(p.PROFILES+p.RESIDUALS),'profile coverage')
            for g,q in obj['profiles'].items():
                p.must(set(q['counts'])==set(p.SEXS) and set(q['denominator'])==set(p.SEXS) and q['denominator']['unknown'] is None,'profile structure')
                if g not in p.RESIDUALS:
                    for s in p.SEXS:
                        p.must(sum(q['counts'][s].values())==q['sex_counts'][s],'sex profile sum')
                        if q['denominator'][s] is not None:p.must(str(q['sex_counts'][s]) in ls and all(str(n) in ls for n in q['counts'][s].values()),'lookup coverage of payload')
            if is_new:
                # Independently decode revised parent and 60+ payloads, verify their complete margins.
                base,bsha=p.load_envelope(nbroot,year,geo,b);sup,psha=p.load_envelope(nproot,year,geo,plus)
                for root,meta in [(nbroot,b['years'][yy]['files'][geo]),(nproot,plus['years'][yy]['files'][geo])]:
                    p.must(p.digest(root/meta['path'])==meta['stored_sha256'],'revised dependency stored hash')
                p.must(sup['base_raw_sha256']==bsha and obj['plus_raw_sha256']==psha,'revised links')
                for g,prof in r.profiles(base['territory'],sup['profile']).items():
                    q=obj['profiles'][g]
                    p.must(p.positive(p.sum_counter(q['counts'][s] for s in p.SEXS))==p.positive(prof['counts']) and q['sex_counts']==prof['sex'],'revised dependency margins')
            p.store.write(out/m['path'],raw);sizes.append(len(raw))
        p.must(sum(sizes)==d['summary']['candidate_stored_bytes'],'year byte sum');all_sizes.extend(sizes)
        totals.update(d['summary']);deaths.update(d['national']['deaths']);births.update(d['national']['births'])
        if not is_new:
            p.must(d['national']['deaths']==old_summary['years'][yy]['national_deaths'] and d['national']['births']==old_summary['years'][yy]['national_births'],'unchanged national prior results')
        manifest['years'][yy]={'edition':'revised_2025_candidate' if is_new else 'frozen_original',
            'data_status':d['data_status'],'base_manifest_sha256':bh,'plus_manifest_sha256':ph,'verified_sources':file_hashes,'files':d['candidate_files']}
        target=out/'audit'/yy;target.mkdir(parents=True,exist_ok=True)
        for name in ('sources.json','audit.json','limits.json'):shutil.copyfile(srcdir/name,target/name)
    p.must(len(all_sizes)==528 and totals['profiles_reconciled']==15312 and totals['profile_sex_rates_checked']==27456,'all measure coverage')
    p.must(sum(deaths.values())==sum(old_summary['national_deaths'].values())+sum(na['national']['deaths'].values()),'combined national deaths')
    p.must(sum(births.values())==sum(old_summary['national_births'].values())+sum(na['national']['births'].values()),'combined national births')
    for name in ('revised_base','revised_60plus'):shutil.copytree(new/name,out/name)
    for name in ('comparison.json','aggregate_limits.json'):shutil.copyfile(new/name,out/name)
    lookup=p.store.canonical(limits);p.store.write(out/'poisson_counts.json',lookup)
    manifest['poisson_counts_sha256']=p.store.sha(lookup);manifest['comparison_sha256']=na['comparison_sha256']
    summary={'status':'passed_experimental_not_published','years':list(range(2010,2026)),
        'prior_partial_summary_sha256':PARTIAL_SHA,'revised_2025_status':'preliminary','revised_2025_sources':r.SOURCE_REV,
        'national_deaths':dict(deaths),'national_births':dict(births),'totals':dict(totals),'garwood_distinct_counts':len(limits),
        'revised_2025_national_deaths':na['national']['deaths'],'revised_2025_national_births':na['national']['births'],
        'comparison_national':{k:cmp['geographies']['0'][k] for k in ('deaths','births','population')},
        'revised_2025_audit_sha256':p.digest(new/'audit.json'),'comparison_sha256':na['comparison_sha256']}
    manifest['summary_sha256']=p.store.sha(p.store.canonical(summary))
    r.save(out/'summary.json',summary);r.save(out/'manifest.json',manifest)
    print(json.dumps(summary,ensure_ascii=False,indent=2),flush=True)
if __name__=='__main__':main()
