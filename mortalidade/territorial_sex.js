/* Experimental edition. No fallback to either sex or the original 2025 release. */
(function(root,factory){
 const browser=typeof module!=='object'||!module.exports;
 const api=factory(browser?root.MortalidadeTerritorial:require('./territorial_loader.js'),browser?new URL('dados/territorial/sex_candidate_r2/',document.currentScript.src).href:null,browser?root.MortalidadeSexCitation:require('./sex_citation_catalog.js'));
 if(browser)root.MortalidadeSex=api;else module.exports=api;
})(globalThis,function(T,defaultBase,X){
 'use strict';
 const EDITION='sexo-r2',MANIFEST='7e2b758d07e258ca659dbc4ffdfacbae62e167711097569ec603296aed4b16b1',
 BASE='b4c6136f2dcdbf455862cd334108689aabc6e0e6c49ecd86b4faad844c2a06c8',PLUS='688effe8d82cf32397d339f19e8291defa77ec37267558adc6ce48051bcbf625',
 LOOKUP='3e97fb4cfc04561f3d17fc90aae7dfb757d7db01648e5115caab7621c286114c',AGG='3c054842aeb01bedb906b1eb0bcd702520ab0be4de985b12074a44edf1c031ff';
 const L={pt:{sex:'Sexo',edition:'Edição dos dados',all:'Todos',male:'Masculino',female:'Feminino',original:'Original publicada',revised:'Por sexo · 2025 revisado (preliminar)',invalid:'Seleção de sexo ou edição inválida.',note:'Sexo registrado no SIM/SINASC e população por sexo do IBGE. Sexo ignorado excluído dos recortes masculino e feminino; não redistribuído. A edição por sexo utiliza 2025 revisado (ainda preliminar) e mantém 2010–2024.'},
 en:{sex:'Sex',edition:'Data edition',all:'All',male:'Male',female:'Female',original:'Original published',revised:'By sex · revised 2025 (preliminary)',invalid:'Invalid sex or edition selection.',note:'Recorded sex in SIM/SINASC and IBGE population by sex. Unknown sex is excluded from male and female subsets, not redistributed. The sex-stratified edition uses revised, still preliminary 2025 data and retains 2010–2024.'},
 es:{sex:'Sexo',edition:'Edición de datos',all:'Todos',male:'Masculino',female:'Femenino',original:'Original publicada',revised:'Por sexo · 2025 revisado (preliminar)',invalid:'Selección de sexo o edición no válida.',note:'Sexo registrado en SIM/SINASC y población por sexo del IBGE. El sexo ignorado se excluye de los recortes masculino y femenino, sin redistribuirlo. La edición por sexo usa 2025 revisado, aún preliminar, y conserva 2010–2024.'}};
 const fail=m=>{throw new Error(m);},check=(x,m)=>{if(!x)fail(m);},sum=c=>Object.values(c||{}).reduce((a,b)=>a+b,0);
 const same=(a,b)=>['analysisEdition','analysisSex'].every(k=>a?.[k]===b?.[k]);
 const label=(p,lang='pt')=>p?.analysisEdition===EDITION?' · '+(L[lang]||L.pt)[p.analysisSex]+' · '+(L[lang]||L.pt).revised:'';
 const ARCHIVE=X?.manifestHash===MANIFEST?X.archive:null,MANIFEST_URL=ARCHIVE?'https://github.com/cbeluzo/cbeluzo.github.io/blob/'+ARCHIVE+'/mortalidade/dados/territorial/sex_candidate_r2/manifest.json':null;
 const columns=['sexo_selecionado','edicao_analitica','sha256_manifesto_analitico','sha256_payload_analitico','sha256_payload_base_analitico','sha256_payload_60plus_analitico','git_commit_arquivo_analitico','url_manifesto_analitico'];
 const fields=p=>p?.analysisEdition?[p.analysisSex,p.analysisEdition,p.analysisManifestSHA,p.analysisPayloadSHA,p.analysisBaseSHA,p.analysisPlusSHA,ARCHIVE,MANIFEST_URL]:columns.map(()=>null);
 function selection(params){
  const e=params.get('edicao'),s=params.get('sexo');
  if(params.getAll('edicao').length>1||params.getAll('sexo').length>1||e!==null&&e!==EDITION||s!==null&&!['all','male','female'].includes(s))return {valid:false};
  return {valid:true,edition:e||s!==null?EDITION:null,sex:s||'all'};
 }
 function estimate(n,den,limits){
  if(den===null)return {rate:null,ci95:null,relative_ci_width:null,precision_flag:'no_denominator'};
  check(Number.isSafeInteger(den)&&den>0&&limits.has(n),'Invalid exposure or missing count limits');
  const rate=1000*n/den,ci95=limits.get(n).map(x=>1000*x/den);
  return {rate,ci95,relative_ci_width:n?(ci95[1]-ci95[0])/rate:null,precision_flag:n===0?'zero_count':n<20?'small_count':'none'};
 }
 function combine(a,b){const out={...a};for(const [k,n] of Object.entries(b))out[k]=(out[k]||0)+n;return out;}
 function project(base,raw,sex,limits){
  const t=base.territory,unknown=raw.profiles['-1'].counts[sex],sub=raw.profiles.infantil_sem_subperiodo.counts[sex];
  const convert=p=>{
   const r=raw.profiles[p.id];check(r&&r.unit===p.unit,'Profile mismatch');
   const joined=combine(combine(r.counts.male,r.counts.female),r.counts.unknown);
   check(sum(joined)===p.total&&Object.keys(joined).length===Object.keys(p.counts).length&&Object.entries(joined).every(([k,v])=>p.counts[k]===v),'Profile counts do not reconcile');
   check(['male','female','unknown'].every(k=>sum(r.counts[k])===r.sex_counts[k]&&r.sex_counts[k]===p.sex[k]),'Sex counts do not reconcile');
   const counts=r.counts[sex],total=sum(counts),den=r.denominator[sex],q=r.quality[sex],unclear=q.unclear_cause;
   check(den===null?p.denominator===null:p.denominator===r.denominator.male+r.denominator.female+(p.unit==='per_1000_live_births'?raw.births.unknown:0),'Denominator mismatch');
   const u=p.id==='all'?{}:['neonatal','precoce','tardia','pos'].includes(p.id)?combine(unknown,sub):unknown,U=sum(u);
   check(U===q.age_or_subperiod_unknown,'Uncertainty counts mismatch');
   const rate=n=>den===null?null:1000*n/den;
   const top=Object.entries(counts).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:a[0]>b[0]?1:0)).slice(0,10).map(([code,n])=>{
    const kind=code==='SEM'?'missing':code==='INV'?'invalid_format':code.startsWith('R')?'ill_defined':'recorded_category',v=u[code]||0,sc=kind==='recorded_category'&&total>unclear?n*total/(total-unclear):null;
    return {code,count:n,kind,share_percent:100*n/total,...estimate(n,den,limits),
      age_uncertainty_share_bounds:[100*n/(total+U-v),100*(n+v)/(total+v)],age_uncertainty_rate_bounds:den===null?null:[rate(n),rate(n+v)],
      unclear_cause_proportional_scenario:sc===null?null:{count:sc,rate:rate(sc),share_percent:100*sc/total},unclear_cause_rate_bounds:sc===null||den===null?null:[rate(n),rate(n+unclear)]};
   });
   const alt=p.sensitivity.date_based_age_total===null?null:q.date_based_age_total;
   return {...p,total,counts,denominator:den,...estimate(total,den,limits),top,sex:{male:sex==='male'?total:null,female:sex==='female'?total:null,unknown:null},sexContext:r.sex_counts,
    cause_quality:Object.fromEntries(['ill_defined','cause_missing','cause_invalid_format','unclear_cause','unclear_cause_share'].map(k=>[k,q[k]])),record_quality:q.record_quality,
    sensitivity:{possible_unassigned_age_or_infant_subperiod:U,count_bounds:[total,total+U],rate_bounds:den===null?null:[rate(total),rate(total+U)],date_based_age_total:alt,date_based_age_rate:alt===null?null:rate(alt),date_recoverable_unknown_age:alt===null?null:q.date_recoverable_unknown_age},legacy_0_4_ratio_per_1000_births:null};
  };
  const overall=convert(t.overall);check(sum(raw.births)===t.births,'Births mismatch');
  return {...base,territory:{metadata:t.metadata,population:overall.denominator,births:raw.births[sex],deaths:overall.total,overall,profiles:t.profiles.map(convert),older90plus:convert(t.older90plus),older60plus:convert(t.older60plus),
    audit:{sim:overall.record_quality,subperiod:{},unknown_age:sum(unknown),unknown_age_by_cause:unknown,unknown_infant_subperiod:sum(sub),unknown_infant_subperiod_by_cause:sub}},sexContext:{deaths:raw.profiles.all.sex_counts,births:raw.births}};
 }
 function createLoader({original,sex='all',baseUrl=defaultBase,fetchImpl=globalThis.fetch,cryptoImpl=globalThis.crypto,decompression=globalThis.DecompressionStream,originalLimits}={}){
  check(original&&['all','male','female'].includes(sex)&&baseUrl,'Invalid candidate loader');
  const root=new URL(baseUrl),options={cryptoImpl,decompression},cache=new Map(),shared=new Map();let active;
  async function json(path,hash,signal){
   const res=await fetchImpl(new URL(path,root).href,{signal});check(res.ok,'Candidate file unavailable: '+path);
   const bytes=await res.arrayBuffer();check(await T.sha256(bytes,cryptoImpl)===hash,'Candidate SHA-256 mismatch: '+path);
   return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  }
  function pinned(path,sha){if(!shared.has(path))shared.set(path,json(path,sha).catch(e=>{shared.delete(path);throw e;}));return shared.get(path);}
  async function envelope(path,m,signal){return T.decode(await json(path,m.stored_sha256,signal),m,options,signal);}
  async function lookup(path,sha){const obj=await pinned(path,sha);const out=new Map(Object.entries(obj).map(([n,v])=>[Number(n),v]));out.lookupSHA=sha;return out;}
  async function loadLimits(group){
   if(sex!=='all')return lookup('poisson_counts.json',LOOKUP);
   const base=await originalLimits(group),revised=await lookup('aggregate_limits.json',AGG),out=new Map(base);
   out.supplementCounts=base.supplementCounts;out.revisedCounts=new Set(revised.keys());out.revisedLookupSHA=AGG;
   for(const [k,v] of revised)out.set(k,v);return out;
  }
  async function load(year,code,{signal}={}){
   const y=String(year),c=String(code),key=y+'/'+c;if(signal?.aborted)throw signal.reason;
   if(cache.has(key))return cache.get(key);
   const m=await pinned('manifest.json',MANIFEST),meta=m.years[y]?.files[c];check(meta,'Unknown candidate selection');
   let base,bm,pm;
   if(y==='2025'){
    const [b,p]=await Promise.all([pinned('revised_base/manifest.json',BASE),pinned('revised_60plus/manifest.json',PLUS)]);
    bm=b.years[y].files[c];pm=p.years[y].files[c];
    const [d,s]=await Promise.all([envelope('revised_base/'+bm.path,bm,signal),envelope('revised_60plus/'+pm.path,pm,signal)]);
    check(String(d.year)===y&&d.code===c&&s.code===c&&s.year===d.year&&s.base_raw_sha256===bm.raw_sha256&&s.profile.id==='60+'&&d.data_status==='preliminary','Revised aggregate identity mismatch');
    base={...d,territory:{...d.territory,older60plus:s.profile},supplement:{version:p.version,manifest_sha256:PLUS,raw_sha256:pm.raw_sha256,base_raw_sha256:bm.raw_sha256}};
   }else{
    const b=await pinned('../v1/manifest.json',T.SUPPLEMENT.baseManifestSHA);
    bm=b.years[y].files[c];base=await original.load(year,code,{signal,include60plus:true});
    check(base.supplement?.base_raw_sha256===bm.raw_sha256,'Frozen base binding mismatch');pm={raw_sha256:base.supplement.raw_sha256};
   }
   let result=base;
   if(sex!=='all'){
    const [r,limits]=await Promise.all([envelope(meta.path,meta,signal),loadLimits()]);
    check(String(r.year)===y&&String(r.territory)===c&&r.base_raw_sha256===bm.raw_sha256&&r.plus_raw_sha256===pm.raw_sha256&&r.data_status===base.data_status&&['sim','sinasc','ibge'].every(k=>r.source_hashes[k]===base.source_hashes[k]),'Sex payload identity mismatch');
    result=project(base,r,sex,limits);
   }
   if(signal?.aborted)throw signal.reason;
   result={...result,analysisEdition:EDITION,analysisSex:sex,analysisManifestSHA:MANIFEST,analysisPayloadSHA:sex==='all'?bm.raw_sha256:meta.raw_sha256,analysisBaseSHA:bm.raw_sha256,analysisPlusSHA:pm.raw_sha256};
   cache.set(key,result);if(cache.size>8)cache.delete(cache.keys().next().value);return result;
  }
  async function select(y,c){active?.abort();const a=new AbortController();active=a;try{return await load(y,c,{signal:a.signal});}finally{if(active===a)active=null;}}
  return {load,select,loadLimits,cancel(){active?.abort();},clearCache(){cache.clear();}};
 }
 return {createLoader,selection,project,estimate,same,label,columns,fields,L,EDITION,MANIFEST,BASE,PLUS,LOOKUP,AGG,ARCHIVE,MANIFEST_URL};
});
