'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {spawnSync}=require('node:child_process');
const {chromium}=require('playwright');
const {catalogue,optionHTML}=require('./territorial_filter.js');
const root=path.resolve(__dirname,'..');
const types={'.css':'text/css; charset=utf-8','.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const requests=[];
const server=http.createServer(async(req,res)=>{
  try{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const name=pathname.endsWith('/')?pathname+'index.html':pathname;
    const full=path.resolve(root,'.'+name);
    if(!full.startsWith(root+path.sep))throw new Error('invalid path');
    requests.push(name);
    const data=await fs.readFile(full);
    res.writeHead(200,{'content-type':types[path.extname(full)]||'application/octet-stream','cache-control':'no-store'});
    res.end(data);
  }catch{res.writeHead(404);res.end();}
});
const waitFor=async(page,selector,expected)=>{
  await page.waitForFunction(({selector,expected})=>document.querySelector(selector)?.textContent.includes(expected),{selector,expected});
};
const shown=async(page,id)=>assert.equal(await page.locator('#'+id).isVisible(),true,id+' visible');
const hidden=async(page,id)=>assert.equal(await page.locator('#'+id).isVisible(),false,id+' hidden');
async function checkURL(page,y,c){
  const u=new URL(page.url());assert.equal(u.searchParams.get('ano'),String(y));assert.equal(u.searchParams.get('uf'),c);
  for(const id of ['langPt','langEn','langEs']){
    const href=await page.locator('#'+id).getAttribute('href');
    const link=new URL(href,page.url());assert.equal(link.searchParams.get('ano'),String(y));assert.equal(link.searchParams.get('uf'),c);
  }
}
async function verifyPrint(page,lang){
  const {locale}=require('./territorial_report.js'),i=locale(lang);
  const printed=await page.evaluate(()=>{window.dispatchEvent(new Event('beforeprint'));return [...document.querySelectorAll('#territorialPrint .tr-print-page .tr-profile')].map(x=>x.lang);});
  assert.equal(printed.length,28);assert(printed.every(x=>x===i.htmlLang));
  // Physical pagination: each profile has its quality section and closing source note on a single page.
  await page.emulateMedia({media:'print'});
  const pdf=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
  await page.emulateMedia({media:null});
  if(process.env.DEBUG_PDF_DIR)await fs.writeFile(path.join(process.env.DEBUG_PDF_DIR,'report-'+lang+'.pdf'),pdf);
  const extracted=spawnSync('pdftotext',['-layout','-','-'],{input:pdf,encoding:'utf8'});
  if(!extracted.error){
    assert.equal(extracted.status,0);
    const pages=extracted.stdout.split('\f');
    const profilePages=pages.filter(p=>p.includes(i.t('qualityHeading')));
    assert.equal(profilePages.length,28);
    for(const p of profilePages){
      assert.equal(p.split(i.t('qualityHeading')).length-1,1);
      assert(p.includes(i.t('profileFooter',{year:2025}).split(',')[0]));
    }
  }
}
async function run(){
  const manifest=JSON.parse(await fs.readFile(path.join(__dirname,'dados/territorial/v1/manifest.json'),'utf8'));
  for(const lang of ['pt','en','es']){
    const entries=catalogue(lang);
    assert.equal(entries.length,33);
    assert.deepEqual(new Set(entries.map(x=>x.code)),new Set(Object.keys(manifest.territories)));
    assert.equal(entries.filter(x=>x.kind==='region').length,5);
    assert.equal(entries.filter(x=>x.kind==='uf').length,27);
    assert.equal((optionHTML(lang).match(/<option/g)||[]).length,34);
  }
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const url='http://127.0.0.1:'+server.address().port+'/mortalidade/';
  const opts={headless:true,args:['--no-sandbox']};
  if(process.env.CHROMIUM_PATH)opts.executablePath=process.env.CHROMIUM_PATH;
  const browser=await chromium.launch(opts);
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  try{
    await page.goto(url+'?ano=2025&grupo=neonatal');
    await shown(page,'nationalMain');await hidden(page,'territorialMain');
    assert.equal(await page.locator('#geoSelect option').count(),34);
    assert.equal(await page.locator('#geoSelect').inputValue(),'0');
    assert.equal(requests.filter(p=>p.includes('/territorial/v1/')).length,0,'default national view does not fetch territorial files');
    await page.selectOption('#geoSelect','35');
    await waitFor(page,'#territorialBirths','478.216');
    await shown(page,'territorialStats');await hidden(page,'nationalMain');await hidden(page,'exportAll');
    await shown(page,'territorialReport');
    await waitFor(page,'#territorialProfile','Mortalidade neonatal');
    await waitFor(page,'#territorialInfant','10,87');
    await checkURL(page,2025,'35');
    assert.equal(new URL(page.url()).searchParams.get('grupo'),'neonatal');
    assert.equal(await page.locator('#territorialTitle').textContent(),'São Paulo · 2025');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'no mobile horizontal overflow');

    // Comparison is lazy, uses the same selected profile and supports one cause outside the top ten.
    assert.equal(requests.filter(p=>p.includes('/territorial/comparison_v1/')).length,0);
    await page.locator('#cmpToggle').click();
    await waitFor(page,'#cmpStatus','Comparação de taxas observadas');
    assert.equal(await page.locator('#cmpResult tbody tr').count(),3);
    await page.selectOption('#cmpCause','A97');
    await waitFor(page,'#cmpStatus','Comparação de taxas observadas');
    assert.equal(requests.filter(p=>p.includes('/territorial/comparison_v1/')).length,1);
    await page.selectOption('#cmpAdd','33');
    await waitFor(page,'#cmpStatus','Comparação de taxas observadas');
    assert.equal(await page.locator('#cmpResult tbody tr').count(),4);
    const cmpDownload=page.waitForEvent('download');
    await page.locator('#cmpExport').click();
    assert.equal((await cmpDownload).suggestedFilename(),'mortalidade_comparacao_2025_uf35_neonatal_A97_pt.csv');
    assert.equal(new URL(page.url()).searchParams.get('cmp_cid'),'A97');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'comparison does not overflow mobile');
    await page.locator('#langEn').click();await waitFor(page,'#cmpStatus','Comparison of observed rates');
    assert.equal(await page.locator('#cmpCause').inputValue(),'A97');
    assert.equal(await page.locator('#cmpResult tbody tr').count(),4);
    await page.locator('#langEs').click();await waitFor(page,'#cmpStatus','Comparación de tasas observadas');
    assert.equal(await page.locator('#cmpResult tbody tr').count(),4);
    await page.locator('#langPt').click();await waitFor(page,'#cmpStatus','Comparação de taxas observadas');
    await page.emulateMedia({media:'print'});
    await shown(page,'cmpResult');await page.emulateMedia({media:null});
    await page.locator('#cmpToggle').click();await hidden(page,'cmpResult');
    assert.equal(new URL(page.url()).searchParams.get('cmp'),null);

    // The map opens the verified comparison, loads all UFs only on request and preserves the selection.
    assert.equal(requests.filter(p=>p.includes('/territorial/map_v1/')).length,0);
    await page.locator('#mapToggle').click();await waitFor(page,'#mapStatus','Mapa disponível');
    await shown(page,'mapResult');
    assert.equal(await page.locator('#mapResult path.uf-map-shape').count(),27);
    assert.equal(await page.locator('#cmpResult tbody tr').count(),29);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'map does not overflow mobile');
    assert.equal(requests.filter(p=>p.includes('/territorial/map_v1/')).length,1);
    assert.equal(new URL(page.url()).searchParams.get('cmp_map'),'1');
    await page.selectOption('#mapMetric','count');await waitFor(page,'#mapResult','Óbitos registrados');
    assert.equal(new URL(page.url()).searchParams.get('cmp_metric'),'count');
    await page.locator('#mapResult path[data-map-uf="53"]').press('Enter');await waitFor(page,'#mapStatus','Mapa disponível');
    await checkURL(page,2025,'53');
    assert.equal(await page.locator('#mapResult path[data-map-uf="53"]').getAttribute('aria-pressed'),'true');
    await page.selectOption('#mapSelect','35');await waitFor(page,'#mapStatus','Mapa disponível');
    await checkURL(page,2025,'35');
    await page.selectOption('#mapMetric','rate');await waitFor(page,'#mapStatus','Mapa disponível');
    await page.selectOption('#cmpCause','A97');await waitFor(page,'#mapStatus','Mapa disponível');
    await waitFor(page,'#mapResult','Zero registrado');
    await page.locator('#langEn').click();await waitFor(page,'#mapStatus','Map available');
    assert.equal(await page.locator('#mapResult path.uf-map-shape').count(),27);
    assert.equal(await page.locator('#cmpCause').inputValue(),'A97');
    await verifyPrint(page,'en');
    await page.locator('#langEs').click();await waitFor(page,'#mapStatus','Mapa disponible');
    await verifyPrint(page,'es');
    await page.locator('#langPt').click();await waitFor(page,'#mapStatus','Mapa disponível');
    await page.emulateMedia({media:'print'});
    await shown(page,'mapResult');await hidden(page,'mapToggle');
    const mapPDF=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
    if(process.env.DEBUG_PDF_DIR)await fs.writeFile(path.join(process.env.DEBUG_PDF_DIR,'map.pdf'),mapPDF);
    const mapText=spawnSync('pdftotext',['-layout','-','-'],{input:mapPDF,encoding:'utf8'});
    if(!mapText.error){assert.equal(mapText.status,0);const pages=mapText.stdout.split('\f');assert.equal(pages.filter(p=>p.includes('Mapa de mortalidade por UF')&&p.includes('Malha IBGE 2024')).length,1);assert.equal(pages.filter(p=>p.includes('Qualidade e sensibilidade')).length,28);}
    await page.emulateMedia({media:null});
    if(process.env.MAP_SCREENSHOT){await page.locator('#mapResult').screenshot({path:process.env.MAP_SCREENSHOT});await page.setViewportSize({width:1280,height:900});await page.selectOption('#cmpCause','total');await waitFor(page,'#mapStatus','Mapa disponível');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await page.locator('#mapResult').screenshot({path:process.env.MAP_SCREENSHOT.replace(/\.png$/,'-desktop.png')});await page.setViewportSize({width:390,height:844});}
    await page.locator('#mapToggle').click();await hidden(page,'mapHost');
    assert.equal(new URL(page.url()).searchParams.get('cmp_map'),null);
    await page.locator('#cmpToggle').click();

    // Historical trends: independently activate years for one territory, with explicit gaps.
    assert.equal(requests.filter(p=>p.includes('/territorial/v1/2010/35.json')).length,0);
    await page.route('**/2016/35.json',r=>r.abort());
    await page.locator('#trendToggle').click();await waitFor(page,'#trendStatus','Anos indisponíveis: 1');
    assert.equal(await page.locator('#trendResult tbody tr').count(),16);
    assert.equal(await page.locator('#trendResult g[data-trend-year]').count(),15);
    assert.equal(await page.locator('#trendResult .trend-line.trend-prelim').count(),1);
    await waitFor(page,'#trendResult tr[data-series-year="2016"]','Não verificado');
    await page.unroute('**/2016/35.json');await page.locator('#trendRetry').click();
    await waitFor(page,'#trendStatus','Série histórica verificada');
    assert.equal(await page.locator('#trendResult g[data-trend-year]').count(),16);
    await page.selectOption('#trendMetric','count');
    assert.equal(new URL(page.url()).searchParams.get('serie_ind'),'count');
    assert.equal(await page.locator('#trendResult .trend-ci').count(),0);
    await page.selectOption('#trendMetric','share');
    assert.equal(new URL(page.url()).searchParams.get('serie_ind'),'share');
    await page.selectOption('#trendCause','A97');await waitFor(page,'#trendStatus','Série histórica verificada');
    assert.equal(new URL(page.url()).searchParams.get('serie_cid'),'A97');
    const trendDownload=page.waitForEvent('download');
    await page.locator('#trendExport').click();
    assert.equal((await trendDownload).suggestedFilename(),'mortalidade_serie_2010_2025_uf35_neonatal_A97_share_pt.csv');
    await page.selectOption('#trendMetric','rate');
    assert.equal(await page.locator('#trendResult .trend-ci').count(),16);
    await page.locator('#trendResult g[data-trend-year="2018"]').press('Enter');
    await page.waitForSelector('#trendResult g[data-trend-year="2018"][aria-pressed="true"]');
    await checkURL(page,2018,'35');
    await page.selectOption('#trendYear','2025');
    await page.waitForSelector('#trendResult g[data-trend-year="2025"][aria-pressed="true"]');
    await checkURL(page,2025,'35');
    await page.selectOption('#trendCause','total');await waitFor(page,'#trendStatus','Série histórica verificada');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'series does not overflow mobile');
    if(process.env.TREND_SCREENSHOT){await page.locator('#trendResult').screenshot({path:process.env.TREND_SCREENSHOT});await page.setViewportSize({width:1280,height:900});await page.locator('#trendResult').screenshot({path:process.env.TREND_SCREENSHOT.replace(/\.png$/,'-desktop.png')});await page.setViewportSize({width:390,height:844});}
    for(const [link,lang,ready,heading,note] of [['langEn','en','Time series verified','Mortality time series','Sources: SIM'],['langEs','es','Serie histórica verificada','Serie histórica de mortalidad','Fuentes: SIM'],['langPt','pt','Série histórica verificada','Série histórica de mortalidade','Fontes: SIM']]){
      await page.locator('#'+link).click();await waitFor(page,'#trendStatus',ready);
      assert.equal(new URL(page.url()).searchParams.get('serie'),'1');
      assert.equal(await page.locator('#trendResult tbody tr').count(),16);
      await page.emulateMedia({media:'print'});await shown(page,'trendResult');await hidden(page,'trendToggle');
      const trendPDF=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
      if(process.env.DEBUG_PDF_DIR)await fs.writeFile(path.join(process.env.DEBUG_PDF_DIR,'trend-'+lang+'.pdf'),trendPDF);
      const t=spawnSync('pdftotext',['-layout','-','-'],{input:trendPDF,encoding:'utf8'});
      if(!t.error){
        assert.equal(t.status,0);const pages=t.stdout.split('\f');
        const seriesPages=pages.filter(p=>p.includes(heading)&&p.includes(note));assert.equal(seriesPages.length,1,'series fits one page in '+lang);
        const {locale}=require('./territorial_report.js');assert(!seriesPages[0].includes(locale(lang).t('methodsHeading')),'methodology starts after series');
        assert.equal(pages.filter(p=>p.includes(locale(lang).t('qualityHeading'))).length,28);
      }
      await page.emulateMedia({media:null});
    }
    await page.locator('#trendToggle').click();await hidden(page,'trendResult');
    assert.equal(new URL(page.url()).searchParams.get('serie'),null);

    // Age-standardized all-age rates: no implicit age-group or neonatal denominator changes.
    await page.goto(url+'?ano=2025&uf=35&grupo=neonatal');await waitFor(page,'#territorialStatus','verificados');
    const standardRequests=requests.length;await page.route('**/2025/3.json',r=>r.abort());
    await page.locator('#stdToggle').click();await waitFor(page,'#stdStatus','Observações indisponíveis: 1');
    assert.equal(await page.locator('#stdResult tbody tr').count(),3);
    assert.equal(new URL(page.url()).searchParams.get('pad'),'1');
    assert.equal(await page.locator('#territorialProfileSelect').inputValue(),'neonatal');
    await page.unroute('**/2025/3.json');await page.locator('#stdRetry').click();
    await waitFor(page,'#stdStatus','Taxas padronizadas verificadas');
    assert.equal(await page.locator('#stdWeights tbody tr').count(),19);
    const primaryValue=await page.locator('#stdResult tr[data-standard-code="35"] .std-rate').textContent();
    await page.selectOption('#territorialProfileSelect','90');
    assert.equal(await page.locator('#stdResult tr[data-standard-code="35"] .std-rate').textContent(),primaryValue);
    await page.selectOption('#territorialProfileSelect','neonatal');
    await page.selectOption('#stdCause','I21');await waitFor(page,'#stdStatus','Taxas padronizadas verificadas');
    await page.selectOption('#stdScope','all');await waitFor(page,'#stdStatus','Taxas padronizadas verificadas');
    assert.equal(await page.locator('#stdResult tbody tr').count(),29);
    const stdDownload=page.waitForEvent('download');await page.locator('#stdExport').click();
    assert.equal((await stdDownload).suggestedFilename(),'mortalidade_padronizada_2025_uf35_I21_geo_pt.csv');
    const strataDownload=page.waitForEvent('download');await page.locator('#stdStrataCSV').click();
    assert.equal((await strataDownload).suggestedFilename(),'mortalidade_padronizada_estratos_2025_uf35_I21_geo_pt.csv');
    await page.locator('.std-details summary').click();await shown(page,'stdWeights');
    const weightsDownload=page.waitForEvent('download');await page.locator('#stdWeightsCSV').click();
    assert.equal((await weightsDownload).suggestedFilename(),'mortalidade_padrao_BR2022_pt.csv');
    await page.locator('.std-details summary').click();
    await page.selectOption('#stdView','series');await waitFor(page,'#stdStatus','Taxas padronizadas verificadas');
    assert.equal(await page.locator('#stdResult tbody tr').count(),16);
    assert.equal(await page.locator('#stdResult .trend-line.trend-prelim').count(),1);
    assert((await page.locator('#stdResult').textContent()).includes('IC95% (Fay–Feuer)'));
    assert(!(await page.locator('#stdResult').textContent()).includes('Garwood'));
    await page.locator('#stdResult g[data-trend-year="2022"]').press('Enter');
    await page.waitForSelector('#stdResult g[data-trend-year="2022"][aria-pressed="true"]');await checkURL(page,2022,'35');
    await page.locator('#stdResult button[data-trend-year="2025"]').click();
    await page.waitForSelector('#stdResult g[data-trend-year="2025"][aria-pressed="true"]');await checkURL(page,2025,'35');
    await page.selectOption('#stdCause','total');await waitFor(page,'#stdStatus','Taxas padronizadas verificadas');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'standardized rate view does not overflow mobile');
    if(process.env.STD_SCREENSHOT){await page.locator('#stdResult').screenshot({path:process.env.STD_SCREENSHOT});await page.setViewportSize({width:1280,height:900});await page.locator('#stdResult').screenshot({path:process.env.STD_SCREENSHOT.replace(/\.png$/,'-desktop.png')});await page.setViewportSize({width:390,height:844});}
    for(const [link,lang,ready,heading] of [['langEn','en','Standardized rates verified','Age-standardized mortality'],['langEs','es','Tasas estandarizadas verificadas','Mortalidad estandarizada por edad'],['langPt','pt','Taxas padronizadas verificadas','Mortalidade padronizada por idade']]){
      await page.locator('#'+link).click();await waitFor(page,'#stdStatus',ready);
      assert.equal(new URL(page.url()).searchParams.get('pad_view'),'series');
      assert.equal(await page.locator('#stdResult tbody tr').count(),16);
      await page.emulateMedia({media:'print'});await shown(page,'stdResult');await hidden(page,'stdToggle');
      const stdPDF=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true});
      if(process.env.DEBUG_PDF_DIR)await fs.writeFile(path.join(process.env.DEBUG_PDF_DIR,'standard-'+lang+'.pdf'),stdPDF);
      const t=spawnSync('pdftotext',['-layout','-','-'],{input:stdPDF,encoding:'utf8'});
      if(!t.error){
        assert.equal(t.status,0);const pages=t.stdout.split('\f');
        const stdPages=pages.filter(p=>p.includes(heading));assert.equal(stdPages.length,1);
        assert(stdPages[0].includes('Fay')&&stdPages[0].includes('2025'));
        const {locale}=require('./territorial_report.js');assert.equal(pages.filter(p=>p.includes(locale(lang).t('qualityHeading'))).length,28);
      }
      await page.emulateMedia({media:null});
    }
    await page.locator('#stdToggle').click();await hidden(page,'stdResult');
    assert.equal(new URL(page.url()).searchParams.get('pad'),null);

    // New year keeps the selected UF, not Brasil.
    await page.selectOption('#yearSelect','2024');
    await waitFor(page,'#territorialStatus','verificados');
    await checkURL(page,2024,'35');
    assert.equal(await page.locator('#territorialTitle').textContent(),'São Paulo · 2024');
    await page.reload();await waitFor(page,'#territorialStatus','verificados');await checkURL(page,2024,'35');

    // Switch to English and Spanish; do not change geography or selected profile.
    await page.locator('#langEn').click();
    await waitFor(page,'#territorialStatus','verified');await checkURL(page,2024,'35');
    assert.equal(await page.locator('#territorialTitle').textContent(),'São Paulo · 2024');
    await waitFor(page,'#territorialProfile','Neonatal mortality');
    await waitFor(page,'#territorialMethods','Methodology, audit and sources');
    assert.equal(await page.locator('#territorialProfileSelect').inputValue(),'neonatal');
    const enDownload=page.waitForEvent('download');
    await page.locator('#territorialSelectedCSV').click();
    assert.equal((await enDownload).suggestedFilename(),'mortalidade_territorial_2024_uf35_neonatal_en.csv');
    await verifyPrint(page,'en');
    await page.locator('#langEs').click();
    await waitFor(page,'#territorialStatus','verificados');await checkURL(page,2024,'35');
    await waitFor(page,'#territorialProfile','Mortalidad neonatal');
    await waitFor(page,'#territorialMethods','Metodología, auditoría y fuentes');
    assert.equal(await page.locator('#territorialProfileSelect').inputValue(),'neonatal');
    const esDownload=page.waitForEvent('download');
    await page.locator('#territorialSelectedCSV').click();
    assert.equal((await esDownload).suggestedFilename(),'mortalidade_territorial_2024_uf35_neonatal_es.csv');
    await verifyPrint(page,'es');
    await page.locator('#langPt').click();await waitFor(page,'#territorialStatus','verificados');
    await page.selectOption('#yearSelect','2025');await waitFor(page,'#territorialBirths','478.216');
    await page.selectOption('#geoSelect','3');await waitFor(page,'#territorialBirths','923.942');await checkURL(page,2025,'3');
    await waitFor(page,'#territorialInfant','11,38');
    assert.equal(await page.locator('#territorialTitle').textContent(),'Sudeste · 2025');

    // Explicit Brazil uses the same territorial schema; legacy has its own action.
    await page.selectOption('#geoSelect','0');await waitFor(page,'#territorialStatus','verificados');
    await shown(page,'territorialReport');await hidden(page,'nationalMain');await checkURL(page,2025,'0');
    await page.selectOption('#territorialProfileSelect','90+');
    assert.equal(new URL(page.url()).searchParams.get('grupo'),'90+');
    await waitFor(page,'#territorialProfile','90 anos ou mais (agregado)');
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#territorialSelectedCSV').click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'mortalidade_territorial_2025_uf0_90+.csv');
    await verifyPrint(page,'pt');
    await page.selectOption('#territorialProfileSelect','neonatal');
    await page.locator('#territorialLegacy').click();await shown(page,'nationalMain');await hidden(page,'territorialMain');
    assert.equal(new URL(page.url()).searchParams.get('uf'),null);await shown(page,'exportAll');
    assert.equal(await page.locator('#kTotal').textContent(),'1.534.588');
    assert.equal(await page.locator('#profileSelect').inputValue(),'neonatal');

    // Network error: no stale or national metrics; retry loads exactly the chosen UF.
    await page.goto(url+'?ano=2024&uf=35&grupo=neonatal');await waitFor(page,'#territorialStatus','verificados');
    await page.route('**/2024/33.json',r=>r.abort());
    await page.selectOption('#geoSelect','33');await waitFor(page,'#territorialStatus','Não foi possível');
    await hidden(page,'territorialStats');await hidden(page,'nationalMain');await shown(page,'territorialRetry');
    await checkURL(page,2024,'33');
    await page.unroute('**/2024/33.json');await page.locator('#territorialRetry').click();
    await waitFor(page,'#territorialStatus','verificados');await shown(page,'territorialStats');

    // Ignore an older, delayed response when the selection changes.
    await page.goto(url+'?ano=2025');
    await page.route('**/2025/35.json',async r=>{await new Promise(x=>setTimeout(x,250));try{await r.continue();}catch{}});
    await page.selectOption('#geoSelect','35');
    await page.selectOption('#geoSelect','3');await waitFor(page,'#territorialBirths','923.942');
    await page.waitForTimeout(350);assert.equal(await page.locator('#territorialTitle').textContent(),'Sudeste · 2025');
    await page.unroute('**/2025/35.json');

    // Invalid URL selection must not silently fall back to Brazil.
    await page.goto(url+'?ano=2025&uf=99');
    await waitFor(page,'#territorialStatus','não está disponível');
    await hidden(page,'nationalMain');await hidden(page,'territorialStats');
    assert.equal(await page.locator('#geoSelect').inputValue(),'');
    await page.selectOption('#geoSelect','0');await waitFor(page,'#territorialStatus','verificados');await shown(page,'territorialReport');
    await page.setViewportSize({width:1280,height:900});
    await page.selectOption('#geoSelect','35');await waitFor(page,'#territorialBirths','478.216');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
    if(process.env.FILTER_SCREENSHOT)await page.screenshot({path:process.env.FILTER_SCREENSHOT,fullPage:true});
    assert.deepEqual(errors,[]);
    console.log('Browser: 33 territories, interactive map, 16-year trends, age-standardized rates, 3 languages, mobile/desktop, URL/reload, physical PDF, lazy fetch, retry, cancellation and national regression verified.');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.closeAllConnections?.();server.close();});
