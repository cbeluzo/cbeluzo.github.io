'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const S=require('./territorial_standardized.js'),R=require('./territorial_report.js'),{catalogue}=require('./territorial_filter.js');
const base=path.join(__dirname,'dados','territorial','v1'),manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json')));
const dicts={pt:R.labels(require('./territorial_cid_pt.js'),'pt'),en:R.labels(require('./territorial_cid_locales.js').en,'en'),es:R.labels(require('./territorial_cid_locales.js').es,'es')};
const causes=['total',...Object.keys(dicts.pt).sort()];
assert.equal(new Set(causes).size,causes.length);
assert.equal(S.WEIGHTS.length,19);assert.equal(S.WEIGHTS.reduce((n,w)=>n+w.pop,0),210862983);
assert(Math.abs(S.WEIGHTS.reduce((n,w)=>n+w.weight,0)-1)<1e-14);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'standard_population.js'))).digest('hex'),S.STD_SHA);
const reference=spawnSync(process.env.SCIPY_PYTHON||'python',[path.join(__dirname,'test_standardized_reference.py'),JSON.stringify(causes)],{encoding:'utf8',maxBuffer:128*1024*1024});
assert.equal(reference.status,0,reference.stderr||String(reference.error));
let n=0,zeros=0,unknown=0,small=0,shards=0,maxRelative=0,sp,brazil,geoRows=[];
function eq(a,b){
  assert(Number.isFinite(a)&&Number.isFinite(b));
  const error=Math.abs(a-b),scale=Math.max(1e-10,Math.abs(b));maxRelative=Math.max(maxRelative,error/scale);
  assert(error<=1e-9*Math.max(1e-3,Math.abs(b)),a+' != '+b);
}
for(const line of reference.stdout.trim().split('\n')){
  const [year,code,out]=JSON.parse(line),meta=manifest.years[year].files[code];
  const raw=z.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync(path.join(base,meta.path))).data,'base64'));
  assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),meta.raw_sha256);
  const p=JSON.parse(raw);assert.equal(out.length,causes.length);shards++;
  for(let j=0;j<causes.length;j++){
    const cause=causes[j],r=S.measure(p,cause),[known,un,rate,lo,hi,crude,variance,sensLo,sensHi]=out[j];
    assert.equal(r.count,known);assert.equal(r.unknown,un);
    assert.equal(r.countAll,known+un);assert.equal(r.denominator,p.territory.population);
    eq(r.rate,rate);eq(r.ci95[0],lo);eq(r.ci95[1],hi);eq(r.crude,crude);eq(r.variance,variance);eq(r.sensitivity[0],sensLo);eq(r.sensitivity[1],sensHi);
    assert(r.ci95[0]<=r.rate&&r.ci95[1]>=r.rate);
    assert(r.sensitivity[0]>=r.rate&&r.sensitivity[1]>=r.sensitivity[0]);
    assert.equal(r.details.length,19);assert.equal(r.details.reduce((s,x)=>s+x.count,0),known);
    if(known===0){assert.equal(r.rate,0);assert.equal(r.ci95[0],0);assert(r.ci95[1]>0);zeros++;}
    if(known>0&&known<20)small++;if(un>0)unknown++;
    if(year===2022&&code==='0'){eq(r.rate,r.crudeKnown);if(cause==='total')brazil={p,r};}
    if(year===2025&&cause==='total'){
      const row={year,code,name:catalogue('pt').find(t=>t.code===code).name,edition:'preliminary',status:'verified',...r,sourceHashes:p.source_hashes,populationReference:p.population_reference_date};
      geoRows.push(row);if(code==='35')sp={p,r};
    }
    n++;
  }
}
assert.equal(shards,528);assert.equal(n,528*causes.length);assert(zeros>0&&unknown>0&&small>0);
assert.equal(brazil.r.count,1541929);assert.equal(brazil.r.unknown,2337);assert.equal(brazil.r.denominator,210862983);
assert.throws(()=>S.validateStandard({...S.STD,total:1}));
const invalid=structuredClone(sp.p);invalid.territory.profiles[0].denominator=null;assert.throws(()=>S.measure(invalid));
const inconsistent=structuredClone(sp.p);inconsistent.territory.audit.unknown_age++;assert.throws(()=>S.measure(inconsistent));
assert.throws(()=>S.measure(sp.p,'__proto__'));
const refs=S.withReference(geoRows,'geo');eq(refs.find(r=>r.code==='0').ratio,1);
const br=refs.find(r=>r.code==='0'),rSP=refs.find(r=>r.code==='35');eq(rSP.ratio,rSP.rate/br.rate);
assert.equal(S.withReference([{code:'0',status:'verified',rate:0},{code:'35',status:'verified',rate:2}],'geo')[1].ratio,null);
const codeList=S.geographyCodes('35','all',catalogue('pt'));assert.equal(codeList.length,29);
const state=S.readParams(new URLSearchParams('pad=1&pad_cid=I21&pad_view=series&pad_scope=all'),dicts.pt);
assert.deepEqual(state,{active:true,cause:'I21',view:'series',scope:'all'});
const params=new URLSearchParams('ano=2025&uf=35&grupo=neonatal&serie=1');S.writeParams(params,state);assert.equal(params.get('pad_cid'),'I21');S.writeParams(params,state,false);assert.equal(params.toString(),'ano=2025&uf=35&grupo=neonatal&serie=1');
for(const lang of ['pt','en','es']){
  const rows=refs.filter(r=>['35','3','0'].includes(r.code));
  const html=S.render({payload:sp.p,geo:'São Paulo',rows,cause:'total',dict:dicts[lang],view:'geo',lang});
  assert(html.includes(S.L[lang].heading)&&html.includes(S.L[lang].standard)&&html.includes(S.L[lang].ci));
  assert(!html.includes('Garwood'));
  const csv=S.exportCSV({rows,cause:'total',dict:dicts[lang],lang});assert.equal(csv.split('\r\n').length,4);assert(csv.includes(S.STD.id));assert(csv.includes(S.STD_SHA));
  assert.equal(S.exportWeights(lang).split('\r\n').length,20);assert.equal(S.exportStrata({rows,cause:'total',dict:dicts[lang],lang}).split('\r\n').length,58);
}
console.log(JSON.stringify({shards,categories:causes.length-1,observations:n,zeros,small,unknownAge:unknown,maxRelative,brazil2022:brazil.r.rate,brazil2022CrudeKnown:brazil.r.crudeKnown,sp2025:rSP.rate,brazil2025:br.rate}));
