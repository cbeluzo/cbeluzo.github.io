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
console.log('OK: seven global destinations, context propagation, legacy/territorial methodology anchors, no external redirects.');
