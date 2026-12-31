'use strict';
const assert=require('node:assert/strict'),S=require('./cid_search.js'),R=require('./territorial_report.js'),PT=require('./territorial_cid_pt.js'),D=require('./territorial_cid_locales.js');
const expected={'I':69,'II':69,'III':17,'IV':27,'V':10,'VI':26,'IX':44,'X':24,'XI':23,'XII':5,'XIII':5,'XIV':7,'XV':6,'XVI':43,'XVII':29,'XVIII':14,'XX':90,residual:2};
assert.equal(S.CHAPTERS.length,22);
for(const [code,chapter] of Object.entries({A00:'I',B99:'I',D48:'II',D49:null,D50:'III',D89:'III',E00:'IV',H59:'VII',H60:'VIII',H95:'VIII',P96:'XVI',P97:null,S00:'XIX',T99:'XIX',U00:'XXII',V01:'XX',Y98:'XX',Z00:'XXI',SEM:'residual',INV:'residual',total:null,A000:null,'P36.0':null})){
 assert.equal(S.chapterOf(code),chapter,code);
}
const C=require('./territorial_comparison.js'),T=require('./territorial_trends.js'),P=require('./territorial_standardized.js'),
 K=require('./citation.js'),Q=require('./query_share.js'),G=require('./cid_groups.js'),M=require('./citation_metadata.js');
const historical=['A90','A91','B59','I84'];
assert.deepEqual(G.historicalIndividualCodes,['B59','I84']);
assert.equal(Object.keys(PT).length,506);
assert.equal(M.causes.length,509);
assert(!Object.hasOwn(PT,'B59')&&!Object.hasOwn(PT,'I84'));
assert(!M.causes.includes('B59')&&!M.causes.includes('I84'));
let queries=0,roundTrips=0;
for(const lang of ['pt','en','es']){
 const dict=R.labels(lang==='pt'?PT:D[lang],lang),codes=Object.keys(dict);
 assert.equal(codes.length,510);
 assert.deepEqual(codes.filter(k=>!Object.hasOwn(PT,k)).sort(),['B59','I84','INV','SEM']);
 for(const k of Object.keys(PT))assert.equal(dict[k],PT[k]);
 const extended=G.extend(dict,lang);
 for(const code of historical){
  assert.equal(R.causeLabel(code,extended),code);
  assert.equal(R.description(code,extended),null);
  assert.deepEqual(R.labelSource(code,extended,lang),['historical_code_only',null]);
  assert(!G.isGroup(code));assert(!G.named(code));
  assert(S.filterCodes(dict,code).includes(code));
  for(const [prefix,api] of [['cmp',C],['serie',T],['pad',P]]){
   const input=new URLSearchParams({ano:'2024',uf:'35',grupo:'all',[prefix]:'1',[prefix+'_cid']:code});
   const state=prefix==='cmp'?api.readParams(input,[{code:'35'}],extended):api.readParams(input,extended);
   assert.equal(state.cause,code);
   const output=new URLSearchParams({ano:'2024',uf:'35',grupo:'all'});
   api.writeParams(output,state);assert.equal(output.get(prefix+'_cid'),code);
   assert.equal(K.normalizeSelection(output).params.get(prefix+'_cid'),code);
   const link=Q.makeLink({href:'https://example.test/mortalidade/'+(lang==='pt'?'':lang+'/')+'index.html',params:output,lang,date:'2026-12-31'});
   assert(link);assert.equal(new URL(link.url).searchParams.get(prefix+'_cid'),code);
   assert.equal(Q.checkIncoming(new URL(link.url).searchParams),'matched');
   assert.equal(new URL(link.citation).searchParams.get(prefix+'_cid'),code);roundTrips++;
  }
 }
 for(const [prefix,api] of [['cmp',C],['serie',T],['pad',P]]){
  const input=new URLSearchParams({ano:'2024',uf:'35',grupo:'all',[prefix]:'1',[prefix+'_cid']:'A00'});
  assert(!Object.hasOwn(extended,'A00'));
  assert.equal((prefix==='cmp'?api.readParams(input,[],extended):api.readParams(input,extended)).cause,'total');
  assert(!K.normalizeSelection(input).valid);
  assert.equal(Q.makeLink({href:'https://example.test/mortalidade/index.html',params:input,lang,date:'2026-12-31'}),null);
 }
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
 assert(S.filterCodes(dict,'i21 miocardio').includes('I21'));
}
assert.equal(S.normalize('  MicárDIO   '),'micardio');
console.log('CID search: 3 languages, 508 operational categories + 2 residuals, 17 represented chapters, '+queries+' catalogue/description/chapter checks; exact and partial codes, accents, no-match, only authorized historical exceptions.');


assert.equal(roundTrips,36);
console.log('B2.02b: '+roundTrips+' individual URL/citation/share round-trips; exact additions, historical code-only provenance and invalid-code rejection OK.');

 // Synthetic controller fixture: exercise the actual option builders and change handlers
 // without requesting any dataset or simulating a verified mortality result.
 const counts={A90:1,A91:2,B59:3,I84:4,SEM:5,INV:6,ZZZ:7};
 for(const code of historical)assert.equal(G.sum(counts,code),counts[code]);
 assert.equal(G.sum(counts,G.RES),7);
 assert.equal(G.sum(counts,'SEM'),5);assert.equal(G.sum(counts,'INV'),6);
 assert.equal(G.chapters.reduce((n,k)=>n+G.sum(counts,k),0),10);
 let selections=0;
 for(const lang of ['pt','en','es']){
  const nodes=new Map(),node=id=>{if(!nodes.has(id))nodes.set(id,{id,value:'',innerHTML:'',hidden:false,events:{},setAttribute(){},addEventListener(k,fn){this.events[k]=fn;}});return nodes.get(id);};
  const window={MortalidadeCidPT:PT,location:{href:'https://example.test/?cmp=1&serie=1&pad=1&cmp_cid=B59&serie_cid=I84&pad_cid=A91'}};
  const document={documentElement:{lang},getElementById:node};
  const options={window,document,catalogue:()=>[{code:'0',kind:'country',name:'Brasil'}],getLoader:()=>({load:()=>new Promise(()=>{})}),loadLimits:()=>new Promise(()=>{}),loadGeometry:()=>new Promise(()=>{})};
  const payload={code:'0',year:2024,territory:{overall:{id:'all',top:[]},profiles:[],older90plus:{id:'90+'}}};
  const modules=[C.mount(options),T.mount(options),P.mount(options)];
  modules[0].show(payload,'all');modules[1].show(payload,'all','Brasil');modules[2].show(payload,'Brasil');
  for(const [i,prefix] of ['cmp','trend','std'].entries()){
   const select=node(prefix+'Cause');assert.equal((select.innerHTML.match(/<option value=/g)||[]).length,511);
   assert.equal(select.value,['B59','I84','A91'][i]);
   for(const code of historical){
    assert(select.innerHTML.includes('<option value="'+code+'">'+code+'</option>'));
    select.value=code;select.events.change();
    const q=new URLSearchParams();modules[i].appendParams(q,true);
    assert.equal(q.get(['cmp','serie','pad'][i]+'_cid'),code);selections++;
   }
  }
  modules.forEach(m=>m.clear());
 }
 assert.equal(selections,36);
 console.log('B2.02b: '+selections+' actual controller option/change cases with synthetic profile; historical group and residual sums unchanged.');
