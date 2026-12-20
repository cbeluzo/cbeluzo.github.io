'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs/promises'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {spawnSync}=require('node:child_process'),{chromium}=require('playwright');
const API=require('./citation.js'),M=require('./citation_metadata.js');
const manifest=require('./dados/territorial/v1/manifest.json'),baseline=require('./baseline-v2.5.json');
const gen=spawnSync('python',['build_citation.py','--verify'],{cwd:__dirname,encoding:'utf8'});assert.equal(gen.status,0,gen.stderr);
let count=0;
for(const [y,year] of Object.entries(manifest.years))for(const [uf,f] of Object.entries(year.files)){
  assert.equal(M.territorial[y][uf],f.raw_sha256);
  for(const lang of ['pt','en','es']){
    const s=API.normalizeSelection('ano='+y+'&uf='+uf+'&grupo=90%2B');
    assert(s.valid);const record=API.makeRecord(s,'selection',lang,'2026-12-19');
    assert.equal(record.selectedDataSHA256,f.raw_sha256);
    assert.equal(new URL(record.url).searchParams.get('grupo'),'90+');
    assert.equal(record.editionYear,2026);assert.equal(record.preliminary2025,y==='2025');
    for(const r of Object.values(API.references(record)))assert(API.plain(r).includes(record.url));
    count++;
  }
}
assert.equal(count,1584);
for(const y of Object.keys(manifest.years))for(const g of M.groups){
  const s=API.normalizeSelection('ano='+y+'&grupo='+g);assert(s.valid);assert.equal(s.edition,'national');
  const r=API.makeRecord(s,'selection','pt','2026-12-19');
  assert.equal(r.selectedDataSHA256,baseline.annual_files['dados/'+y+'.js']);assert(!new URL(r.url).searchParams.has('uf'));
}
for(const raw of ['ano=2030&uf=35&grupo=all','ano=2025&uf=99&grupo=all','ano=2024&grupo=90%2B','ano=2024&uf=35&grupo=hello','ano=2024&uf=35&grupo=all&cmp_cid=I21','ano=2024&uf=35&grupo=all&cmp=1&cmp_uf=99','ano=2024&uf=35&grupo=all&serie=1&serie_cid=XXX','ano=2024&uf=35&grupo=all&cmp=1&cmp_metric=count','ano=2024&ano=2023&uf=35&grupo=all','ano=2024&uf=35&grupo=%3Cscript%3E','ano=2024&grupo=0&pad=1']){
  const s=API.normalizeSelection(raw);assert.equal(s.valid,false,raw);assert.throws(()=>API.makeRecord(s,'selection','pt','2026-12-19'));
}
assert.equal(API.normalizeSelection('').edition,'territorial');
const s=API.normalizeSelection('ano=2024&uf=35&grupo=90%2B&cmp=1&cmp_uf=33%2C31&cmp_cid=I21&cmp_map=1&cmp_metric=count&serie=1&serie_ind=share&pad=1&pad_cid=R99&pad_view=series&pad_scope=all&unsafe=foo');
assert(s.valid);
const r=API.makeRecord(s,'selection','pt','2026-12-19');const ref=API.references(r);
assert.equal(r.preliminary2025,true);assert.equal(r.query.group,'90+');assert(!r.url.includes('unsafe'));
assert.equal(ref.abnt.intext,'(Beluzo, 2026)');assert(ref.abnt.after.includes('Acesso em: 19 dez. 2026.'));
assert(ref.ieee.after.includes('Dec. 19, 2026'));assert(ref.apa.after.includes('19 de dezembro de 2026'));assert(ref.vancouver.after.includes('2026 Dec 19'));
assert(API.exportReference(r,'bib').includes('urldate = {2026-12-19}'));assert(API.exportReference(r,'ris').includes('Y2  - 2026/12/19/'));assert.equal(JSON.parse(API.exportReference(r,'json')).selectedDataSHA256,r.selectedDataSHA256);
assert.equal(API.makeRecord(s,'edition','en','2026-12-19').selectedDataSHA256,null);
assert.equal(new URL(API.makeRecord(s,'edition','en','2026-12-19').url).search,'?uf=0');
for(const d of ['2026-02-29','2026-13-01','2026-04-31','2026-12-0','2026-00-01','<x>'])assert.throws(()=>API.dateParts(d));
assert.equal(API.dateParts('2024-02-29').day,29);
const root=path.resolve(__dirname,'..'),requests=[];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
 try{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';const full=path.resolve(root,'.'+p);if(!full.startsWith(root+path.sep))throw Error();
 const b=await fs.readFile(full);requests.push(p);res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);}
 catch{res.writeHead(404);res.end();}
});
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/mortalidade/',options={headless:true,args:['--no-sandbox']};
 if(process.env.CHROMIUM_PATH)options.executablePath=process.env.CHROMIUM_PATH;
 const browser=await chromium.launch(options),context=await browser.newContext({viewport:{width:1280,height:900},acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const params=s.params.toString(),query='?'+params+'&cite_access=2026-12-19';
 try{
  for(const [lang,file,report,about] of [['pt','citar.html','index.html','sobre.html'],['en','en/cite.html','en/index.html','en/about.html'],['es','es/citar.html','es/index.html','es/acerca.html']]){
   const at=requests.length;await p.goto(base+file+query);
   assert(await p.locator('#citationApp').isVisible());assert.equal(await p.locator('#citeScope').inputValue(),'selection');assert.equal(await p.locator('#citeDate').inputValue(),'2026-12-19');
   const rec=API.makeRecord(s,'selection',lang,'2026-12-19'),refs=API.references(rec);
   for(const key of Object.keys(refs))assert.equal(await p.locator('#ref-'+key).textContent(),API.plain(refs[key]));
   assert.equal(await p.locator('#citeHash').textContent(),rec.selectedDataSHA256);
   assert.equal(await p.locator('#citeUrl').getAttribute('href'),rec.url);
   for(const [selector,target] of [['#projectNav [data-om-nav="report"]',report],['#projectNav [data-om-nav="about"]',about]]){
     const url=new URL(await p.locator(selector).getAttribute('href'),p.url());assert.equal(url.pathname,'/mortalidade/'+target);assert.equal(url.searchParams.toString(),params);
   }
   for(const width of [1280,390,320]){
    await p.setViewportSize({width,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' overflow '+width);
    if(process.env.CITE_SCREENSHOTS&&width!==320)await p.screenshot({path:process.env.CITE_SCREENSHOTS+'/'+lang+'-'+width+'.png',fullPage:true});
   }
   await p.locator('[data-copy="abnt"]').click();assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),API.plain(refs.abnt));
   for(const format of ['bib','ris','json']){
     const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-export="'+format+'"]').click()]);
     assert(download.suggestedFilename().endsWith('.'+format));assert.equal(await fs.readFile(await download.path(),'utf8'),API.exportReference(rec,format));
   }
   await p.locator('#citeScope').selectOption('edition');assert.equal(new URL(await p.locator('#citeUrl').getAttribute('href')).search,'?uf=0');
   await p.locator('#citeDate').fill('2026-12-18');const flag=await p.locator('[data-cite-lang="en"]').getAttribute('href');const dest=new URL(flag);assert.equal(dest.searchParams.get('cite_scope'),'edition');assert.equal(dest.searchParams.get('cite_access'),'2026-12-18');assert.equal(dest.searchParams.get('grupo'),'90+');
   await p.locator('[data-cite-lang="en"]').click();assert.equal(await p.locator('#citeScope').inputValue(),'edition');assert.equal(await p.locator('#citeDate').inputValue(),'2026-12-18');
   assert(!requests.slice(at).some(x=>x.includes('/dados/')), 'citation fetched mortality payload');
  }
  // Invalid query cannot generate a selection citation. Unknown URL keys are never copied.
  await p.goto(base+'citar.html?ano=2024&uf=99&grupo=90%2B');assert(await p.locator('#citeScope option[value="selection"]').evaluate(o=>o.disabled));assert(await p.locator('#citeWarning').isVisible());
  await p.goto(base+'citar.html');assert.equal(await p.locator('#citeScope').inputValue(),'edition');assert(await p.locator('#citeScope option[value="selection"]').evaluate(o=>o.disabled));await p.locator('#citeDate').fill('');assert(await p.locator('#citationResults').isHidden());
  // Real report -> cite -> report in legacy and territorial modes.
  await p.setViewportSize({width:1280,height:900});
  await p.goto(base+'index.html?ano=2024&grupo=neonatal');await p.locator('#citeLink').click();assert.equal(await p.locator('#citeEdition').textContent(),'2.5 · 2026');assert.equal(await p.locator('#citeHash').textContent(),baseline.annual_files['dados/2024.js']);
  await p.locator('#projectNav [data-om-nav="report"]').click();assert.equal(new URL(p.url()).searchParams.get('grupo'),'neonatal');
  await p.goto(base+'es/index.html?ano=2024&uf=35&grupo=90%2B');await p.waitForFunction(()=>document.querySelector('#territorialStatus')?.textContent.includes('verificados'),{},{timeout:30000});
  assert(await p.locator('#citeLink').isVisible());await p.locator('#citeLink').click();assert.equal(await p.locator('#citeHash').textContent(),manifest.years['2024'].files['35'].raw_sha256);
  await p.locator('#projectNav [data-om-nav="about"]').click();assert.equal(new URL(p.url()).searchParams.get('grupo'),'90+');await p.locator('#projectNav [data-om-nav="cite"]').click();assert.equal(await p.locator('#citeScope').inputValue(),'selection');
  assert.deepEqual(errors,[]);
  const nojs=await browser.newContext({javaScriptEnabled:false});const offline=await nojs.newPage();await offline.goto(base+'en/cite.html');assert(await offline.locator('noscript').isVisible());await offline.locator('#omNavToggle').click();assert(await offline.locator('#projectNav [data-om-nav="report"]').isVisible());await nojs.close();
  console.log('Citation: 1584 territorial references, 416 national selections, 4 styles, 3 exports, 3 languages, clipboard, mobile/desktop, context, invalid dates and queries, frozen hashes, zero data requests and no-JS navigation verified.');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
run().catch(e=>{console.error(e);process.exitCode=1});
