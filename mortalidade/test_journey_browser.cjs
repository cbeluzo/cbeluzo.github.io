'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),requests=[];
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';requests.push(p);const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',(mime[path.extname(full)]||'application/octet-stream')+'; charset=utf-8');res.end(await fs.readFile(full));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/mortalidade/';let browser;try{
 const opts={headless:true,args:['--no-sandbox']};if(process.env.CHROMIUM_PATH)opts.executablePath=process.env.CHROMIUM_PATH;
 browser=await chromium.launch(opts);
 for(const viewport of [{width:1280,height:800},{width:390,height:844},{width:320,height:650}]){
  const p=await browser.newPage({viewport});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const l of ['','en/','es/']){
   requests.length=0;await p.goto(base+l);await p.waitForURL('**/inicio.html');await p.locator('[data-task="causes"]').waitFor();
   assert.equal(requests.filter(x=>x.includes('/dados/')).length,0,'hub loaded data');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'hub horizontal overflow');
   assert(await p.locator('[data-task="infant"]').isVisible());
   await p.locator('[data-task="infant"]').click();await p.locator('#omModuleNav').waitFor();
   assert.equal(new URL(p.url()).searchParams.get('grupo'),'infantil');assert.equal(new URL(p.url()).searchParams.get('uf'),'0');
   await p.locator('#yearSelect').selectOption('2024');await p.locator('#geoSelect').selectOption('35');
   await p.waitForFunction(()=>document.querySelector('#territorialTitle')?.textContent.includes('2024')&&document.querySelector('#territorialTitle')?.textContent.includes('São Paulo'));
   // Wait for the new shard's data, not only the title, before modifying the profile.
   await p.waitForFunction(()=>/7[,.]52/.test(document.querySelector('#territorialNeo').textContent));
   await p.locator('#territorialProfileSelect').selectOption('neonatal');
   await p.waitForFunction(()=>new URL(location.href).searchParams.get('grupo')==='neonatal');
   await p.locator('#omModuleNav [data-module="series"]').click();assert.equal(new URL(p.url()).searchParams.get('serie'),'1');
   await p.locator('#omModuleNav [data-module="standard"]').click();assert.equal(new URL(p.url()).searchParams.get('pad'),'1');
   await p.locator('.om-journey-home').click();await p.locator('#omResume').waitFor();const resume=new URL(await p.locator('#omResumeLink').getAttribute('href'),p.url());assert.equal(resume.searchParams.get('ano'),'2024');assert.equal(resume.searchParams.get('uf'),'35');assert.equal(resume.searchParams.get('grupo'),'neonatal');assert.equal(resume.searchParams.get('serie'),'1');
   await p.locator('#omResumeLink').click();await p.locator('#omModuleNav').waitFor();assert.equal(new URL(p.url()).searchParams.get('uf'),'35');
   await p.goto(base+l+'?ano=2024&grupo=neonatal');await p.locator('#nationalMain').waitFor();assert.equal(new URL(p.url()).searchParams.has('uf'),false);assert(await p.locator('#territorialMain').isHidden());
   await p.goto(base+l+'#infantil');await p.locator('#nationalMain').waitFor();assert.equal(new URL(p.url()).hash,'#infantil');
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 console.log('Browser journey: 3 sizes × 3 languages, entry/no data, routing, real profile, contextual module links, return, legacy and anchors passed.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
