'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('../cid_groups.js');
const base=process.env.OM_TEST_URL||'http://127.0.0.1:8765/mortalidade/';
const dir=process.env.OM_EVIDENCE_DIR||'/tmp/om-groups-browser';fs.mkdirSync(dir,{recursive:true});
const locales={pt:'',en:'en/',es:'es/'};
const hash=G.C.sha256;
async function checkedCSV(page,id,expected){
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator(id).click()]);
 const bytes=fs.readFileSync(await download.path(),'utf8');assert.ok(bytes.includes(hash),id+' missing catalogue hash');assert.ok(bytes.includes(expected),id+' missing '+expected);
 assert.ok(bytes.includes(G.source.pdf_sha256),id+' missing OPAS source hash');assert.ok(bytes.includes(G.source.license_url),id+' missing OPAS license');
 const lines=bytes.trim().split(/\r?\n/);assert.ok(lines.length>1);
 // Quoted values may include semicolons: count delimiters outside quotes.
 const count=l=>{let n=1,q=false;for(let i=0;i<l.length;i++){if(l[i]==='"'){if(q&&l[i+1]==='"')i++;else q=!q;}else if(l[i]===';'&&!q)n++;}return n;};
 assert.ok(lines.every(l=>count(l)===count(lines[0])),id+' CSV column mismatch');
 fs.writeFileSync(path.join(dir,id.slice(1)+'.csv'),bytes);
}
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
  for(const [lang,folder] of Object.entries(locales)){
   const page=await browser.newPage({viewport:{width:lang==='pt'?1280:390,height:900},acceptDownloads:true});
   const errors=[];page.on('pageerror',e=>errors.push(String(e)));
   const p=new URLSearchParams({ano:'2024',uf:'35',grupo:'60+',edicao:'sexo-r2',sexo:'female',cmp:'1',cmp_cid:'chapter:IX',cmp_map:lang==='pt'?'1':'0',serie:'1',serie_cid:'block:I20-I25',pad:'1',pad_cid:'chapter:IX',rank_level:'chapter'});
   if(lang!=='pt')p.delete('cmp_map');G.stamp(p);
   await page.goto(base+folder+'index.html?'+p.toString(),{waitUntil:'domcontentloaded'});
   await page.locator('#territorialProfile .om-group-rank').waitFor({timeout:90000});
   await page.locator('#cmpResult .cmp-selected').waitFor({timeout:90000});await page.locator('#trendResult .trend-print').waitFor({timeout:90000});await page.locator('#stdResult .std-print').waitFor({timeout:90000});
   assert.equal(await page.locator('#rankLevel').inputValue(),'chapter');assert.equal(await page.locator('#cmpCauseLevel').inputValue(),'chapter');assert.equal(await page.locator('#trendCauseLevel').inputValue(),'block');assert.equal(await page.locator('#stdCauseLevel').inputValue(),'chapter');
   assert.equal(await page.locator('#cmpCause').inputValue(),'chapter:IX');assert.equal(await page.locator('#trendCause').inputValue(),'block:I20-I25');assert.equal(await page.locator('#stdCause').inputValue(),'chapter:IX');
   assert.match(await page.locator('#cmpResult .cmp-selected td').nth(1).innerText(),/40[.,\s]?040/);
   assert.ok(await page.locator('#territorialProfile .tr-ranking').count());
   assert.ok((await page.locator('#territorialProfile .om-group-provenance').innerText()).includes(G.text(lang).naming));
   assert.equal(await page.locator('#trendCause option:checked').innerText(),G.label('block:I20-I25',lang));
   const groupOpts=await page.locator('#trendCause option').evaluateAll(opts=>opts.map(o=>({id:o.value,label:o.textContent})));
   for(const id of ['block:C00-C97','block:B95-B97','supplement:XXII:U00:'])assert.equal(groupOpts.find(o=>o.id===id)?.label,G.label(id,lang));
   for(const id of ['#cmpResult','#trendResult','#stdResult'])assert.ok((await page.locator(id).innerText()).includes(hash),id+' missing provenance');
   assert.equal(new URL(page.url()).searchParams.get('cid_catalog'),hash);
   if(lang==='pt'){
    await page.locator('#mapResult svg.uf-map-svg').waitFor({timeout:90000});assert.equal(await page.locator('#mapResult path[data-map-uf]').count(),27);
    for(const [id,cause] of [['#rankGroupedCSV','chapter:IX'],['#cmpExport','chapter:IX'],['#trendExport','block:I20-I25'],['#stdExport','chapter:IX'],['#stdStrataCSV','chapter:IX']])await checkedCSV(page,id,cause);
    await page.locator('#omCustomOpen').click();await page.locator('input[name="module"][value="comparison"]').check();await page.locator('input[name="module"][value="trend"]').check();await page.locator('input[name="module"][value="standard"]').check();await page.locator('#omCustomPreview').click();
    await page.locator('#omCustomOutput .om-group-rank').waitFor();assert.ok((await page.locator('#omCustomOutput').innerText()).includes(hash));assert.ok((await page.locator('#omCustomOutput').innerText()).includes(G.source.adaptation_notice));await page.pdf({path:path.join(dir,'grouped_custom_report.pdf'),format:'A4',printBackground:true});await page.locator('#omCustomBack').click();
    await page.locator('#cmpCauseLevel').selectOption('block');await page.locator('#cmpCauseGroupSearch').fill('I20');await page.locator('#cmpCause').selectOption('block:I20-I25');await page.locator('#cmpResult .cmp-selected').waitFor({timeout:90000});assert.equal(new URL(page.url()).searchParams.get('cmp_cid'),'block:I20-I25');assert.equal(await page.locator('#stdCause').inputValue(),'chapter:IX');
    await page.locator('#cmpCauseLevel').selectOption('category');await page.locator('#cmpCause').selectOption('I21');await page.locator('#cmpResult .cmp-selected').waitFor({timeout:90000});assert.equal(await page.locator('#cmpCause').inputValue(),'I21');
   }
   // Verify the official Portuguese description and code-only fallbacks in every UI language.
   await page.locator('#trendCauseLevel').selectOption('category');
   const a90=page.locator('#trendCause option[value="A90"]'),a91=page.locator('#trendCause option[value="A91"]'),i21=page.locator('#trendCause option[value="I21"]');
   await a90.waitFor({state:'attached'});
   assert.equal(await a90.innerText(),'A90');assert.equal(await a91.innerText(),'A91');
   assert.equal(await i21.innerText(),'I21 — '+require('../territorial_cid_pt.js').I21);
   await page.locator('#trendCauseLevel').selectOption('block');
   await page.locator('#trendCause').selectOption('block:I20-I25');
   await page.locator('#trendResult .trend-print').waitFor({timeout:90000});
   await page.locator('#territorialProfile').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(dir,lang+'-ranking.png')});
   // Inspect the citation page using the same canonical grouped parameters.
   const cite=lang==='en'?'cite.html':'citar.html';
   await page.goto(base+folder+cite+'?'+p.toString(),{waitUntil:'domcontentloaded'});assert.deepEqual(errors,[],lang+' citation dependency errors');assert.ok(await page.evaluate(()=>!!window.MortalidadeCidPT?.metadata&&!!window.MortalidadeCIDGroups),lang+' citation CID module dependencies');await page.locator('#citeGroupingProvenance').waitFor({timeout:30000});assert.ok((await page.locator('#citeGroupingProvenance').innerText()).includes(hash));
   assert.deepEqual(errors,[],lang+' page errors');await page.close();console.log('BROWSER_OK='+lang);
  }
  const page=await browser.newPage();const bad=new URLSearchParams({ano:'2024',uf:'0',grupo:'all',cmp:'1',cmp_cid:'chapter:IX',cid_catalog:'0'.repeat(64)});
  await page.goto(base+'index.html?'+bad);await page.locator('#omGroupMismatch').waitFor();assert.equal(new URL(page.url()).searchParams.has('cmp_cid'),false);
  await page.goto(base+'index.html?ano=2024&uf=0&grupo=all&cmp=1&cmp_cid=I21');await page.locator('#cmpResult .cmp-selected').waitFor({timeout:90000});assert.equal(await page.locator('#cmpCause').inputValue(),'I21');assert.equal(await page.locator('#cmpCauseLevel').inputValue(),'category');assert.equal(await page.locator('#territorialProfile .om-group-rank').count(),0);assert.equal(new URL(page.url()).searchParams.has('cid_catalog'),false);await page.close();
  console.log('BROWSER_GROUPS_OK');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
