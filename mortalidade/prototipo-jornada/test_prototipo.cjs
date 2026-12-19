'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const raw=html.match(/<script type="application\/json" id="frozen">([\s\S]*?)<\/script>/)[1];
const source=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const fake={app:{innerHTML:'',addEventListener(){},querySelector(){return {focus(){}}}},frozen:{textContent:raw},skip:{addEventListener(){}},content:{focus(){}}};
const ctx=vm.createContext({console,URLSearchParams,Intl,document:{documentElement:{},getElementById:id=>fake[id]||{focus(){}},title:''},window:{scrollTo(){},addEventListener(){}},location:{hash:''},history:{pushState(){},replaceState(){}}});
const run=x=>vm.runInContext(x,ctx);
run(source);assert(fake.app.innerHTML.includes('O que você deseja investigar?'));
for(const lang of ['pt','en','es']){
  run('state.lang='+JSON.stringify(lang)+';state.view="home";state.edition="territorial";state.year="2025";state.uf="0";state.group="all";state.last=null;render()');
  assert(fake.app.innerHTML.includes(run('t().question')));
  for(const v of ['causes','infant','comparison','map','series','standard','report','guide','legacy','about','cite','method']){
    run('state.view="home";state.edition="territorial";state.year="2025";state.uf="0";state.group="all";move('+JSON.stringify(v)+');render()');
    assert(fake.app.innerHTML.includes('id="content"'));
    assert(!fake.app.innerHTML.includes('undefined'));
    if(['causes','infant','comparison','map','series','standard','report','legacy'].includes(v)) {
      assert.equal((fake.app.innerHTML.match(/<select /g)||[]).length,3);
      const url=new URL(run('realURL()'));
      assert.equal(url.searchParams.get('ano'),'2025');
      if(v==='legacy')assert.equal(url.searchParams.has('uf'),false);else assert.equal(url.searchParams.get('uf'),'0');
      if(v==='comparison'||v==='map')assert.equal(url.searchParams.get('cmp'),'1');
      if(v==='map')assert.equal(url.searchParams.get('cmp_map'),'1');
      if(v==='series')assert.equal(url.searchParams.get('serie'),'1');
      if(v==='standard'){assert.equal(url.searchParams.get('pad'),'1');assert(fake.app.innerHTML.includes(run('t().scope')))}
      if(v==='infant')assert.equal(url.searchParams.get('grupo'),'infantil');
    }
  }
}
run('state.lang="pt";state.view="home";state.edition="territorial";state.year="2024";state.uf="35";state.group="neonatal";state.last=null;move("infant");state.group="neonatal";render()');
assert(fake.app.innerHTML.includes('7,52'));
assert(new URL(run('realURL()')).searchParams.get('uf')==='35');
run('move("series");render()');
assert(new URL(run('editorial("cite")')).searchParams.get('serie')==='1');
run('move("home");render();move("resume");render()');
assert.equal(run('state.view'),'series');assert.equal(run('state.group'),'neonatal');
run('state.view="map";state.group="neonatal";state.year="2024";state.uf="35";render()');
assert.equal(new URL(run('editorial("cite")')).searchParams.get('cmp_map'),'1');
run('state.view="causes";state.edition="territorial";state.group="all";render()');
assert.equal((fake.app.innerHTML.match(/<option /g)||[]).length,16+33+28);
assert.equal(run('territories.length'),27);
run('state.uf="12";render()');assert(fake.app.innerHTML.includes(run('t().ready')));
run('state.uf="35";state.group="neonatal";state.year="2024";state.view="legacy";state.edition="legacy";state.uf="0";render()');
assert(fake.app.innerHTML.includes(run('t().legacyNote')));
const data=JSON.parse(raw),root=path.resolve(__dirname,'../dados/territorial/v1');
for(const [key,s] of Object.entries(data.samples)){
 const [y,u,g]=key.split('/');const env=JSON.parse(fs.readFileSync(path.join(root,y,u+'.json'),'utf8'));const t=JSON.parse(zlib.gunzipSync(Buffer.from(env.data,'base64'))).territory;
 const p=g==='all'?t.overall:t.profiles.find(p=>p.id===g);assert(p);
 assert.equal(s.total,p.total);assert.equal(s.rate,p.rate);assert.equal(s.den,p.denominator);assert.equal(s.unit,p.unit);assert.deepEqual(s.ci,p.ci95);assert.deepEqual(s.top,p.top.slice(0,10).map(r=>[r.code,r.count]));
}
let points=0;
for(const [key,rows] of Object.entries(data.series)){
 const [u,g]=key.split('/');assert.equal(rows.length,16);
 for(const [y,rate] of rows){const env=JSON.parse(fs.readFileSync(path.join(root,String(y),u+'.json'),'utf8'));const t=JSON.parse(zlib.gunzipSync(Buffer.from(env.data,'base64'))).territory;assert.equal(rate,(g==='all'?t.overall:t.profiles.find(p=>p.id===g)).rate);points++}
}
assert(!/\bfetch\s*\(|XMLHttpRequest|https?:\/\/[^'" ]+\.js/.test(source));
console.log('OK: 3 idiomas × 12 destinos; 33 territórios; 16 anos; 28 perfis; URLs de módulos/legado; retorno e citação; '+Object.keys(data.samples).length+' perfis e '+points+' pontos temporais conferidos com agregados; nenhum fetch na prévia.');
