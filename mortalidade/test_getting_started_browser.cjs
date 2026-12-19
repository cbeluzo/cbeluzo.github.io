'use strict';
// Run from the repository with Playwright and Chromium available.
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),requests=[],mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';requests.push(p);const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error();res.setHeader('Content-Type',(mime[path.extname(full)]||'application/octet-stream')+'; charset=utf-8');res.end(await fs.readFile(full));}catch{res.statusCode=404;res.end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/mortalidade/';let browser;try{
 const opts={headless:true,args:['--no-sandbox']};if(process.env.CHROMIUM_PATH)opts.executablePath=process.env.CHROMIUM_PATH;browser=await chromium.launch(opts);
 const query='ano=2024&uf=35&grupo=neonatal&serie=1&pad=1';
 for(const width of [320,390,1280]){
  const p=await browser.newPage({viewport:{width,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  for(const l of ['','en/','es/']){
   requests.length=0;await p.goto(base+l+'guia.html?'+query+'#passo-1');await p.locator('#passo-1').waitFor();
   assert.equal(requests.filter(x=>x.includes('/dados/')).length,0);
   for(let i=2;i<=5;i++){
    await p.locator('[data-guide-step="'+i+'"]').press('Enter');await p.locator('#passo-'+i).waitFor();assert.equal(await p.locator('[aria-current="step"]').getAttribute('data-guide-step'),String(i));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width+' '+l+' step '+i);
    assert.equal(await p.evaluate(()=>document.activeElement.id),'om-step-heading-'+i);
   }
   await p.locator('[data-guide-done]').click();await p.locator('#omModuleNav').waitFor();assert.equal(new URL(p.url()).searchParams.get('grupo'),'neonatal');assert.equal(new URL(p.url()).searchParams.get('serie'),'1');
   await p.locator('#guideLink').click();await p.locator('#omGuideContext').waitFor();assert.equal(new URL(p.url()).searchParams.get('uf'),'35');
   await p.locator('[data-guide-step="3"]').click();await p.locator('[data-example="case"]').click();await p.waitForFunction(()=>/7[,.]52/.test(document.querySelector('#territorialNeo')?.textContent));assert.equal(new URL(p.url()).searchParams.get('ano'),'2024');
  }
  assert.deepEqual(errors,[]);await p.close();
 }
 const context=await browser.newContext({javaScriptEnabled:false});const p=await context.newPage();await p.goto(base+'guia.html');assert.equal(await p.locator('[data-guide-panel]:visible').count(),5);await context.close();
 console.log('Guide browser suite: three widths × three languages, keyboard, examples, context, no dataset load and static fallback.');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
