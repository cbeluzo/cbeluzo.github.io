"""Isolated 2025 source revision. Compare, never replace the frozen publication."""
from pathlib import Path
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import argparse, json, hashlib, time
import rd0401_series as p
from rd0401_sources import acquire
import territorial_60plus as plus
import rd0401_series_stats as st
Y=2025
SOURCE_REV={
'SIM_2025.zip':'a9be79702f40c59dff4f0d3140645f5ed8cf07e07c81dfbfce3b80f71ff3d7c6',
'SINASC_2025.zip':'56e8f3c592cb72a2a5f6fcdbcf2f39f11b3f442b59f04886a64c7958edb94596',
'ibge_2024_quinquenal.xlsx':'57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb'}
OLD={'SIM_2025.zip':'70a7565b49192516b75afc7f4026277183d9d996c0cc4589d7fcf564a03b0909',
'SINASC_2025.zip':'f2b262e60da79e8c611a8b7fd19735e9b8bf0674711793e80cb32bfc0c8b7143',
'ibge_2024_quinquenal.xlsx':SOURCE_REV['ibge_2024_quinquenal.xlsx']}
VERSION='territorial-2025-revision-candidate-r1'
def save(path,obj):p.store.write(path,p.store.canonical(obj))
def members(code):return [u for u in p.sim.UFS if code=='0' or u.startswith(code)] if len(code)==1 else [code]
def source_inventory(root):
    sources={x['filename']:x for x in p.read(root/'territorial_release_audit.json')['sources'] if x['filename'] in SOURCE_REV}
    p.must({n:s['sha256'] for n,s in sources.items()}==OLD,'old inventory binding')
    return [{**s,'sha256':SOURCE_REV[n]} for n,s in sources.items()]
def acquire_revision(root,inputs,out):
    inputs.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=3) as pool: records=list(pool.map(lambda x:acquire(x,inputs),source_inventory(root)))
    for rec in records:rec['old_sha256']=OLD[rec['filename']]
    passed=all(r['status']=='verified' and r['actual_sha256']==SOURCE_REV[r['filename']] for r in records)
    save(out/'sources.json',{'year':Y,'passed':passed,'revision':VERSION,'sources':records})
    p.must(passed,'new sources differ from previously observed official hashes; stop')
def write_envelope(root,code,payload):
    data,meta=p.store.encode(payload);rel=f'{Y}/{code}.json'
    p.must(p.store.decode(json.loads(data),meta)==payload,'envelope roundtrip')
    p.store.write(root/rel,data)
    return {**meta,'path':rel,'stored_bytes':len(data),'stored_sha256':p.store.sha(data)}
def profiles(t,q):return {x['id']:x for x in [t['overall'],*t['profiles'],t['older90plus'],q]}
def diffmap(old,new):return {k:new.get(k,0)-old.get(k,0) for k in sorted(set(old)|set(new)) if old.get(k,0)!=new.get(k,0)}
def pair(old,new):return {'old':old,'new':new,'delta':new-old if old is not None and new is not None else None}
def profile_diff(old,new):
    p.must(old['id']==new['id'] and old['unit']==new['unit'],'unchanged profile contract')
    delta=diffmap(old['counts'],new['counts'])
    p.must(sum(delta.values())==new['total']-old['total'],'CID delta equals total difference')
    if old['unit']=='per_1000_population':p.must(old['denominator']==new['denominator'],'IBGE exposure unchanged')
    return {'deaths':pair(old['total'],new['total']),'denominator':pair(old['denominator'],new['denominator']),
            'rate':pair(old['rate'],new['rate']),'sex':{s:pair(old['sex'][s],new['sex'][s]) for s in p.SEXS},
            'cause_delta':delta,'changed_cid_cells':len(delta),'absolute_cid_delta_sum':sum(map(abs,delta.values())),
            'record_quality_delta':diffmap(old['record_quality'],new['record_quality']),
            'unclear_cause':pair(old['cause_quality']['unclear_cause'],new['cause_quality']['unclear_cause']),
            'old_top':[[x['code'],x['count']] for x in old['top']], 'new_top':[[x['code'],x['count']] for x in new['top']],
            'date_based_age_total':pair(old['sensitivity']['date_based_age_total'],new['sensitivity']['date_based_age_total']),
            'date_recoverable_unknown_age':pair(old['sensitivity']['date_recoverable_unknown_age'],new['sensitivity']['date_recoverable_unknown_age'])}
def audit_year(root,inputs,out):
    start=time.monotonic(); src=p.read(out/'sources.json')
    p.must(src['passed'] and {r['filename']:r['actual_sha256'] for r in src['sources']}==SOURCE_REV,'new source provenance')
    for n,h in SOURCE_REV.items():p.must(p.digest(inputs/n)==h,'new source bytes changed')
    oldbroot=root/'dados/territorial/v1';oldproot=root/'dados/territorial/60plus_r1'
    p.must(p.digest(oldbroot/'manifest.json')==p.BASE_MANIFEST and p.digest(oldproot/'manifest.json')==p.PLUS_MANIFEST,'frozen manifests')
    oldbm=p.read(oldbroot/'manifest.json');oldpm=p.read(oldproot/'manifest.json')
    p.must(oldpm['base_manifest_sha256']==p.BASE_MANIFEST,'frozen supplement link')
    baseline=p.sim.read_baseline(root/'dados/2025.js')
    # No comparison of new counts for equality with old source bytes; retain internal and
    # independent marginal checks, then compare differences against the old envelopes.
    cube,sd,aux,sim,simchecks=p.parse_sim(inputs/'SIM_2025.zip',None,Y,revised=True)
    print('SIM counted and reconciled',flush=True)
    bd,birth=p.parse_births(inputs/'SINASC_2025.zip',None,Y,revised=True)
    print('SINASC counted and reconciled',flush=True)
    pop=p.parse_pop(inputs/'ibge_2024_quinquenal.xlsx',baseline,Y)
    hashes={'sim':SOURCE_REV['SIM_2025.zip'],'sinasc':SOURCE_REV['SINASC_2025.zip'],'ibge':SOURCE_REV['ibge_2024_quinquenal.xlsx']}
    t={};q={};br=out/'revised_base';pr=out/'revised_60plus'
    bm={'schema_version':1,'version':VERSION,'status':'experimental_not_published','prior_manifest_sha256':p.BASE_MANIFEST,
        'years':{str(Y):{'data_status':'preliminary','population_reference_date':f'{Y}-07-01','source_hashes':hashes,'files':{}}}}
    pm={'schema_version':1,'version':VERSION+'-60plus','status':'experimental_not_published','prior_manifest_sha256':p.PLUS_MANIFEST,
        'years':{str(Y):{'data_status':'preliminary','files':{}}}}
    diff={};all_aggregate_counts={0};base_entry=bm['years'][str(Y)];plus_entry=pm['years'][str(Y)]
    for geo in p.ibge.GEOGRAPHIES:
        m=members(geo)
        n=sum(birth['states'][u].get('eligible',0) for u in m);p.must(n>0,'birth exposure')
        t[geo]=p.method.territory(geo,p.method.merge_state(sim['states'],m),n,pop[geo])
        q[geo]=plus.derive(t[geo])
        bpayload={'schema_version':1,'year':Y,'code':geo,'data_status':'preliminary','population_reference_date':f'{Y}-07-01','source_hashes':hashes,'territory':t[geo]}
        bmeta=base_entry['files'][geo]=write_envelope(br,geo,bpayload)
        ppayload={'schema_version':1,'version':pm['version'],'year':Y,'code':geo,'data_status':'preliminary','base_raw_sha256':bmeta['raw_sha256'],'profile':q[geo]}
        plus_entry['files'][geo]=write_envelope(pr,geo,ppayload)
        oldb,oldbsha=p.load_envelope(oldbroot,Y,geo,oldbm);oldp,oldpsha=p.load_envelope(oldproot,Y,geo,oldpm)
        p.must(oldp['base_raw_sha256']==oldbsha and oldb['data_status']=='preliminary' and oldb['territory']['metadata']==t[geo]['metadata'],'old envelope binding')
        p.must(oldb['territory']['population']==t[geo]['population'],'immutable population')
        ap=profiles(oldb['territory'],oldp['profile']);np=profiles(t[geo],q[geo])
        p.must(set(ap)==set(np)==set(p.PROFILES),'all profile coverage')
        diff[geo]={'name':t[geo]['metadata']['name'],'births':pair(oldb['territory']['births'],t[geo]['births']),
            'deaths':pair(oldb['territory']['deaths'],t[geo]['deaths']),'population':pair(oldb['territory']['population'],t[geo]['population']),
            'sim_audit_delta':diffmap(oldb['territory']['audit']['sim'],t[geo]['audit']['sim']),
            'subperiod_audit_delta':diffmap(oldb['territory']['audit']['subperiod'],t[geo]['audit']['subperiod']),
            'unknown_age_cid_delta':diffmap(oldb['territory']['audit']['unknown_age_by_cause'],t[geo]['audit']['unknown_age_by_cause']),
            'unknown_subperiod_cid_delta':diffmap(oldb['territory']['audit']['unknown_infant_subperiod_by_cause'],t[geo]['audit']['unknown_infant_subperiod_by_cause']),
            'profiles':{g:profile_diff(ap[g],np[g]) for g in p.PROFILES},
            'old_base_raw_sha256':oldbsha,'old_plus_raw_sha256':oldpsha}
        for x in np.values():
            if x['denominator'] is not None:all_aggregate_counts.update([x['total'],*x['counts'].values()])
    result={'schema_version':1,'year':Y,'data_status':'preliminary','population_reference_date':f'{Y}-07-01','territories':t}
    p.method.validate_year(result);pluschecks=plus.reconcile(Y,q)
    save(br/'manifest.json',bm);pm['base_manifest_sha256']=p.digest(br/'manifest.json');save(pr/'manifest.json',pm)
    # Preserve all distribution differences, including aggregate source exclusions.
    srcdiff={k:diffmap(oldbm['years'][str(Y)]['source_audit'][k],new['source_audit']) for k,new in [('sim',sim),('sinasc',birth)]}
    for geo in ('0',*p.ibge.REGIONS):
        m=members(geo)
        for g in p.PROFILES:
            parent=diff[geo]['profiles'][g]['cause_delta'];u=p.sum_counter(diff[x]['profiles'][g]['cause_delta'] for x in m)
            p.must(parent=={k:n for k,n in u.items() if n},'geographic delta reconciliation')
        for key in ('births','deaths'):p.must(diff[geo][key]['delta']==sum(diff[x][key]['delta'] for x in m),'geographic source delta')
    std,stdsha=st.standard_reference(root);maps={};totals=Counter();lc=set();meta={};report={}
    for geo in p.ibge.GEOGRAPHIES:
        m=members(geo)
        maps[geo],stat,counts,x,report[geo]=p.project_geo(geo,p.sum_counter(cube[u] for u in m),
            p.sum_counter(sd[u] for u in m),p.sum_counter(bd[u] for u in m),p.sum_counter(aux[u] for u in m),
            pop[geo],br,pr,bm,pm,Y,std,stdsha,out)
        totals.update(stat);lc.update(counts);meta[geo]=x
    for geo in ('0',*p.ibge.REGIONS):
        for g in (*p.PROFILES,*p.RESIDUALS):
            for s in p.SEXS:
                p.must(maps[geo][g][s]==p.sum_counter(maps[u][g][s] for u in members(geo)),'sex geography reconciliation')
                totals['geographic_sex_cause_reconciliations']+=1
    for key in ('death_domain','birth_domain'):p.must(not report['0'][key].get('other_nonstandard',0),'unexpected sex domain')
    p.must(sum(report['0']['deaths'].values())==sim['source_audit']['eligible'] and sum(report['0']['births'].values())==birth['source_audit']['eligible'],'independent national eligible count')
    save(out/'limits.json',{str(n):list(p.method.poisson_limits(n)) for n in sorted(lc)})
    save(out/'aggregate_limits.json',{str(n):list(p.method.poisson_limits(n)) for n in sorted(all_aggregate_counts)})
    save(out/'comparison.json',{'year':Y,'old_source_hashes':OLD,'new_source_hashes':SOURCE_REV,'source_audit_delta':srcdiff,'geographies':diff})
    s={'status':'passed','year':Y,'data_status':'preliminary','revision':VERSION,'scope':'candidate only; not published',
        'verified_sources':SOURCE_REV,'prior_base_manifest_sha256':p.BASE_MANIFEST,'prior_plus_manifest_sha256':p.PLUS_MANIFEST,
        'base_manifest_sha256':p.digest(br/'manifest.json'),'plus_manifest_sha256':p.digest(pr/'manifest.json'),
        'standard_population_sha256':stdsha,'territories':len(t),'sim_original_margin_checks':simchecks,
        'source_audits':{'sim':sim['source_audit'],'sinasc':birth['source_audit']},
        'summary':dict(totals),'aggregate_60plus_geographic_checks':pluschecks,'national':report['0'],'sp':report['35'],
        'territory_audit':report,'candidate_files':meta,'limits_count':len(lc),'aggregate_limits_count':len(all_aggregate_counts),
        'comparison_sha256':p.digest(out/'comparison.json'),'elapsed_s':round(time.monotonic()-start,2)}
    save(out/'audit.json',s)
    national=diff['0'];keys=('all','infantil','neonatal','60+','90+')
    print(json.dumps({'status':'passed','summary':dict(totals),'national':{k:national[k] for k in ('deaths','births','population')},
        'selected_profiles':{g:{k:national['profiles'][g][k] for k in ('deaths','denominator','rate','changed_cid_cells')} for g in keys},
        'source_audit_delta':srcdiff},ensure_ascii=False,indent=2),flush=True)
def main():
    cli=argparse.ArgumentParser(description=__doc__);cli.add_argument('--inputs',type=Path,required=True);cli.add_argument('--output',type=Path,required=True)
    a=cli.parse_args();a.output.mkdir(parents=True,exist_ok=True)
    acquire_revision(p.ROOT,a.inputs,a.output);audit_year(p.ROOT,a.inputs,a.output)
if __name__=='__main__':main()
