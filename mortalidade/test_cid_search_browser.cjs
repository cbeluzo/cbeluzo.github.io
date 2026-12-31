'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const S=require('./cid_search.js');
const root=__dirname,mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{
 const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(!f.startsWith(root+path.sep))throw Error('invalid path');
 const b=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(b);
}catch{res.writeHead(404);res.end();}});
(async()=>{
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const ctx=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true}),p=await ctx.newPage();p.setDefaultTimeout(30000);
  let dataFetches=0;p.on('request',r=>{if(r.url().includes('/dados/'))dataFetches++;});
  const cause=prefix=>p.locator('#'+prefix+'Cause'),options=prefix=>cause(prefix).locator('option').evaluateAll(xs=>xs.map(o=>o.value)),
   input=prefix=>p.locator('#'+prefix+'CauseSearch'),chapter=prefix=>p.locator('#'+prefix+'CauseChapter'),
   panel=prefix=>p.locator('#'+prefix+'CauseSearchPanel'),status=prefix=>p.locator('#'+prefix+'CauseSearchStatus'),
   clear=prefix=>p.locator('#'+prefix+'CauseSearchClear');
  async function ready(prefix){await p.locator('#'+prefix+'Result table').first().waitFor();assert(await p.locator('#'+prefix+'Retry').isHidden());}
  async function allReady(){await Promise.all([ready('cmp'),ready('trend'),ready('std'),p.locator('#mapResult svg').waitFor()]);}
  async function csv(prefix){const promise=p.waitForEvent('download');await p.locator('#'+prefix+'Export').click();return fs.readFile(await (await promise).path(),'utf8');}
  async function visibleText(prefix){return p.locator('#'+prefix+'Result').innerText();}
  for(const [lang,folder,word] of [['pt','','MIOCARDIO'],['en','en/','MIOCARDIO'],['es','es/','MIOCARDIO']]){
   await p.goto(base+folder+'index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=C18&cmp_map=1&serie=1&serie_cid=I21&pad=1&pad_cid=J18');
   await allReady();assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'60+');
   const originalURL=p.url(),before=await visibleText('cmp'),trendBefore=await visibleText('trend'),stdBefore=await visibleText('std'),requests=dataFetches;
   for(const prefix of ['cmp','trend','std']){
    assert.equal((await options(prefix)).length,511);
    assert.equal(await cause(prefix).locator('optgroup').filter({has: p.locator('option[value="SEM"]')}).count(),1);
    for(const code of ['A90','A91','B59','I84'])assert.equal(await cause(prefix).locator('option[value="'+code+'"]').textContent(),code);
    assert.equal(await chapter(prefix).locator('option').count(),19); // 17 chapters, residual, all
    assert.equal(await panel(prefix).getAttribute('open'),null);
    await panel(prefix).locator('summary').click();
    assert(await input(prefix).isVisible());
    for(const code of ['A90','A91','B59','I84']){
     await input(prefix).fill(code);assert((await options(prefix)).includes(code));
    }
    await input(prefix).fill('');
   }
   await input('cmp').fill(word);
   assert((await options('cmp')).includes('I21'));
   assert.equal(await cause('cmp').inputValue(),'C18');
   await chapter('cmp').selectOption('IX');
   assert((await options('cmp')).every(k=>k==='total'||k==='C18'||S.chapterOf(k)==='IX'));
   await input('cmp').fill('zzzzzz-no-category');
   assert.deepEqual(await options('cmp'),['total','C18']);
   assert.equal(await cause('cmp').inputValue(),'C18');
   assert.equal(await status('cmp').textContent(),S.L[lang].empty);
   assert.equal(p.url(),originalURL);assert.equal(await visibleText('cmp'),before);
   assert.equal(await visibleText('trend'),trendBefore);assert.equal(await visibleText('std'),stdBefore);
   assert.equal(dataFetches,requests,'searching must not fetch data');
   await clear('cmp').focus();await p.keyboard.press('Enter');
   assert.equal(await input('cmp').inputValue(),'');assert.equal(await chapter('cmp').inputValue(),'');
   assert.equal((await options('cmp')).length,511);assert.equal(await cause('cmp').inputValue(),'C18');
   for(const width of [320,390,1280]){
    await p.setViewportSize({width,height:900});
    for(const prefix of ['cmp','trend','std']){
     assert(await panel(prefix).evaluate(n=>n.scrollWidth<=n.clientWidth+1),prefix+' overflow '+width);
     assert(await input(prefix).evaluate(n=>n.getBoundingClientRect().width<=innerWidth),prefix+' input width '+width);
    }
   }
   await input('cmp').fill('i21');await chapter('cmp').selectOption('IX');
   await cause('cmp').selectOption('I21');await ready('cmp');await p.locator('#mapResult svg').waitFor();
   assert.equal(new URL(p.url()).searchParams.get('cmp_cid'),'I21');
   assert.equal(await cause('trend').inputValue(),'I21');assert.equal(await cause('std').inputValue(),'J18');
   assert.equal(await p.locator('#mapResult path[data-map-uf]').count(),27);
   await input('trend').fill('p36');await chapter('trend').selectOption('XVI');
   await cause('trend').selectOption('P36');await ready('trend');assert.equal(await p.locator('#trendResult tbody tr').count(),16);
   assert.equal(new URL(p.url()).searchParams.get('serie_cid'),'P36');
   await chapter('std').selectOption('residual');await input('std').fill('sem');
   assert.deepEqual(await options('std'),['total','J18','SEM']);await cause('std').selectOption('SEM');await ready('std');
   assert.equal(new URL(p.url()).searchParams.get('pad_cid'),'SEM');
   assert.equal(await cause('cmp').inputValue(),'I21');assert.equal(await cause('trend').inputValue(),'P36');
   const values={};for(const prefix of ['cmp','trend','std']) values[prefix]={text:await visibleText(prefix),csv:await csv(prefix)};
   const selectedURL=p.url();await p.reload();await allReady();
   // Canonical URL restores only actual cause; search is ephemeral. Numerical and export outputs identical.
   assert.equal(p.url(),selectedURL);
   for(const prefix of ['cmp','trend','std']){
    assert.equal((await options(prefix)).length,511);
    assert.equal(await input(prefix).inputValue(),'');
    assert.equal(await visibleText(prefix),values[prefix].text);assert.equal(await csv(prefix),values[prefix].csv);
   }
   const next=lang==='pt'?'langEn':lang==='en'?'langEs':'langPt';
   const link=p.locator('#'+next);
   await Promise.all([p.waitForURL(u=>u.pathname!==new URL(selectedURL).pathname),link.click()]);
   await allReady();const q=new URL(p.url()).searchParams;
   assert.equal(q.get('grupo'),'60+');assert.equal(q.get('cmp_cid'),'I21');assert.equal(q.get('serie_cid'),'P36');assert.equal(q.get('pad_cid'),'SEM');
   await p.emulateMedia({media:'print'});assert(await panel('cmp').isHidden());await p.emulateMedia({media:'screen'});
   await p.locator('#territorialLegacy').click();assert(await p.locator('#nationalMain').isVisible());assert(await panel('cmp').isHidden());
  }
  console.log('CID search browser: 3 languages, 320/390/1280, case/accent, chapter, residual, no result, keyboard clear, no data fetch while filtering, 27 UF map, 16 year series, independent causes, identical CSV/results after canonical reload, locale, print and legacy verified.');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});

