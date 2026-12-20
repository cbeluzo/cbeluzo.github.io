'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const C=require('./custom_report.js');
const root=__dirname,mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep))throw Error();const data=await fs.readFile(f);res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(data);}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
const output='#omCustomOutput',pcheck=id=>'#omCustomProfiles input[value="'+id+'"]',mcheck=id=>'#omCustomModules input[value="'+id+'"]';
async function ready(p){await p.locator('#territorialReport').waitFor({state:'visible',timeout:60000});await p.locator('#territorialProfile').waitFor({state:'visible'});}
async function open(p){await p.locator('#omCustomOpen').click();await p.locator('#omCustomDialog').waitFor({state:'visible'});}
async function preview(p){await p.locator('#omCustomPreview').click();await p.locator(output).waitFor({state:'visible'});}
(async()=>{
 let browser;try{
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
  const p=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});const errors=[];p.on('pageerror',e=>errors.push(String(e)));
  for(const [lang,prefix,width] of [['pt','',1280],['en','en/',390],['es','es/',320]]){
   await p.setViewportSize({width,height:900});await p.goto(base+prefix+'index.html?ano=2024&uf=35&grupo=60%2B');await ready(p);
   const original=await p.locator('#territorialProfile').innerHTML(),before=p.url();
   await open(p);assert.equal(await p.locator('#omCustomTitle').innerText(),C.L[lang].title);
   assert(await p.locator(pcheck('60+')).isChecked());assert(await p.locator(mcheck('map')).isDisabled());
   assert(await p.locator('#omCustomDialog').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().width<=innerWidth));
   assert.equal(await p.locator('#omCustomDialog').evaluate(e=>e.scrollTop),0);
   assert(await p.locator(pcheck('60+')).evaluate(e=>{const a=e.getBoundingClientRect(),b=document.querySelector('#omCustomDialog').getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom;}));
   if(process.env.CUSTOM_SCREENSHOTS)await p.screenshot({path:process.env.CUSTOM_SCREENSHOTS+'/dialog-'+lang+'.png'});
   await p.locator('#omCustomNone').click();assert(await p.locator('#omCustomPreview').isDisabled());
   await p.locator(pcheck('60+')).check();await p.locator(pcheck('neonatal')).check();
   await preview(p);assert.deepEqual(await p.locator(output+' [data-custom-profile]').evaluateAll(e=>e.map(x=>x.dataset.customProfile)),['neonatal','60+']);
   assert.equal(await p.locator(output+' [data-custom-profile="60+"]').locator('.tr-profile').evaluate(e=>e.outerHTML),original);
   assert.equal(await p.locator(output+' [data-custom-module="methods"]').count(),1);
   assert((await p.locator(output+' .om-custom-provenance').innerText()).includes('territorial-v1+60plus-r1'));
   assert.equal(await p.locator('#territorialMain').isVisible(),false);assert.equal(p.url(),before);
   assert.equal(await p.evaluate(()=>scrollY),0);
   if(process.env.CUSTOM_SCREENSHOTS)await p.screenshot({path:process.env.CUSTOM_SCREENSHOTS+'/preview-'+lang+'.png'});
   if(lang==='pt'){
    await p.emulateMedia({media:'print'});assert(await p.locator(output).isVisible());assert(await p.locator('#omCustomPrint').isHidden());assert(await p.locator('#territorialPrint').isHidden());
    if(process.env.CUSTOM_SCREENSHOTS)await p.pdf({path:process.env.CUSTOM_SCREENSHOTS+'/profiles.pdf',printBackground:true,preferCSSPageSize:true});
    await p.emulateMedia({media:'screen'});
   }
   await p.locator('#omCustomBack').click();assert(await p.locator('#territorialMain').isVisible());assert.equal(await p.locator('#territorialProfile').innerHTML(),original);
   assert(await p.locator('#omCustomOpen').evaluate(e=>e===document.activeElement));
   await open(p);await p.locator('#omCustomProfiles input[value=ranking]').uncheck();await preview(p);
   assert.equal(await p.locator(output+' .tr-ranking').count(),0);assert(await p.locator(output+' .profile-stats').isVisible());
   await p.keyboard.press('Escape');assert(await p.locator(output).isHidden());
   // Original complete exports still work and the archival mode is unchanged.
   const download=p.waitForEvent('download');await p.locator('#territorialCSV').click();assert((await download).suggestedFilename().includes('todos'));
   await p.evaluate(()=>{window.print=()=>window.dispatchEvent(new Event('beforeprint'));});
   await p.locator('#territorialPrintBtn').click();assert.equal(await p.locator('#territorialPrint .tr-print-page').count(),29);
   await p.goto(base+prefix+'index.html?ano=2024&grupo=0');await p.locator('#nationalMain').waitFor({state:'visible'});
   assert(await p.locator('#omCustomOpen').isHidden());assert(await p.locator('#printBtn').isVisible());
  }
  await p.setViewportSize({width:1280,height:900});
  await p.goto(base+'index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_map=1&cmp_metric=count&cmp_cid=I21&serie=1&serie_ind=count&pad=1&pad_view=series');await ready(p);
  for(const selector of ['#cmpResult','#mapResult svg','#trendResult','#stdResult'])await p.locator(selector).waitFor({state:'visible',timeout:90000});
  await open(p);await p.locator('#omCustomNone').click();await p.locator(mcheck('map')).check();await p.locator(mcheck('chart')).check();await p.locator(mcheck('standard')).check();
  assert(await p.locator(mcheck('comparison')).isChecked());assert(await p.locator(mcheck('trend')).isChecked());
  await preview(p);
  assert.equal(await p.locator(output+' [data-custom-profile]').count(),0);
  assert.equal(await p.locator(output+' .uf-map-svg path.uf-map-shape').count(),27);
  assert.equal(await p.locator(output+' .trend-table tbody tr').count(),16);
  assert.equal(await p.locator(output+' .std-table tbody tr').count(),16);
  assert.equal(await p.locator(output+' .cmp-table tbody tr').count(),await p.locator('#cmpResult tbody tr').count());
  assert.equal(await p.locator(output+' [tabindex]').count(),0);assert.equal(await p.locator(output+' button:not(#omCustomBack):not(#omCustomPrint)').count(),0);
  assert(await p.locator(output+' #custom-map-mapUnavailable').count());
  assert.equal(await p.locator(output+' .std-table td.om-custom-den').count(),16);
  assert.match(await p.locator(output+' .std-table td.om-custom-den').first().innerText(),/\d/);
  assert.equal(await p.locator(output+' .std-table th.om-custom-den').textContent(),C.L.pt.den);
  assert.equal(await p.locator(output+' .trend-chart').count(),2);
  if(process.env.CUSTOM_SCREENSHOTS){await p.screenshot({path:process.env.CUSTOM_SCREENSHOTS+'/modules.png'});await p.emulateMedia({media:'print'});assert(await p.locator('#omCustomPrint').isHidden());assert(await p.locator('#territorialMain').isHidden());await p.pdf({path:process.env.CUSTOM_SCREENSHOTS+'/modules.pdf',printBackground:true,preferCSSPageSize:true});await p.emulateMedia({media:'screen'});}
  await p.locator('#omCustomBack').click();await open(p);
  await p.locator('#omCustomNone').click();await p.locator(mcheck('trend')).check();await preview(p);
  assert.equal(await p.locator(output+' .trend-chart').count(),0);assert.equal(await p.locator(output+' .trend-table tbody tr').count(),16);
  assert.equal(await p.locator(output+' .cmp-table').count(),0);await p.locator('#omCustomBack').click();
  // Missing supplementary data: no substitute or selection of the unverified group.
  await p.route('**/60plus_r1/**',route=>route.abort());await p.goto(base+'index.html?ano=2024&uf=35&grupo=all');await ready(p);await open(p);
  assert.equal(await p.locator(pcheck('60+')).count(),0);assert(await p.locator('#omCustomDialog .tr-warning').first().isVisible());await p.locator('#omCustomCancel').click();
  assert.deepEqual(errors,[]);
  console.log('OK: PT/EN/ES, 1280/390/320, selected profiles and modules, PDF, chart dependency, provenance, unavailable supplement, unchanged complete exports and legacy.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
