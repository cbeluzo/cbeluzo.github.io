'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const G=require('./getting_started.js'),J=require('./journey_entry.js'),P=require('./project_navigation.js');
const base='https://cbeluzo.github.io/mortalidade/',query='ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_map=1&serie=1&pad=1';
for(let i=1;i<=5;i++)assert.equal(G.step('#passo-'+i),i);
for(const invalid of ['','#passo-0','#passo-6','#passo-10','#conteudo','#https://example.invalid'])assert.equal(G.step(invalid),1);
const ctx=G.links(query,'#passo-3');
assert.equal(ctx.valid,true);assert.equal(ctx.home,'inicio.html?'+query);assert.equal(ctx.resume,'index.html?'+query);assert.equal(ctx.method,'index.html?'+query+'#territorialMethods');
assert.equal(G.links('ano=2024&grupo=neonatal','#passo-5').method,'index.html?ano=2024&grupo=neonatal#metodo');
assert.equal(G.links('ano=2024&uf=99','#passo-2').valid,false);
assert.equal(G.links('ano=2024&uf=35&return=https://bad.example&grupo=90%2B','#passo-4').raw,'ano=2024&uf=35&grupo=90%2B');
assert.equal(G.links('','#passo-1').resume,'index.html?ano=2025&uf=0&grupo=all');
assert.equal(G.links('','#passo-1').valid,false);
const examples=[];
for(const l of ['','en/','es/']){
 const html=fs.readFileSync(path.join(__dirname,l,'guia.html'),'utf8');
 const home=fs.readFileSync(path.join(__dirname,l,'inicio.html'),'utf8'),report=fs.readFileSync(path.join(__dirname,l,'index.html'),'utf8');
 assert(home.includes('href="guia.html" data-editorial data-guide-link'));
 assert(home.includes('id="guia"'),'historic anchor retained');
 assert(report.includes('id="guideLink" href="guia.html" data-context-href="guia.html"'));
 assert.equal((html.match(/data-guide-panel=/g)||[]).length,5);
 assert.equal((html.match(/data-guide-step=/g)||[]).length,5);
 assert.equal((html.match(/data-guide-lang/g)||[]).length,3);
 assert(!html.includes('data-guide-panel="1" hidden'));
 assert(!html.includes('dados/'));assert(!html.includes('territorial_loader.js'));
 const links=[...html.matchAll(/href="([^"]+)" data-example="([^"]+)"/g)].map(m=>({href:m[1].replaceAll('&amp;','&'),id:m[2]}));
 assert.equal(links.length,7);
 if(!examples.length)examples.push(...links);else assert.deepEqual(links,examples);
 for(const {href,id} of links){
  const u=new URL(href,base+l);
  assert.equal(u.searchParams.get('ano'),'2024');assert.equal(J.validContext(u.searchParams)?.get('ano'),'2024');assert.equal(u.origin,new URL(base).origin);
  if(id==='map'){assert.equal(u.searchParams.get('cmp_map'),'1');assert.equal(u.hash,'#mapHost');}
  if(id==='standard'){assert.equal(u.searchParams.get('grupo'),'all');assert.equal(u.searchParams.get('pad'),'1');}
  if(id==='case'||id==='infant'){assert.equal(u.searchParams.get('uf'),'35');assert.equal(u.searchParams.get('grupo'),'neonatal');}
 }
}
const a={getAttribute(){return 'guia.html'},setAttribute(k,v){this[k]=v}};
P.refresh(query,{querySelectorAll(){return [a]}});assert.equal(a.href,'guia.html?'+query);
const env=JSON.parse(fs.readFileSync(path.join(__dirname,'dados/territorial/v1/2024/35.json'),'utf8'));
const data=JSON.parse(zlib.gunzipSync(Buffer.from(env.data,'base64')));
assert.equal(data.code,'35');assert.equal(data.year,2024);
const terr=data.territory;assert(terr);const p=terr.profiles.find(x=>x.id==='neonatal');assert.equal(p.rate.toFixed(2),'7.52');assert.equal(p.denominator,terr.births);console.log('Verified example rate:',p.rate.toFixed(2));
// Rendered step state and localized return links without accessing the network.
const panel=Array.from({length:5},(_,i)=>({dataset:{guidePanel:String(i+1)},hidden:false,querySelector(){return{focus(){}}},scrollIntoView(){}}));
const nav=Array.from({length:5},(_,i)=>({dataset:{guideStep:String(i+1)},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}));
const href=()=>({href:'https://cbeluzo.github.io/mortalidade/guia.html',dataset:{resume:'Resume',default:'Full report'}});
const message={hidden:true,dataset:{valid:'preserved',invalid:'invalid'}},home=[href()],done=[href()],resume=[href()],langs=[href(),href(),href()],method=[href()],cite=[{href:'https://cbeluzo.github.io/mortalidade/citar.html'}],explore=[href()];
const elements={'[data-guide-explore]':explore,'[data-guide-home]':home,'[data-guide-done]':done,'[data-guide-resume]':resume,'[data-guide-lang]':langs,'[data-guide-method]':method,'[data-guide-cite]':cite,'[data-guide-panel]':panel,'[data-guide-step]':nav};
const events={};const w={location:{search:'?'+query,hash:'#passo-3',href:base+'guia.html?'+query+'#passo-3'},addEventListener(k,fn){events[k]=fn}};
G.mount(w,{getElementById(){return message},querySelectorAll(q){return elements[q]||[]}});
assert.deepEqual(panel.map(p=>p.hidden),[true,true,false,true,true]);assert.equal(nav[2]['aria-current'],'step');
assert.equal(explore[0].href,'explorar.html?'+query);assert.equal(resume[0].href,'index.html?'+query);assert.equal(done[0].href,resume[0].href);
assert.equal(new URL(langs[0].href).hash,'#passo-3');assert.equal(message.textContent,'preserved');
w.location.hash='#passo-5';events.hashchange();assert.equal(panel[4].hidden,false);assert.equal(nav[4]['aria-current'],'step');assert.equal(new URL(langs[0].href).hash,'#passo-5');
console.log('OK: guide 5 steps × 3 languages; 6 real examples; static fallback, URL state, no data load, context, localized navigation and return.');
