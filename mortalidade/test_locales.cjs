const fs=require('fs'),vm=require('vm'),assert=require('assert');
const raw=fs.readFileSync('mortalidade/locale_data.js','utf8');
function setup(lang){
 const path=lang==='pt'?'mortalidade/index.html':`mortalidade/${lang}/index.html`;
 const html=fs.readFileSync(path,'utf8'),js=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
 assert.equal((html.match(/class="flag"/g)||[]).length,3);assert(html.includes('aria-label="Português"')&&html.includes('aria-label="English"')&&html.includes('aria-label="Español"'));const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]); assert.equal(ids.length,new Set(ids).size); const nodes=Object.fromEntries(ids.map(id=>[id,{innerHTML:'',textContent:'',value:'',disabled:false,hidden:false,events:{},addEventListener(n,f){this.events[n]=f},scrollIntoView(){},click(){if(this.onclick)this.onclick();},remove(){}}]));
 let blob,downloaded;const events={};const doc={getElementById:id=>nodes[id],querySelectorAll(){return [{},{}]},addEventListener(){},createElement(){return{click(){downloaded=this.download},remove(){}}},body:{appendChild(){}}};
 URL.createObjectURL=()=> 'url';URL.revokeObjectURL=()=>{};
 const ctx={document:doc,window:{location:{href:`https://cbeluzo.github.io/mortalidade/${lang==='pt'?'':lang+'/'}index.html?ano=2022&grupo=neonatal`,search:'?ano=2022&grupo=neonatal'},history:{replaceState(){}},addEventListener(n,f){events[n]=f},print(){}},Blob:class{constructor(parts){blob=parts[0]}},URL,URLSearchParams,setTimeout:()=>{},Intl,console};
 for(let year=2010;year<=2025;year++)vm.runInNewContext(fs.readFileSync(`mortalidade/dados/${year}.js`,'utf8'),ctx);
 if(lang!=='pt')vm.runInNewContext(raw,ctx);
 vm.runInNewContext(js,ctx);
 const data=lang==='pt'?ctx.window.MORTALIDADE_DATA:ctx.window.localizeMortalityData(ctx.window.MORTALIDADE_DATA,lang);
 assert.equal((nodes.yearSelect.innerHTML.match(/<option/g)||[]).length,16);assert.equal(nodes.yearSelect.value,'2022');assert.equal(nodes.profileSelect.value,'neonatal');assert(nodes.langPt.href.includes('ano=2022&grupo=neonatal'));assert(nodes.langEn.href.includes('ano=2022&grupo=neonatal'));assert(nodes.langEs.href.includes('ano=2022&grupo=neonatal'));
 for(let y=2010;y<=2025;y++){
  nodes.yearSelect.events.change({target:{value:String(y)}});assert.equal(nodes.yearSelect.value,String(y));assert.equal(nodes.profileSelect.value,'neonatal');assert(nodes.langEn.href.includes('ano='+y+'&grupo=neonatal'));assert(nodes.simRef.innerHTML.includes('Mortalidade_Geral_'+y+'_csv.zip'));assert(nodes.sinascRef.innerHTML.includes('SINASC_'+y+'_csv.zip'));assert.equal(nodes.covidNote.hidden,y<2020||y>2022);if(y<=2014){assert(nodes.auditDetail.innerHTML.includes('[16, 17]'));assert(nodes.auditDetail.innerHTML.includes(y<=2013?(lang==='pt'?'vírgula como delimitador':lang==='en'?'commas as delimiters':'comas como delimitador'):(lang==='pt'?'ponto e vírgula':lang==='en'?'semicolons as delimiters':'punto y coma')));}if(y===2015){assert(nodes.auditDetail.innerHTML.includes('DNBR2015_csv.zip'));assert(nodes.auditDetail.innerHTML.includes('SINASC_2015_csv.zip'));}
  for(const p of data[y].profiles){nodes.profileSelect.events.change({target:{value:p.id}});assert(nodes.profile.innerHTML.includes(p.title));assert(nodes.profile.innerHTML.includes(p.top[0][1]));assert(nodes.langEs.href.includes('grupo='+p.id));assert(!nodes.profile.innerHTML.includes('undefined'));}
  nodes.profileSelect.events.change({target:{value:'neonatal'}});nodes.exportAll.onclick();assert.equal(blob.split('\r\n').length,261);assert(blob.includes('"'+y+'"'));events.beforeprint();assert.equal((nodes.printProfiles.innerHTML.match(/class="print-profile panel"/g)||[]).length,26);
 }
 if(lang==='en'){assert(nodes.profile.innerHTML.includes('Neonatal mortality'));assert(blob.includes('"year","group"')||blob.includes('"year";"group"'));assert(downloaded.includes('mortality_en_'));assert(nodes.heroYear.textContent.includes('Brazil'))}
 if(lang==='es'){assert(nodes.profile.innerHTML.includes('Mortalidad neonatal'));assert(blob.includes('"anio";"grupo"'));assert(downloaded.includes('mortalidad_es_'));assert(nodes.heroYear.textContent.includes('Brasil'))}
 return data;
}
const pt=setup('pt'),en=setup('en'),es=setup('es');
function numeric(d){return JSON.stringify({year:d.year,total:d.total,births:d.births,unknown:d.unknown,national:d.national.map(([k,l,n])=>[k,n]),profiles:d.profiles.map(p=>({id:p.id,total:p.total,denominator:p.denominator,rate:p.rate,ci:p.ci,top:p.top.map(([k,l,n])=>[k,n]),cmd:p.cmd,alt:p.alt,sensitivity:p.sensitivity,redistribution:p.redistribution,sex:p.sex,chapterCounts:p.chapters.map(([k,n])=>n)})),hashes:d.hashes});}
for(let y=2010;y<=2025;y++){assert.equal(numeric(pt[y]),numeric(en[y]));assert.equal(numeric(pt[y]),numeric(es[y]));}
console.log('Three languages × sixteen years × 26 profiles; data, labels, year/profile links, CSV and print verified');
