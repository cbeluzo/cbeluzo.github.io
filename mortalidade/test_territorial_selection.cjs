'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createLoader}=require('./territorial_loader.js');
const {catalogue,optionHTML,mount}=require('./territorial_filter.js');
const reportFactory=require('./territorial_report.js').mount;
const C=require('./territorial_comparison.js');
const M=require('./territorial_map.js');
const T=require('./territorial_trends.js');
const S=require('./territorial_standardized.js');
const {webcrypto}=require('node:crypto');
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
  assert(html.includes('id="journeyAfterReport"'));
  const scripts=[];
  require('./journey_entry.js').reportScripts('after',{readyState:'loading',documentElement:{lang:lang==='pt'?'pt-BR':lang},write(tag){scripts.push(tag);}},{MortalidadeJourneyHome:false});
  for(const file of ['territorial_filter.js','territorial_loader.js','territorial_texts.js','territorial_cid_locales.js','territorial_report.js','territorial_map.js','territorial_trends.js','standard_population.js','territorial_standardized.js'])assert(scripts.some(tag=>tag.includes('src="'+(lang==='pt'?'':'../')+file+'?v=20261220-'+(file==='territorial_filter.js'?'custom-report-r1':'cid-search-r1')+'"')));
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
  const comparisonFactory=config.comparison?args=>C.mount({...args,loadGeometry:M.createLoader({baseUrl:'https://example.test/map/',cryptoImpl:webcrypto,fetchImpl:async()=>{
    const name='uf_paths.json'; requests.push(name);
    if(blocked.has(name))return new Response('',{status:503});
    return new Response(await fs.readFile(path.join(dir,'../map_v1',name)),{status:200});
  }}),loadLimits:C.createLimitsLoader({
    baseUrl:'https://example.test/comparison/',cryptoImpl:webcrypto,fetchImpl:async()=>{
      const name='poisson_counts.json';requests.push(name);
      if(blocked.has(name))return new Response('',{status:503});
      return new Response(await fs.readFile(path.join(dir,'../comparison_v1',name)),{status:200});
    }})}):undefined;
  const controller=mount({window:win,document:doc,loaderFactory:()=>loader,reportFactory,comparisonFactory,trendFactory:config.trend?T.mount:undefined,standardFactory:config.standard?S.mount:undefined});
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
  const cmp=await setup('pt','https://example.test/mortalidade/?ano=2025&grupo=infantil&uf=35',{comparison:true});
  const comparison=cmp.controller.comparison,rows=()=>comparison.rows();
  assert.deepEqual(cmp.requests,['manifest.json','2025/35.json']);
  await cmp.nodes.cmpToggle.events.click();
  assert.deepEqual(rows().map(r=>r.code),['35','3','0']);
  assert.equal(rows()[0].count,5197);assert.equal(rows()[0].denominator,478216);
  assert.equal(rows()[0].rate,1000*5197/478216);
  assert(!cmp.requests.includes('poisson_counts.json'));
  cmp.nodes.cmpCause.value='A97';await cmp.nodes.cmpCause.events.change();
  assert.equal(cmp.requests.filter(r=>r==='poisson_counts.json').length,1);
  assert(rows().every(r=>r.status==='verified'&&r.ci95[1]>0));
  cmp.nodes.cmpAdd.value='33';await cmp.nodes.cmpAdd.events.change();
  assert.deepEqual(rows().map(r=>r.code),['35','3','0','33']);
  const q=()=>new URL(cmp.win.location.href).searchParams;
  assert.equal(q().get('cmp'),'1');assert.equal(q().get('cmp_uf'),'33');assert.equal(q().get('cmp_cid'),'A97');
  for(const id of ['langPt','langEn','langEs']){
    const u=new URL(cmp.nodes[id].href);assert.equal(u.searchParams.get('cmp_uf'),'33');assert.equal(u.searchParams.get('cmp_cid'),'A97');
  }
  cmp.nodes.cmpExport.events.click();
  assert.equal(cmp.downloads.at(-1),'mortalidade_comparacao_2025_uf35_infantil_A97_pt.csv');
  assert((await cmp.blobs.at(-1).text()).includes('"verified"'));
  assert(cmp.nodes.comparisonHost.className.includes('cmp-ready'));
  cmp.blocked.add('2024/33.json');cmp.nodes.yearSelect.value='2024';
  await cmp.nodes.yearSelect.events.change();await comparison.ready();
  assert.equal(rows().find(r=>r.code==='33').status,'unavailable');
  assert(rows().filter(r=>r.code!=='33').every(r=>r.status==='verified'));
  assert.equal(cmp.nodes.cmpRetry.hidden,false);
  cmp.nodes.cmpExport.events.click();assert((await cmp.blobs.at(-1).text()).includes('"unavailable"'));
  cmp.blocked.clear();await cmp.nodes.cmpRetry.events.click();assert(rows().every(r=>r.status==='verified'));
  cmp.nodes.territorialProfileSelect.value='90';cmp.nodes.territorialProfileSelect.events.change();await comparison.ready();
  assert(rows().length===4&&rows().every(r=>r.status==='verified'&&r.rate===null&&r.ci95===null));
  assert(cmp.nodes.cmpResult.innerHTML.includes('Sem denominador específico'));
  cmp.nodes.territorialProfileSelect.value='infantil';cmp.nodes.territorialProfileSelect.events.change();await comparison.ready();
  await cmp.nodes.cmpChips.events.click({target:{closest:()=>({dataset:{cmpRemove:'33'}})}});assert.equal(rows().length,3);
  await cmp.nodes.cmpAll.events.click();assert.equal(rows().length,29);assert.equal(new Set(rows().map(r=>r.code)).size,29);
  await cmp.nodes.cmpClear.events.click();assert.equal(rows().length,3);
  await cmp.nodes.cmpToggle.events.click();assert.equal(q().get('cmp'),null);assert.equal(rows().length,0);
  await cmp.nodes.cmpToggle.events.click();assert.equal(rows().length,3);
  await cmp.nodes.territorialLegacy.events.click();assert.equal(q().get('cmp'),null);assert.equal(cmp.nodes.comparisonHost.hidden,true);
  for(const lang of ['en','es']){
    const a=await setup(lang,'https://example.test/mortalidade/?ano=2025&uf=35&grupo=infantil&cmp=1&cmp_uf=33&cmp_cid=A97',{comparison:true});
    await a.controller.comparison.ready();assert.equal(a.controller.comparison.rows().length,4);
    assert(a.nodes.cmpStatus.textContent.includes(C.L[lang].ready));
    a.nodes.cmpExport.events.click();assert(a.downloads.at(-1).endsWith('_'+lang+'.csv'));
  }
  const retry=await setup('pt','https://example.test/mortalidade/?ano=2025&uf=35&grupo=infantil',{comparison:true});
  await retry.nodes.cmpToggle.events.click();retry.blocked.add('poisson_counts.json');
  retry.nodes.cmpCause.value='A97';await retry.nodes.cmpCause.events.change();
  assert(retry.controller.comparison.rows().some(r=>r.status==='unavailable'));
  assert.equal(retry.nodes.cmpRetry.hidden,false);
  retry.blocked.clear();await retry.nodes.cmpRetry.events.click();
  assert(retry.controller.comparison.rows().every(r=>r.status==='verified'));
  // Lazy map over exactly the comparison's verified rows, independent of additional territories.
  const mapTest=await setup('pt','https://example.test/mortalidade/?ano=2025&uf=35&grupo=infantil',{comparison:true});
  const c=mapTest.controller.comparison, mapCtl=c.map, n=mapTest.nodes, params=()=>new URL(mapTest.win.location.href).searchParams;
  assert.deepEqual(mapTest.requests,['manifest.json','2025/35.json']);
  await n.mapToggle.events.click();await mapCtl.ready();
  assert.equal(c.rows().filter(r=>r.code.length===2).length,27);
  assert.equal(c.rows().length,29);
  assert.equal(mapTest.requests.filter(r=>r==='uf_paths.json').length,1);
  assert.equal(params().get('cmp_map'),'1');assert.equal(params().get('cmp'),'1');
  assert.equal(n.mapResult.hidden,false);assert.equal((n.mapResult.innerHTML.match(/class="uf-map-shape"/g)||[]).length,27);
  assert(n.mapResult.innerHTML.includes('São Paulo'));
  assert.equal(n.cmpAll.disabled,true);
  n.mapMetric.value='count';await n.mapMetric.events.change();await mapCtl.ready();
  assert.equal(params().get('cmp_metric'),'count');
  assert(n.mapResult.innerHTML.includes('Óbitos registrados'));
  n.cmpCause.value='A97';await n.cmpCause.events.change();await mapCtl.ready();
  assert(n.mapResult.innerHTML.includes('Zero registrado'));
  n.territorialProfileSelect.value='90';n.territorialProfileSelect.events.change();await c.ready();await mapCtl.ready();
  n.mapMetric.value='rate';await n.mapMetric.events.change();await mapCtl.ready();
  assert(n.mapResult.innerHTML.includes('Este grupo não tem denominador específico'));
  assert.equal((n.mapResult.innerHTML.match(/fill="url\(#mapNoDen\)"/g)||[]).length,28); // 27 states + DF marker
  n.mapSelect.value='33';await n.mapSelect.events.change();await c.ready();await mapCtl.ready();
  assert.equal(params().get('uf'),'33');assert.equal(params().get('grupo'),'90');
  assert(n.mapResult.innerHTML.includes('aria-pressed="true"'));
  assert.equal(mapTest.requests.filter(r=>r==='uf_paths.json').length,1);
  await n.mapResult.events.keydown({key:'Enter',preventDefault(){},target:{closest:()=>({dataset:{mapUf:'53'}})}});
  await c.ready();await mapCtl.ready();assert.equal(params().get('uf'),'53');
  await n.mapToggle.events.click();assert.equal(n.mapHost.hidden,true);
  assert.equal(params().get('cmp_map'),null);assert.equal(c.rows().length,3);
  assert.equal(n.cmpPanel.hidden,false);
  await n.mapToggle.events.click();await mapCtl.ready();assert.equal(c.rows().length,29);
  n.yearSelect.value='2024';mapTest.blocked.add('2024/12.json');
  await n.yearSelect.events.change();await c.ready();await mapCtl.ready();
  assert(n.mapResult.innerHTML.includes('Dado não verificado'));assert.equal(c.rows().find(r=>r.code==='12').status,'unavailable');
  mapTest.blocked.clear();await n.cmpRetry.events.click();await mapCtl.ready();
  assert(c.rows().every(r=>r.status==='verified'));
  for(const id of ['langPt','langEn','langEs'])assert.equal(new URL(n[id].href).searchParams.get('cmp_map'),'1');
  await n.territorialLegacy.events.click();assert.equal(params().get('cmp_map'),null);assert.equal(n.mapHost.hidden,true);
  const failedMap=await setup('pt','https://example.test/mortalidade/?ano=2025&uf=35&grupo=infantil',{comparison:true});
  failedMap.blocked.add('uf_paths.json');await failedMap.nodes.mapToggle.events.click();await failedMap.controller.comparison.map.ready();
  assert.equal(failedMap.nodes.mapResult.hidden,true);assert.equal(failedMap.nodes.mapRetry.hidden,false);
  assert.equal(failedMap.nodes.cmpResult.hidden,false);assert.equal(failedMap.controller.comparison.rows().length,29);
  failedMap.blocked.clear();await failedMap.nodes.mapRetry.events.click();assert.equal(failedMap.nodes.mapResult.hidden,false);
  for(const lang of ['en','es']){
    const a=await setup(lang,'https://example.test/mortalidade/?ano=2025&uf=35&grupo=neonatal&cmp=1&cmp_map=1&cmp_metric=count&cmp_cid=A97',{comparison:true});
    await a.controller.comparison.ready();await a.controller.comparison.map.ready();
    assert.equal(a.nodes.mapMetric.value,'count');
    assert(a.nodes.mapResult.innerHTML.includes(M.L[lang].heading));
    assert(a.nodes.mapResult.innerHTML.includes(M.L[lang].zero));
  }
  console.log('Interactive map: lazy fetch, metric and cause, missing denominator, 27 UFs, keyboard navigation, URL/locales, data and boundary retry passed.');
  // Independent optional historical series: same territory, group, cause and edition.
  const series=await setup('pt','https://example.test/mortalidade/?ano=2025&uf=35&grupo=infantil',{comparison:true,trend:true});
  const tr=series.controller.trend, tn=series.nodes, qp=()=>new URL(series.win.location.href).searchParams;
  assert.deepEqual(series.requests,['manifest.json','2025/35.json']);
  series.blocked.add('2016/35.json');await tn.trendToggle.events.click();
  assert.equal(qp().get('serie'),'1');assert.equal(tr.rows().length,16);
  assert.equal(tr.rows().find(r=>r.year===2016).status,'unavailable');
  assert.equal(T.segments(tr.rows(),'rate').length,13);
  assert.equal(tn.trendRetry.hidden,false);assert.equal(tn.trendExport.disabled,false);
  assert.equal(series.requests.filter(r=>r.endsWith('/35.json')).length,16);
  series.blocked.clear();await tn.trendRetry.events.click();
  assert(tr.rows().every(r=>r.status==='verified'));
  assert.equal(tr.rows().at(-1).rate,1000*5197/478216);
  assert.equal(tr.rows().at(-1).edition,'preliminary');
  const oldRequests=series.requests.length;
  tn.trendMetric.value='count';tn.trendMetric.events.change();assert.equal(qp().get('serie_ind'),'count');assert.equal(series.requests.length,oldRequests);
  tn.trendMetric.value='share';tn.trendMetric.events.change();assert.equal(qp().get('serie_ind'),'share');assert.equal(series.requests.length,oldRequests);
  tn.trendCause.value='A97';await tn.trendCause.events.change();
  assert.equal(qp().get('serie_cid'),'A97');assert.equal(series.requests.filter(r=>r==='poisson_counts.json').length,1);
  assert(tr.rows().some(r=>r.count===0));assert(tr.rows().every(r=>r.status==='verified'));
  assert.equal(series.requests.filter(r=>r.endsWith('/35.json')).length,17);
  tn.trendExport.events.click();assert.equal(series.downloads.at(-1),'mortalidade_serie_2010_2025_uf35_infantil_A97_share_pt.csv');
  const historyCSV=await series.blobs.at(-1).text();assert.equal(historyCSV.trimEnd().split('\r\n').length,17);assert(historyCSV.includes('"preliminary"'));
  tn.trendYear.value='2018';await tn.trendYear.events.change();await tr.ready();
  assert.equal(qp().get('ano'),'2018');assert.equal(qp().get('serie_cid'),'A97');
  await tn.trendResult.events.keydown({key:'Enter',preventDefault(){},target:{closest:()=>({dataset:{trendYear:'2024'}})}});
  await tr.ready();assert.equal(qp().get('ano'),'2024');
  tn.territorialProfileSelect.value='90';tn.territorialProfileSelect.events.change();await tr.ready();
  tn.trendMetric.value='rate';tn.trendMetric.events.change();
  assert(tr.rows().every(r=>r.status==='verified'&&r.rate===null));assert(tn.trendResult.innerHTML.includes(T.L.pt.noRate));
  tn.trendMetric.value='count';tn.trendMetric.events.change();assert(tn.trendResult.innerHTML.includes('trend-chart'));
  // Geographic change and cancellation: never mix old and new territory data.
  series.delayed.add('2010/33.json');
  const change=series.controller.apply('33');await change;
  const change2=series.controller.apply('53');await change2;await tr.ready();
  assert.equal(qp().get('uf'),'53');assert.equal(tr.rows().length,16);
  assert(tr.rows().every(r=>r.status==='verified'));
  assert(tn.trendResult.innerHTML.includes('Distrito Federal'));
  assert(!tn.trendResult.innerHTML.includes('Rio de Janeiro'));
  for(const id of ['langPt','langEn','langEs']){const a=new URL(tn[id].href);assert.equal(a.searchParams.get('serie'),'1');assert.equal(a.searchParams.get('serie_cid'),'A97');}
  await tn.trendToggle.events.click();assert.equal(qp().get('serie'),null);assert.equal(tn.trendResult.hidden,true);
  await tn.trendToggle.events.click();assert.equal(tr.rows().length,16);
  await tn.territorialLegacy.events.click();assert.equal(qp().get('serie'),null);assert.equal(tn.trendHost.hidden,true);
  for(const lang of ['en','es']){
    const a=await setup(lang,'https://example.test/mortalidade/?ano=2025&uf=3&grupo=neonatal&serie=1&serie_cid=A97&serie_ind=count',{comparison:true,trend:true});
    await a.controller.trend.ready();assert.equal(a.controller.trend.rows().length,16);
    assert(a.nodes.trendStatus.textContent.includes(T.L[lang].ready));
    assert(a.nodes.trendResult.innerHTML.includes(T.L[lang].preliminary));assert.equal(a.nodes.trendMetric.value,'count');
    a.nodes.trendExport.events.click();assert(a.downloads.at(-1).endsWith('_'+lang+'.csv'));
  }
  console.log('Historical trends: lazy 16-year series, gaps, retry, metrics, exact cause, export, year and territory changes, language and legacy passed.');
  // All-age standardized rates are independent of the current age profile.
  const std=await setup('pt','https://example.test/mortalidade/?ano=2025&uf=35&grupo=neonatal',{comparison:true,trend:true,standard:true});
  const st=std.controller.standard, sn=std.nodes, sq=()=>new URL(std.win.location.href).searchParams;
  assert.deepEqual(std.requests,['manifest.json','2025/35.json']);
  assert.equal((sn.stdWeights.innerHTML.match(/<tbody>[\s\S]*?<\/tbody>/)||[]).length,1);
  std.blocked.add('2025/3.json');await sn.stdToggle.events.click();
  assert.equal(sq().get('pad'),'1');assert.equal(st.rows().length,3);
  assert.equal(st.rows().find(r=>r.code==='3').status,'unavailable');assert.equal(sn.stdRetry.hidden,false);
  std.blocked.clear();await sn.stdRetry.events.click();
  assert(st.rows().every(r=>r.status==='verified'));assert.equal(st.rows().find(r=>r.code==='0').ratio,1);
  assert(sn.stdResult.innerHTML.includes('Todas as idades'));
  const original=st.rows()[0].rate,requests=std.requests.length;
  sn.territorialProfileSelect.value='90';sn.territorialProfileSelect.events.change();assert.equal(st.rows()[0].rate,original);assert.equal(std.requests.length,requests);
  sn.stdCause.value='A97';await sn.stdCause.events.change();assert.equal(sq().get('pad_cid'),'A97');
  assert(st.rows().every(r=>r.status==='verified'));assert.equal(std.requests.length,requests);
  assert(!std.requests.includes('poisson_counts.json'));
  sn.stdScope.value='all';await sn.stdScope.events.change();assert.equal(st.rows().length,29);
  assert.equal(st.rows().filter(r=>r.code.length===2).length,27);
  sn.stdExport.events.click();
  assert.equal(std.downloads.at(-1),'mortalidade_padronizada_2025_uf35_A97_geo_pt.csv');
  assert((await std.blobs.at(-1).text()).includes('BR2022_IBGE2024_19'));
  sn.stdStrataCSV.events.click();assert.equal(std.downloads.at(-1),'mortalidade_padronizada_estratos_2025_uf35_A97_geo_pt.csv');assert.equal((await std.blobs.at(-1).text()).split('\r\n').length,29*19+1);
  sn.stdWeightsCSV.events.click();assert.equal(std.downloads.at(-1),'mortalidade_padrao_BR2022_pt.csv');
  assert.equal((await std.blobs.at(-1).text()).split('\r\n').length,20);
  sn.stdView.value='series';std.blocked.add('2016/35.json');await sn.stdView.events.change();
  assert.equal(sq().get('pad_view'),'series');assert.equal(st.rows().length,16);
  assert.equal(st.rows().find(r=>r.year===2016).status,'unavailable');assert.equal(T.segments(st.rows(),'rate').length,13);
  assert(sn.stdResult.innerHTML.includes('IC95% (Fay–Feuer)'));assert(!sn.stdResult.innerHTML.includes('Garwood'));
  std.blocked.clear();await sn.stdRetry.events.click();assert(st.rows().every(r=>r.status==='verified'));
  await sn.stdResult.events.keydown({key:'Enter',preventDefault(){},target:{closest:()=>({dataset:{trendYear:'2022'}})}});
  await st.ready();assert.equal(sq().get('ano'),'2022');
  sn.stdView.value='geo';await sn.stdView.events.change();
  await sn.stdResult.events.click({target:{closest:()=>({dataset:{stdCode:'0'}})}});
  await st.ready();assert.equal(sq().get('uf'),'0');
  const br=st.rows().find(r=>r.code==='0');assert.equal(br.rate,br.crudeKnown);
  for(const id of ['langPt','langEn','langEs'])assert.equal(new URL(sn[id].href).searchParams.get('pad_cid'),'A97');
  await sn.stdToggle.events.click();assert.equal(sq().get('pad'),null);assert.equal(sn.stdResult.hidden,true);
  await sn.stdToggle.events.click();assert.equal(st.rows().length,33);
  await sn.territorialLegacy.events.click();assert.equal(sq().get('pad'),null);assert.equal(sn.stdHost.hidden,true);
  for(const lang of ['en','es']){
    const a=await setup(lang,'https://example.test/mortalidade/?ano=2025&uf=3&grupo=neonatal&pad=1&pad_cid=I21&pad_view=series',{comparison:true,trend:true,standard:true});
    await a.controller.standard.ready();assert.equal(a.controller.standard.rows().length,16);
    assert(a.nodes.stdStatus.textContent.includes(S.L[lang].ready));
    assert(a.nodes.stdResult.innerHTML.includes(S.L[lang].ci));assert(!a.nodes.stdResult.innerHTML.includes('Garwood'));
    a.nodes.stdExport.events.click();assert(a.downloads.at(-1).endsWith('_'+lang+'.csv'));
  }
  console.log('Standardized mortality: on-demand geographies and time series, all-age independence, exact method, missing data, weights, CSV, navigation and languages passed.');
  console.log('Integrated geographic comparison: on-demand loading, URL and language, 27 UFs, zero/missing, partial failure, CSV, retry and legacy passed.');
  console.log('Territorial selection: 33 codes, three languages, real data loader, URL, reports, CSV, print, retry, cancellation, invalid URL and legacy national view passed.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
