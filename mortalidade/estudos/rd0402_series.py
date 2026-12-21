#!/usr/bin/env python3
"""RD-04.02: full-series experimental audit, no data modification or deployment."""
import base64, csv, hashlib, gzip, io, json, itertools, re, sys, time, zipfile
from collections import Counter
from pathlib import Path
import numpy as np
from scipy import special, stats
import scipy

VERSION="rd0402-historical-union-series-r3"
MIRROR_SHA={
 "CID-10-CATEGORIAS.CSV":"173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9",
 "CID-10-GRUPOS.CSV":"32a9857b3610eb9306c9aed04f78b430f4f9d844a8f8c10ead0c52eadd7f7d0a",
 "CID-10-CAPITULOS.CSV":"8989adc28a080701ee4819199808bb247b12abdc18df8a90f766f4153bec02df",
}
MANIFEST_SHA={"v1":"d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28", "60plus_r1":"828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213", "sex_candidate_r2":"7e2b758d07e258ca659dbc4ffdfacbae62e167711097569ec603296aed4b16b1"}
STANDARD_JS_SHA="06045a045d7ef9b8b8131e18f5745fb7edeb4e65f64a34580884973ad38b379a"
ROMAN="I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII".split()
SEXES=("male","female","unknown")
MODES=("original","all","male","female")
AGES=[str(i) for i in range(0,90,5)]+["90+"]
PROFILES=["all"]+[str(i) for i in range(0,101,5)]+["infantil","neonatal","precoce","tardia","pos","90+","60+"]
assert len(PROFILES)==29 and len(AGES)==19

def digest(b): return hashlib.sha256(b).hexdigest()
def packed(x): return (json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(",",":"))+"\n").encode()
def add(*cs):
    out=Counter()
    for c in cs: out.update(c)
    return +out

REVISED_SHA={"revised_base":"b4c6136f2dcdbf455862cd334108689aabc6e0e6c49ecd86b4faad844c2a06c8","revised_60plus":"688effe8d82cf32397d339f19e8291defa77ec37267558adc6ce48051bcbf625"}
WHO_SOURCES={
    "2008":("icd102008enMeta.zip","26f8889eff9d33bf86c64ecf9b82df28f4292b11fc1c812334bc922529dc707b","categories.txt","cp1252"),
    "2019":("icd102019enMeta.zip","a9fa787fa79076e199e46ca645bbc076449853e93e62cd3b2050b96dc96bbc1d","icd102019syst_codes.txt","utf-8-sig"),
}
def read_who(directory):
    editions={}; provenance={}
    for edition,(filename,expected,member,enc) in WHO_SOURCES.items():
        x=directory/filename
        url="https://icdcdn.who.int/icd10/meta/"+filename
        info={"url":url,"expected_sha256":expected,"status":"unavailable"}
        if x.exists():
            raw=x.read_bytes(); info["observed_sha256"]=digest(raw)
            if digest(raw)!=expected:
                info["status"]="hash_mismatch"
            else:
                try:
                    with zipfile.ZipFile(io.BytesIO(raw)) as z:
                        rows=csv.reader(z.read(member).decode(enc).splitlines(),delimiter=";")
                        codes={}; layout=None
                        for r in rows:
                            if len(r)>8 and r[0]=="3":
                                code=r[6].strip()
                                if not re.fullmatch(r"[A-Z][0-9]{2}",code) or code in codes:
                                    raise ValueError("duplicate or unexpected category: "+code)
                                layouts=[]
                                for j in (2,3,4):
                                    v=r[j].strip()
                                    chap=int(v) if v.isdigit() else ROMAN.index(v)+1 if v in ROMAN else 0
                                    block=r[j+1].strip()
                                    if 1<=chap<=22 and re.fullmatch(r"[A-Z][0-9]{2}",block):
                                        layouts.append((j,chap,block))
                                if len(layouts)!=1:
                                    raise ValueError("unexpected hierarchy positions: "+repr(r[:8]))
                                j,chap,block=layouts[0]
                                if layout is None: layout=j
                                assert j==layout,repr(r[:8])
                                codes[code]={"chapter":ROMAN[chap-1],"block_start":block}
                        assert len(codes)>2000
                    editions[edition]=codes
                    info.update(status="verified",categories=len(codes),chapter_column_zero_based=layout,block_start_column_zero_based=layout+1)
                except Exception as e:
                    info.update(status="parse_error",error=str(e))
        provenance[edition]=info
    return editions,provenance

# Independent check of the categories actually found in the two 2025 national editions.
# Direct official tabular pages confirm the category, chapter and block start/end.
PAGE_VERIFIED={
    "C86":{"chapter":"II","block_start":"C81","block_end":"C96","url":"https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=C90"},
    "G14":{"chapter":"VI","block_start":"G10","block_end":"G14","url":"https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=G12"},
    "K64":{"chapter":"XI","block_start":"K55","block_end":"K64","url":"https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=K64"},
    "R65":{"chapter":"XVIII","block_start":"R50","block_end":"R69","url":"https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=R52"},
}
def build_catalog(repo,sources):
    raw=(repo/"mortalidade/estudos/rd0402_catalog_pilot.json").read_bytes()
    assert digest(raw)=="28d3d678b6a1405522cd0795f9821b04c78ea98367d8b301222e92889e826df4"
    original=json.loads(raw)
    ch={k:set(v) for k,v in original["chapter_members"].items()}
    bl={k:set(v) for k,v in original["block_members"].items()}
    base=set.union(*ch.values())
    editions,provenance=read_who(sources)
    archive_codes=set().union(*(set(x) for x in editions.values())) if editions else set()
    official=archive_codes|set(PAGE_VERIFIED)
    additions={}; conflicts={}
    for k in sorted(base & official):
        known=[(y,x[k]["chapter"]) for y,x in editions.items() if k in x]
        historical=next(g for g,s in ch.items() if k in s).split(":")[1]
        if any(c!=historical for _,c in known): conflicts[k]={"historical":historical,"who":known}
    # Preserve the historic Brazilian category and hierarchy in the case of a conflict.
    historical={k:set(v) for k,v in bl.items()}
    initial_blocks=list(historical)
    oldleaves=set(original["terminal_blocks"])
    for code in sorted(official-base):
        y="2019" if code in editions.get("2019",{}) else "2008" if code in editions.get("2008",{}) else "2019-tabular-page"
        m=PAGE_VERIFIED[code] if code in PAGE_VERIFIED else editions[y][code]
        chapter="chapter:"+m["chapter"]
        if code in PAGE_VERIFIED and code in archive_codes:
            assert all(x[code]["chapter"]==m["chapter"] for x in editions.values() if code in x)
        ch[chapter].add(code)
        matches=[]
        for k in initial_blocks:
            lo,hi=k.removeprefix("block:").split("-")
            if lo<=code<=hi and historical[k]<=ch[chapter]:
                matches.append(k)
        terminal=[k for k in matches if k in oldleaves]
        if not terminal:
            terminal=[k for k in oldleaves if k.removeprefix("block:").split("-")[0]==m["block_start"] and historical[k]<=ch[chapter]]
        if len(terminal)>1:
            raise ValueError("ambiguous historic terminal block: "+code+" "+repr(terminal))
        if terminal:
            leaf=terminal[0]
            related=[k for k in initial_blocks if historical[leaf]<=historical[k]]
        else:
            # New WHO subset as a distinct terminal membership; add to historical ancestors
            # if their original code range contains this newly recognized category.
            related=matches+["supplement:"+m["chapter"]+":"+m["block_start"]+":"+",".join(matches)]
        for k in related: bl.setdefault(k,set()).add(code)
        additions[code]={"who_edition":y,"chapter":chapter,"who_block_start":m["block_start"],"memberships":related,**({"verified_tabular_url":m["url"],"who_block_end":m["block_end"]} if code in PAGE_VERIFIED else {})}
    codes=set.union(*ch.values())
    assert all(sum(c in v for v in ch.values())==1 for c in codes)
    for a in bl.values(): assert a and sum(a<=b for b in ch.values())==1
    for a,b in itertools.combinations(bl.values(),2):
        assert a!=b
        assert not a&b or a<b or b<a
    leaves=sorted(k for k,a in bl.items() if not any(b<a for b in bl.values()))
    for c in codes: assert sum(c in bl[k] for k in leaves)==1
    catalog={"version":VERSION,"status":"experimental","source_hashes_latin1":MIRROR_SHA,
       "pilot_catalog_sha256":digest(raw),"who_sources":provenance,
       "who_additions":additions,"direct_tabular_verification":PAGE_VERIFIED,"chapter_conflicts_preserved_historic":conflicts,
       "historical_codes_not_in_recovered_who":sorted(base-archive_codes),"block_display_range":{k:[min(v),max(v)] for k,v in bl.items()},
       "chapter_members":{k:sorted(v) for k,v in ch.items()},
       "block_members":{k:sorted(v) for k,v in bl.items()},"terminal_blocks":leaves,
       "operational_residuals":["SEM","INV","UNMAPPED"],
       "note":"Historic Brazilian 2008 mirror+A97, explicitly verified 2019 tabular categories found in 2025, and SHA-256-verified WHO archives where available. Stable historical IDs, explicit memberships and display ranges. Supplements are additional subsets, not full official WHO blocks. Not clinical validation."}
    return codes,catalog["chapter_members"],catalog["block_members"],leaves,catalog

def manifest(root,path,expected,year):
    raw=(root/path/"manifest.json").read_bytes()
    assert digest(raw)==expected,path
    return json.loads(raw)["years"][str(year)]["files"]

def read_payload(root,path,m,year,uf):
    raw=(root/path/m["path"]).read_bytes()
    if "stored_sha256" in m:
        assert digest(raw)==m["stored_sha256"],(path,uf)
    env=json.loads(raw)
    assert env["encoding"]=="gzip+base64"
    b=gzip.decompress(base64.b64decode(env["data"],validate=True))
    h=digest(b); assert h==m["raw_sha256"],(path,uf)
    d=json.loads(b)
    assert d["year"]==year and str(d.get("code",d.get("territory")))==uf
    return h,d
def annual(repo,year,taxonomy):
    start=time.perf_counter()
    root=repo/'mortalidade/dados/territorial'
    codes,ch,bl,leaves,catalog=taxonomy
    members={**ch,**bl}
    cols=["total",*ch,"residual:SEM","residual:INV","residual:UNMAPPED",*bl]
    col={k:i for i,k in enumerate(cols)}
    ci=[col[k] for k in ch]+[col[f"residual:{k}"] for k in ("SEM","INV","UNMAPPED")]
    li=[col[k] for k in leaves]+[col[f"residual:{k}"] for k in ("SEM","INV","UNMAPPED")]
    index={code:[col[k] for k,v in members.items() if code in v] for code in codes}
    assert all(index.values())
    # independent aggregation from category keys (vectorization is on estimates).
    def aggregate(counts):
        a=np.zeros(len(cols),dtype=np.int64)
        for c,n in counts.items():
            assert isinstance(n,int) and n>=0
            a[0]+=n
            if c in index:
                a[index[c]]+=n
            else:
                a[col["residual:"+ (c if c in ("SEM","INV") else "UNMAPPED")]]+=n
        assert a[ci].sum()==a[li].sum()==a[0]==sum(counts.values())
        return a
    paths={k:k for k in MANIFEST_SHA}
    mans={k:manifest(root,k,h,year) for k,h in MANIFEST_SHA.items()}
    if year==2025:
        for k,h in REVISED_SHA.items():
            paths[k]="sex_candidate_r2/"+k
            mans[k]=manifest(root,paths[k],h,year)
    assert aggregate({})[0]==0
    demo=aggregate({"I21":1,"ZZZ":2,"SEM":3,"INV":4})
    assert demo[0]==10 and demo[col["chapter:IX"]]==1 and demo[col["block:I20-I25"]]==1
    assert demo[col["residual:UNMAPPED"]]==2
    ufs=sorted(mans["v1"],key=int)
    assert len(ufs)==33 and all(set(v)==set(ufs) for v in mans.values())
    raw_hashes={}
    counts={}; den={}; totalmap={}; unknown={}; examples={}; observed=set(); missing=Counter()
    geo_raw={}; checked_raw=0; age_checks=0; sex_checks=0; direct_checks=0
    sex_ignored=Counter(); missing_original=Counter(); changes2025=[]; national_totals={}; original_sex_differences=0
    for uf in ufs:
        payload={}
        for ed,m in mans.items():
            h,d=read_payload(root,paths[ed],m[uf],year,uf)
            raw_hashes[f"{ed}/{uf}"]=h
            payload[ed]=d
        original=payload["v1"]["territory"]; plus=payload["60plus_r1"]; sex=payload["sex_candidate_r2"]
        assert plus["base_raw_sha256"]==raw_hashes[f"v1/{uf}"]
        base_key="revised_base" if year==2025 else "v1"
        plus_key="revised_60plus" if year==2025 else "60plus_r1"
        ref=payload[base_key]["territory"]; refplus=payload[plus_key]
        assert refplus["base_raw_sha256"]==sex["base_raw_sha256"]==raw_hashes[f"{base_key}/{uf}"]
        assert sex["plus_raw_sha256"]==raw_hashes[f"{plus_key}/{uf}"]
        def profiles(t,s):
            p={v["id"]:v for v in [t["overall"],*t["profiles"],t["older90plus"],s["profile"]]}
            assert set(p)==set(PROFILES)
            return p
        old=profiles(original,plus); target=profiles(ref,refplus)
        prof=sex["profiles"]
        # Cross edition identity at each cause for all 29 profiles.
        for pid in PROFILES:
            p=target[pid]; q=prof[pid]; sexes=q["counts"]
            assert sum(old[pid]["counts"].values())==old[pid]["total"]
            if year==2025:
                original_sex_differences+=sum(old[pid]["counts"].get(c,0)!=p["counts"].get(c,0) for c in old[pid]["counts"].keys()|p["counts"].keys())
            for s in SEXES: assert sum(sexes[s].values())==q["sex_counts"][s]
            joined=add(*sexes.values())
            assert Counter(p["counts"])==joined and p["total"]==sum(joined.values())
            sex_checks+=1
            if p["denominator"] is None:
                assert all(q["denominator"][s] is None for s in SEXES)
            else:
                e=sum(q["denominator"][s] for s in ("male","female"))
                if p["unit"]=="per_1000_live_births": e+=sex["births"]["unknown"]
                assert e==p["denominator"]
            for mode in MODES:
                m=old[pid]["counts"] if mode=="original" else joined if mode=="all" else sexes[mode]
                d=old[pid]["denominator"] if mode=="original" else p["denominator"] if mode=="all" else q["denominator"][mode]
                a=aggregate(m); key=(uf,mode,pid)
                counts[key]=a; den[key]=d; totalmap[key]=a[0]; geo_raw[key]=Counter(m)
                observed.update(m)
                # Independently sum every exact set for a systematic sample (all profiles for Brazil + SP).
                if uf in ("0","35") and mode in ("original","female","male"):
                    for k,cs in members.items():
                        assert a[col[k]]==sum(m.get(c,0) for c in cs)
                        direct_checks+=1
        for s in SEXES:
            def part(pid): return prof[pid]["counts"][s]
            assert add(*(part(k) for k in AGES),part("-1"))==Counter(part("all"))
            assert add(*(part(str(k)) for k in range(60,101,5)))==Counter(part("60+"))
            assert add(part("90"),part("95"),part("100"))==Counter(part("90+"))
            assert add(part("precoce"),part("tardia"))==Counter(part("neonatal"))
            assert add(part("neonatal"),part("pos"),part("infantil_sem_subperiodo"))==Counter(part("infantil"))
            age_checks+=5
        for mode in MODES:
            raw=original["audit"]["unknown_age_by_cause"] if mode=="original" else add(*(prof["-1"]["counts"][s] for s in SEXES)) if mode=="all" else prof["-1"]["counts"][mode]
            unknown[(uf,mode)]=aggregate(raw)
            assert np.array_equal(sum(counts[(uf,mode,k)] for k in AGES)+unknown[(uf,mode)],counts[(uf,mode,"all")])
        if uf=="0":
            p=prof["all"]
            for s in SEXES:
                missing.update({c:n for c,n in p["counts"][s].items() if c not in codes})
            sex_ignored.update(p["counts"]["unknown"])
            missing_original.update({c:n for c,n in old["all"]["counts"].items() if c not in codes})
            national_totals={m:int(totalmap["0",m,"all"]) for m in MODES}
            if year==2025:
                changes2025=[{"group":g,"original":int(counts["0","original","all"][j]),"revised":int(counts["0","all","all"][j])} for j,g in enumerate(cols)]
    # Territorial reconciliation by exact raw codes, all groups, and denominator
    geo_checks=0; group_geo_checks=0
    for parent in ["0","1","2","3","4","5"]:
        kids=[u for u in ufs if len(u)==2 and (parent=="0" or u.startswith(parent))]
        for m in MODES:
            for p in PROFILES:
                key=(parent,m,p); ks=[(u,m,p) for u in kids]
                assert add(*(geo_raw[k] for k in ks))==+geo_raw[key]
                assert np.array_equal(np.sum([counts[k] for k in ks],axis=0),counts[key])
                if den[key] is not None: assert sum(den[k] for k in ks)==den[key]
                else: assert all(den[k] is None for k in ks)
                geo_checks+=1; group_geo_checks+=len(cols)
    # rates and exact Poisson limits from aggregate count (not sum of limits).
    keys=sorted(counts)
    N=np.vstack([counts[k] for k in keys])
    E=np.array([np.nan if den[k] is None else den[k] for k in keys],float)[:,None]
    T=N[:,0,None]
    valid=np.broadcast_to(np.isfinite(E)&(E>0),N.shape)
    assert np.all((~np.isfinite(E))|(E>0))
    scale=np.divide(1000,E,out=np.full_like(E,np.nan),where=np.isfinite(E)&(E>0))
    rate=N*scale
    prop=np.divide(100*N,T,out=np.full_like(N,np.nan,dtype=float),where=T>0)
    L=np.where(N>0,stats.chi2.ppf(.025,2*np.maximum(N,1))/2,0)
    H=stats.chi2.ppf(.975,2*(N+1))/2
    # Equivalent gamma inverse, separately checked against chi-square computation.
    L2=np.where(N>0,special.gammaincinv(np.maximum(N,1),.025),0)
    H2=special.gammaincinv(N+1,.975)
    assert np.allclose(L,L2,rtol=2e-12,atol=1e-12)
    assert np.allclose(H,H2,rtol=2e-12,atol=1e-12)
    li_rate=L*scale; hi_rate=H*scale
    assert np.all(np.isfinite(rate)==valid)
    assert np.all((rate[valid]>=li_rate[valid])&(rate[valid]<=hi_rate[valid]))
    assert np.all(hi_rate[valid&(N==0)]>0)
    assert np.all((prop[np.isfinite(prop)]>=0)&(prop[np.isfinite(prop)]<=100))
    # Age-standardized direct rates: same published 19 weights, all ages only.
    standard_bytes=(repo/"mortalidade/standard_population.js").read_bytes()
    assert digest(standard_bytes)==STANDARD_JS_SHA
    wref=json.loads(standard_bytes.decode().split(",{\"id\":",1)[1].split("});",1)[0].join(["{\"id\":","}"]))
    assert [v[0] for v in wref["groups"]]==AGES
    w=np.array([v[1] for v in wref["groups"]],float)/wref["total"]
    assert np.isclose(w.sum(),1)
    akeys=[(u,m) for u in ufs for m in MODES]
    X=np.stack([np.stack([counts[(u,m,p)] for p in AGES]) for u,m in akeys])
    D=np.array([[den[(u,m,p)] for p in AGES] for u,m in akeys],float)
    assert np.all(D>0)
    a=1000*w[None,:]/D
    R=np.einsum("ij,ijk->ik",a,X)
    V=np.einsum("ij,ijk->ik",a*a,X)
    amax=a.max(axis=1)[:,None]; amin=a.min(axis=1)[:,None]
    rp=R+amax; vp=V+amax**2
    shape=np.divide(R**2,V,out=np.ones_like(R),where=V>0)
    gscale=np.divide(V,R,out=np.ones_like(R),where=R>0)
    lower=np.where(R>0,stats.gamma.ppf(.025,shape,scale=gscale),0)
    upper=stats.gamma.ppf(.975,rp**2/vp,scale=vp/rp)
    assert np.allclose(upper,special.gammaincinv(rp**2/vp,.975)*(vp/rp),rtol=2e-12,atol=1e-12)
    assert np.allclose(lower,np.where(R>0,special.gammaincinv(shape,.025)*gscale,0),rtol=2e-12,atol=1e-12)
    assert np.all(lower<=R) and np.all(R<=upper)
    assert np.all(upper[R==0]>0)
    U=np.stack([unknown[k] for k in akeys]); mn=R+U*amin; mx=R+U*amax
    assert np.all(R<=mn) and np.all(mn<=mx)
    assert np.allclose(R[:,:1],R[:,ci].sum(axis=1)[:,None],rtol=1e-12)
    assert np.allclose(R[:,:1],R[:,li].sum(axis=1)[:,None],rtol=1e-12)
    # Direct loop independent calculation for selected regions + example groups.
    pad_reference_checks=0
    for i,(u,m) in enumerate(akeys):
        for j,k in enumerate(cols):
            expected=sum(1000*w[h]*int(X[i,h,j])/D[i,h] for h in range(19))
            assert abs(R[i,j]-expected)<=1e-10
            pad_reference_checks+=1
    # Pilot benchmark for a precomputed count-only representation (not final site size).
    bench_start=time.perf_counter()
    shards=[packed({"mode":m,"territory":u,"profiles":{p:counts[u,m,p].tolist() for p in PROFILES}}) for u in ufs for m in MODES]
    plain=sum(len(b) for b in shards); compressed=sum(len(gzip.compress(b,mtime=0)) for b in shards)
    bench_elapsed=time.perf_counter()-bench_start
    def example(u,m,p,group):
        i=keys.index((u,m,p)); j=col[group]; ai=akeys.index((u,m))
        return {"count":int(N[i,j]),"denominator":den[(u,m,p)],"rate_per_1000":float(rate[i,j]),"percent":float(prop[i,j]),
            "garwood95":[float(li_rate[i,j]),float(hi_rate[i,j])],
            "standardized_all_ages_rate_per_1000":float(R[ai,j]),
            "standardized_all_ages_fay_feuer95":[float(lower[ai,j]),float(upper[ai,j])],
            "standardized_age_unknown_count":int(U[ai,j]),
            "standardized_age_unknown_sensitivity":[float(mn[ai,j]),float(mx[ai,j])]}
    for u in ("0","35"):
        for m in MODES:
            for g in ("chapter:IX","chapter:II","chapter:X","block:I20-I25","block:I60-I69","block:I10-I15","block:E10-E14","block:C00-C97"):
                p="all" if u=="0" else "60+"
                examples[f"{u}/{m}/{p}/{g}"]=example(u,m,p,g)
    # no counts by individual record; residual is exact category not clinical reassignment
    bcat=packed(catalog)
    summary={"year":year,"status":"series_experimental","taxonomy":VERSION,
        "catalog_sha256":digest(bcat),"source_hashes_latin1":MIRROR_SHA,"manifest_sha256":{**MANIFEST_SHA,**(REVISED_SHA if year==2025 else {})},"standard_population_js_sha256":STANDARD_JS_SHA,"verified_payloads":len(raw_hashes),"raw_sha256":raw_hashes,
        "territories":len(ufs),"profiles_per_mode":len(PROFILES),"modes":list(MODES),
        "categories_catalog":len(codes),"chapters":len(ch),"blocks":len(bl),"terminal_blocks":len(leaves),"nonterminal_blocks":len(bl)-len(leaves),
        "overlapping_categories":sum(sum(c in v for v in bl.values())>1 for c in codes),
        "observed_codes":len(observed),"observed_code_list":sorted(observed),"unmapped_codes":sorted(observed-codes-{"SEM","INV"}),
        "brazil_all_ages_residuals":dict(sorted(missing.items())),"brazil_original_residuals":dict(sorted(missing_original.items())),"brazil_national_totals":national_totals,"original_revised_cause_cells_different_2025":original_sex_differences,"changes_2025_brazil":changes2025,"brazil_unknown_sex_deaths":sum(sex_ignored.values()),
        "profile_cross_edition_cause_reconciliations":sex_checks,"sex_specific_age_and_infant_identities":age_checks,
        "geographic_profile_reconciliations":geo_checks,"geographic_group_reconciliations":group_geo_checks,
        "direct_membership_reconciliations":direct_checks,"profile_mode_rows":len(keys),"group_measures_per_row_including_total":len(cols),
        "rate_cells":int(valid.sum()),"missing_denominator_cells":int((~valid).sum()),"zero_count_with_exposure_cells":int((valid&(N==0)).sum()),
        "proportion_cells":int(np.isfinite(prop).sum()),"standardized_cells":int(R.size),"standardized_reference_formula_checks":pad_reference_checks,
        "standardized_zero_cells":int((R==0).sum()),"max_garwood_quantile_absolute_difference":float(max(np.max(abs(L-L2)),np.max(abs(H-H2)))),
        "standard_population":wref["id"],"numpy":np.__version__,"scipy":scipy.__version__,
        "benchmark":{"count_shards":len(shards),"json_bytes":plain,"gzip_bytes":compressed,"catalog_json_bytes":len(bcat),"catalog_gzip_bytes":len(gzip.compress(bcat,mtime=0)),"count_serialization_and_gzip_seconds":round(bench_elapsed,3),"whole_audit_seconds":round(time.perf_counter()-start,3)},
        "examples":examples}
    return summary

def main(repo,sources,out):
    out.mkdir(parents=True,exist_ok=True)
    taxonomy=build_catalog(repo,sources)
    codes,ch,bl,leaves,cat=taxonomy
    (out/"catalog_rd0402_series.json").write_bytes(packed(cat))
    # Chunked lossless evidence for independent retrieval from the workflow log.
    encoded=base64.b64encode(gzip.compress(packed(cat),mtime=0)).decode()
    for i in range(0,len(encoded),3000): print("CATALOG_CHUNK="+encoded[i:i+3000],flush=True)
    print("TAXONOMY="+json.dumps({"sources":cat["who_sources"],"categories":len(codes),"blocks":len(bl),"terminal":len(leaves),"additions":cat["who_additions"],"chapter_conflicts":cat["chapter_conflicts_preserved_historic"]},separators=(",",":")),flush=True)
    years=[]
    for year in range(2010,2026):
        a=annual(repo,year,taxonomy)
        (out/f"audit_{year}.json").write_text(json.dumps(a,ensure_ascii=False,sort_keys=True,indent=2)+"\n")
        years.append(a)
        print("YEAR="+json.dumps({k:v for k,v in a.items() if k not in ("raw_sha256","examples","observed_code_list","changes_2025_brazil")},separators=(",",":")),flush=True)
    sums=("verified_payloads","profile_cross_edition_cause_reconciliations","sex_specific_age_and_infant_identities","geographic_profile_reconciliations","geographic_group_reconciliations","direct_membership_reconciliations","profile_mode_rows","rate_cells","missing_denominator_cells","zero_count_with_exposure_cells","proportion_cells","standardized_cells","standardized_reference_formula_checks","standardized_zero_cells")
    summary={"status":"series_experimental","years":[a["year"] for a in years],"taxonomy":cat["version"],"catalog_sha256":digest(packed(cat)),
       "who_sources":cat["who_sources"],"additions":cat["who_additions"],"chapter_conflicts_preserved_historic":cat["chapter_conflicts_preserved_historic"],
       "categories_catalog":len(codes),"chapters":len(ch),"blocks":len(bl),"terminal_blocks":len(leaves),
       "total_observed_codes":len(set().union(*(set(a["observed_code_list"]) for a in years))),
       "all_unmapped_codes":sorted(set().union(*(set(a["unmapped_codes"]) for a in years))),
       "totals":{k:sum(a[k] for a in years) for k in sums},
       "by_year":[{"year":a["year"],"brazil_national_totals":a["brazil_national_totals"],"brazil_all_ages_residuals":a["brazil_all_ages_residuals"],"brazil_original_residuals":a["brazil_original_residuals"],"unmapped_codes":a["unmapped_codes"],"verified_payloads":a["verified_payloads"]} for a in years],
       "count_vector_json_bytes":sum(a["benchmark"]["json_bytes"] for a in years),"count_vector_gzip_bytes":sum(a["benchmark"]["gzip_bytes"] for a in years),
       "catalog_gzip_bytes":years[0]["benchmark"]["catalog_gzip_bytes"],"audit_cpu_seconds":sum(a["benchmark"]["whole_audit_seconds"] for a in years),
       "original_revised_cause_cells_different_2025":years[-1]["original_revised_cause_cells_different_2025"],
       "selected_2025_group_differences":[g for g in years[-1]["changes_2025_brazil"] if g["group"]=="total" or g["group"].startswith("chapter:") or g["group"].startswith("residual:")],
       "validation_limits":"No microdata, no UI/CI browser, no clinical validation; exact historical code membership; only WHO archives with expected hashes used; separate 2025 editions. Runtime excludes retrieval."}
    (out/"series_summary.json").write_text(json.dumps(summary,ensure_ascii=False,sort_keys=True,indent=2)+"\n")
    print("SUMMARY="+json.dumps(summary,separators=(",",":")),flush=True)
if __name__=="__main__":
    main(*(Path(x) for x in sys.argv[1:4]))
