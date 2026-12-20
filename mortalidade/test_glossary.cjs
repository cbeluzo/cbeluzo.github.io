'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('./glossary.js'),P=require('./project_navigation.js');
const base='ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_uf=33%2C41&cmp_cid=A00&cmp_map=1&cmp_metric=count&serie=1&serie_cid=A00&serie_ind=share&pad=1&pad_cid=A00&pad_view=series&pad_scope=all';
assert(G.matches('Óbito neonatal recém-nascido','obito recem'));
assert(G.matches('Tasa de defunción','defuncion'));
assert(G.matches('Confidence interval (95% CI)','confidence 95%'));
assert(!G.matches('Taxa de mortalidade','banana'));
assert(!G.matches('Taxa','<script>'));
assert(G.matches('Taxa',''));
for(const ret of ['territorialProfile','territorialMethods','comparisonHost','mapHost','trendHost','stdHost']){
 const s=G.links(base+'&retorno='+ret);assert.equal(s.back,'index.html?'+base+'#'+ret);assert.equal(s.invalid,false);assert.equal(s.locale,base+'&retorno='+ret);
}
const guide=G.links(base+'&retorno=guia');assert.equal(guide.back,'guia.html?'+base+'#passo-4');assert(guide.guideBack);
assert.equal(G.links('retorno=guia').back,'guia.html#passo-4');
assert.equal(G.links('ano=2024&grupo=0&retorno=perfis').back,'index.html?ano=2024&grupo=0#perfis');
assert.equal(G.links('ano=2024&grupo=neonatal&retorno=infantil').method,'index.html?ano=2024&grupo=neonatal#metodo');
for(const query of ['ano=2026&uf=35','ano=2024&uf=99','ano=2024&uf=35&uf=33','ano=2024&uf=35&grupo=xyz','ano=2024&uf=https://bad.example','ano=2024&uf=35&retorno=https://bad.example','ano=2024&uf=35&retorno=mapHost','ano=2024&uf=35&retorno=guia&retorno=mapHost','ano=2024&grupo=0&retorno=territorialProfile','ano=2024&uf=35&cmp=2','ano=2024&uf=35&cmp=1&cmp_uf=99','ano=2024&uf=35&serie_ind=share','ano=2024&uf=35&pad=1&pad_view=invalid']){
 const s=G.links(query);assert(s.invalid,query);assert(s.back.startsWith('index.html?'));assert(!s.back.includes('bad.example'));assert(!s.back.includes('#mapHost'));
}
assert.equal(G.links(base+'&next=https://bad.example&retorno=mapHost').back,'index.html?'+base+'#mapHost');
let ids=[],categories=[];
for(const l of ['','en/','es/']){
 const html=fs.readFileSync(path.join(__dirname,l,'glossario.html'),'utf8'),report=fs.readFileSync(path.join(__dirname,l,'index.html'),'utf8'),home=fs.readFileSync(path.join(__dirname,l,'inicio.html'),'utf8'),guide=fs.readFileSync(path.join(__dirname,l,'guia.html'),'utf8');
 const current=[...html.matchAll(/id="termo-([a-z0-9-]+)" data-glossary-entry/g)].map(x=>x[1]);
 const cats=[...html.matchAll(/id="categoria-([a-z]+)"/g)].map(x=>x[1]);
 assert.equal(current.length,23);assert.equal(new Set(current).size,23);assert.equal(cats.length,5);
 if(ids.length){assert.deepEqual(current,ids);assert.deepEqual(cats,categories);}else{ids=current;categories=cats;}
 assert.equal((html.match(/data-glossary-lang/g)||[]).length,3);assert(html.includes('role="status" aria-live="polite"'));assert(!html.includes('dados/'));assert(!html.includes('territorial_loader.js'));
 assert(home.includes('data-om-nav="glossary"'));assert(guide.includes('href="glossario.html?retorno=guia" data-guide-glossary'));
 for(const match of report.matchAll(/data-glossary-term="([^"]+)" data-glossary-return="([^"]+)"/g)){assert(match[1]==='todos'||ids.includes(match[1]),match[1]);assert(report.includes('id="'+match[2]+'"'));}
 assert.equal((report.match(/<!-- om-help:/g)||[]).length,10);assert.equal((report.match(/<!-- \/om-help -->/g)||[]).length,10);
 assert.equal((report.match(/class="om-glossary-help screen-only"/g)||[]).length,10);
 const source=html.match(/https:\/\/github.com\/cbeluzo\/cbeluzo.github.io\/blob\/83fb2436f61be92136bf14466c6bb0f258b25e61/g);assert.equal(source.length,23);
}
const a={dataset:{glossaryTerm:'taxa',glossaryReturn:'territorialProfile'},setAttribute(k,v){this[k]=v}};
P.refresh(base,{querySelectorAll(q){return q==='[data-glossary-term]'?[a]:[]}});assert.equal(a.href,'glossario.html?'+base+'&retorno=territorialProfile#termo-taxa');
P.refresh('ano=2022&uf=33&grupo=60',{querySelectorAll(q){return q==='[data-glossary-term]'?[a]:[]}});assert.equal(a.href,'glossario.html?ano=2022&uf=33&grupo=60&retorno=territorialProfile#termo-taxa');
console.log('OK: 23 stable terms × 3 locales, 5 categories, 10 contextual strips, source links, accent/synonym search, safe return paths, preserved modules and global home menu.');
