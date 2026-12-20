'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.OM_PREVIEW_URL||'http://127.0.0.1:4173/mortalidade/';
async function run(){
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:1280,height:800},{width:375,height:812}]){
   const page=await browser.newPage({viewport});
   const root='ano=2024&uf=35&grupo=neonatal';
   await page.goto(base+'glossario.html?'+root+'&retorno=territorialProfile#termo-neonatal');
   await page.locator('#omGlossaryFilters').waitFor({state:'visible'});
   await page.getByRole('searchbox').fill('obito');
   assert.match(await page.locator('#omGlossaryCount').innerText(),/10 de 23/);
   await page.getByRole('searchbox').fill('qzzzz');assert.match(await page.locator('#omGlossaryCount').innerText(),/Nenhum termo/);
   await page.getByRole('button',{name:'Limpar'}).press('Enter');assert.equal(await page.locator('#omGlossaryCount').innerText(),'23 de 23 termos');
   await page.locator('#omGlossaryCategory').selectOption('infancia');assert.equal(await page.locator('#omGlossaryCount').innerText(),'4 de 23 termos');
   await page.getByRole('link',{name:'English',exact:true}).click();
   await page.locator('#omGlossaryFilters').waitFor({state:'visible'});
   assert.match(page.url(),/en\/glossario.html\?.*#termo-neonatal$/);
   await page.getByRole('searchbox').fill('95% CI');assert.match(await page.locator('#omGlossaryCount').innerText(),/2 of 23/);
   await page.getByRole('link',{name:'Español',exact:true}).click();
   await page.locator('#omGlossaryFilters').waitFor({state:'visible'});
   await page.getByRole('searchbox').fill('defuncion');assert.match(await page.locator('#omGlossaryCount').innerText(),/10 de 23/);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow');
   await page.getByRole('link',{name:'Volver al análisis',exact:true}).click();
   await page.locator('#territorialProfile').waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#territorialNeo').textContent==='7,52');
   await page.locator('[data-glossary-return="territorialProfile"][data-glossary-term="taxa"]').click();
   await page.locator('#omGlossaryFilters').waitFor({state:'visible'});
   assert.match(await page.locator('[data-glossary-back]').getAttribute('href'),/ano=2024&uf=35&grupo=neonatal#territorialProfile/);
   await page.close();
  }
  const page=await browser.newPage({javaScriptEnabled:false});
  await page.goto(base+'glossario.html#termo-neonatal');
  assert.equal(await page.locator('[data-glossary-entry]:visible').count(),23);
  assert.equal(await page.locator('#omGlossaryFilters').isVisible(),false);
  await page.close();
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
