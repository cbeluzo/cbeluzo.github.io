'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const J=require('./journey_entry.js'),root=__dirname,base='https://cbeluzo.github.io/mortalidade/';
for(const l of ['','en/','es/']){
 const u=base+l;
 assert.equal(J.entry(u).destination,u+'inicio.html');
 for(const p of ['index.html','?ano=2024','?ano=2024&grupo=neonatal','?ano=2024&uf=0&grupo=all','?ano=2024&uf=35&grupo=neonatal','#infantil','#metodo','#fontes','#discussao','?uf=99','?utm_source=x','?view=home#perfis'])assert.equal(J.entry(u+p).home,false,p);
 assert.equal(J.entry(u+'?view=home&ano=2024&uf=35&grupo=neonatal').destination,u+'inicio.html?ano=2024&uf=35&grupo=neonatal');
 const html=fs.readFileSync(path.join(root,l,'inicio.html'),'utf8');
 for(const k of ['causes','infant','comparison','series','standard','report','legacy'])assert(html.includes('data-task="'+k+'"'));
 assert(html.includes('data-om-nav="method"'));
 assert.equal((html.match(/data-language=/g)||[]).length,3);
 assert(!html.includes('dados/2010.js'));
 let scripts=[];
 J.reportScripts('before',{readyState:'loading',documentElement:{lang:l?l.slice(0,-1):'pt-BR'},write(x){scripts.push(x)}},{MortalidadeJourneyHome:true});
 assert.equal(scripts.length,0);
 J.reportScripts('before',{readyState:'loading',documentElement:{lang:l?l.slice(0,-1):'pt-BR'},write(x){scripts.push(x)}},{MortalidadeJourneyHome:false});
 assert.equal(scripts.length,l?18:17);assert(scripts[0].includes((l?'../':'')+'dados/2010.js'));
 assert.equal(scripts.filter(s=>s.includes('locale_data.js')).length,l?1:0);
 assert(scripts.filter(s=>s.includes('dados/')).every(s=>!s.includes('?v=')));
 scripts=[];J.reportScripts('after',{readyState:'loading',documentElement:{lang:l?l.slice(0,-1):'pt-BR'},write(x){scripts.push(x)}},{MortalidadeJourneyHome:false});
 assert.equal(scripts.length,J.files.after.length);assert(scripts.every(s=>s.includes('?v=20261221-cid-opas-r1')));assert(J.files.after.indexOf('territorial_cid_pt.js')<J.files.after.indexOf('cid_search.js'));assert(J.files.after.indexOf('territorial_cid_pt.js')<J.files.after.indexOf('cid_groups.js'));
 const report=fs.readFileSync(path.join(root,l,'index.html'),'utf8');assert(report.includes('journey_entry.js?v=20261221-cid-opas-r1'));
}
for(const k of ['causes','infant','comparison','map','series','standard','report','method']){
 const r=J.analysis(k),q=new URLSearchParams(r.query);
 assert.equal(q.get('ano'),'2025');assert.equal(q.get('uf'),'0');assert.equal(q.get('grupo'),k==='infant'?'infantil':'all');
 if(k==='comparison'||k==='map')assert.equal(q.get('cmp'),'1');
 if(k==='map')assert.equal(q.get('cmp_map'),'1');
 if(k==='series')assert.equal(q.get('serie'),'1');
 if(k==='standard')assert.equal(q.get('pad'),'1');
}
assert.equal(new URLSearchParams(J.analysis('legacy').query).has('uf'),false);
assert.equal(J.validContext('ano=2024&uf=99'),null);
assert.equal(J.validContext('ano=2024&grupo=all'),null);
assert.equal(J.validContext('ano=2030&uf=35'),null);
assert.equal(J.context('ano=2024&uf=35&grupo=90%2B&view=home&cite_access=2026-12-19').toString(),'ano=2024&uf=35&grupo=90%2B');
assert.equal(new URLSearchParams(J.analysis('series','ano=2024&uf=35&grupo=neonatal').query).get('grupo'),'neonatal');
console.log('OK: 3 idiomas, rotas históricas, entrada leve, tarefas, retomada e carregamento condicional.');

