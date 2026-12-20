'use strict';
const assert=require('node:assert/strict'),S=require('./cid_search.js'),R=require('./territorial_report.js'),PT=require('./territorial_cid_pt.js'),D=require('./territorial_cid_locales.js');
const expected={'I':68,'II':69,'III':17,'IV':27,'V':10,'VI':26,'IX':43,'X':24,'XI':23,'XII':5,'XIII':5,'XIV':7,'XV':6,'XVI':43,'XVII':29,'XVIII':14,'XX':90,residual:2};
assert.equal(S.CHAPTERS.length,22);
for(const [code,chapter] of Object.entries({A00:'I',B99:'I',D48:'II',D49:null,D50:'III',D89:'III',E00:'IV',H59:'VII',H60:'VIII',H95:'VIII',P96:'XVI',P97:null,S00:'XIX',T99:'XIX',U00:'XXII',V01:'XX',Y98:'XX',Z00:'XXI',SEM:'residual',INV:'residual',total:null,A000:null,'P36.0':null})){
 assert.equal(S.chapterOf(code),chapter,code);
}
let queries=0;
for(const lang of ['pt','en','es']){
 const dict=R.labels(lang==='pt'?PT:D[lang],lang),codes=Object.keys(dict);
 assert.equal(codes.length,508);
 assert.deepEqual(Object.fromEntries(S.availableChapters(dict,lang).map(c=>[c.id,c.count])),expected);
 assert.equal(codes.filter(k=>!S.chapterOf(k)).length,0);
 assert.deepEqual(S.filterCodes(dict).sort(),codes.sort());
 for(const code of codes){
  assert.deepEqual(S.filterCodes(dict,code.toLowerCase(),S.chapterOf(code)).filter(k=>k===code),[code]);
  assert(S.filterCodes(dict,S.normalize(dict[code]),S.chapterOf(code)).includes(code));
  queries+=2;
 }
 for(const [chapter,count] of Object.entries(expected)){
  const found=S.filterCodes(dict,'',chapter);assert.equal(found.length,count);assert(found.every(k=>S.chapterOf(k)===chapter));queries++;
 }
 assert.deepEqual(S.filterCodes(dict,'p36','XVI'),['P36']);
 assert.deepEqual(S.filterCodes(dict,'P36','IX'),[]);
 assert.deepEqual(S.filterCodes(dict,'zzzzzz-no-category'),[]);
 assert.deepEqual(S.filterCodes(dict,'P36.0'),[]);
 assert.deepEqual(S.filterCodes(dict,'','residual').sort(),['INV','SEM']);
 assert.deepEqual(S.filterCodes(dict,'SEM','residual'),['SEM']);
 assert.deepEqual(S.filterCodes(dict,'','VII'),[]);
 assert.deepEqual(S.filterCodes(dict,'','unmapped'),[]);
 assert(S.filterCodes(dict,'i21 '+(lang==='en'?'myocardial':'miocardio')).includes('I21'));
}
assert.equal(S.normalize('  MicárDIO   '),'micardio');
console.log('CID search: 3 languages, 506 categories + 2 residuals, 17 represented chapters, '+queries+' catalogue/description/chapter checks; exact and partial codes, accents, no-match, no synthetic categories.');
