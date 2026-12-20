'use strict';
// Optional desktop/mobile browser regression for CI or reviewer.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.OM_PREVIEW_URL||'http://127.0.0.1:4173/mortalidade/';
async function run(){
 const browser=await chromium.launch({headless:true,...(process.env.OM_CHROMIUM_PATH?{executablePath:process.env.OM_CHROMIUM_PATH}:{})});
 try{for(const viewport of [{width:1280,height:800},{width:375,height:812}]){
  const page=await browser.newPage({viewport});
  await page.goto(base+'index.html?ano=2024&uf=35&grupo=neonatal&cmp=1#comparisonHost');
  await page.locator('#cmpCauseSearch summary').press('Enter');
  await page.locator('#cmpCauseSearchText').fill('SEPTICEMIA');
  assert.equal(await page.locator('#cmpCauseSearchResults button').count(),3);
  await page.locator('#cmpCauseSearchChapter').selectOption('XVI');assert.equal(await page.locator('#cmpCauseSearchResults button').count(),1);
  assert.equal(await page.locator('#cmpCause').inputValue(),'total');
  assert(await page.locator('#cmpCauseSearch').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'horizontal overflow');
  await page.locator('#cmpCauseSearchResults button[data-code="P36"]').press('Enter');
  await page.locator('#cmpResult:not([hidden])').waitFor({state:'visible'});
  const fromSearch=await page.locator('#cmpResult').innerText();
  await page.locator('#cmpCause').selectOption('total');await page.locator('#cmpResult:not([hidden])').waitFor({state:'visible'});
  await page.locator('#cmpCause').selectOption('P36');await page.locator('#cmpResult:not([hidden])').waitFor({state:'visible'});
  assert.equal(await page.locator('#cmpResult').innerText(),fromSearch);
  await page.locator('#omModuleNav a[data-module="series"]').click();await page.locator('#trendCauseSearch summary').press('Enter');await page.locator('#trendCauseSearchText').fill('Q33');await page.locator('#trendCauseSearchResults button[data-code="Q33"]').press('Enter');
  await page.locator('#omModuleNav a[data-module="standard"]').click();await page.locator('#stdCauseSearch summary').press('Enter');await page.locator('#stdCauseSearchText').fill('I21');await page.locator('#stdCauseSearchResults button[data-code="I21"]').press('Enter');
  await page.locator('#stdResult:not([hidden])').waitFor({state:'visible'});
  assert.match(await page.locator('#stdResult').innerText(),/Todas as idades/);
  const checks=()=>{const p=new URL(page.url()).searchParams;for(const [k,v] of Object.entries({ano:'2024',uf:'35',grupo:'neonatal',cmp_cid:'P36',serie_cid:'Q33',pad_cid:'I21'}))assert.equal(p.get(k),v);};
  checks();await page.reload();await page.locator('#stdCauseSearch summary').waitFor({state:'visible'});checks();
  for(const id of ['langEn','langEs']){await page.locator('#'+id).click();await page.locator('#cmpCauseSearch summary').press('Enter');await page.locator('#cmpCauseSearchText').fill('sepsis');await page.locator('#cmpCauseSearchChapter').selectOption('XVI');assert.equal(await page.locator('#cmpCauseSearchResults button[data-code="P36"]').count(),1);checks();}
  await page.locator('#cmpCauseSearch .om-cid-clear').click();await page.locator('#cmpCauseSearchChapter').selectOption('residual');assert.deepEqual(await page.locator('#cmpCauseSearchResults button').evaluateAll(es=>es.map(e=>e.dataset.code)),['INV','SEM']);checks();
  await page.emulateMedia({media:'print'});assert.equal(await page.locator('.om-cid-search:visible').count(),0);
  await page.close();
 }}finally{await browser.close();}
}
run().then(()=>console.log('OK: browser search, result equivalence, three modules, locales, residuals, print, desktop/mobile.')).catch(e=>{console.error(e);process.exitCode=1});
