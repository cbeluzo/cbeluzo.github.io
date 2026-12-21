'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const S=require('./query_share.js'),C=require('./citation.js'),M=require('./citation_metadata.js'),N=require('./project_navigation.js');
const base='https://cbeluzo.github.io/mortalidade/';
const dates='2026-12-20',q='ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_uf=33%2C31&cmp_cid=I21&cmp_map=1&cmp_metric=count&serie=1&serie_cid=C18&serie_ind=share&pad=1&pad_cid=J18&pad_view=series&pad_scope=all';
let checked=0;
for(const [lang,prefix] of [['pt',''],['en','en/'],['es','es/']]){
 const href=base+prefix+'?ignored=secret#stdHost';
 const out=S.makeLink({href,params:q+'&utm_source=secret&share_edition=forged',lang,date:dates});
 const u=new URL(out.url);
 assert.equal(u.pathname,'/mortalidade/'+prefix+'index.html');assert.equal(u.hash,'#stdHost');
 assert.equal(N.context(u.search).toString(),q);
 assert.equal(u.searchParams.get('grupo'),'60+');assert(!u.search.includes('secret'));
 const r=out.record;assert.equal(r.version,M.supplement.version);assert.equal(r.selectedDataSHA256,M.supplement.territorial['2024']['35']);assert.equal(r.dataManifestSHA256,M.supplement.manifestHash);assert.equal(r.baseDataManifestSHA256,M.manifestHash);assert.equal(r.baseSelectedDataSHA256,M.territorial['2024']['35']);
 assert.equal(S.checkIncoming(u.search),'matched');
 assert.equal(new URL(out.citation).pathname,'/mortalidade/'+prefix+(lang==='en'?'cite.html':'citar.html'));
 for(const key of Object.keys(S.fields)){
  const p=new URLSearchParams(u.search);p.set(key,'forged');assert.equal(S.checkIncoming(p),'mismatch');
  p.delete(key);assert.equal(S.checkIncoming(p),'mismatch');
  p.set(key,u.searchParams.get(key));p.append(key,u.searchParams.get(key));assert.equal(S.checkIncoming(p),'mismatch');
 }
 const changed=new URLSearchParams(u.search);changed.set('uf','33');assert.equal(S.checkIncoming(changed),'mismatch');
 assert.equal(S.makeLink({href,params:'ano=2024&uf=35&grupo=all',lang,anchor:'mapHost'}).url.includes('#'),false);
 assert.equal(new URL(S.makeLink({href,params:q,lang,anchor:'mapHost'}).url).hash,'#mapHost');
 assert.equal(S.makeLink({href,params:q,lang,anchor:'#javascript:alert(1)'}).url.includes('#'),false);
 for(const [year,byGeo] of Object.entries(M.territorial))for(const uf of Object.keys(byGeo))for(const group of ['all','neonatal','60+','90+']){
  const p=new URLSearchParams({ano:year,uf,grupo:group});
  const obj=S.makeLink({href,params:p,lang,date:dates});
  assert(obj);assert.equal(S.checkIncoming(new URL(obj.url).search),'matched');assert.equal(N.context(new URL(obj.url).search).toString(),p.toString());checked++;
 }
 for(const year of Object.keys(M.national))for(const grupo of M.groups){
  const p=new URLSearchParams({ano:year,grupo}),obj=S.makeLink({href,params:p,lang,date:dates,anchor:'perfis'}),x=new URL(obj.url);
  assert.equal(obj.record.version,'2.5');assert.equal(obj.record.selectedDataSHA256,M.national[year]);assert(!x.searchParams.has('uf'));assert.equal(x.hash,'#perfis');assert.equal(S.checkIncoming(x.search),'matched');checked++;
 }
 const html=fs.readFileSync(prefix+'index.html','utf8');assert(html.includes((prefix?'../':'')+'query_share.css?v=20261221-sexo-r2-share'));
}
for(const raw of ['','ano=bogus&uf=35&grupo=all','ano=2024&uf=99&grupo=60%2B','ano=2024&uf=35&grupo=all&cmp_cid=I21','ano=2024&grupo=60%2B','ano=2024&uf=35&grupo=all&cmp=1&cmp_cid=%3Cscript%3E']){
 assert.equal(S.makeLink({href:base,params:raw,date:dates}),null,raw);
}
assert.equal(S.checkIncoming(q),'none');
const nodes={yearSelect:{value:'2024'},territorialMain:{hidden:false},territorialReport:{hidden:false},geoSelect:{value:'35'},territorialProfileSelect:{value:'60+'},nationalMain:{hidden:true},profileSelect:{value:'neonatal'}};
const doc={getElementById:k=>nodes[k]},win={location:{search:'?'+q}};
assert.equal(S.effective(win,doc).toString(),q);
nodes.territorialReport.hidden=true;assert.equal(S.effective(win,doc),null);
nodes.territorialMain.hidden=true;nodes.nationalMain.hidden=false;assert.equal(S.effective(win,doc).toString(),'ano=2024&grupo=neonatal');
nodes.yearSelect.disabled=true;assert.equal(S.effective(win,doc),null);
(async()=>{
 let selected=false,focused=false,written='',feedback={},input={value:'https://example.com',focus(){focused=true},select(){selected=true}};
 await S.copy({navigator:{clipboard:{async writeText(x){written=x}}}},input,feedback,S.L.pt);assert.equal(written,input.value);assert.equal(feedback.textContent,S.L.pt.copied);
 await S.copy({navigator:{clipboard:{async writeText(){throw Error()}}}},input,feedback,S.L.pt);assert(focused&&selected);assert.equal(feedback.textContent,S.L.pt.manual);
 console.log('OK: '+checked+' recortes (três idiomas), parâmetros, âncoras, edição/hashes, legado, entradas inválidas, estado efetivo e cópia/fallback.');
})().catch(e=>{console.error(e);process.exitCode=1});
