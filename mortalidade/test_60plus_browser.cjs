'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const R=require('./territorial_report.js'),L=require('./territorial_loader.js'),M=require('./citation_metadata.js');
const root=__dirname,mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+url.pathname);
 if(!f.startsWith(root+path.sep))throw Error('invalid path');
 const b=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(b);
}catch{res.writeHead(404);res.end();}});
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const ctx=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true}),p=await ctx.newPage();
  p.setDefaultTimeout(30000);
  const formats={pt:'261.810',en:'261,810',es:'261.810'};
  for(const [lang,prefix,cite] of [['pt','','citar.html'],['en','en/','cite.html'],['es','es/','citar.html']]){
   const q='ano=2024&uf=35&grupo=60%2B';
   await p.goto(base+prefix+'index.html?'+q);
   await p.locator('#territorialProfile article').waitFor();
   assert(await p.locator('script[src*="journey_entry.js?v=20261220-custom-report-r1"]').count()===1);
   assert(await p.locator('script[src*="territorial_filter.js?v=20261220-custom-report-r1"]').count()===1);
   assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'60+');
   assert.equal(await p.locator('#territorialProfileSelect option').count(),29);
   assert.equal(await p.locator('#territorialProfile h3').textContent(),R.title('60+',lang));
   assert((await p.locator('#territorialProfile').textContent()).includes(formats[lang]));
   assert((await p.locator('#territorialProfile').textContent()).includes(L.SUPPLEMENT.version));
   assert((await p.locator('#territorialProfile').textContent()).includes(R.locale(lang).t('warn60')));
   assert.equal(new URL(p.url()).searchParams.get('grupo'),'60+');
   for(const width of [390,320,1280]){
    await p.setViewportSize({width,height:900});
    assert(await p.locator('#omGlobalHeader').evaluate(h=>h.scrollWidth<=h.clientWidth));
    assert(await p.locator('#territorialProfile article').isVisible());
   }
   const dl=p.waitForEvent('download');await p.locator('#territorialSelectedCSV').click();const download=await dl;
   const csv=await fs.readFile(await download.path(),'utf8');assert(csv.includes(M.supplement.territorial['2024']['35']));assert(csv.includes('"supplementary"'));
   await p.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
   assert.equal(await p.locator('#territorialPrint .tr-print-page').count(),29);
   assert((await p.locator('#territorialPrint .tr-print-page').last().textContent()).includes(R.title('60+',lang)));
   if(lang==='pt'){const pdf=await p.pdf({format:'A4',printBackground:true});assert(pdf.subarray(0,4).toString()==='%PDF');assert(pdf.length>10000);}
   await p.locator('#projectNav [data-om-nav="cite"]').click();
   await p.locator('#citeHash').waitFor();
   assert.equal(await p.locator('#citeHash').textContent(),M.supplement.territorial['2024']['35']);
   assert((await p.locator('#citeEdition').textContent()).includes(L.SUPPLEMENT.version));
   assert.equal(new URL(p.url()).searchParams.get('grupo'),'60+');
   await p.goto(base+prefix+'explorar.html?'+q);
   await p.locator('#omExploreApp').waitFor();
   assert.equal(await p.locator('#omExploreGroup option[value="60+"]').count(),1);
  }
  await p.goto(base+'index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=C18&cmp_map=1&serie=1&serie_cid=C18&pad=1');
  await p.locator('#cmpResult table').waitFor();
  await p.locator('#mapResult svg').waitFor();
  await p.locator('#trendResult table').waitFor();
  await p.locator('#stdResult table').first().waitFor();
  assert(await p.locator('#cmpRetry').isHidden());
  assert(await p.locator('#trendRetry').isHidden());
  assert.equal(await p.locator('#mapResult path[data-map-uf]').count(),27);
  assert.equal(await p.locator('#trendResult tbody tr').count(),16);
  assert((await p.locator('#cmpResult').innerText()).includes('3.919'));
  assert((await p.locator('#trendResult').innerText()).includes('3.919'));
  const cmpdl=p.waitForEvent('download');await p.locator('#cmpExport').click();const cmp=await fs.readFile(await (await cmpdl).path(),'utf8');assert(cmp.includes(L.SUPPLEMENT.lookupSHA));
  const stdBefore=await p.locator('#stdResult').textContent();
  if((await p.locator('#omContextBar').getAttribute('open'))===null)await p.locator('#omContextBar summary').click();
  await p.locator('#territorialProfileSelect').selectOption('90+');
  await p.locator('#cmpResult table').waitFor();
  assert.equal(await p.locator('#stdResult').textContent(),stdBefore);
  await p.locator('#territorialProfileSelect').selectOption('60+');
  await p.locator('#cmpResult table').waitFor();
  await p.locator('#territorialLegacy').click();assert(await p.locator('#nationalMain').isVisible());
  assert.notEqual(new URL(p.url()).searchParams.get('grupo'),'60+');
  // Failure is explicit: a base-only query still renders; selected 60+ never switches to another group.
  await p.route('**/60plus_r1/2024/35.json',r=>r.abort());
  await p.goto(base+'index.html?ano=2024&uf=35&grupo=neonatal');
  await p.locator('#territorialProfile article').waitFor();assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'neonatal');
  assert(await p.locator('#territorialRetry').isVisible());assert.equal(await p.locator('#territorialProfileSelect option').count(),28);
  await p.goto(base+'index.html?ano=2024&uf=35&grupo=60%2B');
  await p.locator('#territorialRetry').waitFor();assert(await p.locator('#territorialReport').isHidden());assert.equal(new URL(p.url()).searchParams.get('grupo'),'60+');
  console.log('60+ browser: three languages, mobile/desktop, 29 profiles, CSV and print, citation, guided exploration, comparison, 27-UF map, 16-year series, standardization invariant, legacy and degraded loading passed.');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
