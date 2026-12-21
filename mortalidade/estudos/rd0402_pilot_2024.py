#!/usr/bin/env python3
"""RD-04.02: experiment only, Python >=3.11, NumPy/SciPy.
Input is directory of verified raw payloads and UTF-8 CSV copies
retrieved as described in PILOTO_AGRUPAMENTOS_RD_04_02_2024.md.
No individual records, downloads, or deployment. Output JSON evidence/catalog.
"""
import csv, hashlib, gzip, json, itertools, sys, time
from collections import Counter
from pathlib import Path
import numpy as np
from scipy import special, stats
import scipy

VERSION="rd0402-br2008-a97-pilot-r1"
YEAR=2024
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

def read_catalog(root):
    sources={}
    for filename,h in MIRROR_SHA.items():
        first=(root/filename).read_text(encoding="utf-8")
        second=(root/("mirror2_"+filename)).read_text(encoding="utf-8")
        assert first==second
        # read_text normalizes CRLF; the original category hash is decisive.
        # Use byte decoding to preserve exact line endings.
        a=(root/filename).read_bytes(); b=(root/("mirror2_"+filename)).read_bytes()
        assert a==b
        orig=a.decode("utf-8").encode("latin-1")
        assert digest(orig)==h, filename
        sources[filename]=list(csv.DictReader(orig.decode("latin-1").splitlines(),delimiter=";"))
    codes={r["CAT"] for r in sources["CID-10-CATEGORIAS.CSV"]}
    assert len(codes)==2045 and "A97" not in codes
    # WHO ICD-10 2019: A97 Dengue, included in historic A92-A99 block.
    codes.add("A97")
    chapters={f"chapter:{ROMAN[int(r['NUMCAP'])-1]}":sorted(c for c in codes if r["CATINIC"]<=c<=r["CATFIM"]) for r in sources["CID-10-CAPITULOS.CSV"]}
    blocks={f"block:{r['CATINIC']}-{r['CATFIM']}":sorted(c for c in codes if r["CATINIC"]<=c<=r["CATFIM"]) for r in sources["CID-10-GRUPOS.CSV"]}
    assert len(chapters)==22 and len(blocks)==275
    for c in codes: assert sum(c in s for s in chapters.values())==1
    cs={k:set(s) for k,s in chapters.items()}
    bs={k:set(s) for k,s in blocks.items()}
    # Every block must be fully within one chapter; overlaps only nested.
    for a in bs.values():
        assert a and sum(a<=b for b in cs.values())==1
    for a,b in itertools.combinations(bs.values(),2):
        assert a!=b
        assert not a&b or a<b or b<a
    leaves=sorted(k for k,a in bs.items() if not any(b<a for b in bs.values()))
    assert len(leaves)==264
    for c in codes: assert sum(c in bs[k] for k in leaves)==1
    catalog={"version":VERSION,"status":"experimental","source_hashes_latin1":MIRROR_SHA,
        "A97_source":"https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97",
        "chapter_members":chapters,"block_members":blocks,"terminal_blocks":leaves,
        "operational_residuals":["SEM","INV","UNMAPPED"],
        "note":"Exact membership in frozen Brazilian 2008 mirror + A97, not complete 2019/2024 clinical or underlying-cause validation; unlisted recorded codes remain UNMAPPED."}
    return codes,chapters,blocks,leaves,catalog

def run(root):
    start=time.perf_counter()
    codes,ch,bl,leaves,catalog=read_catalog(root)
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
    mans={}
    for ed,h in MANIFEST_SHA.items():
        b=(root/ed/"manifest.json").read_bytes()
        assert digest(b)==h
        mans[ed]=json.loads(b)["years"][str(YEAR)]["files"]
    assert aggregate({})[0]==0
    demo=aggregate({"I21":1,"D96":2,"SEM":3,"INV":4})
    assert demo[0]==10 and demo[col["chapter:IX"]]==1 and demo[col["block:I20-I25"]]==1
    assert demo[col["residual:UNMAPPED"]]==2
    ufs=sorted(mans["v1"],key=int)
    assert len(ufs)==33 and all(set(v)==set(ufs) for v in mans.values())
    raw_hashes={}
    counts={}; den={}; totalmap={}; unknown={}; examples={}; observed=set(); missing=Counter()
    geo_raw={}; checked_raw=0; age_checks=0; sex_checks=0; direct_checks=0
    sex_ignored=Counter()
    for uf in ufs:
        payload={}
        for ed,manifest in mans.items():
            rb=(root/ed/(uf+".json")).read_bytes()
            h=digest(rb); assert h==manifest[uf]["raw_sha256"]
            raw_hashes[f"{ed}/{uf}"]=h
            d=json.loads(rb); assert d["year"]==YEAR
            assert str(d.get("code",d.get("territory")))==uf
            payload[ed]=d
        original=payload["v1"]["territory"]; plus=payload["60plus_r1"]; sex=payload["sex_candidate_r2"]
        assert plus["base_raw_sha256"]==sex["base_raw_sha256"]==raw_hashes[f"v1/{uf}"]
        assert sex["plus_raw_sha256"]==raw_hashes[f"60plus_r1/{uf}"]
        old={p["id"]:p for p in [original["overall"],*original["profiles"],original["older90plus"],plus["profile"]]}
        assert set(old)==set(PROFILES)
        prof=sex["profiles"]
        # Cross edition identity at each cause for all 29 profiles.
        for pid in PROFILES:
            p=old[pid]; q=prof[pid]; sexes=q["counts"]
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
                m=p["counts"] if mode=="original" else joined if mode=="all" else sexes[mode]
                d=p["denominator"] if mode in ("original","all") else q["denominator"][mode]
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
    standard_bytes=(root/"standard_population.js").read_bytes()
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
    summary={"year":YEAR,"status":"pilot_experimental","taxonomy":VERSION,
        "catalog_sha256":digest(bcat),"source_hashes_latin1":MIRROR_SHA,"manifest_sha256":MANIFEST_SHA,"standard_population_js_sha256":STANDARD_JS_SHA,"verified_payloads":len(raw_hashes),"raw_sha256":raw_hashes,
        "territories":len(ufs),"profiles_per_mode":len(PROFILES),"modes":list(MODES),
        "categories_catalog":len(codes),"chapters":len(ch),"blocks":len(bl),"terminal_blocks":len(leaves),"nonterminal_blocks":len(bl)-len(leaves),
        "overlapping_categories":sum(sum(c in v for v in bl.values())>1 for c in codes),
        "observed_codes":len(observed),"unmapped_codes":sorted(observed-codes-{"SEM","INV"}),
        "brazil_all_ages_residuals":dict(sorted(missing.items())),"brazil_unknown_sex_deaths":sum(sex_ignored.values()),
        "profile_cross_edition_cause_reconciliations":sex_checks,"sex_specific_age_and_infant_identities":age_checks,
        "geographic_profile_reconciliations":geo_checks,"geographic_group_reconciliations":group_geo_checks,
        "direct_membership_reconciliations":direct_checks,"profile_mode_rows":len(keys),"group_measures_per_row_including_total":len(cols),
        "rate_cells":int(valid.sum()),"missing_denominator_cells":int((~valid).sum()),"zero_count_with_exposure_cells":int((valid&(N==0)).sum()),
        "proportion_cells":int(np.isfinite(prop).sum()),"standardized_cells":int(R.size),"standardized_reference_formula_checks":pad_reference_checks,
        "standardized_zero_cells":int((R==0).sum()),"max_garwood_quantile_absolute_difference":float(max(np.max(abs(L-L2)),np.max(abs(H-H2)))),
        "standard_population":wref["id"],"numpy":np.__version__,"scipy":scipy.__version__,
        "benchmark":{"count_shards":len(shards),"json_bytes":plain,"gzip_bytes":compressed,"catalog_json_bytes":len(bcat),"catalog_gzip_bytes":len(gzip.compress(bcat,mtime=0)),"count_serialization_and_gzip_seconds":round(bench_elapsed,3),"whole_audit_seconds":round(time.perf_counter()-start,3)},
        "examples":examples}
    (root/"catalog_rd0402_pilot.json").write_bytes(bcat)
    (root/"audit_rd0402_pilot.json").write_text(json.dumps(summary,ensure_ascii=False,sort_keys=True,indent=2)+"\n")
    print(json.dumps({k:v for k,v in summary.items() if k not in ("raw_sha256","examples")},ensure_ascii=False,indent=2))

if __name__=="__main__":
    run(Path(sys.argv[1]))

