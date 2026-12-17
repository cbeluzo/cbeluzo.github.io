'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const C=require('./territorial_comparison.js'),R=require('./territorial_report.js'),{catalogue}=require('./territorial_filter.js');
const pt=require('./territorial_cid_pt.js'),other=require('./territorial_cid_locales.js');
const base=path.join(__dirname,'dados/territorial/v1'),lookupPath=path.join(__dirname,'dados/territorial/comparison_v1/poisson_counts.json');
const manifestBytes=fs.readFileSync(path.join(base,'manifest.json')),manifest=JSON.parse(manifestBytes);
assert.equal(crypto.createHash('sha256').update(manifestBytes).digest('hex'),C.MANIFEST_SHA);
const rawLookup=fs.readFileSync(lookupPath);assert.equal(crypto.createHash('sha256').update(rawLookup).digest('hex'),C.LOOKUP_SHA);
const limits=new Map(JSON.parse(rawLookup).count_limits.map(([n,lo,hi])=>[n,[lo,hi]]));assert.equal(limits.size,4717);
assert.equal(limits.get(0)[0],0);assert(Math.abs(limits.get(0)[1]-3.6888794541139354)<1e-12);
const langs=['pt','en','es'],dict=Object.fromEntries(langs.map(l=>[l,R.labels(l==='pt'?pt:other[l],l)]));
for(const l of langs){
 assert.deepEqual(Object.keys(C.L[l]).sort(),Object.keys(C.L.pt).sort());
 for(const k of Object.keys(C.L.pt))assert.deepEqual([...C.L[l][k].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort(),[...C.L.pt[k].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort());
}
const cat=catalogue(),codes=cat.map(x=>x.code);
assert.deepEqual(C.defaults('35'),['35','3','0']);assert.deepEqual(C.defaults('53'),['53','5','0']);
assert.deepEqual(C.defaults('0'),['0','1','2','3','4','5']);assert.deepEqual(C.defaults('2'),['2','0']);
assert.deepEqual(C.comparisonCodes('35',['0','35','33','33','99'],cat),['35','3','0','33']);
assert.equal(C.comparisonCodes('0',codes,cat).length,33);
const state=C.readParams(new URLSearchParams('cmp=1&cmp_uf=33,33,99,__proto__,12&cmp_cid=I21'),cat,dict.pt);
assert.deepEqual(state,{active:true,extras:['33','12'],cause:'I21',map:false,metric:'rate'});
assert.equal(C.readParams(new URLSearchParams('cmp=1&cmp_cid=__proto__'),cat,dict.pt).cause,'total');
const out=new URLSearchParams('ano=2025&cmp=1&cmp_uf=99');C.writeParams(out,state);assert.equal(out.get('cmp_uf'),'33,12');assert.equal(out.get('cmp_cid'),'I21');C.writeParams(out,state,false);assert.equal(out.toString(),'ano=2025');

let shards=0,profiles=0,ranked=0,unranked=0,zeros=0,missingDen=0,referencePairs=0,usedCounts=new Set([0]),sample;
function eq(a,b){if(a===null||b===null)assert.equal(a,b);else assert(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),a+' != '+b);}
for(const [year,info] of Object.entries(manifest.years)){
  const payloads=new Map();
  for(const [code,meta] of Object.entries(info.files)){
    const data=z.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync(path.join(base,meta.path))).data,'base64'));
    assert.equal(crypto.createHash('sha256').update(data).digest('hex'),meta.raw_sha256);
    const p=JSON.parse(data);assert.equal(p.code,code);assert.equal(String(p.year),year);payloads.set(code,p);shards++;
    for(const g of R.profiles(p)){
      const m=C.measure(g,'total',limits);assert.equal(m.count,g.total);eq(m.rate,g.rate);assert.deepEqual(m.ci95,g.ci95);assert.equal(m.precision,g.precision_flag);
      if(g.denominator===null){assert.equal(m.rate,null);missingDen++;}
      const ranks=new Map(g.top.map(r=>[r.code,r]));
      for(const [cause,n] of Object.entries(g.counts)){
        const v=C.measure(g,cause,limits);
        assert.equal(v.count,n);
        if(ranks.has(cause)){
          const r=ranks.get(cause);eq(v.rate,r.rate);assert.deepEqual(v.ci95,r.ci95);assert.equal(v.precision,r.precision_flag);ranked++;
        }else if(g.denominator!==null){
          assert(v.lookupUsed);assert(limits.has(n));usedCounts.add(n);
          eq(v.rate,1000*n/g.denominator);assert.deepEqual(v.ci95,limits.get(n).map(x=>1000*x/g.denominator));
          unranked++;
        }else assert.equal(v.ci95,null);
      }
      const absent='NOT_A_CATEGORY';
      const zero=C.measure(g,absent,limits);assert.equal(zero.count,0);
      if(g.denominator!==null){assert.equal(zero.rate,0);assert.equal(zero.ci95[0],0);assert(zero.ci95[1]>0);assert.equal(zero.precision,'zero_count');zeros++;}
      profiles++;
    }
  }
  const br=payloads.get('0');
  for(const [code,p] of payloads)for(const g of R.profiles(p)){
    for(const refCode of C.defaults(code)){
      const ref=payloads.get(refCode),q=C.assertComparable(p,ref,g.id,refCode);assert.equal(q.id,g.id);assert.equal(q.unit,g.unit);referencePairs++;
    }
    const r=C.relativeToBrazil([{code:'0',status:'verified',...C.measure(C.assertComparable(p,br,g.id,'0'),'total',limits)},{code,status:'verified',...C.measure(g,'total',limits)}])[1];
    const b=R.profiles(br).find(x=>x.id===g.id);
    eq(r.difference,g.rate===null||b.rate===null?null:g.rate-b.rate);eq(r.ratio,g.rate===null||b.rate===null||b.rate===0?null:g.rate/b.rate);
  }
  if(year==='2025')sample=payloads;
}
assert.equal(shards,528);assert.equal(profiles,14784);assert.equal(ranked,147815);assert.equal(missingDen,1584);assert.equal(usedCounts.size,4717);assert.equal(unranked,3296661);
const sp=sample.get('35'),br=sample.get('0'),g=R.profiles(sp).find(x=>x.id==='infantil'),rj=sample.get('33');
assert.throws(()=>C.assertComparable(sp,{...br,year:2024},'infantil','0'),/Incompatible/);
assert.throws(()=>C.assertComparable(sp,{...br,source_hashes:{...br.source_hashes,sim:'bad'}},'infantil','0'),/Incompatible/);
assert.throws(()=>C.assertComparable(sp,{...br,population_reference_date:'bad'},'infantil','0'),/Incompatible/);
const wrongUnit=structuredClone(br);R.profiles(wrongUnit).find(p=>p.id==='infantil').unit='per_1000_population';
assert.throws(()=>C.assertComparable(sp,wrongUnit,'infantil','0'),/Incompatible exposure/);
const none=C.relativeToBrazil([{code:'0',status:'unavailable'},{code:'35',status:'verified',rate:2}]);assert.equal(none[1].difference,null);assert.equal(none[1].ratio,null);
const zeroBR=C.relativeToBrazil([{code:'0',status:'verified',rate:0},{code:'35',status:'verified',rate:2}]);assert.equal(zeroBR[1].difference,2);assert.equal(zeroBR[1].ratio,null);
const cause=Object.keys(dict.pt).find(c=>g.counts[c]&&!g.top.some(r=>r.code===c));assert(cause);
assert(C.needsLimits(g,cause));assert.throws(()=>C.measure(g,cause,null),/Missing Garwood/);
const parse=s=>s.slice(1).split('\r\n').map(line=>[...line.matchAll(/(?:^|;)"((?:[^"]|"")*)"/g)].map(x=>x[1].replace(/""/g,'"')));
let canonical;
for(const lang of langs){
  const names=Object.fromEntries(catalogue(lang).map(x=>[x.code,x.name]));
  const rows=C.relativeToBrazil(['35','3','0','33'].map(code=>({code,name:names[code],role:code==='35'?'selected':code==='0'?'brazil':code==='3'?'region':'additional',status:'verified',...C.measure(C.assertComparable(sp,sample.get(code),'infantil',code),cause,limits)})));
  const html=C.tableHTML(sp,'infantil',cause,dict[lang],rows,lang);
  assert(html.includes(C.L[lang].heading));assert(html.includes(C.L[lang].notes.split(';')[0]));assert(html.includes(names['0']));assert(html.includes('cmp-bar'));
  const csv=parse(C.exportCSV(sp,'infantil',cause,dict[lang],rows,lang));assert.deepEqual(csv.shift(),C.columns);assert.equal(csv.length,4);
  if(lang==='pt')canonical=csv;else{
    const variable=new Set(['grupo','descricao_causa','territorio_nome','fonte_descricao_cid10','sha256_fonte_descricao_cid10','idioma']);
    for(let j=0;j<csv.length;j++)for(const [i,k] of C.columns.entries())if(!variable.has(k))assert.equal(csv[j][i],canonical[j][i],k);
  }
  const missing=C.tableHTML(sp,'90','total',dict[lang],[{code:'35',name:names['35'],role:'selected',status:'verified',...C.measure(R.profiles(sp).find(x=>x.id==='90'),'total',limits),difference:null,ratio:null}],lang);
  assert(missing.includes(C.L[lang].noRate));assert(!missing.includes('class="cmp-bar"'));
}
(async()=>{
  let requests=0,corrupt=true;
  const load=C.createLimitsLoader({baseUrl:'https://example.test/data/',fetchImpl:async()=>{requests++;return new Response(corrupt?Buffer.from('wrong'):rawLookup);}});
  await assert.rejects(load,/SHA-256/);corrupt=false;const l=await load();assert.equal(l.size,4717);await load();assert.equal(requests,2);
  console.log(JSON.stringify({shards,profiles,ranked,unrankedWithDenominator:unranked,zeroCasesWithDenominator:zeros,missingDen,referencePairs,lookupCounts:limits.size,exampleSP2025InfantRate:g.rate,brazil2025InfantRate:R.profiles(br).find(x=>x.id==='infantil').rate}));
})().catch(e=>{console.error(e);process.exitCode=1;});
