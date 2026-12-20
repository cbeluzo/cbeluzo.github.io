'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const W=require('./guided_exploration.js'),J=require('./journey_entry.js'),G=require('./territorial_filter.js'),R=require('./territorial_report.js'),C=require('./territorial_comparison.js'),T=require('./territorial_trends.js'),S=require('./territorial_standardized.js');
const base='https://cbeluzo.github.io/mortalidade/',root=__dirname;
const prior='ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_uf=33&cmp_cid=P07&serie=1&pad=1';
assert.equal(W.previous(prior).report,'index.html?'+prior);
assert.equal(W.previous(prior).guide,'guia.html?'+prior+'#passo-2');
assert.equal(W.previous('ano=2024&grupo=0').territorial,false);
assert.equal(W.previous('ano=2024&grupo=0').valid,true);
for(const invalid of ['ano=2026&uf=35','ano=2024&uf=999','ano=2024&uf=%3Cbad%3E','ano=2024&uf=35&uf=33','ano=2024&grupo=999']){
 const x=W.previous(invalid);assert(x.hasContext&&!x.valid);assert.equal(x.report,'index.html?ano=2025&uf=0&grupo=all');assert.equal(x.raw,'');
}
assert(!W.previous('utm_source=abc').hasContext);
const initial=W.previous(prior).seed;
assert.equal(W.normalize(initial).objective,'');assert.equal(W.report(W.normalize(initial)),null);
const infant=W.choose(initial,'infant');assert.equal(infant.group,'neonatal');
assert.equal(W.choose({...infant,group:'95'},'infant').group,'infantil');assert.equal(W.choose(infant,'standard').group,'all');
assert.equal(W.choose(infant,'causes').group,'all');
assert.deepEqual(W.geos.slice().sort(),G.catalogue('pt').map(x=>x.code).sort());
const env=JSON.parse(fs.readFileSync(path.join(root,'dados/territorial/v1/2024/35.json')));
const payload=JSON.parse(zlib.gunzipSync(Buffer.from(env.data,'base64')));
assert.deepEqual(W.groups.filter(g=>g!=='60+').sort(),R.profiles(payload).map(p=>p.id).sort());
const seniorEnvelope=JSON.parse(fs.readFileSync(path.join(root,'dados/territorial/60plus_r1/2024/35.json')));
const senior=JSON.parse(zlib.gunzipSync(Buffer.from(seniorEnvelope.data,'base64'))).profile;
assert.deepEqual(W.groups.slice().sort(),R.profiles({...payload,territory:{...payload.territory,older60plus:senior}}).map(p=>p.id).sort());
assert(W.previous('ano=2024&uf=35&grupo=60%2B').valid);
assert(!W.previous('ano=2024&grupo=60%2B').valid);
const neonatal=R.profiles(payload).find(p=>p.id==='neonatal');assert.equal(neonatal.rate.toFixed(2),'7.52');assert.equal(neonatal.denominator,payload.territory.births);
const sample=W.report({...infant,step:3});assert.equal(sample.url,'index.html?ano=2024&uf=35&grupo=neonatal#territorialProfile');assert.equal(sample.unit,'births');
const catalogue=G.catalogue('pt');let combinations=0;
for(const objective of W.objectives)for(const year of W.years)for(const geo of W.geos)for(const group of W.allowedGroups(objective)){
 const s={step:3,objective,year,geo,group,extra:''},r=W.report(s);
 assert(r);assert.deepEqual(W.decode(W.encode(s),initial),{state:s,invalid:false});
 const u=new URL(r.url,base);
 assert.equal(u.origin,new URL(base).origin);
 const p=u.searchParams;
 assert(J.validContext(p));assert.equal(p.get('ano'),year);
 assert.equal(p.get('uf'),objective==='map'?'0':geo);
 assert.equal(p.get('grupo'),objective==='standard'?'all':group);
 assert.equal(r.unit,W.noDen(group)?'count':W.infant.includes(group)?'births':'population');
 assert.equal(r.preliminary,year==='2025'||objective==='series');
 assert.equal(r.series,objective==='series');
 assert.equal(p.has('cmp'),['comparison','map'].includes(objective));
 assert.equal(p.has('serie'),objective==='series');
 assert.equal(p.has('pad'),objective==='standard');
 if(objective==='comparison'||objective==='map'){
  const state=C.readParams(p,catalogue,{});assert(state.active);assert.equal(state.map,objective==='map');assert.equal(state.cause,'total');
  if(objective==='map')assert.equal(state.metric,W.noDen(group)?'count':'rate');
  if(objective==='comparison')assert.deepEqual(C.comparisonCodes(geo,state.extras,catalogue),r.comparators);
 }
 if(objective==='series'){const state=T.readParams(p,{});assert.equal(state.active,true);assert.equal(state.metric,W.noDen(group)?'count':'rate');assert.equal(state.cause,'total');}
 if(objective==='standard'){const state=S.readParams(p,{});assert.equal(state.active,true);assert.equal(state.view,'geo');assert.equal(state.cause,'total');}
 combinations++;
}
for(const geo of W.geos)for(const extra of ['',...W.geos]){
 const s={step:3,objective:'comparison',year:'2024',geo,group:'all',extra};
 if(W.extraAllowed(geo,extra)){const r=W.report(s);assert(r);const u=new URL(r.url,base);assert.deepEqual(r.comparators,C.comparisonCodes(geo,C.readParams(u.searchParams,catalogue,{}).extras,catalogue));}
 else{assert.equal(W.report(s),null);assert.equal(W.normalize(s).extra,'');}
}
for(const hash of ['#etapa=3','#etapa=3&objetivo=external&ano=2024&uf=35&grupo=all&comparador=','#etapa=2&objetivo=infant&ano=2019&uf=35&grupo=90%2B&comparador=','#etapa=3&objetivo=standard&ano=2024&uf=35&grupo=neonatal&comparador=','#etapa=3&objetivo=series&ano=2010&uf=35&grupo=90%2B&comparador=&ano=2025','#etapa=3&objetivo=map&ano=2026&uf=35&grupo=all&comparador=']){
 const x=W.decode(hash,initial);assert(x.invalid);assert.equal(x.state.step,1);assert.equal(x.state.objective,'');
}
for(const l of ['','en/','es/']){
 const html=fs.readFileSync(path.join(root,l,'explorar.html'),'utf8'),guide=fs.readFileSync(path.join(root,l,'guia.html'),'utf8'),home=fs.readFileSync(path.join(root,l,'inicio.html'),'utf8');
 assert.equal((html.match(/data-explore-panel=/g)||[]).length,3);
 assert.equal((html.match(/name="om-objective"/g)||[]).length,6);
 assert(html.includes('id="omExploreApp" class="om-explore-app om-tone-guide" hidden'));
 assert(html.includes('id="omExploreFallback"'));
 assert(!html.includes('dados/')&&!html.includes('territorial_loader.js'));
 assert.equal((guide.match(/data-guide-explore/g)||[]).length,1);
 // RD-01.07 deliberately adds two navigation links, not a new home-page task.
 const header=home.match(/<!-- om-global-nav:start -->[\s\S]*?<!-- om-global-nav:end -->/)[0];
 assert.equal((header.match(/data-om-nav="explore"/g)||[]).length,2);
 assert(!home.replace(header,'').includes('explorar.html'));
 assert(html.includes('data-explore-lang')&&html.includes('data-explore-guide'));
}
console.log(combinations+' valid objective/year/territory/profile combinations; comparison extras, existing module parsers, invalid URL, contexts, languages, fallback and real neonatal result passed.');
