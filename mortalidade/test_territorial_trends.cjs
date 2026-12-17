'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),crypto=require('node:crypto');
const T=require('./territorial_trends.js'),C=require('./territorial_comparison.js'),R=require('./territorial_report.js'),{catalogue}=require('./territorial_filter.js');
const base=path.join(__dirname,'dados','territorial','v1'),manifest=JSON.parse(fs.readFileSync(path.join(base,'manifest.json')));
const limits=new Map(JSON.parse(fs.readFileSync(path.join(base,'../comparison_v1/poisson_counts.json'))).count_limits.map(([n,a,b])=>[n,[a,b]]));
const dicts={pt:R.labels(require('./territorial_cid_pt.js'),'pt'),en:R.labels(require('./territorial_cid_locales.js').en,'en'),es:R.labels(require('./territorial_cid_locales.js').es,'es')};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const result={shards:0,profiles:0,causeObservations:0,zeroRecorded:0,missingDen:0,series:0,metricSlices:0};
function eq(a,b){if(a===null||b===null)assert.equal(a,b);else assert(Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(b)),a+' != '+b);}
let sample=null;
for(const code of Object.keys(manifest.territories)){
  const payloads=T.YEARS.map(year=>{
    const meta=manifest.years[year].files[code],raw=z.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync(path.join(base,meta.path))).data,'base64'));
    assert.equal(hash(raw),meta.raw_sha256);const p=JSON.parse(raw);
    assert.equal(p.code,code);assert.equal(Number(p.year),year);assert.equal(p.data_status,year===2025?'preliminary':'published');result.shards++;return p;
  });
  const selected=payloads.at(-1);
  for(const profile of R.profiles(selected)){
    const group=profile.id;
    for(const cause of ['total','A97']){
      const rows=payloads.map(p=>{
        const year=Number(p.year),g=T.assertHistorical(selected,p,year,group),r=T.observation(selected,p,year,group,cause,limits);
        assert.equal(r.status,'verified');assert.equal(r.edition,p.data_status);assert.equal(r.populationReference,p.population_reference_date);assert.deepEqual(r.sourceHashes,p.source_hashes);
        assert.equal(r.year,year);assert.equal(r.count,cause==='total'?g.total:(g.counts[cause]||0));assert.equal(r.denominator,g.denominator);
        eq(r.share,g.total?100*r.count/g.total:null);
        if(g.denominator===null){assert.equal(r.rate,null);assert.equal(r.ci95,null);if(cause==='total')result.missingDen++;}
        else{
          eq(r.rate,1000*r.count/g.denominator);assert(r.ci95[0]<=r.rate&&r.ci95[1]>=r.rate);
          if(r.count===0)assert(r.ci95[1]>0);
        }
        if(cause==='total'){eq(r.rate,g.rate);assert.deepEqual(r.ci95,g.ci95);result.profiles++;}
        else {result.causeObservations++;if(r.count===0)result.zeroRecorded++;}
        return r;
      });
      assert.equal(rows.length,16);assert.equal(rows[15].edition,'preliminary');
      for(const metric of T.METRICS){
        const axis=T.axis(rows,metric);assert.equal(axis.ticks[0],0);assert(axis.max>0);
        for(const r of rows){const val=T.value(r,metric);if(val!==null)assert(val<=axis.max*(1+1e-14));if(metric==='rate'&&r.ci95)assert(r.ci95[1]<=axis.max*(1+1e-14));}
        const seg=T.segments(rows,metric);assert(seg.every(s=>s.a.year+1===s.b.year));
        assert(seg.filter(s=>s.preliminary).length<=1);
        assert(seg.filter(s=>s.preliminary).every(s=>s.b.year===2025));result.metricSlices++;
      }
      result.series++;
      if(code==='35'&&group==='infantil'&&cause==='total')sample={payload:selected,group,cause,rows,metric:'rate',geo:'São Paulo',dict:dicts.pt,lang:'pt',payloads};
    }
  }
}
assert.deepEqual([result.shards,result.profiles,result.causeObservations,result.missingDen,result.series,result.metricSlices],[528,14784,14784,1584,1848,5544]);
assert(result.zeroRecorded>0);
assert(sample);
let state=T.readParams(new URLSearchParams('serie=1&serie_cid=I21&serie_ind=share'),dicts.pt);
assert.deepEqual(state,{active:true,cause:'I21',metric:'share'});
assert.deepEqual(T.readParams(new URLSearchParams('serie=1&serie_cid=__proto__&serie_ind=abc'),dicts.pt),{active:true,cause:'total',metric:'rate'});
const params=new URLSearchParams('ano=2025&uf=35&cmp=1&cmp_map=1');T.writeParams(params,state);assert.equal(params.get('serie_cid'),'I21');assert.equal(params.get('serie_ind'),'share');T.writeParams(params,state,false);assert.equal(params.toString(),'ano=2025&uf=35&cmp=1&cmp_map=1');
const gap=sample.rows.map(r=>r.year===2016?{year:2016,edition:'published',status:'unavailable'}:r);
assert.equal(T.segments(gap,'rate').length,13);
assert(!T.segments(gap,'rate').some(s=>s.a.year===2016||s.b.year===2016));
assert.equal(T.value({status:'verified',rate:0},'rate'),0);
assert.equal(T.value({status:'verified',rate:null},'rate'),null);
assert.equal(T.value({status:'unavailable',rate:0},'rate'),null);
assert.equal(T.axis([{status:'verified',count:0}],'count').step,1);
assert.throws(()=>T.assertHistorical(sample.payload,{...sample.payload,year:2023},2023,'infantil'));
assert.throws(()=>T.assertHistorical(sample.payload,{...sample.payload,code:'33'},2025,'infantil'));
assert.equal(T.observation(sample.payload,{...sample.payload,data_status:'published'},2025,'infantil','total',limits).status,'unavailable');
for(const lang of ['pt','en','es']){
  const s={...sample,dict:dicts[lang],lang,rows:gap},html=T.render(s);
  assert.equal((html.match(/data-series-year=/g)||[]).length,16);
  assert.equal((html.match(/class="trend-point(?: |")/g)||[]).length,15);
  assert.equal((html.match(/class="trend-line trend-prelim"/g)||[]).length,1);
  assert(html.includes(T.L[lang].unavailable)&&html.includes(T.L[lang].preliminary)&&html.includes(T.L[lang].chartNote));
  const csv=T.exportCSV(s),lines=csv.trimEnd().split('\r\n');
  assert.equal(lines.length,17);
  const parse=line=>[...line.matchAll(/"((?:[^"]|"")*)"(?:;|$)/g)].map(x=>x[1].replace(/""/g,'"'));
  const header=parse(lines[0]);assert.deepEqual(header,T.columns);
  const data=lines.slice(1).map(parse);assert(data.every(row=>row.length===header.length));
  const column=k=>header.indexOf(k),missing=data.find(r=>r[0]==='2016');
  assert.equal(missing[column('estado')],'unavailable');assert.equal(missing[column('taxa_por_mil')],'');assert.equal(missing[column('sha256_sim')],'');
  assert.equal(data.at(-1)[column('edicao')],'preliminary');
  eq(Number(data.at(-1)[column('taxa_por_mil')]),sample.rows.at(-1).rate);
  assert.equal(data[0][column('sha256_sim')],sample.payloads[0].source_hashes.sim);
}
console.log(JSON.stringify(result));
