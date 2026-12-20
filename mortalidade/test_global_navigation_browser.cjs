'use strict';
// Browser contract across all generated routes, native/no-JS disclosure and live context.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright'),N=require('./project_navigation.js');
const root=__dirname,order=['home','report','comparison','map','series','standard','explore','method','guide','glossary','about','cite'],featured=['report','explore','guide'],locales=[['','sobre.html','citar.html'],['en/','about.html','cite.html'],['es/','acerca.html','citar.html']];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep))throw Error();const body=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(body);}catch{res.writeHead(404);res.end();}});
const nav=p=>p.locator('#projectNav'),toggle=p=>p.locator('#omNavToggle'),open=p=>p.locator('#omNavDisclosure').evaluate(el=>el.open);
async function layout(p,width,name){
 assert(await p.locator('#omGlobalHeader').evaluate(h=>h.scrollWidth<=h.clientWidth+1),name+' header overflow '+width);
 assert(await p.locator('#omHighlights').evaluate(h=>h.scrollWidth<=h.clientWidth+1),name+' highlights overflow '+width);
 if(name.endsWith('inicio.html'))assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' page overflow '+width);
 if(await open(p)){
  assert(await nav(p).isVisible(),name+' sidebar invisible');
  const r=await nav(p).boundingBox();assert(r.x>=0&&r.x+r.width<=width+1,name+' sidebar off screen');
  const box=await p.locator('#omGlobalHeader').boundingBox();
  if(width>=1280)assert(box.x>=r.x+r.width-1,name+' sidebar overlays content');
 }
}
(async()=>{
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const ctx=await browser.newContext({javaScriptEnabled:false}),page=await ctx.newPage();
 for(const [prefix,about,cite] of locales)for(const target of ['inicio.html','index.html','guia.html','explorar.html','glossario.html',about,cite]){
  await page.goto(base+prefix+target);
  assert.deepEqual(await page.locator('#projectNav a').evaluateAll(xs=>xs.map(x=>x.dataset.omNav)),order);
  assert.deepEqual(await page.locator('#omHighlights a').evaluateAll(xs=>xs.map(x=>x.dataset.omNav)),featured);
  assert.equal(await page.locator('#projectNav a[aria-current]').count(),1);
  assert.equal(await open(page),false,'native menu must begin collapsed');
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:900});
   assert(await nav(page).isHidden());await layout(page,width,prefix+target);
   await toggle(page).click();assert(await open(page));await layout(page,width,prefix+target);
   await toggle(page).click();assert.equal(await open(page),false);
  }
 }
 await ctx.close();const js=await browser.newContext({viewport:{width:1280,height:900}}),p=await js.newPage();
 if(process.env.SIDEBAR_SCREENSHOTS){
  await p.goto(base+'inicio.html');await p.screenshot({path:process.env.SIDEBAR_SCREENSHOTS+'/home-desktop.png'});
  await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>!document.querySelector('#omNavDisclosure').open);
  await p.screenshot({path:process.env.SIDEBAR_SCREENSHOTS+'/home-mobile.png'});
  await toggle(p).click();await p.screenshot({path:process.env.SIDEBAR_SCREENSHOTS+'/home-mobile-menu.png'});
  await p.setViewportSize({width:1280,height:900});
 }
 const q='ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21&serie=1&serie_cid=C18&pad=1&pad_cid=J18';
 for(const [prefix,about,cite] of locales){
  await p.goto(base+prefix+about+'?'+q);
  assert(await open(p));await layout(p,1280,prefix+about);
  for(const k of order){
   const a=p.locator('#projectNav [data-om-nav="'+k+'"]');
   const href=await a.getAttribute('href'),target=await a.getAttribute('data-om-target');
   assert.equal(href,N.globalHref(k,target,q));
  }
  for(const k of featured){
   assert.equal(await p.locator('#omHighlights [data-om-nav="'+k+'"]').getAttribute('href'),await p.locator('#projectNav [data-om-nav="'+k+'"]').getAttribute('href'));
  }
  const x=await p.locator('#omGlobalHeader').boundingBox();
  await p.locator('#omNavClose').click();assert.equal(await open(p),false);assert(await nav(p).isHidden());assert.equal(await toggle(p).evaluate(el=>el===document.activeElement),true);
  const wide=await p.locator('#omGlobalHeader').boundingBox();assert(wide.width>x.width+200);
  await toggle(p).focus();await p.keyboard.press('Enter');assert(await open(p));
  await p.locator('#projectNav [data-om-nav="cite"]').focus();await p.keyboard.press('Escape');assert.equal(await open(p),false);
  assert.equal(await toggle(p).evaluate(el=>el===document.activeElement),true);
  for(const width of [390,320]){
   await p.setViewportSize({width,height:900});await p.waitForFunction(()=>!document.querySelector('#omNavDisclosure').open);
   await toggle(p).click();assert(await open(p));await layout(p,width,prefix+about);
   await p.locator('#omNavClose').click();assert.equal(await open(p),false);
  }
  // Mobile cross-page navigation, then desktop keyboard navigation.
  await toggle(p).click();
  await Promise.all([p.waitForURL(u=>u.pathname==='/'+prefix+cite),p.locator('#projectNav [data-om-nav="cite"]').click()]);
  assert.equal(new URL(p.url()).searchParams.toString(),q);assert.equal(await open(p),false);
  await p.setViewportSize({width:1280,height:900});await p.waitForFunction(()=>document.querySelector('#omNavDisclosure').open);
  await p.locator('#projectNav [data-om-nav="about"]').focus();
  await Promise.all([p.waitForURL(u=>u.pathname==='/'+prefix+about),p.keyboard.press('Enter')]);
  assert.equal(new URL(p.url()).searchParams.toString(),q);
  await p.emulateMedia({media:'print'});assert(await p.locator('#omGlobalHeader').isHidden());await p.emulateMedia({media:'screen'});
  if(process.env.SIDEBAR_SCREENSHOTS)await p.screenshot({path:process.env.SIDEBAR_SCREENSHOTS+'/'+(prefix||'pt').replace('/','')+'-desktop.png'});
 }
 if(process.env.SIDEBAR_FULL==='1'){
  // Real report, preserving independent module causes and opening targeted sections.
  for(const [prefix,about] of locales){
   await p.goto(base+prefix+about+'?'+q);
   await p.locator('#projectNav [data-om-nav="map"]').click();
   await p.locator('#mapResult svg').waitFor();await p.locator('#cmpResult table').waitFor();
   assert.equal(new URL(p.url()).hash,'#mapHost');assert.equal(await p.locator('#cmpCause').inputValue(),'I21');
   assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'60+');
   assert.equal(await p.locator('#mapResult path[data-map-uf]').count(),27);
   if(process.env.SIDEBAR_SCREENSHOTS&&!prefix){
    await p.locator('#omGlobalHeader').scrollIntoViewIfNeeded();
    await p.screenshot({path:process.env.SIDEBAR_SCREENSHOTS+'/report-desktop.png'});
   }
   await p.locator('#projectNav [data-om-nav="series"]').click();
   await p.locator('#trendResult table').waitFor();assert.equal(await p.locator('#trendCause').inputValue(),'C18');
   await p.locator('#projectNav [data-om-nav="standard"]').click();
   await p.locator('#stdResult table').waitFor();assert.equal(await p.locator('#stdCause').inputValue(),'J18');
  }
 }
 console.log('Sidebar: 21 pages, 12 links, 3 highlights, 320/390/1280px, native no-JS, responsive dock/collapse, keyboard, focus, context, print and cross-page navigation passed.'+(process.env.SIDEBAR_FULL==='1'?' Real map/series/standardization passed.':''));
 }finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
