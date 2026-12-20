'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path');
const L=require('./territorial_loader.js'),R=require('./territorial_report.js'),C=require('./territorial_comparison.js'),T=require('./territorial_trends.js'),S=require('./territorial_standardized.js'),J=require('./journey_entry.js'),W=require('./guided_exploration.js'),Q=require('./citation.js'),M=require('./citation_metadata.js');
const root=path.join(__dirname,'dados/territorial'),url='https://example.test/',blocked=new Set(),tampered=new Set();
const fetchImpl=async u=>{
 const f=new URL(u).pathname.slice(1);
 if(blocked.has(f))return new Response('',{status:503});
 let b=await fs.readFile(path.join(root,f));
 if(tampered.has(f)){const x=JSON.parse(b);x.data=x.data.slice(0,-4)+'AAAA';b=Buffer.from(JSON.stringify(x));}
 return new Response(b);
};
const config={baseUrl:url+'v1/',supplementBaseUrl:url+'60plus_r1/',fetchImpl,cacheSize:2};
const newLoader=()=>L.createLoader(config);
const langDict=lang=>R.labels(lang==='pt'?require('./territorial_cid_pt.js'):require('./territorial_cid_locales.js')[lang],lang);
(async()=>{
 const loader=newLoader(),base=await loader.load(2024,'35'),p=await loader.select(2024,'35',{require60plus:true}),senior=p.territory.older60plus;
 assert.equal(R.profiles(base).length,28);assert.equal(R.profiles(p).length,29);
 assert.deepEqual(R.profiles(p).slice(0,28),R.profiles(base));
 assert.equal(p.supplement.version,L.SUPPLEMENT.version);assert.equal(p.supplement.raw_sha256,M.supplement.territorial['2024']['35']);
 assert.equal(senior.total,261810);assert.equal(senior.denominator,7919357);assert(Math.abs(senior.rate-33.059502179280464)<1e-12);
 assert.deepEqual(S.measure(p,'total'),S.measure(base,'total'));
 const loadLimits=C.createLimitsLoader({baseUrl:url+'comparison_v1/',supplementBaseUrl:url+'60plus_r1/',fetchImpl});
 const original=await loadLimits(),merged=await loadLimits('60+');
 assert.equal(original.size,4717);assert.equal(merged.size,5641);
 for(const [n,v] of original)assert.deepEqual(merged.get(n),v);
 assert(!original.has(3919));assert(merged.has(3919));
 const row=C.measure(senior,'C18',merged);
 assert.equal(row.count,3919);assert.equal(row.lookupSHA,L.SUPPLEMENT.lookupSHA);
 assert.equal(row.denominator,7919357);assert(row.ci95[0]<row.rate&&row.rate<row.ci95[1]);
 assert.equal(T.observation(p,p,2024,'60+','C18',merged).status,'verified');
 assert.equal(C.assertComparable(p,p,'60+','35'),senior);
 assert.throws(()=>C.assertComparable(p,base,'60+','35'));
 assert.throws(()=>T.assertHistorical(p,base,2024,'60+'));
 for(const lang of ['pt','en','es']){
  const dict=langDict(lang),old=R.exportCSV(base,R.profiles(base),dict,lang,'São Paulo');
  assert.equal(R.exportCSV(p,R.profiles(p).slice(0,28),dict,lang,'São Paulo'),old);
  const csv=R.exportCSV(p,[senior],dict,lang,'São Paulo'),n=csv.split('\r\n');
  assert(n[0].includes('"sha256_payload_suplemento"'));assert(n[1].includes('"60+"'));assert(n[1].includes('"supplementary"'));assert(n[1].includes(p.supplement.raw_sha256));
  assert(R.profileHTML(p,senior,dict,'São Paulo',lang).includes(L.SUPPLEMENT.version));
  assert(R.profileHTML(p,senior,dict,'São Paulo',lang).includes(R.locale(lang).t('warn60')));
  const cmp=C.exportCSV(p,'60+','C18',dict,[{...row,status:'verified',code:'35',name:'São Paulo',role:'selected',supplement:p.supplement}],lang);
  assert(cmp.includes(L.SUPPLEMENT.lookupSHA)&&cmp.includes(p.supplement.raw_sha256));
  const trend=T.exportCSV({payload:p,group:'60+',cause:'C18',dict,metric:'rate',rows:[T.observation(p,p,2024,'60+','C18',merged)],lang,geo:'São Paulo'});
  assert(trend.includes(L.SUPPLEMENT.lookupSHA)&&trend.includes(p.supplement.raw_sha256));
  const sel=Q.normalizeSelection('ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=C18');
  const record=Q.makeRecord(sel,'selection',lang,'2026-12-20');
  assert.equal(record.version,p.supplement.version);assert.equal(record.selectedDataSHA256,p.supplement.raw_sha256);assert.equal(record.baseSelectedDataSHA256,p.supplement.base_raw_sha256);
  assert.equal(new URL(record.url).searchParams.get('grupo'),'60+');
 }
 assert(!Q.normalizeSelection('ano=2024&grupo=60%2B').valid);
 assert(!J.validContext('ano=2024&grupo=60%2B'));
 assert.equal(new URLSearchParams(J.analysis('legacy','ano=2024&uf=35&grupo=60%2B').query).get('grupo'),'0');
 assert.equal(W.report({step:3,objective:'causes',year:'2024',geo:'35',group:'60+',extra:''}).unit,'population');
 // Verify fail-closed with old profiles preserved for unspecified group.
 blocked.add('60plus_r1/2024/35.json');
 const fault=newLoader();
 assert((await fault.select(2024,'35')).supplementUnavailable);
 await assert.rejects(fault.select(2024,'35',{require60plus:true}));
 blocked.clear();tampered.add('60plus_r1/2024/35.json');
 await assert.rejects(newLoader().select(2024,'35',{require60plus:true}));
 tampered.clear();
 const manifest=JSON.parse(await fs.readFile(path.join(root,'v1/manifest.json')));
 let shards=0,causeMeasures=0;
 const sample=process.argv.includes('--sample');
 for(const [year,y] of Object.entries(manifest.years))for(const code of Object.keys(y.files)){
  if(sample&&(year!=='2024'||code!=='35'))continue;
  const raw=await loader.load(year,code),enriched=await loader.load(year,code,{include60plus:true}),q=enriched.territory.older60plus;
  assert.equal(R.profiles(enriched).length,29);assert.deepEqual(R.profiles(raw),R.profiles(enriched).slice(0,28));
  assert.equal(q.total,Object.values(q.counts).reduce((a,b)=>a+b,0));
  assert.deepEqual(S.measure(raw,'total'),S.measure(enriched,'total'));
  for(const cid of [...Object.keys(q.counts),'ZZZ']){
    const a=C.measure(q,cid,merged);assert(a.ci95[0]<=a.rate&&a.rate<=a.ci95[1]);assert.equal(a.count,q.counts[cid]||0);causeMeasures++;
  }
  shards++;
 }
 assert.equal(shards,sample?1:528);
 console.log('60+ integration: '+shards+' verified shards; '+causeMeasures+' Garwood cause/zero estimates; legacy regression, citation, exports, corruption and unavailable data passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
