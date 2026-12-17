"""Integrate audited SIM, SINASC and IBGE numerators and denominators."""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from functools import lru_cache
import hashlib
import json
import math
from pathlib import Path

from scipy.stats import chi2
import territorial_sim as sim
import territorial_sinasc as sinasc
import territorial_ibge as ibge

HERE=Path(__file__).parent
YEARS=tuple(range(2010,2026))
UFS=ibge.UFS
GEOS=ibge.GEOGRAPHIES
AGE_IDS=tuple(str(a) for a in range(0,101,5))
CHILD_IDS=('infantil','neonatal','precoce','tardia','pos')
PROFILE_IDS=AGE_IDS+CHILD_IDS
AGE_90_IDS=('90','95','100')
SMALL_COUNT=20
SCALE=1000
SCHEMA_VERSION=1
REFERENCE_COMMIT='b734c3f1acc38a5261fd01f3947ab73308bd169f'


def check(a,b,context):
    if a!=b:
        raise ValueError(f'{context}: {a!r} != {b!r}')


def close(a,b,context):
    if a is None or b is None:
        check(a,b,context)
    elif not math.isclose(a,b,rel_tol=1e-10,abs_tol=1e-10):
        raise ValueError(f'{context}: {a!r} != {b!r}')


def read_json(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def digest(path):
    with Path(path).open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()


def write_json(path,data):
    temp=path.with_suffix('.tmp')
    temp.write_text(json.dumps(data,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)+'\n',encoding='utf-8')
    temp.replace(path)


@lru_cache(maxsize=None)
def poisson_limits(n):
    """Two-sided Garwood 95% count interval, exact under a Poisson model."""
    if type(n) is not int or n<0:
        raise ValueError('Poisson count must be a nonnegative integer')
    lower=0.0 if n==0 else float(chi2.ppf(.025,2*n)/2)
    upper=float(chi2.ppf(.975,2*(n+1))/2)
    return lower,upper


def rate(n,den):
    if den is None:
        return None
    if type(den) is not int or den<=0:
        raise ValueError('Denominator must be a positive integer or null')
    return SCALE*n/den


def estimate(n,den):
    value=rate(n,den)
    if den is None:
        ci=None
        width=None
    else:
        ci=[rate(x,den) for x in poisson_limits(n)]
        width=(ci[1]-ci[0])/value if n else None
    return {'rate':value,'ci95':ci,'relative_ci_width':width,
            'precision_flag':'no_denominator' if den is None else 'zero_count' if n==0 else 'small_count' if n<SMALL_COUNT else 'none'}


def cause_kind(code):
    return 'missing' if code=='SEM' else 'invalid_format' if code=='INV' else 'ill_defined' if code.startswith('R') else 'recorded_category'


def count_quality(c):
    ill=sum(n for k,n in c.items() if k.startswith('R'))
    missing=c.get('SEM',0); invalid=c.get('INV',0); total=sum(c.values())
    unclear=ill+missing+invalid
    return {'ill_defined':ill,'cause_missing':missing,'cause_invalid_format':invalid,
            'unclear_cause':unclear,'unclear_cause_share':100*unclear/total if total else None}


def rank(c):
    return sorted(((k,n) for k,n in c.items() if n>0),key=lambda z:(-z[1],z[0]))[:10]


def merge_state(states,codes):
    """Sum disjoint UF counts before any rate, ranking or share is calculated."""
    merged={key:Counter() for key in ('totals','subperiod_audit')}
    merged.update({key:defaultdict(Counter) for key in (
        'groups','alt','recovered','sex','quality','children','child_sex','child_quality')})
    for uf in codes:
        st=states[uf]
        for key in ('totals','subperiod_audit'):
            merged[key].update(st[key])
        for key in ('groups','alt','recovered','sex','quality','children','child_sex','child_quality'):
            for group,counts in st[key].items():
                merged[key][group].update(counts)
    return merged


def combined(group_map,ids):
    out=Counter()
    for g in ids:
        out.update(group_map.get(g,{}))
    return out


def positive_dict(counts):
    return dict(+Counter(counts))


def cause_top(counts,den,uncertain_age,unclear):
    total=sum(counts.values()); uncertain_n=sum(uncertain_age.values())
    out=[]
    for code,n in rank(counts):
        kind=cause_kind(code)
        possible=uncertain_age.get(code,0)
        # Unknown-age cases are separately allocated in worst-case bounds, per group.
        lo_d=total+uncertain_n-possible
        hi_d=total+possible
        age_share=[100*n/lo_d if lo_d else None,100*(n+possible)/hi_d if hi_d else None]
        entry={'code':code,'count':n,'kind':kind,'share_percent':100*n/total,
               **estimate(n,den),'age_uncertainty_share_bounds':age_share,
               'age_uncertainty_rate_bounds':[rate(n,den),rate(n+possible,den)] if den is not None else None}
        if kind=='recorded_category' and total>unclear:
            proportional=n*total/(total-unclear)
            entry['unclear_cause_proportional_scenario']={
                'count':proportional,'rate':rate(proportional,den),
                'share_percent':100*proportional/total
            }
            entry['unclear_cause_rate_bounds']=[rate(n,den),rate(n+unclear,den)] if den is not None else None
        else:
            entry['unclear_cause_proportional_scenario']=None
            entry['unclear_cause_rate_bounds']=None
        out.append(entry)
    return out


def profile(g, counts, den, unit, sex, quality, uncertain_age,
            alternate=None,recovered=None,legacy_births=None,den_reason=None):
    c=Counter(counts); d=sum(c.values()); u=sum(uncertain_age.values())
    check(sum(sex.values()),d,f'{g} sex total')
    q=count_quality(c)
    data={
        'id':g,'total':d,'counts':positive_dict(c),'denominator':den,'unit':unit,
        'denominator_unavailable_reason':den_reason,
        **estimate(d,den),
        'top':cause_top(c,den,uncertain_age,q['unclear_cause']),
        'sex':{'male':sex.get('1',0),'female':sex.get('2',0),'unknown':d-sex.get('1',0)-sex.get('2',0)},
        'cause_quality':q,'record_quality':positive_dict(quality),
        'sensitivity':{
            'possible_unassigned_age_or_infant_subperiod':u,
            'count_bounds':[d,d+u],
            'rate_bounds':[rate(d,den),rate(d+u,den)] if den is not None else None,
            'date_based_age_total':sum(alternate.values()) if alternate is not None else None,
            'date_based_age_rate':rate(sum(alternate.values()),den) if alternate is not None else None,
            'date_recoverable_unknown_age':sum(recovered.values()) if recovered is not None else None
        }
    }
    data['legacy_0_4_ratio_per_1000_births']=rate(d,legacy_births) if legacy_births is not None else None
    return data


def territory(code, state, births, pop_geo):
    age=state['groups']; children=state['children']; unknown=Counter(age.get('-1',{}))
    unknown_child=Counter(children.get('infantil_sem_subperiodo',{}))
    profiles=[]
    pop=pop_geo['population']['both']
    for g in AGE_IDS:
        den=pop.get(g)
        if den is None:
            check(g in AGE_90_IDS,True,'missing age denominator')
        profiles.append(profile(g,age.get(g,{}),den,'per_1000_population',
            state['sex'].get(g,{}),state['quality'].get(g,{}),unknown,
            state['alt'].get(g,{}),state['recovered'].get(g,{}),
            legacy_births=births if g=='0' else None,
            den_reason='IBGE_90PLUS_ONLY' if den is None else None))
    for g in CHILD_IDS:
        uncertain=unknown if g=='infantil' else unknown+unknown_child
        profiles.append(profile(g,children.get(g,{}),births,'per_1000_live_births',
            state['child_sex'].get(g,{}),state['child_quality'].get(g,{}),uncertain))
    counts=combined(age,AGE_IDS+('-1',))
    total=sum(counts.values())
    check(total,state['totals']['eligible'],code+' total')
    overall=profile('all',counts,pop_geo['total']['both'],'per_1000_population',
                    combined(state['sex'],AGE_IDS+('-1',)),combined(state['quality'],AGE_IDS+('-1',)),Counter())
    older=profile('90+',combined(age,AGE_90_IDS),pop['90+'],'per_1000_population',
                  combined(state['sex'],AGE_90_IDS),combined(state['quality'],AGE_90_IDS),unknown,
                  combined(state['alt'],AGE_90_IDS),combined(state['recovered'],AGE_90_IDS))
    return {
        'metadata':pop_geo['metadata'],'population':pop_geo['total']['both'],
        'births':births,'deaths':total,'overall':overall,'older90plus':older,'profiles':profiles,
        'audit':{'sim':dict(state['totals']),'subperiod':dict(state['subperiod_audit']),
                 'unknown_age':sum(unknown.values()),'unknown_age_by_cause':positive_dict(unknown),
                 'unknown_infant_subperiod':sum(unknown_child.values()),
                 'unknown_infant_subperiod_by_cause':positive_dict(unknown_child)}
    }


def verify_profile(p,context,uncertain_age=None):
    d=p['total']; counts=p['counts']; den=p['denominator']
    check(sum(counts.values()),d,context+' cause sum')
    check(all(type(n) is int and n>0 for n in counts.values()),True,context+' positive sparse counts')
    check(sum(p['sex'].values()),d,context+' sex sum')
    check([(r['code'],r['count']) for r in p['top']],rank(counts),context+' ranking')
    check(p['cause_quality'],count_quality(counts),context+' cause quality')
    ref=estimate(d,den)
    for key in ('rate','relative_ci_width'):
        close(p[key],ref[key],context+' '+key)
    check(p['precision_flag'],ref['precision_flag'],context+' precision flag')
    if den is None:
        check(p['ci95'],None,context+' no CI')
        check(p['denominator_unavailable_reason'],'IBGE_90PLUS_ONLY',context+' missing denominator reason')
    else:
        check(p['denominator_unavailable_reason'],None,context+' valid denominator reason')
        check(len(p['ci95']),2,context+' CI endpoints')
        for x,y in zip(p['ci95'],ref['ci95']):
            close(x,y,context+' CI')
        check(p['ci95'][0]<=p['rate']<=p['ci95'][1],True,context+' interval inclusion')
    for entry in p['top']:
        close(entry['rate'],rate(entry['count'],den),context+' cause rate')
        close(entry['share_percent'],100*entry['count']/d,context+' cause share')
        expected=estimate(entry['count'],den)
        check(entry['precision_flag'],expected['precision_flag'],context+' cause precision')
        if den is None:
            check(entry['ci95'],None,context+' cause unavailable CI')
        else:
            check(len(entry['ci95']),2,context+' cause CI endpoints')
            for x,y in zip(entry['ci95'],expected['ci95']):
                close(x,y,context+' cause CI')
    sensitivity=p['sensitivity']
    if uncertain_age is not None:
        check(sensitivity['possible_unassigned_age_or_infant_subperiod'],sum(uncertain_age.values()),context+' missing-age pool')
        check(p['top'],cause_top(counts,den,uncertain_age,p['cause_quality']['unclear_cause']),context+' cause sensitivity scenarios')
    check(sensitivity['count_bounds'],[d,d+sensitivity['possible_unassigned_age_or_infant_subperiod']],context+' sensitivity count')
    check(sensitivity['rate_bounds'],[rate(x,den) for x in sensitivity['count_bounds']] if den is not None else None,context+' sensitivity rate')


def get_profiles(t):
    return {p['id']:p for p in t['profiles']}


def validate_year(result):
    y=result['year']; territories=result['territories']
    check(result['schema_version'],SCHEMA_VERSION,f'{y} schema version')
    check(result['population_reference_date'],f'{y}-07-01',f'{y} population reference date')
    check(set(territories),set(GEOS),f'{y} territory coverage')
    check(result['data_status'],'preliminary' if y==2025 else 'published',f'{y} edition status')
    for code,t in territories.items():
        ctx=f'{y} {code}'; ps=get_profiles(t)
        check(tuple(p['id'] for p in t['profiles']),PROFILE_IDS,ctx+' profile IDs')
        check(t['metadata']['code'],code,ctx+' metadata')
        check(t['deaths'],t['overall']['total'],ctx+' overall')
        check(t['population'],t['overall']['denominator'],ctx+' overall denominator')
        check(sum(ps[g]['total'] for g in AGE_IDS)+t['audit']['unknown_age'],t['deaths'],ctx+' age total')
        check(Counter(ps['precoce']['counts'])+Counter(ps['tardia']['counts']),Counter(ps['neonatal']['counts']),ctx+' neonatal cause sum')
        check(Counter(ps['neonatal']['counts'])+Counter(ps['pos']['counts'])+Counter(t['audit']['unknown_infant_subperiod_by_cause']),
              Counter(ps['infantil']['counts']),ctx+' infant cause sum')
        check(combined({g:ps[g]['counts'] for g in AGE_90_IDS},AGE_90_IDS),Counter(t['older90plus']['counts']),ctx+' age 90+')
        check(sum(t['audit']['unknown_age_by_cause'].values()),t['audit']['unknown_age'],ctx+' unknown age count')
        check(sum(t['audit']['unknown_infant_subperiod_by_cause'].values()),t['audit']['unknown_infant_subperiod'],ctx+' unknown infant subperiod count')
        unknown=Counter(t['audit']['unknown_age_by_cause'])
        unknown_child=Counter(t['audit']['unknown_infant_subperiod_by_cause'])
        for g,p in ps.items():
            age=g in AGE_IDS
            check(p['unit'],'per_1000_population' if age else 'per_1000_live_births',ctx+' '+g+' unit')
            if not age:
                check(p['denominator'],t['births'],ctx+' '+g+' infant denominator')
            elif g in AGE_90_IDS:
                check(p['denominator'],None,ctx+' '+g+' unavailable')
            else:
                check(type(p['denominator']) is int and p['denominator']>0,True,ctx+' '+g+' population denominator')
            uncertain=unknown if age or g=='infantil' else unknown+unknown_child
            verify_profile(p,ctx+' '+g,uncertain)
        check(sum(ps[g]['denominator'] for g in AGE_IDS if g not in AGE_90_IDS)+t['older90plus']['denominator'],t['population'],ctx+' population partition')
        close(ps['0']['legacy_0_4_ratio_per_1000_births'],rate(ps['0']['total'],t['births']),ctx+' legacy 0–4 ratio')
        for p in (t['overall'],t['older90plus']):
            verify_profile(p,ctx+' '+p['id'],unknown if p['id']=='90+' else Counter())

    for code in ('0',)+ibge.REGIONS:
        members=UFS if code=='0' else tuple(uf for uf in UFS if uf.startswith(code))
        parent=territories[code]; child=[territories[uf] for uf in members]
        for key in ('births','population','deaths'):
            check(parent[key],sum(t[key] for t in child),f'{y} {code} {key} UF sum')
        for group in PROFILE_IDS+('all','90+'):
            pick=lambda t: t['overall'] if group=='all' else t['older90plus'] if group=='90+' else get_profiles(t)[group]
            p=pick(parent); components=[pick(t) for t in child]
            merged=Counter()
            for c in components: merged.update(c['counts'])
            check(Counter(p['counts']),merged,f'{y} {code} {group} cause UF sum')
            if p['denominator'] is not None:
                check(p['denominator'],sum(c['denominator'] for c in components),f'{y} {code} {group} denominator UF sum')


def validate_national(result,baseline):
    t=result['territories']['0']; ps=get_profiles(t); y=result['year']
    check(t['deaths'],baseline['total'],f'{y} national deaths')
    check(t['births'],baseline['births'],f'{y} national births')
    check(t['audit']['unknown_age'],baseline['unknown'],f'{y} national age missing')
    check(t['audit']['unknown_infant_subperiod'],baseline['infantUnknown'],f'{y} national infant subperiod missing')
    check([(r['code'],r['count']) for r in t['overall']['top']],[(r[0],r[2]) for r in baseline['national']],f'{y} national ranking')
    check(t['older90plus']['denominator'],baseline['population90'],f'{y} national age 90+ denominator')
    check(t['older90plus']['total'],baseline['deaths90'],f'{y} national age 90+ deaths')
    for old in baseline['profiles']:
        g=old['id'];p=ps[g]
        check(p['total'],old['total'],f'{y} {g} old count')
        check([(r['code'],r['count']) for r in p['top']],[(r[0],r[2]) for r in old['top']],f'{y} {g} old rank')
        check(p['sex'],dict(zip(('male','female','unknown'),old['sex'])),f'{y} {g} old sex')
        if g=='0':
            close(p['legacy_0_4_ratio_per_1000_births'],old['rate'],f'{y} legacy 0–4')
        else:
            check(p['denominator'],old['denominator'],f'{y} {g} old denominator')
            close(p['rate'],old['rate'],f'{y} {g} old rate')
            if old['ci'] is not None:
                for x,z in zip(p['ci95'],old['ci']):
                    close(x,z,f'{y} {g} old CI')
            else:
                check(p['ci95'],None,f'{y} {g} old no CI')


def source_artifacts(year,input_dir,baseline,manifests):
    output={}
    for name,validate,bvalidate in (('sim',sim.validate_internal,sim.validate_national),
                                    ('sinasc',sinasc.validate_internal,sinasc.validate_national),
                                    ('ibge',ibge.validate_year,ibge.validate_national)):
        file=input_dir/f'{name}_uf_{year}.json'
        info=manifests[name][year]
        check(digest(file),info['aggregate_sha256'],f'{year} {name} aggregate SHA-256')
        data=read_json(file)
        validate(data)
        summary=bvalidate(data,baseline)
        check(summary,{k:v for k,v in info.items() if k!='aggregate_sha256'},f'{year} {name} audit summary')
        output[name]=data
    return output


def summary(result,baseline):
    y=result['year']; ts=result['territories']; national=ts['0']; profiles=[p for t in ts.values() for p in t['profiles']]
    return {
        'year':y,'data_status':result['data_status'],'source_hashes':result['source_hashes'],
        'territories':len(ts),'profiles':len(profiles),
        'profiles_with_rate':sum(p['rate'] is not None for p in profiles),
        'profiles_without_denominator':sum(p['denominator'] is None for p in profiles),
        'profiles_small_count':sum(p['precision_flag']=='small_count' for p in profiles),
        'profiles_zero_count':sum(p['total']==0 for p in profiles),
        'national_deaths':national['deaths'],'national_births':national['births'],'national_population':national['population'],
        'national_infant_rate':get_profiles(national)['infantil']['rate'],
        'national_neonatal_rate':get_profiles(national)['neonatal']['rate'],
        'national_0_4_population_rate':get_profiles(national)['0']['rate'],
        'national_0_4_legacy_ratio':get_profiles(national)['0']['legacy_0_4_ratio_per_1000_births'],
        'national_90plus_rate':national['older90plus']['rate'],
        'legacy_national_profiles_checked':len(baseline['profiles']),
        'legacy_0_4_denominator_changed_in_new_data':True,
        'uf_without_birth_denominator':0,
        'validation':'passed'
    }


def build_year(year,input_dir,baseline_dir,manifests):
    baseline=sim.read_baseline(baseline_dir/f'{year}.js')
    a=source_artifacts(year,input_dir,baseline,manifests)
    territories={}
    states=a['sim']['states']; birthdays=a['sinasc']['states']; geos=a['ibge']['geographies']
    for code in GEOS:
        members=UFS if code=='0' else tuple(uf for uf in UFS if uf.startswith(code)) if code in ibge.REGIONS else (code,)
        total_births=sum(birthdays[uf].get('eligible',0) for uf in members)
        check(total_births>0,True,f'{year} {code} positive birth denominator')
        territories[code]=territory(code,merge_state(states,members),total_births,geos[code])
    result={
        'schema_version':SCHEMA_VERSION,'year':year,'data_status':'preliminary' if year==2025 else 'published',
        'source_hashes':{name:v['sha256'] for name,v in a.items()},
        'aggregate_source_hashes':{name:manifests[name][year]['aggregate_sha256'] for name in a},
        'population_reference_date':a['ibge']['reference_date'],
        'source_audit':{'sim':a['sim']['source_audit'],'sinasc':a['sinasc']['source_audit']},
        'territories':territories
    }
    validate_year(result);validate_national(result,baseline)
    return result,summary(result,baseline)


def load_manifests(directory):
    return {name:{entry['year']:entry for entry in read_json(directory/f'territorial_{name}_audit.json')['annual']}
            for name in ('sim','sinasc','ibge')}


def report(output_dir,baseline_dir):
    annual=[]
    for y in YEARS:
        p=output_dir/f'indicators_territorial_{y}.json'
        d=read_json(p);b=sim.read_baseline(baseline_dir/f'{y}.js')
        validate_year(d);validate_national(d,b)
        s=summary(d,b)
        check(s,read_json(output_dir/f'indicators_territorial_audit_{y}.json'),f'{y} saved audit')
        s['aggregate_sha256']=digest(p)
        annual.append(s)
    return {
        'schema_version':SCHEMA_VERSION,'national_reference_commit':REFERENCE_COMMIT,
        'method':{'scale':SCALE,'confidence_level':.95,'interval':'conditional_exact_poisson_garwood',
                  'small_count_warning_below':SMALL_COUNT,'profile_0_4':'population_resident_0_4',
                  'child_profiles':'live_births_same_year','age_90_subgroups':'no_denominator',
                  'age_90plus':'separate_aggregate_population'},
        'totals':{k:sum(s[k] for s in annual) for k in ('territories','profiles','profiles_with_rate',
            'profiles_without_denominator','profiles_small_count','profiles_zero_count','national_deaths','national_births','legacy_national_profiles_checked')},
        'annual':annual
    }


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('year',type=int,choices=YEARS,nargs='?',metavar='2010..2025')
    parser.add_argument('--input-dir',type=Path)
    parser.add_argument('--output-dir',type=Path,required=True)
    parser.add_argument('--manifest-dir',type=Path,default=HERE)
    parser.add_argument('--baseline-dir',type=Path,default=HERE/'dados')
    parser.add_argument('--reference',type=Path,default=HERE/'territorial_indicators_audit.json')
    parser.add_argument('--verify',action='store_true')
    args=parser.parse_args()
    if args.verify:
        if args.year or args.input_dir:
            parser.error('Use --verify without year or input directory')
        r=report(args.output_dir,args.baseline_dir)
        check(r,read_json(args.reference),'indicator audit and aggregate SHA-256')
        print(f"Verified {r['totals']['profiles']:,} profiles across {r['totals']['territories']} territory-years.")
        return
    if args.year is None or args.input_dir is None:
        parser.error('Specify year and --input-dir')
    args.output_dir.mkdir(parents=True,exist_ok=True)
    d,s=build_year(args.year,args.input_dir,args.baseline_dir,load_manifests(args.manifest_dir))
    write_json(args.output_dir/f'indicators_territorial_{args.year}.json',d)
    write_json(args.output_dir/f'indicators_territorial_audit_{args.year}.json',s)
    print(f"{args.year}: {s['profiles']} territorial profiles, {s['profiles_with_rate']} rates, {s['profiles_without_denominator']} unavailable; national reconciliation passed.",flush=True)


if __name__=='__main__':
    main()
