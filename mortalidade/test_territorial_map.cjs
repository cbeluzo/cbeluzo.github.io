'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createHash,webcrypto}=require('node:crypto');
const {gunzipSync}=require('node:zlib');
const M=require('./territorial_map.js'),C=require('./territorial_comparison.js'),R=require('./territorial_report.js');
const {catalogue}=require('./territorial_filter.js');
const dir=path.join(__dirname,'dados','territorial');
const hash=buffer=>createHash('sha256').update(buffer).digest('hex');
async function run(){
  const bytes=await fs.readFile(path.join(dir,'map_v1','uf_paths.json'));
  assert.equal(hash(bytes),M.SHA);
  const geo=M.validate(JSON.parse(bytes)),items=catalogue('pt');
  assert.deepEqual(new Set(geo.features.map(f=>f.code)),new Set(items.filter(x=>x.kind==='uf').map(x=>x.code)));
  assert.equal(geo.features.length,27);
  assert.throws(()=>M.validate({...geo,features:[...geo.features.slice(1),geo.features[1]]}));
  assert.throws(()=>M.validate({...geo,features:[{...geo.features[0],path:'<script>'},...geo.features.slice(1)]}));
  const manifest=JSON.parse(await fs.readFile(path.join(dir,'v1','manifest.json')));
  const result={geometryFeatures:27,shards:0,profiles:0,rateClasses:0,countClasses:0,missingDen:0,zero:0,comparisonSlices:0};
  const examples=new Map();
  for(let year=2010;year<=2025;year++){
    const states=[];
    for(const code of M.CODES){
      const meta=manifest.years[year].files[code];
      const envelope=JSON.parse(await fs.readFile(path.join(dir,'v1',meta.path)));
      const b=gunzipSync(Buffer.from(envelope.data,'base64'));
      assert.equal(hash(b),meta.raw_sha256);
      const data=JSON.parse(b);assert.equal(data.code,code);states.push(data);result.shards++;
    }
    const profiles=R.profiles(states[0]);
    for(const p of profiles){
      const rows=states.map(payload=>{
        const profile=C.assertComparable(states[0],payload,p.id,payload.code);
        const row={code:payload.code,status:'verified',...C.measure(profile,'total',null)};
        result.profiles++;
        if(row.rate===null){assert.equal(M.value(row,'rate').kind,'noden');result.missingDen++;}
        return row;
      });
      for(const metric of ['rate','count']){
        // National/region rows must not determine the state-scale maximum.
        const s=M.scale([...rows,{code:'0',status:'verified',count:999999999,rate:999999999}],metric);
        assert.equal(s.max,Math.max(0,...rows.map(r=>(metric==='rate'?r.rate:r.count)||0)));
        for(const row of rows){
          const v=s.code(row.code),expected=metric==='count'?row.count:row.rate;
          assert.equal(v.number,expected);
          if(expected===null)assert.equal(v.kind,'noden');
          else if(expected===0){assert.equal(v.kind,'zero');result.zero++;}
          else{
            assert.equal(v.kind,'positive');assert(v.index>=0&&v.index<5);
            assert(expected<=s.bounds[v.index]);
            if(v.index>0)assert(expected>s.bounds[v.index-1]);
            assert.equal(v.fill,M.COLORS[v.index]);
          }
          result[metric+'Classes']++;
        }
        result.comparisonSlices++;
      }
      if(year===2025&&['infantil','90'].includes(p.id))examples.set(p.id,{rows,payload:states.find(x=>x.code==='35')});
    }
  }
  assert.equal(result.shards,432);assert.equal(result.profiles,12096);assert.equal(result.rateClasses,12096);assert.equal(result.countClasses,12096);assert.equal(result.missingDen,1296);
  // Scale edge cases: no data vs true zero vs missing denominator; outlier and class boundaries.
  const fixture=[{code:'11',status:'verified',rate:0,count:0},{code:'12',status:'verified',rate:null,count:3},{code:'13',status:'unavailable'},{code:'14',status:'verified',rate:10,count:20},{code:'15',status:'verified',rate:2,count:4}];
  const s=M.scale(fixture,'rate');assert.deepEqual(s.bounds,[2,4,6,8,10]);assert.equal(s.code('15').index,0);
  assert.equal(s.code('11').kind,'zero');assert.equal(s.code('12').kind,'noden');assert.equal(s.code('13').kind,'unverified');assert.equal(s.code('16').kind,'unverified');assert.equal(M.scale(fixture,'count').code('12').kind,'positive');
  assert.equal(M.scale(fixture.slice(0,3),'rate').bounds.length,0);
  const example=examples.get('infantil'),row=example.rows.find(r=>r.code==='35');
  assert.equal(row.rate,1000*5197/478216);
  for(const lang of ['pt','en','es']){
    const html=M.render(geo,example.rows,{payload:example.payload,group:'infantil',causeLabel:'A97 — & < >',metric:'rate',catalogue:catalogue(lang),lang});
    assert.equal((html.match(/class="uf-map-shape"/g)||[]).length,27);
    assert.equal((html.match(/role="button" tabindex="0"/g)||[]).length,27);
    assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
    assert(html.includes('A97 — &amp; &lt; &gt;'));assert(html.includes(M.L[lang].heading));
    assert(html.includes('data-map-uf="53"'));assert(html.includes(M.L[lang].scale));
    const absent=examples.get('90');
    const html2=M.render(geo,absent.rows,{payload:absent.payload,group:'90',causeLabel:'all',metric:'rate',catalogue:catalogue(lang),lang});
    assert(html2.includes(M.L[lang].noRate));
    assert.equal((html2.match(/fill="url\(#mapNoDen\)"/g)||[]).length,28);
  }
  let attempt=0;
  const load=M.createLoader({baseUrl:'https://example.test/map/',cryptoImpl:webcrypto,fetchImpl:async()=>{
    attempt++;return new Response(attempt===1?Buffer.from('{}'):bytes,{status:200});
  }});
  await assert.rejects(load(),/SHA-256 mismatch/);
  assert.equal((await load()).features.length,27);await load();assert.equal(attempt,2);
  console.log(JSON.stringify(result));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
