'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const S=require('./territorial_sex.js'),X=require('./sex_citation_catalog.js'),Q=require('./query_share.js'),root=__dirname,mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const f=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(root+path.sep))throw Error();res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(await fs.readFile(f));}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});const p=await browser.newPage({acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 for(const [lang,dir,width] of [['pt','',1280],['en','en/',390],['es','es/',320]]){
  await p.setViewportSize({width,height:900});await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=60%2B&edicao=sexo-r2&sexo=male&cmp=1&cmp_map=1&serie=1&pad=1');
  await p.locator('#territorialProfile').waitFor({state:'visible',timeout:60000});
  assert.match(await p.locator('#territorialProfile').innerText(),new RegExp(S.L[lang].male));assert.equal(await p.locator('#sexSelect').inputValue(),'male');
  for(const id of ['cmpResult','mapResult','trendResult','stdResult'])await p.locator('#'+id).waitFor({state:'visible',timeout:120000});
  assert.match(await p.locator('#mapResult').innerText(),new RegExp(S.L[lang].male));assert.match(await p.locator('#cmpResult').innerText(),new RegExp(S.L[lang].male));assert.match(await p.locator('#trendResult').innerText(),new RegExp(S.L[lang].male));assert.match(await p.locator('#stdResult').innerText(),new RegExp(S.L[lang].male));
  await p.locator('#omContextBar summary').click();await p.locator('#sexSelect').selectOption('female');
  await p.waitForFunction(()=>document.querySelector('#territorialProfile')?.textContent.includes(window.MortalidadeSex.L[document.documentElement.lang.split('-')[0]].female));
  assert.equal(new URL(p.url()).searchParams.get('sexo'),'female');
  assert.equal(new URL(await p.locator('#langPt').getAttribute('href'),p.url()).searchParams.get('sexo'),'female');
  const promise=p.waitForEvent('download');await p.locator('#territorialSelectedCSV').click();const download=await promise;assert(download.suggestedFilename().includes('female'));
  for(const id of ['cmpResult','mapResult','trendResult','stdResult'])await p.locator('#'+id).waitFor({state:'visible',timeout:120000});
  await p.locator('#omShare_report').click();await p.locator('#omShareDialog').waitFor({state:'visible'});
  const shared=await p.locator('#omShareURL').inputValue();assert.equal(Q.checkIncoming(new URL(shared).search),'matched');assert.equal(new URL(shared).searchParams.get('sexo'),'female');
  assert.equal(await p.locator('#omShareArchive').getAttribute('href'), 'https://github.com/cbeluzo/cbeluzo.github.io/tree/'+X.archive+'/mortalidade/dados/territorial/sex_candidate_r2');
  const citation=await p.locator('#omShareCitation').getAttribute('href');await p.locator('#omShareClose').click();
  await p.locator('#omCustomOpen').click();await p.locator('#omCustomProfiles input[value="neonatal"]').check();
  for(const k of ['comparison','map','trend','chart','standard'])await p.locator('#omCustomModules input[value="'+k+'"]').check();
  await p.locator('#omCustomPreview').click();await p.locator('#omCustomOutput').waitFor({state:'visible'});
  const output=p.locator('#omCustomOutput');assert.match(await output.innerText(),new RegExp(S.MANIFEST));assert.match(await output.innerText(),new RegExp(X.archive));assert.match(await output.innerText(),/sexo=female/);for(const head of await output.locator('.tr-profile-head').allTextContents()){assert(head.includes('sexo-r2'));assert(!head.includes({pt:'Base territorial v1',en:'Territorial data v1',es:'Base territorial v1'}[lang]));}
  if(process.env.CANDIDATE_PDF_DIR){await fs.mkdir(process.env.CANDIDATE_PDF_DIR,{recursive:true});await p.emulateMedia({media:'print'});await p.pdf({path:path.join(process.env.CANDIDATE_PDF_DIR,'sexo-r2-'+lang+'.pdf'),format:'A4',printBackground:true,preferCSSPageSize:true});await p.emulateMedia({media:'screen'});}
  await p.goto(citation);await p.locator('#citationResults').waitFor({state:'visible'});assert.match(await p.locator('#citeEdition').innerText(),/sexo-r2/);assert.match(await p.locator('#citeExperimentalProvenance').innerText(),new RegExp(X.archive));assert.match(await p.locator('#citeContext').innerText(),new RegExp(S.L[lang].female));
  const bibPromise=p.waitForEvent('download');await p.locator('[data-export="bib"]').click();const bib=await bibPromise;assert(bib.suggestedFilename().includes('female'));
  await p.goto(shared);await p.locator('#territorialProfile').waitFor({state:'visible'});assert.equal(await p.locator('#sexSelect').inputValue(),'female');assert.equal(await p.locator('#omShareNotice').getAttribute('role'),'status');
  const changed=new URL(shared);changed.searchParams.set('sexo','male');await p.goto(changed.href);await p.locator('#omShareNotice[role="alert"]').waitFor();
  await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=all&edicao=sexo-r2&sexo=all');await p.locator('#territorialProfile').waitFor({state:'visible'});assert((await p.locator('#territorialProfile').innerText()).includes(S.L[lang].revised));
  await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=all');await p.locator('#territorialProfile').waitFor({state:'visible'});assert(!(await p.locator('#territorialProfile').innerText()).includes('sexo-r2'));assert.equal(await p.locator('#sexSelect').inputValue(),'all');
  await p.goto(base+dir+'index.html?ano=2025&uf=0&grupo=all&sexo=bad');await p.locator('#territorialStatus[role=alert]').waitFor();assert(await p.locator('#territorialReport').isHidden());
 }
 assert.deepEqual(errors,[]);console.log('PT/EN/ES: candidate loaded, comparators, historical series, standardization, sex switch, URLs, CSV, map, complete custom PDF, archived citations and shared links, altered links and malformed selection rejected.');
 }finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
