"""Scientific calculations for the isolated sex-stratified ETL, not UI."""
from collections import Counter
import hashlib,json,math
import numpy as np
from scipy.special import gammaincinv
from rd0401_pilot import must,SEXS,AGES,CHILDREN,sum_counter,positive,by_profile,method,sim,ibge

def groups(g):
    if g=='all':return AGES+('-1',)
    if g=='60+':return tuple(str(n) for n in range(60,101,5))
    if g=='90+':return ('90','95','100')
    return (g,)

def aux_for_group(aux,kind,g,s):
    ids=set(groups(g))
    out=Counter()
    for (a,b,c,k),n in aux.items():
        if a==kind and b in ids and c==s:out[k]+=n
    return out

def aux_value(aux,kind,g,s):
    return sum(n for (a,b,c,d),n in aux.items() if a==kind and b in groups(g) and c==s)

def observe_aux(row,ix,year,s,c,age,g,out):
    """Match original record-quality flags and alternate age attribution."""
    raw_death=row[ix['DTOBITO']];raw_birth=row[ix['DTNASC']]
    d=sim.date_value(raw_death,year); b=sim.date_value(raw_birth,year)
    aa=sim.date_age(d,b);gg=sim.age_group(aa)
    def flag(k):out['quality',g,s,k]+=1
    if age is not None and age>=120:flag('age120plus')
    if not d:flag('invalid_death_date')
    if not b:flag('invalid_or_missing_birthdate')
    if aa is None:flag('date_age_unusable')
    elif age is None:out['recovered',gg,s,'total']+=1
    else:
        if age!=aa:flag('age_year_diff')
        if g!=gg:flag('group_diff')
    out['alt',gg if aa is not None else g,s,'total']+=1

def standard_reference(root):
    p=root/'standard_population.js';raw=p.read_bytes()
    # The existing fixed standard remains the only standard for M and F.
    std=json.loads(raw.decode().split('globalThis:this,',1)[1].rstrip(');\n'))
    must(std['id']=='BR2022_IBGE2024_19' and std['sex']=='both','fixed standard identity')
    must([g for g,n in std['groups']]==list(ibge.AGES),'fixed standard age strata')
    must(sum(n for g,n in std['groups'])==std['total']==210862983,'fixed standard total')
    return std,hashlib.sha256(raw).hexdigest()

def standardize(data,profiles,std,sex):
    """Same direct method & approximate Fay-Feuer as published both-sex engine.

    Vectorized for each observed category, plus a guaranteed zero control and
    the all-cause total. The sex-specific denominator has fixed common weights.
    """
    ages=[g for g,n in std['groups']]
    cats=sorted({k for s in SEXS for k in data['all'][s]})+['__zero_control__','__total__']
    den=np.array([profiles[g]['denominator'][sex] for g in ages],dtype=float)
    weights=np.array([n/std['total'] for g,n in std['groups']])
    must(np.all(den>0),'standardized positive exposures')
    must(den.sum()==profiles['all']['denominator'][sex],'standardized exposure sum')
    coef=1000*weights/den
    def lookup(c,k):return sum(c.values()) if k=='__total__' else c[k]
    mat=np.array([[lookup(data[g][sex],k) for k in cats] for g in ages],dtype=np.int64)
    unknown=np.array([lookup(data['-1'][sex],k) for k in cats])
    all_n=np.array([lookup(data['all'][sex],k) for k in cats])
    known=mat.sum(axis=0)
    must(np.array_equal(known+unknown,all_n),'standardized age/sex partition')
    rates=coef@mat; variance=(coef**2)@mat
    # Independent direct weighted arithmetic also checks vectorized result.
    must(np.allclose(rates,np.sum((mat/den[:,None])*1000*weights[:,None],axis=0),rtol=1e-12,atol=1e-12),'direct weight check')
    lo=np.zeros(len(cats));mask=rates>0
    lo[mask]=gammaincinv(rates[mask]**2/variance[mask],.025)*variance[mask]/rates[mask]
    k=coef.max();v=variance+k*k;r=rates+k
    hi=gammaincinv(r*r/v,.975)*v/r
    low_s=rates+unknown*coef.min();high_s=rates+unknown*coef.max()
    must(np.all(np.isfinite(lo)&np.isfinite(hi)&(lo<=rates)&(hi>=rates)&(hi>0)&(low_s<=high_s)),'Fay-Feuer/sensitivity checks')
    sample={}
    for key in ('__total__','I21','__zero_control__'):
        if key not in cats:continue
        i=cats.index(key)
        sample['total' if key=='__total__' else 'zero_control' if key=='__zero_control__' else key]={'rate':float(rates[i]),'ci95':[float(lo[i]),float(hi[i])],'count_known_age':int(known[i]),'count_unknown_age':int(unknown[i]),'count_all_age':int(all_n[i]),'sensitivity':[float(low_s[i]),float(high_s[i])]}
    return len(cats),sample

def validate_estimates(data,profiles,aux,std):
    """Reconcile sex-specific quality, alternate date age, Garwood and bounds."""
    stats=Counter();limits=set([0]);quality={}
    child_groups=CHILDREN[:-1]
    for g,p in profiles.items():
        if g in ('-1','infantil_sem_subperiodo'):continue
        quality[g]={}
        for s in SEXS:
            m=data[g][s];n=sum(m.values());den=p['denominator'][s]
            un_age=Counter() if g=='all' else data['-1'][s].copy()
            if g in child_groups[1:]:un_age.update(data['infantil_sem_subperiodo'][s])
            sx=data[g]['unknown'] if s!='unknown' else Counter()
            q=method.count_quality(m)
            # For fixed exposure, age and unknown-sex allocation are separate
            # worst cases; never add the two because their sets can overlap.
            q.update(record_quality=dict(aux_for_group(aux,'quality',g,s)),
                     age_or_subperiod_unknown=sum(un_age.values()),
                     sex_unknown_in_profile=sum(sx.values()),
                     date_based_age_total=None if g in child_groups else aux_value(aux,'alt',g,s),
                     date_recoverable_unknown_age=None if g in child_groups else aux_value(aux,'recovered',g,s))
            quality[g][s]=q
            categories=sorted(set(m)|set(un_age)|set(sx)|{'__zero_control__'})
            for c in categories+['__total__']:
                v=n if c=='__total__' else m[c];u=sum(un_age.values()) if c=='__total__' else un_age[c]
                x=sum(sx.values()) if c=='__total__' else sx[c]
                stats['cause_or_total_sensitivity_checks']+=1
                must(v>=0 and u>=0 and x>=0 and (v<=n),'invalid sensitivity counts')
                est=method.estimate(v,den)
                if den is None:
                    must(est['rate'] is None and est['ci95'] is None,'invalid no denominator')
                else:
                    limits.add(v)
                    r=est['rate'];lo,hi=est['ci95']
                    must(lo<=r<=hi and hi>0 and r==1000*v/den,'Garwood cause estimate')
                    must(method.rate(v+u,den)>=r and method.rate(v+x,den)>=r,'separate worst case bounds')
                    stats['cause_or_total_garwood_checks']+=1
                if c!='__total__' and n:
                    possible_total=n+q['age_or_subperiod_unknown']-u
                    low=100*v/possible_total;high=100*(v+u)/(n+u)
                    must(0<=low<=100*v/n<=high<=100,'age share bounds')
            stats['sex_quality_profiles']+=1
    standardized={}
    for s in SEXS[:2]:
        n,sample=standardize(data,profiles,std,s)
        stats['standardized_cause_or_total_checks']+=n;standardized[s]=sample
    return stats,quality,limits,standardized
