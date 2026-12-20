'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {spawnSync}=require('node:child_process');
const {chromium}=require('playwright');
const {context,refresh}=require('./project_navigation.js');

assert.equal(context('?ano=2025&uf=35&grupo=90%2B&cmp_uf=12%2C33&redirect=https%3A%2F%2Fevil.test&ano=2010').toString(),'ano=2025&uf=35&grupo=90%2B&cmp_uf=12%2C33');
const nodes=['sobre.html','../en/about.html','https://example.invalid','javascript:alert(1)'].map(h=>({href:h,getAttribute(){return h},setAttribute(k,v){this[k]=v}}));
refresh('?ano=2019&grupo=neonatal',{querySelectorAll(){return nodes}});
assert.deepEqual(nodes.map(a=>a.href),['sobre.html?ano=2019&grupo=neonatal','../en/about.html?ano=2019&grupo=neonatal','https://example.invalid','javascript:alert(1)']);

const gen=spawnSync(process.env.SCIPY_PYTHON||'python',[path.join(__dirname,'build_about.py'),'--verify'],{encoding:'utf8'});
assert.equal(gen.status,0,gen.stderr);
const root=path.resolve(__dirname,'..'),requests=[];
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json'};
const server=http.createServer(async(req,res)=>{
  try{
    let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';
    const file=path.resolve(root,'.'+p);if(!file.startsWith(root+path.sep))throw Error();
    const body=await fs.readFile(file);requests.push(p);
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(body);
  }catch{res.writeHead(404);res.end();}
});
const wait=async(p,id,s)=>p.waitForFunction(({id,s})=>document.querySelector(id)?.textContent.includes(s),{id,s});
const noOverflow=async(p)=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'unexpected horizontal page overflow');
const assertContext=(url,expected)=>{
  const u=new URL(url);
  for(const [k,v] of Object.entries(expected))assert.equal(u.searchParams.get(k),String(v),k);
  assert.equal(u.searchParams.has('unrelated'),false);
};
const href=async(p,sel)=>new URL(await p.locator(sel).getAttribute('href'),p.url()).href;
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/mortalidade/';
 const options={headless:true,args:['--no-sandbox']};
 if(process.env.CHROMIUM_PATH)options.executablePath=process.env.CHROMIUM_PATH;
 const browser=await chromium.launch(options);
 const p=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const expectedResearchYears=['2019','2020','2020','2022','2022','2022','2024','2025','2025','2026','2026','2026'];
 const expectedResearchLinks=[
  'https://doi.org/10.18063/ijps.v5i2.1130',
  'https://doi.org/10.1016/j.dib.2020.106093',
  'https://doi.org/10.1016/j.imu.2020.100398',
  'https://www.encontro2022.abep.org.br/conteudo/view?ID_CONTEUDO=1998',
  'https://proceedings.science/proceedings/alap-2022/paper/153890?lang=es',
  'https://chuva-inc.github.io/galoa-static-files/realm/alap/PROGRAMACION_ALAP%202022.pdf#page=38',
  'https://www.nepo.unicamp.br/ano/2024/',
  'https://higherlogicdownload.s3.amazonaws.com/POPULATIONASSOCIATION/3e04a602-09fe-49d8-93e4-1dd0069a7f14/UploadedFiles/5OPsevlrTli2bk84jFBs_PAA2025ProgramBook_Final.pdf#page=102',
  'https://lattes.cnpq.br/0351306309236913',
  'https://www.even3.com.br/anais/cobicet2026-628540/1640153-modelagem-de-dados-relacional-dos-microdados-do-sinasc-como-ferramenta-de-suporte-para-analise-de-indicadores/',
  'https://proceedings.science/proceedings/alap-2026/paper/226626',
  'https://proceedings.science/proceedings/abep-2026/paper/227550'
 ];
 const langs=[['pt','pt-BR','sobre.html','Sobre o Observatório da Mortalidade','index.html'],['en','en','en/about.html','About the Mortality Observatory','en/index.html'],['es','es','es/acerca.html','Acerca del Observatorio de la Mortalidad','es/index.html']];
 try{
   // Standalone pages are entirely editorial; they do not load any mortality payloads.
   for(const [lang,htmlLang,about,title,report] of langs){
     const at=requests.length;
     await p.goto(base+about+'?ano=2024&uf=35&grupo=90%2B&unrelated=x');
     assert.equal(await p.locator('html').getAttribute('lang'),htmlLang);
     assert.equal(await p.locator('h1').textContent(),title);
     assert.equal(await p.locator('.research-list li').count(),expectedResearchLinks.length);
     assert.deepEqual(await p.locator('.research-list h3 a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),expectedResearchLinks);
     assert.deepEqual((await p.locator('.research-list .publication-info').allTextContents()).map(meta=>meta.slice(0,4)),expectedResearchYears);
     assert.equal(await p.locator('.research-list li').nth(5).locator('p a').getAttribute('href'),'https://proceedings.science/proceedings/100294/_papers/153783/download/fulltext_file1/galoa-proceedings-alap-2022-maternal-and-assistance-profile-associated-with-neonatal-mortali.pdf#page=1');
     assert.equal(await p.locator('.project-entry').count(),4);
     assert.equal(await p.locator('.project-topics li').count(),3);
     assert(await p.locator('.project-entry a[href="https://www.youtube.com/watch?v=El3yzPkaaB0"]').isVisible());
     assert.equal(await p.locator('.qualifications div').count(),3);
     assert.equal(await p.locator('.profile-grid .profile-links a').count(),6);
     assert(await p.locator('a[href="https://orcid.org/0000-0003-1760-5121"]').isVisible());
     assert(await p.locator('.profile-grid .profile-links a[href="https://lattes.cnpq.br/0351306309236913"]').isVisible());
     assert.equal(await p.locator('.language-selection a[aria-current="page"]').count(),1);
     for(const l of langs)assertContext(await href(p,'.language-selection a[hreflang="'+l[1]+'"]'),{ano:'2024',uf:'35',grupo:'90+'});
     const target=await href(p,'#projectNav [data-om-nav="report"]');
     assert.equal(new URL(target).pathname,'/mortalidade/'+report);
     assertContext(target,{ano:'2024',uf:'35',grupo:'90+'});
     assert(!requests.slice(at).some(x=>x.includes('/dados/')),'editorial page fetched data');
     await noOverflow(p);
     await p.setViewportSize({width:320,height:780});await noOverflow(p);
     await p.setViewportSize({width:1280,height:900});await noOverflow(p);
     if(process.env.ABOUT_SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.ABOUT_SCREENSHOT_DIR,'about-'+lang+'-desktop.png'),fullPage:true});
     await p.setViewportSize({width:390,height:844});
     if(process.env.ABOUT_SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.ABOUT_SCREENSHOT_DIR,'about-'+lang+'-mobile.png'),fullPage:true});
   }
   // Static content and links remain available without JS.
   const staticCtx=await browser.newContext({javaScriptEnabled:false});
   const staticPage=await staticCtx.newPage();
   for(const [lang,htmlLang,about] of langs){
     await staticPage.goto(base+about);
     assert.equal(await staticPage.locator('html').getAttribute('lang'),htmlLang);
     assert(await staticPage.locator('h1').isVisible());
     assert.deepEqual(await staticPage.locator('.research-list h3 a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),expectedResearchLinks);
     assert.equal(await staticPage.locator('#projectNav [data-om-nav="report"]').getAttribute('href'),'index.html?ano=2025&uf=0&grupo=all');
   }
   await staticCtx.close();
   if(process.env.ABOUT_EDITORIAL_ONLY==='1'){
     assert.deepEqual(errors,[]);
     console.log('About editorial: 3 locales, 12 works each and four project entries, precise sources and chronology, 320/390/1280px, no data requests, query propagation and no-JS verified.');
     return;
   }
   // National selection (including a group change, whose URL may not be rewritten).
   await p.setViewportSize({width:1280,height:900});
   await p.goto(base+'?ano=2017&grupo=0');
   await p.selectOption('#profileSelect','neonatal');
   assert(await p.locator('#aboutLink').isVisible());
   assertContext(await href(p,'#aboutLink'),{ano:'2017',grupo:'neonatal'});
   await p.locator('#aboutLink').click();assert.equal(new URL(p.url()).pathname,'/mortalidade/sobre.html');
   await p.locator('.language-selection a[hreflang="en"]').click();
   await p.locator('#projectNav [data-om-nav="report"]').click();
   assert.equal(new URL(p.url()).pathname,'/mortalidade/en/index.html');
   // The report's parser-inserted scripts must finish restoring the legacy profile.
   await p.waitForFunction(()=>document.querySelector('#profileSelect')?.value==='neonatal'&&document.querySelector('#yearSelect')?.value==='2017');
   assert.equal(await p.locator('#profileSelect').inputValue(),'neonatal');
   assert.equal(await p.locator('#yearSelect').inputValue(),'2017');
   await noOverflow(p);
   // Both territorial and national modes keep editorial navigation visible.
   await p.goto(base+'es/index.html?ano=2024&uf=35&grupo=90%2B&cmp=1&cmp_cid=I21&serie=1&serie_ind=count&pad=1&pad_cid=I21');
   await wait(p,'#territorialStatus','verificados');
   await wait(p,'#territorialReport','90');
   const selected={ano:'2024',uf:'35',grupo:'90+',cmp:'1',cmp_cid:'I21',serie:'1',serie_ind:'count',pad:'1',pad_cid:'I21'};
   assert(await p.locator('#aboutLink').isVisible());
   assert(!(await p.locator('#nationalNav').isVisible()));
   assertContext(await href(p,'#aboutLink'),selected);
   await noOverflow(p);
   await p.locator('#aboutLink').click();assert.equal(new URL(p.url()).pathname,'/mortalidade/es/acerca.html');
   await p.locator('.language-selection a[hreflang="pt-BR"]').click();
   assert.equal(new URL(p.url()).pathname,'/mortalidade/sobre.html');
   assertContext(await href(p,'#projectNav [data-om-nav="report"]'),selected);
   await p.locator('#projectNav [data-om-nav="report"]').click();
   await wait(p,'#territorialStatus','verificados');
   assertContext(p.url(),selected);
   assert.equal(await p.locator('#territorialProfileSelect').inputValue(),'90+');
   assert.equal(await p.locator('#geoSelect').inputValue(),'35');
   assert.equal(await p.locator('#yearSelect').inputValue(),'2024');
   assert.deepEqual(errors,[]);
   console.log('About: 3 localized static pages, 12 linked research and teaching contributions, four project entries, qualifications, mobile/desktop, no data loading, language round trip, national and territorial context, and no-JS navigation verified.');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
run().catch(e=>{console.error(e);server.close();process.exitCode=1});
