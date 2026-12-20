'use strict';
// Visual/functional regression on the same files deployed by GitHub Pages.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=__dirname,order=['home','report','method','guide','glossary','about','cite'],locales=[['','sobre.html','citar.html'],['en/','about.html','cite.html'],['es/','acerca.html','citar.html']];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep))throw Error();const body=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(body);}catch{res.writeHead(404);res.end();}});
(async()=>{
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const ctx=await browser.newContext({javaScriptEnabled:false}),page=await ctx.newPage();
 for(const [prefix,about,cite] of locales)for(const target of ['inicio.html','index.html','guia.html','explorar.html','glossario.html',about,cite]){
  await page.goto(base+prefix+target);
  assert.deepEqual(await page.locator('#projectNav a').evaluateAll(xs=>xs.map(x=>x.dataset.omNav)),order);
  assert.equal(await page.locator('#projectNav a[aria-current]').count(),1);
  for(const width of [1280,390,320]){
   await page.setViewportSize({width,height:900});
   assert(await page.locator('#omGlobalHeader').evaluate(h=>h.scrollWidth<=h.clientWidth),prefix+target+' header overflow '+width);
   assert(await page.locator('#projectNav a').first().isVisible());
  }
 }
 await ctx.close();const js=await browser.newContext(),p=await js.newPage();
 const q='ano=2024&uf=35&grupo=90%2B&cmp=1&serie=1';
 for(const [prefix,about,cite] of locales){
  await p.goto(base+prefix+about+'?'+q);
  for(const k of order){const href=await p.locator('#projectNav [data-om-nav="'+k+'"]').getAttribute('href');assert.equal(new URL(href,p.url()).searchParams.toString(),q);}
  await Promise.all([p.waitForURL(u=>u.pathname==='/'+prefix+cite),p.locator('#projectNav [data-om-nav="cite"]').click()]);
  assert.equal(new URL(p.url()).searchParams.toString(),q);
  await p.locator('#projectNav [data-om-nav="about"]').focus();
  await Promise.all([p.waitForURL(u=>u.pathname==='/'+prefix+about),p.keyboard.press('Enter')]);
  assert.equal(new URL(p.url()).searchParams.toString(),q);
 }
 console.log('OK: desktop/mobile headers, no-JS destinations, keyboard and contextual cross-page navigation.');
 }finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
