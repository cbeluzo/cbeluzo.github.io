'use strict';
// Run on a development machine with Playwright and Chromium (CHROMIUM_PATH optional).
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),requests=[],mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';requests.push(p);const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',(mime[path.extname(full)]||'application/octet-stream')+'; charset=utf-8');res.end(await fs.readFile(full));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/mortalidade/';let browser;try{
 const opts={headless:true,args:['--no-sandbox']};if(process.env.CHROMIUM_PATH)opts.executablePath=process.env.CHROMIUM_PATH;browser=await chromium.launch(opts);
 const prior='ano=2024&uf=35&grupo=neonatal&serie=1&pad=1';
 for(const width of [320,390,1280]){
  const p=await browser.newPage({viewport:{width,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const l of ['','en/','es/']){
   requests.length=0;await p.goto(base+l+'guia.html?'+prior+'#passo-2');
   await p.locator('[data-guide-explore]').click();await p.locator('#omExploreApp').waitFor();assert.equal(new URL(p.url()).search.slice(1),prior);
   assert(await p.locator('#omExploreNext1').isDisabled());
   let radio=p.locator('[name="om-objective"][value="infant"]');await radio.focus();await radio.press('Space');
   await p.locator('#omExploreNext1').press('Enter');await p.locator('[data-explore-panel="2"]').waitFor();
   assert.equal(await p.evaluate(()=>document.activeElement.id),'omExploreHeading2');
   assert.equal(await p.locator('#omExploreGroup').inputValue(),'neonatal');
   assert.equal(await p.locator('#omExploreGroup option:not([disabled])').count(),5);
   await p.locator('[data-explore-go="3"]').click();await p.locator('[data-explore-panel="3"]').waitFor();
   assert.equal(await p.locator('#omExploreOpen').getAttribute('href'),'index.html?ano=2024&uf=35&grupo=neonatal#territorialProfile');
   assert.equal(requests.filter(x=>x.includes('/dados/')).length,0);
   for(const step of [3,2,1]){assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+l+' step '+step);if(step>1)await p.locator('[data-explore-go="'+(step-1)+'"]:visible').click();}
   await p.locator('[value="comparison"]').check();await p.locator('#omExploreNext1').click();await p.locator('#omExploreCompare').selectOption('33');await p.locator('[data-explore-go="3"]').click();
   assert.equal(await p.locator('#omExploreOpen').getAttribute('href'),'index.html?ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_uf=33#comparisonHost');
   await p.locator('[data-explore-lang][lang="es"]').click();await p.locator('[data-explore-panel="3"]').waitFor();assert.equal(await p.locator('#omExploreCompare').inputValue(),'33');assert.equal(new URL(p.url()).search.slice(1),prior);
   await p.locator('[data-explore-guide]:visible').first().click();assert.equal(new URL(p.url()).search.slice(1),prior);
   await p.locator('[data-guide-explore]').click();await p.locator('[value="infant"]').check();await p.locator('#omExploreNext1').click();await p.locator('[data-explore-go="3"]').click();await p.locator('#omExploreOpen').click();
   await p.waitForFunction(()=>/7[,.]52/.test(document.querySelector('#territorialNeo')?.textContent));assert.equal(new URL(p.url()).searchParams.get('grupo'),'neonatal');
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 const nojs=await browser.newContext({javaScriptEnabled:false});const p=await nojs.newPage();await p.goto(base+'explorar.html');assert(await p.locator('#omExploreFallback').isVisible());assert(!(await p.locator('#omExploreApp').isVisible()));await nojs.close();
 console.log('Guided exploration browser suite passed: 3 languages × 3 widths, navigation, real report, keyboard, locale, no data fetch, static fallback.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
