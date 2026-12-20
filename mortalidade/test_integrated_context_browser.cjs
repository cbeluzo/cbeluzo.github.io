'use strict';
// Optional, reproducible Playwright suite for reviewers/CI.
// Set OM_PREVIEW_URL and optionally OM_CHROMIUM_PATH for a local Chromium.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.OM_PREVIEW_URL||'http://127.0.0.1:4173/mortalidade/';
async function run(){
 const browser=await chromium.launch({headless:true,...(process.env.OM_CHROMIUM_PATH?{executablePath:process.env.OM_CHROMIUM_PATH}:{})});
 try{
  for(const viewport of [{width:1280,height:800},{width:375,height:812}]){
   const page=await browser.newPage({viewport});
   const ready=()=>page.locator('#territorialStats:not([hidden])').waitFor({state:'visible'});
   await page.goto(base+'index.html?ano=2024&uf=35&grupo=neonatal&cmp=1&cmp_uf=33&cmp_map=1&serie=1&serie_ind=count&pad=1#territorialProfile');await ready();
   assert.match(await page.locator('#omContextValue').innerText(),/2024.*São Paulo.*neonatal/);
   assert.equal(await page.locator('#territorialNeo').innerText(),'7,52');
   await page.locator('#omContextBar summary').press('Enter');
   for(const id of ['yearSelect','geoSelect','territorialProfileSelect']){
    assert.equal(await page.locator('#'+id).count(),1);assert(await page.locator('#omContextBar #'+id).isVisible());
   }
   assert(await page.evaluate(()=>{const b=document.querySelector('#omContextBar').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1&&document.querySelector('.om-context-body').scrollWidth<=document.querySelector('.om-context-body').clientWidth+1}),'overflow in context bar');
   await page.locator('#cmpCause').selectOption('P36');await page.locator('#yearSelect').selectOption('2023');await ready();
   await page.locator('#geoSelect').selectOption('33');await ready();
   await page.locator('#territorialProfileSelect').selectOption('infantil');
   await page.locator('#omContextBar summary').press('Enter');
   await page.locator('#omModuleNav a[data-module="series"]').click();
   const actual=new URL(page.url());
   for(const [k,v] of Object.entries({ano:'2023',uf:'33',grupo:'infantil',cmp_cid:'P36',serie_ind:'count',pad:'1'}))assert.equal(actual.searchParams.get(k),v);
   assert.match(await page.locator('#omContextValue').innerText(),/2023.*Rio de Janeiro.*infantil/);
   assert.match(await page.locator('#stdResult').innerText(),/Todas as idades/);
   await page.reload();await ready();assert.match(await page.locator('#omContextValue').innerText(),/2023.*Rio de Janeiro.*infantil/);
   for(const [id,regex] of [['langEn',/2023.*Rio de Janeiro.*Infant mortality/],['langEs',/2023.*Rio de Janeiro.*Mortalidad infantil/]]){
    await page.locator('#'+id).click();await ready();assert.match(await page.locator('#omContextValue').innerText(),regex);
    assert.equal(new URL(page.url()).searchParams.get('grupo'),'infantil');
   }
   await page.emulateMedia({media:'print'});assert(!await page.locator('#omContextBar').isVisible());await page.emulateMedia({media:'screen'});
   await page.locator('#territorialLegacy').click();assert(!await page.locator('#omContextBar').isVisible());assert(await page.locator('.year-selection #yearSelect').isVisible());assert(await page.locator('.year-selection #geoSelect').isVisible());
   assert.equal(new URL(page.url()).searchParams.has('uf'),false);
   await page.locator('#geoSelect').selectOption('35');await ready();assert(await page.locator('#omContextBar').isVisible());assert.equal(await page.locator('#omContextBar #geoSelect').count(),1);
   await page.close();
  }
 }finally{await browser.close()}
}
run().then(()=>console.log('OK: desktop/mobile, filters, modules, locales, reload, print and legacy.')).catch(e=>{console.error(e);process.exitCode=1});
