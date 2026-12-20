'use strict';
const assert=require('node:assert/strict'), {context,globalHref,refresh}=require('./project_navigation.js');
const q='ano=2024&uf=35&grupo=90%2B&cmp=1&cmp_uf=33&cmp_cid=P07&cmp_map=1&cmp_metric=rate&serie=1&serie_cid=P07&serie_ind=rate&pad=1&pad_cid=P07&pad_view=rate&pad_scope=all';
assert.equal(globalHref('report','index.html',''),'index.html?ano=2025&uf=0&grupo=all');
assert.equal(globalHref('method','index.html',''),'index.html?ano=2025&uf=0&grupo=all#territorialMethods');
assert.equal(globalHref('method','index.html','ano=2024&grupo=neonatal'),'index.html?ano=2024&grupo=neonatal#metodo');
assert.equal(globalHref('method','index.html',q),'index.html?'+q+'#territorialMethods');
assert.equal(globalHref('report','index.html',q),'index.html?'+q);
for(const [k,target] of [['home','inicio.html'],['guide','guia.html'],['glossary','glossario.html'],['about','sobre.html'],['about','about.html'],['about','acerca.html'],['cite','citar.html'],['cite','cite.html']]){
 assert.equal(globalHref(k,target,q+'&redirect=https://example.org&cite_scope=selection'),target+'?'+q);
}
assert.equal(globalHref('report','https://example.org',q),null);
assert.equal(globalHref('report','../index.html',q),null);
assert.equal(globalHref('__proto__','index.html',q),null);
assert.equal(globalHref('about','sobre.html','ano=%3Cscript%3E&uf=35'),'sobre.html?uf=35');
const nodes=['home','report','method','guide','glossary','about','cite'].map((kind,i)=>({attrs:{'data-om-nav':kind,'data-om-target':['inicio.html','index.html','index.html','guia.html','glossario.html','sobre.html','citar.html'][i]},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}}));
refresh(q,{querySelectorAll(selector){return selector==='[data-om-nav][data-om-target]'?nodes:[]}});
for(const a of nodes)assert.equal(a.attrs.href,globalHref(a.attrs['data-om-nav'],a.attrs['data-om-target'],q));
assert.equal(globalHref('explore','explorar.html',q),'explorar.html?'+q);
for(const [k,anchor,flags] of [['comparison','comparisonHost',['cmp']],['map','mapHost',['cmp','cmp_map']],['series','trendHost',['serie']],['standard','stdHost',['pad']]]){
 const u=new URL(globalHref(k,'index.html',q),'https://example.test/');
 for(const [key,val] of new URLSearchParams(q))assert.equal(u.searchParams.get(key),val);
 assert.equal(u.hash,'#'+anchor);for(const flag of flags)assert.equal(u.searchParams.get(flag),'1');
 const v=new URL(globalHref(k,'index.html','ano=2017&grupo=neonatal'),'https://example.test/');
 assert.equal(v.searchParams.get('ano'),'2017');assert.equal(v.searchParams.get('grupo'),'neonatal');assert.equal(v.searchParams.get('uf'),'0');
 assert.equal(globalHref(k,'https://example.org',q),null);
}
console.log('OK: twelve sidebar destinations, three highlights, direct module flags, context, legacy anchors, no external redirects.');
