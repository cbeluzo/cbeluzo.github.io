'use strict';
require('./rd0402_labels_test.js');
require('./rd0402_opas_test.js');
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto'),path=require('node:path');
const root=path.join(__dirname,'..'),G=require('../cid_groups.js'),R=require('../territorial_report.js'),C=require('../territorial_comparison.js'),T=require('../territorial_trends.js'),S=require('../territorial_standardized.js'),Q=require('../query_share.js'),B=require('../citation.js'),N=require('../project_navigation.js');
const raw=fs.readFileSync(path.join(root,'estudos/rd0402_catalog_series.json'));
assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),G.C.sha256);
const cat=JSON.parse(raw);for(const key of ['version','chapter_members','block_members','terminal_blocks','block_display_range'])assert.deepEqual(G.C[key],cat[key]);
const assertClose=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),a+' != '+b);
const evidence=JSON.parse(fs.readFileSync(path.join(root,'estudos/rd0402_series_annual_evidence.json')));
let checks=0;
function load(year,code){
 const f=JSON.parse(fs.readFileSync(path.join(root,'dados/territorial/v1',String(year),code+'.json')));
 return JSON.parse(zlib.gunzipSync(Buffer.from(f.data,'base64')));
}
for(const [year,code] of [[2024,'0'],[2024,'35'],...(process.env.OM_FULL==='1'?Array.from({length:16},(_,i)=>[2010+i,'0']).filter(x=>x[0]!==2024):[])]){
 const p=load(year,code);
 for(const profile of R.profiles(p)){
  for(const keys of [G.chapters,G.terminal]){
   assert.equal(keys.reduce((n,id)=>n+G.sum(profile.counts,id),0)+G.residuals.reduce((n,id)=>n+G.sum(profile.counts,id),0),profile.total);checks++;
  }
  for(const [id,cs] of Object.entries({...cat.chapter_members,...cat.block_members})){
   const expected=cs.reduce((n,c)=>n+(profile.counts[c]||0),0);assert.equal(G.sum(profile.counts,id),expected);checks++;
  }
 }
 if(year===2024)for(const id of ['chapter:IX','chapter:II','chapter:X','block:I20-I25','block:I60-I69']){
  const m=C.measure(p.territory.overall,id),std=S.measure(p,id);assert.equal(m.count,std.countAll);assert.equal(m.lookupUsed,false);assertClose(m.rate,std.crude);assert.ok(m.ci95[0]<=m.rate&&m.rate<=m.ci95[1]);
  if(code==='0'){const e=evidence.years.find(x=>x.year===year).examples['0/all/all/'+id];assert.equal(m.count,e.count);assertClose(m.rate,e.rate_per_1000);assertClose(m.ci95[0],e.garwood95[0]);assertClose(m.ci95[1],e.garwood95[1]);assertClose(std.rate,e.standardized_all_ages_rate_per_1000);assertClose(std.ci95[0],e.standardized_all_ages_fay_feuer95[0]);assertClose(std.ci95[1],e.standardized_all_ages_fay_feuer95[1]);checks+=7;}
 }
}
const fixture={total:11,counts:{I21:5,I25:2,D96:1,SEM:1,INV:2},denominator:1000,unit:'per_1000_population'};
assert.equal(G.sum(fixture.counts,'block:I20-I25'),7);assert.equal(G.sum(fixture.counts,G.RES),1);assert.equal(G.sum(fixture.counts,'chapter:IX'),7);assert.equal(C.needsLimits(fixture,'chapter:IX'),false);assert.equal(C.measure({...fixture,denominator:null},'chapter:IX').rate,null);
assert.equal(C.measure(fixture,'chapter:X').count,0);assertClose(C.measure(fixture,'chapter:X').ci95[1],3.688879454113936);assert.equal(G.rank(fixture,'block').filter(r=>!G.residuals.includes(r.id)).every(r=>G.terminal.includes(r.id)),true);
assert.equal(G.sum({C86:3},'block:C81-C96'),3);assert.equal(G.sum({G14:1},'block:G10-G13'),1);assert.equal(G.sum({K64:1},'block:K55-K63'),1);assert.equal(G.sum({U07:2},'supplement:XXII:U00:'),2);
const tiny={...fixture,total:11,denominator:4532100};const display=G.rankHTML(tiny,'chapter',{SEM:'SEM',INV:'INV'},R.locale('pt'));assert.match(display,/0,000[0-9]/);
const lang=['pt','en','es'];
for(const l of lang){
 const dict=G.extend({},l);assert.ok(dict['chapter:IX']);assert.ok(dict['block:I20-I25']);assert.ok(dict[G.RES]);
 for(const id of [...G.chapters,...G.blocks,G.RES]){
  const p=new URLSearchParams({ano:'2024',uf:'35',grupo:'60+',edicao:'sexo-r2',sexo:'female',cmp:'1',cmp_cid:id,serie:'1',serie_cid:id,pad:'1',pad_cid:id,rank_level:'chapter'});G.stamp(p);
  const normalized=B.normalizeSelection(p);assert.ok(normalized.valid);assert.equal(N.context(p).get('cmp_cid'),id);
  const r=B.makeRecord(normalized,'selection',l,'2026-12-21');assert.equal(r.groupingCatalogSHA256,G.C.sha256);assert.equal(r.parameters.cmp_cid,id);assert.ok(B.exportReference(r,'bib').includes(G.C.sha256));assert.ok(B.exportReference(r,'ris').includes(G.C.sha256));
  const share=Q.makeLink({href:'https://cbeluzo.github.io/mortalidade/index.html',params:p,lang:l});assert.equal(Q.checkIncoming(new URL(share.url).search),'matched');p.set('cid_catalog','0'.repeat(64));assert.equal(B.normalizeSelection(p).valid,false);checks+=8;
 }
}
const old=new URLSearchParams('ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21');
assert.equal(B.normalizeSelection(old).params.toString(),old.toString());assert.equal(B.makeRecord(B.normalizeSelection(old),'selection','pt','2026-12-21').groupingCatalogSHA256,undefined);
console.log('RD-04.02 grouping tests passed:',checks,'checks plus catalogue, edge cases and original query.');
