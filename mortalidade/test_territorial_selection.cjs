'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createLoader}=require('./territorial_loader.js');
const {catalogue,optionHTML,mount}=require('./territorial_filter.js');
const reportFactory=require('./territorial_report.js').mount;
const dir=path.join(__dirname,'dados','territorial','v1');

function Node(id){
  return {id,hidden:false,value:'',textContent:'',innerHTML:'',disabled:false,events:{},attrs:{},
    addEventListener(event,fn){this.events[event]=fn;},
    setAttribute(key,value){this.attrs[key]=value;}};
}
async function setup(lang,url,config={}){
  const html=await fs.readFile(path.join(__dirname,lang==='pt'?'index.html':lang+'/index.html'),'utf8');
  assert(html.includes('id="geoSelect"'));
  assert(html.includes('id="territorialMain" hidden'));
  assert(html.includes('src="'+(lang==='pt'?'':'../')+'territorial_filter.js"'));
  assert(html.includes('src="'+(lang==='pt'?'':'../')+'territorial_loader.js"'));
  for(const file of ['territorial_texts.js','territorial_cid_locales.js','territorial_report.js'])assert(html.includes('src="'+(lang==='pt'?'':'../')+file+'"'));
  const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
  const nodes=Object.fromEntries(ids.map(x=>[x,Node(x)]));
  const location={href:url};
  const events={},downloads=[],blobs=[];
  const win={location,MortalidadeCidPT:require('./territorial_cid_pt.js'),MortalidadeCidLocales:require('./territorial_cid_locales.js'),history:{replaceState(a,b,url){location.href=new URL(url,location.href).href;}},
    addEventListener(name,f){(events[name]??=[]).push(f);},URL:{createObjectURL(b){blobs.push(b);return 'blob:test';},revokeObjectURL(){}},Blob,setTimeout(fn){fn();},print(){for(const f of events.beforeprint||[])f();}};
  win.MortalidadeNational={refresh(){nodes.heroYear.textContent='NATIONAL '+nodes.yearSelect.value;},profile:()=>nodes.profileSelect.value,
    selectProfile(id){nodes.profileSelect.value=id;}};
  nodes.yearSelect.value=new URL(url).searchParams.get('ano')||'2025';
  nodes.yearSelect.options=Array.from({length:16},(_,i)=>({value:String(2010+i)}));
  nodes.profileSelect.value=new URL(url).searchParams.get('grupo')||'0';
  for(const [id,p] of [['langPt','index.html'],['langEn','en/index.html'],['langEs','es/index.html']]){
    nodes[id].href='https://example.test/mortalidade/'+p;
  }
  const doc={documentElement:{lang},getElementById:id=>nodes[id],title:'',createElement(){return {click(){downloads.push(this.download);},remove(){}};},body:{appendChild(){}}};
  const requests=[],blocked=new Set(),delayed=new Set();
  const loader=createLoader({baseUrl:'https://example.test/v1/',fetchImpl:async(url,opts)=>{
    const name=new URL(url).pathname.slice('/v1/'.length); requests.push(name);
    if(delayed.has(name))await new Promise(r=>setTimeout(r,60));
    if(opts.signal?.aborted)throw opts.signal.reason;
    if(blocked.has(name))return new Response('',{status:503});
    return new Response(await fs.readFile(path.join(dir,name)),{status:200});
  }});
  const controller=mount({window:win,document:doc,loaderFactory:()=>loader,reportFactory});
  await controller.ready;
  return {controller,nodes,win,events,requests,blocked,delayed,downloads,blobs};
}
function query(s,y,code){
  const u=new URL(s.win.location.href);
  assert.equal(u.searchParams.get('ano'),String(y));assert.equal(u.searchParams.get('uf'),code);
  for(const id of ['langPt','langEn','langEs']){
    const link=new URL(s.nodes[id].href);assert.equal(link.searchParams.get('ano'),String(y));assert.equal(link.searchParams.get('uf'),code);
    assert.equal(link.searchParams.get('grupo'),u.searchParams.get('grupo'));
  }
}
async function run(){
  const m=JSON.parse(await fs.readFile(path.join(dir,'manifest.json'),'utf8'));
  for(const lang of ['pt','en','es']){
    const cat=catalogue(lang);
    assert.equal(cat.length,33);assert.equal(cat.filter(x=>x.kind==='region').length,5);assert.equal(cat.filter(x=>x.kind==='uf').length,27);
    assert.deepEqual(new Set(cat.map(x=>x.code)),new Set(Object.keys(m.territories)));
    assert.equal((optionHTML(lang).match(/<option/g)||[]).length,34);
    const s=await setup(lang,'https://example.test/mortalidade/index.html?ano=2025&grupo=neonatal&uf=35');
    query(s,2025,'35');
    assert.equal(s.nodes.territorialTitle.textContent,'São Paulo · 2025');
    assert.equal(s.nodes.territorialStats.hidden,false);
    assert.equal(s.nodes.territorialReport.hidden,false);
    const i=require('./territorial_report.js').locale(lang);
    assert(s.nodes.territorialProfile.innerHTML.includes(i.title('neonatal')));
    assert(s.nodes.territorialMethods.innerHTML.includes(i.t('methodsHeading')));
    assert(s.nodes.territorialProfile.innerHTML.includes('lang="'+i.htmlLang+'"'));
    assert(s.nodes.territorialOverview.innerHTML.includes(i.title('90+')));
    s.nodes.territorialSelectedCSV.events.click();
    assert.equal(s.downloads.at(-1),'mortalidade_territorial_2025_uf35_neonatal'+(lang==='pt'?'':'_'+lang)+'.csv');
    assert((await s.blobs.at(-1).text()).includes('"'+i.title('neonatal')+'"'));
    s.nodes.territorialPrintBtn.events.click();
    assert.equal((s.nodes.territorialPrint.innerHTML.match(/class="tr-print-page"/g)||[]).length,28);
    assert.equal((s.nodes.territorialPrint.innerHTML.match(new RegExp('lang="'+i.htmlLang+'"','g'))||[]).length,28);
    assert.equal(s.nodes.nationalMain.hidden,true);
    assert.equal(s.nodes.nationalActions.hidden,true);
    assert.equal(s.nodes.territorialBirths.textContent,new Intl.NumberFormat(lang==='pt'?'pt-BR':lang==='en'?'en-US':'es-ES').format(478216));
  }
  const s=await setup('pt','https://example.test/mortalidade/?ano=2025&grupo=neonatal');
  assert.equal(s.nodes.nationalMain.hidden,false);
  assert.equal(s.nodes.territorialMain.hidden,true);
  assert.deepEqual(s.requests,[]);
  s.nodes.geoSelect.value='35';await s.nodes.geoSelect.events.change();query(s,2025,'35');
  assert.equal(s.nodes.territorialBirths.textContent,'478.216');assert.equal(s.nodes.territorialInfant.textContent,'10,87');
  assert.deepEqual(s.requests,['manifest.json','2025/35.json']);
  s.nodes.territorialProfileSelect.value='90+';s.nodes.territorialProfileSelect.events.change();
  assert.equal(new URL(s.win.location.href).searchParams.get('grupo'),'90+');query(s,2025,'35');
  assert(s.nodes.territorialProfile.innerHTML.includes('90 anos ou mais (agregado)'));
  s.nodes.territorialSelectedCSV.events.click();
  assert.equal(s.downloads.at(-1),'mortalidade_territorial_2025_uf35_90+.csv');
  assert((await s.blobs.at(-1).text()).includes('"35";"São Paulo"'));
  s.nodes.territorialPrintBtn.events.click();
  assert.equal((s.nodes.territorialPrint.innerHTML.match(/class="tr-print-page"/g)||[]).length,28);
  s.nodes.yearSelect.value='2024';await s.nodes.yearSelect.events.change();query(s,2024,'35');
  assert.equal(s.nodes.territorialTitle.textContent,'São Paulo · 2024');
  assert.equal(s.nodes.territorialStats.hidden,false);
  s.blocked.add('2024/33.json');await s.controller.apply('33');
  assert.equal(s.nodes.territorialStats.hidden,true);assert.equal(s.nodes.nationalMain.hidden,true);
  assert.equal(s.nodes.territorialReport.hidden,true);assert.equal(s.nodes.territorialProfile.innerHTML,'');assert.equal(s.nodes.territorialPrint.innerHTML,'');
  assert.equal(s.nodes.territorialBirths.textContent,'—');assert.equal(s.nodes.territorialStatus.attrs.role,'alert');
  assert.equal(s.nodes.territorialRetry.hidden,false);query(s,2024,'33');
  s.blocked.clear();await s.nodes.territorialRetry.events.click();assert.equal(s.nodes.territorialStats.hidden,false);
  s.nodes.yearSelect.value='2025';
  const delayed=await setup('pt','https://example.test/mortalidade/?ano=2025');
  delayed.delayed.add('2025/35.json');
  const old=delayed.controller.apply('35');
  const current=delayed.controller.apply('3');
  await Promise.all([old,current]);
  assert.equal(delayed.nodes.territorialBirths.textContent,'923.942');assert.equal(delayed.nodes.territorialTitle.textContent,'Sudeste · 2025');
  query(delayed,2025,'3');
  await delayed.controller.apply('0');assert.equal(delayed.nodes.nationalMain.hidden,true);assert.equal(delayed.nodes.territorialReport.hidden,false);query(delayed,2025,'0');
  assert.equal(delayed.nodes.territorialTitle.textContent,'Brasil · 2025');
  await delayed.nodes.territorialLegacy.events.click();assert.equal(delayed.nodes.nationalMain.hidden,false);assert.equal(delayed.nodes.territorialMain.hidden,true);assert.equal(delayed.nodes.nationalActions.hidden,false);assert.equal(new URL(delayed.win.location.href).searchParams.get('uf'),null);
  await delayed.nodes.territorialBrazil.events.click();query(delayed,2025,'0');assert.equal(delayed.nodes.territorialReport.hidden,false);
  for(const code of ['99','__proto__']){
    const invalid=await setup('pt','https://example.test/mortalidade/?ano=2025&uf='+code);
    assert.equal(invalid.nodes.nationalMain.hidden,true);assert.equal(invalid.nodes.territorialStats.hidden,true);
    assert.equal(invalid.nodes.geoSelect.value,'');assert.equal(invalid.nodes.territorialStatus.attrs.role,'alert');
    assert.deepEqual(invalid.requests,[]);
  }
  console.log('Territorial selection: 33 codes, three languages, real data loader, URL, reports, CSV, print, retry, cancellation, invalid URL and legacy national view passed.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
