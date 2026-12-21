'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const S=require('./territorial_sex.js'),root=__dirname,mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(await fs.readFile(f));}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});const p=await browser.newPage({acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 for(const [lang,dir,width] of [['pt','',1280],['en','en/',390],['es','es/',320]]){
  await p.setViewportSize({width,height:900});await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=60%2B&edicao=sexo-r2&sexo=male&cmp=1&cmp_map=1&serie=1&pad=1');
  await p.locator('#territorialProfile').waitFor({state:'visible',timeout:60000});
  assert.match(await p.locator('#territorialProfile').innerText(),new RegExp(S.L[lang].male));assert.equal(await p.locator('#sexSelect').inputValue(),'male');
  for(const id of ['cmpResult','trendResult','stdResult'])await p.locator('#'+id).waitFor({state:'visible',timeout:120000});
  assert.match(await p.locator('#cmpResult').innerText(),new RegExp(S.L[lang].male));assert.match(await p.locator('#trendResult').innerText(),new RegExp(S.L[lang].male));assert.match(await p.locator('#stdResult').innerText(),new RegExp(S.L[lang].male));
  await p.locator('#omContextBar summary').click();await p.locator('#sexSelect').selectOption('female');
  await p.waitForFunction(()=>document.querySelector('#territorialProfile')?.textContent.includes(window.MortalidadeSex.L[document.documentElement.lang.split('-')[0]].female));
  assert.equal(new URL(p.url()).searchParams.get('sexo'),'female');
  assert.equal(new URL(await p.locator('#langPt').getAttribute('href'),p.url()).searchParams.get('sexo'),'female');
  const promise=p.waitForEvent('download');await p.locator('#territorialSelectedCSV').click();const download=await promise;assert(download.suggestedFilename().includes('female'));
  await p.locator('#omCustomOpen').click();await p.locator('#omCustomPreview').click();await p.locator('#omCustomOutput').waitFor({state:'visible'});assert.match(await p.locator('#omCustomOutput').innerText(),new RegExp(S.MANIFEST));
  await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=all&edicao=sexo-r2&sexo=all');await p.locator('#territorialProfile').waitFor({state:'visible'});assert.match(await p.locator('#territorialProfile').innerText(),new RegExp(S.L[lang].revised));
  await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=all&sexo=bad');await p.locator('#territorialStatus[role=alert]').waitFor();assert(await p.locator('#territorialReport').isHidden());
 }
 assert.deepEqual(errors,[]);console.log('PT/EN/ES: candidate loaded, comparators, historical series, standardization, sex switch, URLs, CSV and custom print preview; malformed selection rejected.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
