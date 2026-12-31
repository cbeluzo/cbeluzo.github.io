/* RD-04.02 B1: independently check the staged, inactive OPAS projections. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const dir=process.argv[2]||path.join(__dirname,'rd0402_opas_candidate');
const read=(p)=>fs.readFileSync(path.join(dir,p));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// Immutable B1 baseline. Never read the active catalogue or active dictionary.
// A full local checkout can use git show; shallow CI supplies two exact files.
const historicCommit='cc27daeaf31ed86defae1c3cffdf38239bb66176';
const historicalHashes={
  'cid_groups_catalog.js':'b32c337bb62c23e43a54aa5f5e5f88d72a56b244c49e42e32b384b28d6c61f6d',
  'territorial_cid_pt.js':'a8da6346e5d24c0e8f0dbaa00aeac5da83e968b7c27153e504495e39e6a008ac'
};
function loadHistorical(file,explicitPath){
  let bytes;
  if(explicitPath)bytes=fs.readFileSync(explicitPath);
  else {
    try {
      bytes=execFileSync('git',['show',historicCommit+':mortalidade/'+file],{cwd:__dirname,timeout:10000,maxBuffer:1024*1024});
    } catch(err) {
      throw new Error('Pinned historical reference unavailable; supply the two verified historical files as arguments 3 and 4: '+file,{cause:err});
    }
  }
  assert.equal(sha(bytes),historicalHashes[file],'Historical SHA-256 mismatch: '+file);
  // Evaluate only the exact, verified CommonJS bytes, in the current realm.
  const m={exports:{}};
  new Function('module','exports',bytes.toString('utf8'))(m,m.exports);
  return m.exports;
}
const hashes={
  'cid_groups_catalog.js':'54f7114704eb3971818f1c746f17eabb879fadd908fa8ee39806b7fbe80564a0',
  'rd0402_catalog_opas_reconciled.json':'90b9ad60052b065a477b204806c19b5fa4dd7f9b364384e5351f844bdf45b35a',
  'territorial_cid_pt.js':'6edbed39856d4607c62157dd126900e9c4253fa3ddb1c3ca140f80f401b96822'
};
for(const [file,digest] of Object.entries(hashes))assert.equal(sha(read(file)),digest,file);
const c=JSON.parse(read('rd0402_catalog_opas_reconciled.json'));
const js=require(path.resolve(dir,'cid_groups_catalog.js'));
const pt=require(path.resolve(dir,'territorial_cid_pt.js'));
const h=loadHistorical('cid_groups_catalog.js',process.argv[3]);
const dict=loadHistorical('territorial_cid_pt.js',process.argv[4]);
assert.equal(h.version,'rd0402-historical-union-series-r3');
assert.equal(h.sha256,'88402c2dece5fd1861dc6cd528548e16f4f530af7a5e116babb88f20354375bb');
assert.deepEqual(js,{...c,sha256:hashes['rd0402_catalog_opas_reconciled.json']});
assert.equal(c.version,'rd0402-opas-2019-pt-reconciled-r1');
assert.equal(c.source.pdf_sha256,'119c21c82e8087e16267f9166d4cc654dee89e7f7e5d59035e235684aae7e54f');
assert.equal(c.source.license,'CC BY-NC-SA 3.0 IGO');
assert.equal(pt.metadata.grouping_catalog_sha256,js.sha256);
assert.equal(pt.metadata.grouping_catalog_version,c.version);
for(const [k,v] of Object.entries(c.source))assert.deepEqual(pt.metadata[k],v,k);
const sorted=x=>[...x].sort();
const equal=(a,b)=>JSON.stringify(sorted(a))===JSON.stringify(sorted(b));
const chapters=Object.values(c.chapter_members), blocks=Object.values(c.block_members);
const all=chapters.flat(), universe=new Set(all);
assert.equal(chapters.length,22); assert.equal(all.length,2053); assert.equal(universe.size,2053);
assert.equal(blocks.length,274); assert.equal(c.terminal_blocks.length,263);
assert.equal(new Set(c.terminal_blocks).size,263);
assert.deepEqual(sorted(c.terminal_blocks.flatMap(k=>c.block_members[k])),sorted(universe));
for(const [id,codes] of Object.entries(c.block_members)){
  assert.equal(id,'block:'+c.block_display_range[id].join('-'));
  assert.equal(new Set(codes).size,codes.length);
  assert.equal(chapters.filter(ch=>codes.every(x=>ch.includes(x))).length,1,id);
}
const absent=['A90','A91','B59','I84','U80','U81','U88','U89','U99'];
assert.deepEqual(sorted(new Set(Object.values(h.chapter_members).flat().filter(x=>!universe.has(x)))),sorted(absent));
for(const x of ['R47','R65','W88','U10','U11','U12'])assert(universe.has(x),x);
assert(c.block_members['block:C00-C75']);assert(!c.terminal_blocks.includes('block:C00-C75'));
assert(c.terminal_blocks.includes('block:N80-N98'));assert(c.terminal_blocks.includes('block:N99-N99'));
assert(!c.block_members['block:N80-N99']);
const same=Object.entries(h.block_members).filter(([old,codes])=>Object.entries(c.block_members).some(([id,set])=>
  equal(h.block_display_range[old],c.block_display_range[id])&&equal(codes,set)));
assert.equal(same.length,269);
assert.deepEqual(sorted(Object.keys(h.chapter_members).filter(k=>!equal(h.chapter_members[k],c.chapter_members[k]))),['chapter:I','chapter:IX','chapter:XXII']);
assert.deepEqual(sorted(Object.keys(pt)),sorted(Object.keys(dict)));
assert.equal(Object.keys(pt).length,506);
assert.equal(sha(sorted(Object.keys(pt)).join('\n')),'b6e0008d1aad28ed7e7042a293471f0643bfc4ba6d9456a40146fa6ca2a5c745');
for(const id of c.source.code_only_categories)assert.equal(pt[id],id);
for(const id of Object.keys(c.source.code_only_groups))assert(!Object.hasOwn(pt.groupTitles,id));
assert.equal(Object.keys(pt.groupTitles).length,294);
// Synthetic counts: all source categories plus historical out-of-catalogue and operational residuals.
const counts=Object.fromEntries([...universe].map((x,i)=>[x,i%7+1]));
for(const x of absent)counts[x]=11;
counts.SEM=13;counts.INV=17;counts.Z99=counts.Z99||1;
const sum=codes=>codes.reduce((a,k)=>a+(counts[k]||0),0);
const res=Object.keys(counts).filter(k=>!universe.has(k)&&!['SEM','INV'].includes(k));
assert(res.includes('A90')&&res.includes('A91')&&res.includes('B59')&&res.includes('I84'));
assert(!res.includes('SEM')&&!res.includes('INV'));
for(const partition of [chapters,c.terminal_blocks.map(k=>c.block_members[k])]){
  assert.equal(partition.reduce((a,b)=>a+sum(b),0)+sum(res)+counts.SEM+counts.INV,Object.values(counts).reduce((a,b)=>a+b,0));
}
console.log('OPAS B1: pinned historical SHA-256, candidate hashes, projections, 2053 categories, 22 chapters, 274 blocks, 263 terminal, 269 equivalent historical ranges, 506 unchanged nomenclature keys and residual partitions OK');
