'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {createLoader}=require('./territorial_loader.js');
const root=path.join(__dirname,'dados','territorial','v1');
const hits=[];
const disabled=new Set();
const delayed=new Set();
const server=http.createServer(async(req,res)=>{
  const name=req.url.slice(1);
  hits.push(name);
  if(disabled.has(name)){res.writeHead(503);res.end();return;}
  if(delayed.has(name))await new Promise(r=>setTimeout(r,150));
  if(!/^(manifest\.json|\d{4}\/\d{1,2}\.json)$/.test(name)){res.writeHead(404);res.end();return;}
  try{
    const content=await fs.readFile(path.join(root,name));
    res.writeHead(200,{'Content-Type':'application/json'});
    res.end(content);
  }catch(e){res.writeHead(404);res.end();}
});

async function run(){
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const baseUrl='http://127.0.0.1:'+server.address().port+'/';
  const loader=createLoader({baseUrl,cacheSize:2});
  assert.equal(hits.length,0,'no eager requests');
  const sp=await loader.load(2025,'35');
  assert.deepEqual(hits,['manifest.json','2025/35.json']);
  assert.equal(sp.territory.births,478216);
  assert.equal(sp.territory.profiles.find(p=>p.id==='infantil').total,5197);
  assert.equal(sp.territory.profiles.find(p=>p.id==='90').rate,null);
  assert.equal(sp.territory.profiles.find(p=>p.id==='0').denominator,2512056);
  assert.strictEqual(await loader.load(2025,'35'),sp);
  assert.equal(hits.length,2,'cache hit');
  await loader.load(2025,'0');
  await loader.load(2024,'35');
  await loader.load(2025,'35');
  assert.equal(hits.filter(x=>x==='2025/35.json').length,2,'LRU eviction');
  const before=hits.length;
  await assert.rejects(loader.load(2025,'99'),e=>e.code==='UNKNOWN_SELECTION');
  assert.equal(hits.length,before,'invalid selection not fetched');

  disabled.add('2010/12.json');
  await assert.rejects(loader.load(2010,'12'),e=>e.code==='HTTP_ERROR');
  disabled.delete('2010/12.json');
  assert.equal((await loader.load(2010,'12')).code,'12','retry after failure');

  delayed.add('2011/35.json');
  const stale=loader.select(2011,'35');
  const rejection=assert.rejects(stale,e=>e.name==='AbortError');
  await new Promise(r=>setTimeout(r,10));
  const current=await loader.select(2025,'35');
  await rejection;
  delayed.clear();
  assert.equal(current.year,2025,'newer geographic selection wins');

  const invalid=createLoader({baseUrl,decompression:null});
  await assert.rejects(invalid.load(2025,'35'),e=>e.code==='UNSUPPORTED_COMPRESSION');

  const cryptoInvalid=createLoader({baseUrl,cryptoImpl:null});
  await assert.rejects(cryptoInvalid.load(2025,'35'),e=>e.code==='UNSUPPORTED_CRYPTO');

  const manifest=await loader.manifest();
  const wrongHash=structuredClone(manifest);
  wrongHash.years['2025'].files['35'].raw_sha256='0'.repeat(64);
  const hashLoader=createLoader({baseUrl,fetchImpl:async(u,o)=>u.endsWith('manifest.json')
    ?Response.json(wrongHash):fetch(u,o)});
  await assert.rejects(hashLoader.load(2025,'35'),e=>e.code==='INTEGRITY_FAILED');

  const wrongIdentity=structuredClone(manifest);
  wrongIdentity.years['2025'].files['35']={...wrongIdentity.years['2025'].files['33'],path:'2025/35.json'};
  const identityLoader=createLoader({baseUrl,fetchImpl:async(u,o)=>u.endsWith('manifest.json')?Response.json(wrongIdentity)
    :fetch(u.replace('2025/35.json','2025/33.json'),o)});
  await assert.rejects(identityLoader.load(2025,'35'),e=>e.code==='IDENTITY_MISMATCH');

  const retry=createLoader({baseUrl});
  disabled.add('manifest.json');
  await assert.rejects(retry.manifest(),e=>e.code==='HTTP_ERROR');
  disabled.clear();
  assert.equal((await retry.manifest()).summary.shards,528);

  const allLoader=createLoader({baseUrl,cacheSize:0});
  const m=await allLoader.manifest();
  let count=0,profiles=0;
  const pairs=Object.keys(m.years).flatMap(y=>Object.keys(m.territories).map(c=>[y,c]));
  for(let i=0;i<pairs.length;i+=8){
    const results=await Promise.all(pairs.slice(i,i+8).map(([y,c])=>allLoader.load(y,c)));
    results.forEach(p=>{count++;profiles+=p.territory.profiles.length;});
  }
  assert.equal(count,528);
  assert.equal(profiles,13728);
  console.log('HTTP integration: 528 shards / 13,728 profiles; lazy loading, SHA-256, identity, LRU, abort, retry and failure handling verified.');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.closeAllConnections();server.close();});
