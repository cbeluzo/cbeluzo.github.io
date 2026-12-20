'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const S=require('./query_share.js'),N=require('./project_navigation.js'),C=require('./citation.js'),M=require('./citation_metadata.js');
const root=__dirname,mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(await fs.readFile(f));}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
const profiles=p=>p.locator('#territorialProfile'),dialog=p=>p.locator('#omShareDialog'),url=p=>p.locator('#omShareURL');
async function open(p,key){
 const btn=p.locator('#omShare_'+key);await btn.click();await dialog(p).waitFor({state:'visible'});
 const link=await url(p).inputValue();assert(link);assert.equal(S.checkIncoming(new URL(link).search),'matched');
 assert.equal(await p.locator('#omShareMetadata dd').count(),new URL(link).searchParams.get('grupo')==='60+'?5:3);
 return link;
}
async function close(p,key){
 await p.locator('#omShareClose').click();await dialog(p).waitFor({state:'hidden'});
 assert.equal(await p.locator('#omShare_'+key).evaluate(x=>x===document.activeElement),true);
}
async function ready(p){await p.locator('#territorialReport').waitFor({state:'visible',timeout:30000});await profiles(p).waitFor({state:'visible'});}
async function report(p){return p.locator('#territorialProfile').innerText();}
(async()=>{
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
  const ctx=await browser.newContext({viewport:{width:1280,height:900},permissions:['clipboard-read','clipboard-write']});
  const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  for(const [lang,prefix,width] of [['pt','',1280],['en','en/',390],['es','es/',320]]){
   await p.setViewportSize({width,height:900});await p.goto(base+prefix+'index.html?ano=2024&uf=35&grupo=60%2B&v=tracking#territorialProfile');await ready(p);
   assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'60+');
   const before=await report(p),link=await open(p,'report');
   assert.equal(new URL(link).hash,'#territorialProfile');assert.equal(new URL(link).searchParams.get('grupo'),'60+');assert(!new URL(link).searchParams.has('v'));
   assert.equal(await p.locator('#omShareSummary').innerText(),C.describe(C.normalizeSelection(new URL(link).search),lang));
   assert(await dialog(p).evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().width<=innerWidth));
   assert.equal(await p.locator('#omShareProvenance').evaluate(e=>e.open),false);
   assert.equal(await p.locator('#omShareCopy').evaluate(e=>e===document.activeElement),true);
   assert.equal(await p.locator('#omShareArchive').getAttribute('href'),S.makeLink({href:link,params:new URL(link).search,lang}).record.archivedDataURL);
   if(process.env.SHARE_SCREENSHOTS)await p.screenshot({path:process.env.SHARE_SCREENSHOTS+'/share-'+lang+'-'+width+'.png'});
   await p.locator('#omShareProvenance summary').click();assert(await p.locator('#omShareMetadata').isVisible());
   assert(await dialog(p).evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(process.env.SHARE_SCREENSHOTS&&lang==='pt')await p.screenshot({path:process.env.SHARE_SCREENSHOTS+'/share-pt-provenance.png'});
   await p.locator('#omShareProvenance summary').click();
   if(lang==='pt'){
    await p.locator('#omShareCopy').click();
    await p.waitForFunction(t=>document.querySelector('#omShareFeedback').textContent===t,S.L.pt.copied);
    assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),link);
   }
   await close(p,'report');await p.goto(link);await ready(p);assert.equal(await report(p),before);
   assert.equal(await p.locator('#omShareNotice').innerText(),S.L[lang].matched);
   assert.equal(new URL(p.url()).hash,'#territorialProfile');assert(!new URL(p.url()).searchParams.has('share_edition'));
   // Share the actual legacy profile, even if the address bar has a stale group.
   await p.goto(base+prefix+'index.html?ano=2024&grupo=0#perfis');
   await p.locator('#profileSelect').selectOption('neonatal');const legacy=await open(p,'legacy');
   assert.equal(new URL(legacy).searchParams.get('grupo'),'neonatal');assert(!new URL(legacy).searchParams.has('uf'));assert.equal(new URL(legacy).searchParams.get('share_edition'),'2.5');
   await close(p,'legacy');await p.goto(legacy);assert.equal(await p.locator('#profileSelect').inputValue(),'neonatal');
  }
  await p.setViewportSize({width:1280,height:900});
  const q='ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_uf=33&cmp_cid=I21&cmp_map=1&cmp_metric=count&serie=1&serie_cid=C18&serie_ind=share&pad=1&pad_cid=J18&pad_view=series';
  await p.goto(base+'index.html?'+q+'#mapHost');await ready(p);
  await p.locator('#cmpResult').waitFor({state:'visible',timeout:60000});
  await p.locator('#mapResult svg').waitFor({state:'visible',timeout:60000});
  await p.locator('#trendResult').waitFor({state:'visible',timeout:60000});
  await p.locator('#stdResult').waitFor({state:'visible',timeout:60000});
  assert.equal(await p.locator('#mapResult path[data-map-uf]').count(),27);
  const prior=await Promise.all(['cmpResult','mapResult','trendResult','stdResult'].map(id=>p.locator('#'+id).innerText()));
  assert.equal(await p.locator('#cmpCause').inputValue(),'I21');assert.equal(await p.locator('#mapMetric').inputValue(),'count');assert.equal(await p.locator('#trendCause').inputValue(),'C18');assert.equal(await p.locator('#trendMetric').inputValue(),'share');assert.equal(await p.locator('#stdCause').inputValue(),'J18');assert.equal(await p.locator('#stdView').inputValue(),'series');
  for(const [key,anchor] of [['comparison','comparisonHost'],['map','mapHost'],['series','trendHost'],['standard','stdHost']]){
   const l=await open(p,key);assert.equal(new URL(l).hash,'#'+anchor);assert.equal(N.context(new URL(l).search).toString(),q);await close(p,key);
  }
  const all=await open(p,'map');await p.keyboard.press('Escape');await dialog(p).waitFor({state:'hidden'});await p.goto(all);await ready(p);
  for(const id of ['cmpResult','mapResult','trendResult','stdResult'])await p.locator('#'+id).waitFor({state:'visible',timeout:60000});
  assert.deepEqual(await Promise.all(['cmpResult','mapResult','trendResult','stdResult'].map(id=>p.locator('#'+id).innerText())),prior);
  // Deliberate edition mismatch cannot be described as a reproduced edition.
  const altered=new URL(all);altered.searchParams.set('share_manifest','0'.repeat(64));await p.goto(altered.href);await ready(p);
  assert.equal(await p.locator('#omShareNotice').getAttribute('role'),'alert');assert.equal(await p.locator('#omShareNotice').innerText(),S.L.pt.mismatch);
  await p.locator('#omShare_report').click();await dialog(p).waitFor({state:'visible'});await p.emulateMedia({media:'print'});assert(await dialog(p).isHidden());await p.emulateMedia({media:'screen'});await close(p,'report');
  assert.deepEqual(errors,[]);
  await ctx.close();
  const fallback=await browser.newContext({viewport:{width:390,height:844}});
  await fallback.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied');}}});});
  const f=await fallback.newPage();await f.goto(base+'index.html?ano=2024&uf=35&grupo=60%2B');await ready(f);await open(f,'report');await f.locator('#omShareCopy').click();
  await f.waitForFunction(t=>document.querySelector('#omShareFeedback').textContent===t,S.L.pt.manual);
  assert(await url(f).evaluate(e=>e===document.activeElement&&e.selectionStart===0&&e.selectionEnd===e.value.length));await fallback.close();
  console.log('OK: PT/EN/ES 1280/390/320, legacy + 60+, actual clipboard/fallback, independent module anchors, exact restored results, mismatch warning, keyboard, print.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
