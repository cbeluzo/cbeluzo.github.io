"""RD-04.01: read-only audit and SYNTHETIC compression experiment.

Run against frozen repository data; sample the base nationally (2010-25)
and all territories in 2024; inspect all real 60+ supplements. No individual
records, estimated mortality by sex, or synthetic cause tables are emitted.
Requires Python >=3.11, numpy==2.3.5 for the size experiment.
"""
from __future__ import annotations
import argparse
from collections import Counter
import base64
import gzip
import hashlib
import json
from pathlib import Path
import statistics

import numpy as np

SEXS = ('male', 'female', 'unknown')
YEARS = tuple(range(2010, 2026))
V1_SHA = 'd94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28'
PLUS_SHA = '828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213'

def digest(b):
    return hashlib.sha256(b).hexdigest()

def require(ok, message):
    if not ok:
        raise ValueError(message)

def raw_json(x):
    return (json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(',', ':'), allow_nan=False)+'\n').encode()

def load_manifest(root, expected):
    raw=(root/'manifest.json').read_bytes()
    require(digest(raw)==expected, f'{root}: manifest digest')
    return json.loads(raw)

def decode(root, meta, year, geo):
    f=root/meta['path']
    b=f.read_bytes()
    require(len(b)==meta['stored_bytes'], f'{f}: stored bytes')
    e=json.loads(b)
    require(e['encoding']=='gzip+base64', f'{f}: encoding')
    gz=base64.b64decode(e['data'],validate=True)
    require(len(gz)==meta['gzip_bytes'], f'{f}: gzip bytes')
    raw=gzip.decompress(gz)
    require(len(raw)==meta['raw_bytes'] and digest(raw)==meta['raw_sha256'], f'{f}: raw integrity')
    data=json.loads(raw)
    require(data['year']==year and data['code']==geo, f'{f}: identity')
    return data

def verify_profile(p):
    require(set(p['sex'])==set(SEXS), 'sex categories')
    require(all(type(x)==int and x>=0 for x in p['sex'].values()), 'sex counts')
    require(sum(p['sex'].values())==sum(p['counts'].values())==p['total'], 'margins')

def summary(p):
    verify_profile(p)
    d=p['total']
    return {'total':d,**p['sex'],'unknown_percent':100*p['sex']['unknown']/d if d else None}

def synthetic_size(profiles, year, geo, base_hash, plus_hash, rng):
    # Each independent profile preserves BOTH its observed cause and sex
    # margins, but the hypothetical intersections are NOT observed data.
    # Overlapping profiles are not jointly coherent in this experiment.
    # No synthetic counts are written or displayed.
    result={'schema_version':1,'year':year,'geo':geo,
            'base_raw_sha256':base_hash,'plus_raw_sha256':plus_hash,
            'synthetic_benchmark_only':True,'profiles':{}}
    for p in profiles:
        verify_profile(p)
        keys=sorted(p['counts']); counts=np.array([p['counts'][k] for k in keys], dtype=np.int64)
        if len(keys):
            u=rng.multivariate_hypergeometric(counts, p['sex']['unknown'], method='marginals')
            m=rng.multivariate_hypergeometric(counts-u, p['sex']['male'], method='marginals')
            f=counts-u-m
        else:
            m=f=u=np.array([],dtype=np.int64)
        require([int(a.sum()) for a in (m,f,u)]==[p['sex'][s] for s in SEXS], 'synthetic sex margin')
        require(np.array_equal(m+f+u,counts), 'synthetic cause margin')
        result['profiles'][p['id']]={
            sex:{k:int(v) for k,v in zip(keys,values) if v}
            for sex,values in zip(SEXS,(m,f,u))
        }
    raw=raw_json(result); gz=gzip.compress(raw,compresslevel=9,mtime=0)
    envelope=raw_json({'encoding':'gzip+base64','data':base64.b64encode(gz).decode('ascii')})
    return len(envelope)

def distribution(entries):
    return {'min':min(entries),'median':statistics.median(entries),'max':max(entries),'sum':sum(entries)}

def reconcile(data, profiles, geos):
    ufs=[g for g in geos if len(g)==2]
    for parent in ('0','1','2','3','4','5'):
        children=[g for g in ufs if parent=='0' or g.startswith(parent)]
        for p in profiles:
            for s in SEXS:
                require(data[parent][p]['sex'][s]==sum(data[g][p]['sex'][s] for g in children),f'{parent}/{p}/{s} geographic sex reconciliation')
    return 6*len(profiles)*len(SEXS)

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--v1',type=Path,required=True)
    cli.add_argument('--v1-manifest-root',type=Path)
    cli.add_argument('--plus',type=Path,required=True)
    cli.add_argument('--output',type=Path,required=True)
    a=cli.parse_args()
    v1=load_manifest(a.v1_manifest_root or a.v1,V1_SHA); plus=load_manifest(a.plus,PLUS_SHA)
    geos=sorted(v1['territories']);require(len(geos)==33,'geography count')
    require(plus['base_manifest_sha256']==V1_SHA,'supplement source')
    sizes=[]; national={}; year2024={}; allplus={}; plus_recon=0
    for y in YEARS:
        components={}
        for g in geos:
            meta=plus['years'][str(y)]['files'][g]; p=decode(a.plus,meta,y,g)
            require(p['base_raw_sha256']==v1['years'][str(y)]['files'][g]['raw_sha256'],'linked v1 SHA')
            verify_profile(p['profile']);components[g]={'60+': p['profile']}
        plus_recon+=reconcile(components,['60+'],geos)
        allplus[y]=components
    rng=np.random.default_rng(4012026)
    for y in YEARS:
        for g in (geos if y==2024 else ['0']):
            meta=v1['years'][str(y)]['files'][g]; p=decode(a.v1,meta,y,g)
            t=p['territory']; original=[t['overall'],*t['profiles'],t['older90plus']]
            profiles=original+[allplus[y][g]['60+']]
            require(len(profiles)==29 and len({p['id'] for p in profiles})==29,'29 profiles')
            for pp in profiles: verify_profile(pp)
            ix={p['id']:p for p in profiles}
            age60=Counter()
            for k in [str(n) for n in range(60,101,5)]: age60.update(ix[k]['sex'])
            require(dict(age60)==ix['60+']['sex'],'60+ sex reconciliation against base sample')
            if g=='0':
                national[str(y)]={k:summary(ix[k]) for k in ('all','infantil','neonatal','60+')}
            if y==2024: year2024[g]=ix
            packed=synthetic_size(profiles,y,g,meta['raw_sha256'],plus['years'][str(y)]['files'][g]['raw_sha256'],rng)
            sizes.append({'year':y,'geo':g,'synthetic_bytes':packed})
    rec=reconcile(year2024,list(year2024['0']),geos)
    ufs=[g for g in geos if len(g)==2]
    total=Counter()
    for y in YEARS: total.update({s:national[str(y)]['all'][s] for s in SEXS})
    total['total']=sum(total[s] for s in SEXS); total['unknown_percent']=100*total['unknown']/total['total']
    annual_plus=Counter()
    for y in YEARS: annual_plus.update(allplus[y]['0']['60+']['sex'])
    annual_plus['total']=sum(annual_plus[s] for s in SEXS);annual_plus['unknown_percent']=100*annual_plus['unknown']/annual_plus['total']
    def uf_extreme(k):
        rows=[{'geo':g,**summary(year2024[g][k])} for g in ufs]
        valid=[r for r in rows if r['unknown_percent'] is not None]
        return {'max_unknown':max(valid,key=lambda r:r['unknown_percent']), 'min_unknown':min(valid,key=lambda r:r['unknown_percent'])}
    sz24=[r['synthetic_bytes'] for r in sizes if r['year']==2024]
    national_sizes=[r['synthetic_bytes'] for r in sizes if r['geo']=='0']
    base_sizes=[f['stored_bytes'] for y in v1['years'].values() for f in y['files'].values()]
    out={'study':'RD-04.01','v1_manifest_sha256':V1_SHA,'plus_manifest_sha256':PLUS_SHA,
         'base_sample_shards':48,'base_profiles_checked':48*28,'plus_shards_checked':528,'sample_plus_profiles_checked_against_base':48,
         'base_sample_geographic_sex_checks_2024':rec,'plus_geographic_sex_checks':plus_recon,
         'national_all_2010_2025':dict(total),'national_60plus_2010_2025':dict(annual_plus),
         'national_annual':national,'sp2024':{k:summary(year2024['35'][k]) for k in ('all','infantil','neonatal','60+')},
         'uf2024_extremes':{k:uf_extreme(k) for k in ('all','infantil','neonatal','60+')},
         'base_shard_bytes':distribution(base_sizes),'base_plus_stored_bytes':v1['summary']['stored_bytes']+plus['summary']['stored_bytes'],
         'synthetic_experiment':{'seed':4012026,'numpy_version':np.__version__,'scope':'only sparse cause counts, no denominators, estimates, quality/scenarios, manifest or lookup; independent overlapping profiles, not real intersections',
           'sample_48_bytes':distribution([r['synthetic_bytes'] for r in sizes]),
           'national_16_bytes':distribution(national_sizes),'all_33_2024_bytes':distribution(sz24),'extrapolated_16_years_from_2024_bytes':16*sum(sz24),
           'sp2024_bytes':next(r['synthetic_bytes'] for r in sizes if r['year']==2024 and r['geo']=='35')}}
    a.output.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({k:v for k,v in out.items() if k!='national_annual'},ensure_ascii=False,indent=2))

if __name__=='__main__':
    main()
