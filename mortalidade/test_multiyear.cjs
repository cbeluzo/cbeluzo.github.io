const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('mortalidade/index.html','utf8');
const js=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
const nodes=Object.fromEntries(ids.map(id=>[id,{innerHTML:'',textContent:'',value:'',disabled:false,events:{},addEventListener(n,f){this.events[n]=f},scrollIntoView(){},click(){if(this.onclick)this.onclick();},remove(){}}]));
let downloaded=null;let blob=null;let urlChange=null;const objects={};
const currentYears=[{},{}];const doc={getElementById:id=>nodes[id],querySelectorAll(q){return currentYears},addEventListener(){},createElement(){return{click(){downloaded=this.download},remove(){}}},body:{appendChild(){}}};
const TestURL=URL;TestURL.createObjectURL=()=> 'url';TestURL.revokeObjectURL=()=>{};
const ctx={document:doc,window:{location:{href:'https://cbeluzo.github.io/mortalidade/?ano=2024',search:'?ano=2024'},history:{replaceState(a,b,url){urlChange=url}},addEventListener(n,f){objects[n]=f},print(){}},Blob:class{constructor(parts){blob=parts[0]}},URL:TestURL,URLSearchParams,setTimeout,Intl,console};
for (const y of [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025])vm.runInNewContext(fs.readFileSync('mortalidade/dados/'+y+'.js','utf8'),ctx);
vm.runInNewContext(js,ctx);
let state=ctx.window.MORTALIDADE_DATA;
function validate(y,total,births,infant,neo){assert.equal(state[y].total,total);assert.equal(state[y].births,births);assert.equal(state[y].profiles.length,26);assert.equal(state[y].profiles.filter(p=>p.kind==='age').reduce((a,p)=>a+p.total,0)+state[y].unknown,total);
 const p=Object.fromEntries(state[y].profiles.map(p=>[p.id,p]));assert.equal(p.infantil.total,infant);assert.equal(p.neonatal.total,neo);assert.equal(p.precoce.total+p.tardia.total,neo);assert.equal(p.neonatal.total+p.pos.total+state[y].infantUnknown,p.infantil.total);assert.equal(p['95'].denominator,null);
 for(const g of state[y].profiles){assert.equal(g.top.length,10);assert(g.top.reduce((a,r)=>a+r[2],0)<=g.total);if(g.denominator)assert(Math.abs(g.rate-1000*g.total/g.denominator)<1e-9);}
}
validate('2010',1136947,2861868,39874,27691);validate('2011',1170498,2913160,39716,27534);validate('2012',1181166,2905789,39123,27113);validate('2013',1210474,2904027,38966,26730);validate('2014',1227039,2979259,38432,26746);validate('2015',1264175,3017668,37501,26500);validate('2016',1309774,2857800,36350,25130);validate('2017',1312663,2923535,36223,25608);validate('2018',1316719,2944932,35864,25140);validate('2019',1349801,2849146,35293,24504);validate('2020',1556824,2730145,31439,22577);validate('2021',1832649,2677101,31856,22455);validate('2022',1544266,2561922,32257,21712);validate('2023',1465610,2537576,32017,21582);validate('2024',1527369,2389325,29843,19953);validate('2025',1534588,2456688,29904,20381);
assert.equal(nodes.yearSelect.value,'2024');assert.equal(nodes.kTotal.textContent,'1.527.369');assert.equal(nodes.kBirths.textContent,'2.389.325');assert.equal(nodes.kInfant.textContent,'12,49');assert(nodes.auditDetail.innerHTML.includes('3 código(s) fora'));
assert.equal((nodes.profileSelect.innerHTML.match(/<option/g)||[]).length,26);
nodes.profileSelect.events.change({target:{value:'neonatal'}});
assert(nodes.profile.innerHTML.includes('19.953'));assert(nodes.profile.innerHTML.includes('SIM 2024'));
nodes.exportSelected.onclick();assert.equal(downloaded,'mortalidade_2024_neonatal.csv');assert.equal(blob.split('\r\n').length,11);assert(blob.includes('"2024"'));
nodes.yearSelect.events.change({target:{value:'2025'}});
assert.equal(nodes.kTotal.textContent,'1.534.588');assert.equal(nodes.kBirths.textContent,'2.456.688');assert.equal(nodes.kInfant.textContent,'12,17');assert(nodes.profile.innerHTML.includes('20.381'));assert(nodes.profile.innerHTML.includes('SIM 2025'));assert(urlChange.includes('ano=2025'));assert(nodes.auditDetail.innerHTML.includes('0 código(s) fora'));assert(nodes.simRef.innerHTML.includes('2025_csv.zip'));
nodes.exportAll.onclick();assert.equal(downloaded,'mortalidade_2025_rankings.csv');assert.equal(blob.split('\r\n').length,261);assert(blob.includes('"2025"'));
nodes.yearSelect.events.change({target:{value:'2024'}});assert(nodes.profile.innerHTML.includes('19.953'));assert(nodes.simRef.innerHTML.includes('2024_csv.zip'));assert(nodes.hashes.innerHTML.includes('SIM_2024.zip'));assert(!nodes.hashes.innerHTML.includes('SIM_2025.zip'));assert(nodes.olderShare.textContent.includes('71,29'));
objects.beforeprint();assert.equal((nodes.printProfiles.innerHTML.match(/class="print-profile panel"/g)||[]).length,26);assert(!nodes.printProfiles.innerHTML.includes('SIM 2025'));
nodes.yearSelect.events.change({target:{value:'2023'}});
assert.equal(nodes.kTotal.textContent,'1.465.610');assert.equal(nodes.kBirths.textContent,'2.537.576');assert.equal(nodes.kInfant.textContent,'12,62');assert(nodes.profile.innerHTML.includes('21.582'));assert(nodes.profile.innerHTML.includes('SIM 2023'));assert(nodes.simRef.innerHTML.includes('2a7269c5-91b2-4569-8b36-3ab775328555'));assert(nodes.sinascRef.innerHTML.includes('SINASC_2023_csv.zip'));assert(nodes.auditDetail.innerHTML.includes('2.638'));assert(nodes.auditDetail.innerHTML.includes('431.509'));assert(nodes.auditLimit.innerHTML.includes('2023'));assert(nodes.hashes.innerHTML.includes('SIM_2023.zip'));assert(!nodes.hashes.innerHTML.includes('SIM_2024.zip'));assert(urlChange.includes('ano=2023'));
assert.equal((nodes.yearSelect.innerHTML.match(/<option/g)||[]).length,16);nodes.exportAll.onclick();assert.equal(downloaded,'mortalidade_2023_rankings.csv');assert.equal(blob.split('\r\n').length,261);assert(blob.includes('"2023"'));objects.beforeprint();assert.equal((nodes.printProfiles.innerHTML.match(/class="print-profile panel"/g)||[]).length,26);assert(!nodes.printProfiles.innerHTML.includes('SIM 2024'));
for(const [year,total,births,infant,neonatal,code] of [['2020','1.556.824','2.730.145','11,52','22.577','B34'],['2021','1.832.649','2.677.101','11,90','22.455','B34'],['2022','1.544.266','2.561.922','12,59','21.712','I21']]){
 nodes.yearSelect.events.change({target:{value:year}});
 assert.equal(nodes.kTotal.textContent,total);assert.equal(nodes.kBirths.textContent,births);assert.equal(nodes.kInfant.textContent,infant);assert(nodes.profile.innerHTML.includes(neonatal));assert(nodes.profile.innerHTML.includes('SIM '+year));assert(nodes.nationalRanking.innerHTML.includes(code));assert.equal(nodes.covidNote.hidden,false);assert(nodes.covidNote.innerHTML.includes('B34.2'));assert(nodes.simRef.innerHTML.includes('Mortalidade_Geral_'+year+'_csv.zip'));assert(nodes.sinascRef.innerHTML.includes('SINASC_'+year+'_csv.zip'));assert(nodes.hashes.innerHTML.includes('SIM_'+year+'.zip'));assert(nodes.auditLimit.innerHTML.includes(year));assert(nodes.discussionAge.textContent.includes(year));assert(urlChange.includes('ano='+year));
 nodes.exportAll.onclick();assert.equal(downloaded,'mortalidade_'+year+'_rankings.csv');assert.equal(blob.split('\r\n').length,261);assert(blob.includes('"'+year+'"'));
 objects.beforeprint();assert.equal((nodes.printProfiles.innerHTML.match(/class="print-profile panel"/g)||[]).length,26);assert(nodes.printProfiles.innerHTML.includes('SIM '+year));
}
assert(nodes.auditDetail.innerHTML.includes('2.598'));assert(nodes.auditDetail.innerHTML.includes('458.777'));nodes.yearSelect.events.change({target:{value:'2025'}});assert(nodes.covidNote.hidden);assert(!nodes.auditDetail.innerHTML.includes('Normalização de formato'));
for(const year of [2020,2021])assert(state[year].profiles.find(p=>p.id==='80').chapters.some(([name])=>name==='Doenças infecciosas e parasitárias'));
for(const y of [2010,2011,2012,2013,2014,2015,2016,2017,2018,2019]){
 nodes.yearSelect.events.change({target:{value:String(y)}});
 assert(nodes.covidNote.hidden);assert(nodes.simRef.innerHTML.includes('Mortalidade_Geral_'+y+'_csv.zip'));assert(nodes.sinascRef.innerHTML.includes('SINASC_'+y+'_csv.zip'));
 assert(nodes.profile.innerHTML.includes('SIM '+y));assert(nodes.hashes.innerHTML.includes('SINASC_'+y+'.zip'));
 if(y<=2017)assert(nodes.auditDetail.innerHTML.includes('Contador histórico'));if(y<=2014){assert(nodes.auditDetail.innerHTML.includes('Validação dos totais históricos'));assert(nodes.auditDetail.innerHTML.includes('[16, 17]'));}
 if(y===2015){assert(nodes.auditDetail.innerHTML.includes('3.017.668'));assert(nodes.auditDetail.innerHTML.includes('DNBR2015_csv.zip'));}
}
console.log('2010–2025: 416 profiles, annual totals, CSV, print, source links, normalisation, pandemic context and switch tested');
