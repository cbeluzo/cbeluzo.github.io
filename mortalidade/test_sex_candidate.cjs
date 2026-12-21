const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url'),cryptoImpl=require('node:crypto').webcrypto;
const S=require('./territorial_sex.js'),T=require('./territorial_loader.js'),R=require('./territorial_report.js'),C=require('./territorial_comparison.js'),H=require('./territorial_trends.js'),STD=require('./territorial_standardized.js');
const root=pathToFileURL(path.join(__dirname,'dados/territorial/')).href;
const fetchImpl=async u=>{try{return new Response(fs.readFileSync(fileURLToPath(u)));}catch{return new Response('',{status:404});}};
const original=T.createLoader({baseUrl:root+'v1/',supplementBaseUrl:root+'60plus_r1/',cryptoImpl,fetchImpl});
const originalLimits=C.createLimitsLoader({baseUrl:root+'comparison_v1/',supplementBaseUrl:root+'60plus_r1/',cryptoImpl,fetchImpl});
const Cite=require('./citation.js');
const loaders=Object.fromEntries(['male','female','all'].map(sex=>[sex,S.createLoader({original,sex,baseUrl:root+'sex_candidate_r2/',cryptoImpl,fetchImpl,originalLimits})]));
(async()=>{
 const manifest=await original.manifest(),years=process.env.FULL_CANDIDATE==='1'?Object.keys(manifest.years):['2025'];
 let checked=0;
 for(const year of years)for(const code of Object.keys(manifest.territories)){
  const [m,f,a]=await Promise.all(['male','female','all'].map(s=>loaders[s].load(year,code)));
  for(let j=0;j<R.profiles(a).length;j++){
   const [mp,fp,ap]=[m,f,a].map(v=>R.profiles(v)[j]);
   assert.equal(mp.total+fp.total+ap.sex.unknown,ap.total);assert.equal(mp.id,ap.id);
   if(mp.denominator!==null)assert.equal(mp.denominator+fp.denominator+(mp.unit==='per_1000_live_births'?a.territory.births-m.territory.births-f.territory.births:0),ap.denominator);
   for(const p of [mp,fp]){if(p.denominator!==null)assert(Math.abs(p.rate-1000*p.total/p.denominator)<1e-10);assert.equal(p.top.length,Math.min(10,Object.keys(p.counts).length));}
  }
  for(const p of [m,f,a]){const ref=Cite.makeRecord(Cite.normalizeSelection(new URLSearchParams({ano:String(year),uf:code,grupo:'60+',edicao:S.EDITION,sexo:p.analysisSex})),'selection','pt','2026-12-21');assert.equal(ref.selectedDataSHA256,p.analysisPayloadSHA);assert.equal(ref.baseSelectedDataSHA256,p.analysisBaseSHA);assert.equal(ref.supplementarySelectedDataSHA256,p.analysisPlusSHA);const x=STD.measure(p);assert(Number.isFinite(x.rate));assert.equal(C.assertComparable(p,p,'60+',code).id,'60+');}
  if(code==='0'&&year==='2025'){assert.equal(m.territory.deaths,837977);assert.equal(f.territory.deaths,698926);assert.equal(a.territory.deaths,1537397);
    for(const lang of ['pt','en','es']){const dict=R.labels({},lang),p=m.territory.older60plus;assert(R.profileHTML(m,p,dict,'BR',lang).includes(S.L[lang].male));assert(R.methodsHTML(m,lang).includes(S.MANIFEST));assert(R.methodsHTML(m,lang).includes(S.ARCHIVE));assert(R.exportCSV(m,[p],dict,lang).includes(S.MANIFEST));assert(R.exportCSV(m,[p],dict,lang).includes(S.ARCHIVE));}
    assert.throws(()=>C.assertComparable(m,f,'all','0'));assert.throws(()=>H.assertHistorical(m,f,2025,'all'));
    const limits=await loaders.male.loadLimits('all');assert(limits.has(0));assert.equal(C.measure(m.territory.overall,'ZZZ',limits).count,0);
  }
  checked++;
 }
 const citation=require('./citation.js'),selection=citation.normalizeSelection('ano=2025&uf=0&grupo=all&edicao=sexo-r2&sexo=male');
 assert(selection.valid&&selection.experimental);const record=citation.makeRecord(selection,'selection','pt','2026-12-21');assert.equal(record.dataManifestSHA256,S.MANIFEST);assert.equal(record.query.sex,'male');
 assert.equal(S.selection(new URLSearchParams('sexo=bad')).valid,false);
 assert.equal(S.selection(new URLSearchParams('sexo=female')).edition,S.EDITION);
 const bad=S.createLoader({original,sex:'male',baseUrl:root+'sex_candidate_r2/',cryptoImpl,fetchImpl:async u=>u.endsWith('/payloads/2025/0.json')?new Response('{}'):fetchImpl(u),originalLimits});
 await assert.rejects(bad.load(2025,'0'),/SHA-256/);
 console.log('Verified candidate territories/years:',checked,'× 3 sex subsets; 29 profiles, standardized rates, cross-sex refusal, exports and corrupted payload refusal.');
})().catch(e=>{console.error(e);process.exit(1)});
