'use strict';
const assert=require('node:assert/strict'),C=require('./citation.js'),Q=require('./query_share.js'),S=require('./territorial_sex.js'),X=require('./sex_citation_catalog.js'),M=require('./citation_metadata.js');
let checked=0;
for(const [year,y] of Object.entries(X.years))for(const [uf,hashes] of Object.entries(y.files))for(const sex of ['all','male','female']){
 for(const group of [...M.groups,'all','90+','60+']){
  const q=new URLSearchParams({ano:year,uf,grupo:group,edicao:S.EDITION,sexo:sex});
  const s=C.normalizeSelection(q);assert(s.valid&&s.experimental);
  const r=C.makeRecord(s,'selection','pt','2026-12-21');
  assert.equal(r.selectedDataSHA256,hashes[sex==='all'?1:0]);assert.equal(r.baseSelectedDataSHA256,hashes[1]);assert.equal(r.supplementarySelectedDataSHA256,hashes[2]);
  assert.equal(r.dataManifestSHA256,S.MANIFEST);assert.equal(r.archivedDataCommit,X.archive);assert.equal(r.query.sex,sex);
  assert.equal(r.preliminary2025,year==='2025');assert.equal(r.referencedRecuts.length,1);assert(r.url.includes(X.archive)&&!r.url.includes('cbeluzo.github.io/mortalidade/index'));
  const link=Q.makeLink({href:'http://localhost/index.html',params:q});assert.equal(Q.checkIncoming(new URL(link.url).search),'matched');checked++;
 }
}
for(const lang of ['pt','en','es']){
 const q=new URLSearchParams('ano=2024&uf=0&grupo=60%2B&edicao=sexo-r2&sexo=male&cmp=1&cmp_map=1&cmp_cid=I21&serie=1&pad=1&pad_view=series');
 const link=Q.makeLink({href:'https://example.test/'+lang+'/index.html',params:q,lang,anchor:'mapHost'});
 assert.equal(link.record.referencedRecuts.length,48);assert.equal(link.record.preliminary2025,true);
 const r=link.record;assert(r.title.includes(C.EXP[lang].male));assert.equal(new URL(link.url).hash,'#mapHost');assert.equal(new URL(link.url).host,'example.test');
 for(const format of ['json','bib','ris'])assert(C.exportReference(r,format).includes(X.archive));
 for(const ref of Object.values(C.references(r)))assert(C.plain(ref).includes(X.archive));
 for(const [k,v] of [['sexo','female'],['grupo','all'],['cmp_cid','J18'],['share_payload','bad'],['share_manifest','bad'],['share_archive','bad'],['share_sex','female'],['share_60plus','bad'],['share_base','bad'],['share_context','bad']]){
  const u=new URL(link.url);u.searchParams.set(k,v);assert.equal(Q.checkIncoming(u.search),'mismatch',k);
 }
 const u=new URL(link.url);u.searchParams.append('sexo','male');assert.equal(Q.checkIncoming(u.search),'mismatch');
 const edition=C.makeRecord(C.normalizeSelection(q),'edition',lang,'2026-12-21');assert.equal(edition.scope,'edition');assert.equal(edition.selectedDataSHA256,null);assert(edition.versioned&&!edition.experimental);assert.equal(edition.releaseStatus,"published_versioned");assert(edition.interactiveURL.startsWith("https://cbeluzo.github.io/mortalidade/"));assert(edition.interactiveURL.includes("edicao=sexo-r2"));
}
for(const q of ['ano=2025&uf=0&grupo=all&sexo=wrong','ano=2025&uf=0&grupo=all&edicao=unknown','ano=2025&grupo=all&sexo=male','ano=2025&uf=0&grupo=all&sexo=','ano=2025&uf=0&grupo=all&sexo=male&sexo=female']){
 const s=C.normalizeSelection(q);assert(!s.valid&&s.experimental);assert.throws(()=>C.makeRecord(s,'edition','pt','2026-12-21'));assert.equal(Q.makeLink({href:'https://example.test/index.html',params:q}),null);
}
console.log(checked,'versioned selection citations and links verified; three languages, archive binding, historical/territorial dependencies, altered parameters/hashes rejected.');
