'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),zlib=require('node:zlib'),fs=require('node:fs'),path=require('node:path');
const CID=require('../territorial_cid_pt.js'),Locales=require('../territorial_cid_locales.js'),G=require('../cid_groups.js'),R=require('../territorial_report.js'),C=require('../territorial_comparison.js'),T=require('../territorial_trends.js'),S=require('../territorial_standardized.js'),Search=require('../cid_search.js');
const source=CID.metadata;
// The standalone citation pages do not use journey_entry's ordered loader.
for(const file of ['citar.html','en/cite.html','es/citar.html']){
 const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8'),order=['territorial_cid_pt.js','cid_search.js','cid_groups_catalog.js','cid_groups.js','citation.js'].map(x=>html.indexOf(x+'?v=20261221-cid-opas-r1'));
 assert.ok(order.every((n,i)=>n>=0&&(!i||n>order[i-1])),file+' CID source loading order/version');
}

assert.equal(Object.keys(CID).length,506);
assert.equal(crypto.createHash('sha256').update(Object.keys(CID).sort().join('\n')).digest('hex'),'b6e0008d1aad28ed7e7042a293471f0643bfc4ba6d9456a40146fa6ca2a5c745');
assert.deepEqual(Object.keys(CID).filter(c=>CID[c]===c),['A90','A91']);
assert.equal(source.source_category_count,2050);
assert.equal(source.category_description_count,504);
assert.equal(source.block_description_count,262);
assert.equal(source.chapter_description_count,22);
assert.equal(Object.keys(source.code_only_groups).length,14);
assert.equal(source.historical_catalog_sha256,G.C.sha256);
assert.equal(source.pdf_sha256,'119c21c82e8087e16267f9166d4cc654dee89e7f7e5d59035e235684aae7e54f');
assert.equal(source.license,'CC BY-NC-SA 3.0 IGO');
assert.equal(Locales.en,CID);assert.equal(Locales.es,CID);
assert.equal(CID.A90,'A90');assert.equal(CID.A91,'A91');assert.ok(CID.A97!=='A97');
for(const lang of ['pt','en','es']){
 const dict=R.labels(CID,lang),all=G.extend(dict,lang);
 for(const code of Object.keys(CID)){
  assert.equal(dict[code],CID[code]);
  assert.equal(R.labelSource(code,dict,lang)[0],CID[code]===code?'historical_code_only':source.id);
  assert.equal(R.descriptionFields(code)[1],CID[code]===code?null:'pt');
 }
 assert.equal(R.causeLabel('A90',dict),'A90');assert.equal(R.description('A91',dict),null);
 assert.equal(R.causeLabel('I21',dict),'I21 — '+CID.I21);
 assert.ok(Search.filterCodes(dict,CID.I21).includes('I21'));
 for(const id of G.chapters)assert.equal(G.label(id,lang),G.label(id,'pt'));
 for(const id of G.blocks){
  if(Object.hasOwn(source.code_only_groups,id))assert.equal(G.named(id),false);
  else {assert.equal(G.named(id),true);assert.ok(all[id].includes(CID.groupTitles[id]));}
 }
 const p=JSON.parse(zlib.gunzipSync(Buffer.from(JSON.parse(fs.readFileSync(path.join(__dirname,'../dados/territorial/v1/2024/35.json'))).data,'base64')));
 const profile=p.territory.overall;
 const methods=R.methodsHTML(p,lang);assert.ok(methods.includes(source.pdf_sha256));assert.ok(methods.includes(source.license_url));assert.ok(methods.includes(source.adaptation_notice));
 const esc=s=>String(s).replace(/"/g,'""');
 function checkedCSV(bytes,id){const rows=bytes.trim().split(/\r?\n/);const n=l=>{let count=1,q=false;for(let i=0;i<l.length;i++){if(l[i]==='"'){if(q&&l[i+1]==='"')i++;else q=!q;}else if(l[i]===';'&&!q)count++;}return count;};assert.ok(rows.length>1);assert.ok(rows.every(r=>n(r)===n(rows[0])),'CSV shape');assert.ok(bytes.includes('licenca_descricao_cid10'));if(id&&G.named(id))assert.ok(bytes.includes(source.pdf_sha256)&&bytes.includes(source.license_url)&&bytes.includes(esc(source.adaptation_notice)));return bytes;}
 checkedCSV(R.exportCSV(p,[profile],dict,lang),'I21');
 checkedCSV(G.rankCSV(p,profile,'block',all,R.locale(lang),[],[]),'block:I20-I25');
 const cmpRow={code:p.code,name:'SP',role:'selected',status:'verified',count:1,denominator:100,share:1,rate:10,ci95:[0,20],precision:'none'};
 const trendRow={year:2024,status:'verified',edition:'published',count:1,denominator:100,share:1,rate:10,ci95:[0,20],precision:'none'};
 const stdRow={year:2024,code:p.code,name:'SP',status:'verified',edition:'published',countAll:1,count:1,unknown:0,details:S.WEIGHTS.map(()=>({count:1,denominator:100}))};
 for(const cause of ['I21','block:I20-I25','A90','block:I80-I89']){
  checkedCSV(C.exportCSV(p,'all',cause,all,[cmpRow],lang),cause);
  checkedCSV(T.exportCSV({payload:p,group:'all',cause,dict:all,metric:'rate',rows:[trendRow],lang,geo:'SP'}),cause);
  checkedCSV(S.exportCSV({rows:[stdRow],cause,dict:all,lang}),cause);
  checkedCSV(S.exportStrata({rows:[stdRow],cause,dict:all,lang}),cause);
 }
 console.log('OPAS_PT_OK='+lang+' 504 descriptions + 2 code-only categories; 22 chapter headings, 262 exact-set blocks and 14 structural-only; 6 CSV exports with separate provenance');
}
