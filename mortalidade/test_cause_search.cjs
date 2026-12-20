'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('./cause_search.js'),R=require('./territorial_report.js');
const D=require('./territorial_cid_pt.js'),L=require('./territorial_cid_locales.js');
function options(dict){return [{value:'total',label:'All causes'},...Object.entries(dict).map(([value,label])=>({value,label:value+' — '+label}))];}
for(const [lang,dict] of [['pt',D],['en',L.en],['es',L.es]]){
 const entries=A.catalog(options(R.labels(dict,lang)));
 assert.equal(entries.length,508);assert.equal(new Set(entries.map(x=>x.code)).size,508);
 assert.equal(entries.filter(x=>x.chapter==='residual').length,2);assert.equal(entries.filter(x=>x.chapter==='other').length,0);
 assert.equal(A.search(entries,' p36 ')[0].code,'P36');assert.equal(A.search(entries,'P36.0').length,0);
 assert.equal(A.search(entries,'P36','IX').length,0);assert.equal(A.search(entries,'P36','XVI')[0].code,'P36');
 assert.deepEqual(A.search(entries,'','residual').map(x=>x.code),['INV','SEM']);
 assert.deepEqual(A.search(entries,'zzzzzzzz'),[]);
 assert.deepEqual(A.search(entries,'p36 '+(lang==='pt'?'septicemia':'sepsis')).map(x=>x.code),['P36']);
 const all=A.CHAPTERS.flatMap(c=>A.search(entries,'',c[0])).concat(A.search(entries,'','residual'));
 assert.equal(all.length,entries.length);assert.equal(new Set(all.map(x=>x.code)).size,entries.length);
}
const pt=A.catalog(options(R.labels(D,'pt'))),es=A.catalog(options(R.labels(L.es,'es')));
assert.deepEqual(A.search(pt,'infecções').map(e=>e.code),A.search(pt,'INFECCOES').map(e=>e.code));
assert.deepEqual(A.search(es,'infección').map(e=>e.code),A.search(es,'INFECCION').map(e=>e.code));
const bounds={A00:'I',B99:'I',C00:'II',D48:'II',D49:'other',D50:'III',D89:'III',H59:'VII',H60:'VIII',H95:'VIII',H96:'other',K93:'XI',K94:'other',P96:'XVI',P97:'other',T98:'XIX',T99:'other',U00:'XXII',U99:'XXII',V00:'other',V01:'XX',W00:'XX',X99:'XX',Y98:'XX',Y99:'other',Z99:'XXI',SEM:'residual',INV:'residual',total:null,'P36.0':null};
for(const [code,group] of Object.entries(bounds))assert.equal(A.chapter(code),group,code);
const opt=options({P36:'Septicemia',P01:'Maternas'});opt.push({value:'P36',label:'duplicate'},{value:'Z01',label:'disabled',disabled:true},{value:'Z02',label:'group disabled',parentElement:{disabled:true}});
assert.deepEqual(A.catalog(opt).map(x=>x.code),['P01','P36']);
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.events={};this.attrs={};this.value='';this.dataset={};this.textContent='';}
 append(...nodes){this.children.push(...nodes);nodes.forEach(n=>n.parentElement=this);}
 replaceChildren(...nodes){this.children=[];this.append(...nodes);}
 addEventListener(k,fn){this.events[k]=fn;}
 setAttribute(k,v){this.attrs[k]=v;}
 focus(){this.focused=true;}
 dispatchEvent(event){this.events[event.type]?.(event);}
}
for(const id of ['cmpCause','trendCause','stdCause']){
 const parent=new Node('div'),select=new Node('select');parent.append(select);select.id=id;select.value='total';select.options=options(R.labels(D,'pt'));
 const d={documentElement:{lang:'pt-BR'},getElementById:()=>select,createElement:tag=>new Node(tag)};
 const w={Event:class{constructor(type,init){this.type=type;this.bubbles=init.bubbles;}}};
 let changes=0;select.addEventListener('change',e=>{assert(e.bubbles);changes++});
 const a=A.attach(w,d,id),b=A.attach(w,d,id);assert.equal(a,b);assert.equal(parent.children.length,2);const [details]=parent.children.slice(1);
 const body=details.children[1],fields=body.children[0],q=fields.children[0].children[1],chapter=fields.children[1].children[1],status=body.children[2],results=body.children[3],nav=body.children[4];
 assert(!details.open);details.open=true;details.events.toggle();assert.equal(results.children.length,A.PAGE_SIZE);
 q.value='p36';q.events.input();assert.equal(select.value,'total');assert.equal(changes,0);assert.equal(results.children.length,1);assert.equal(results.children[0].dataset.code,'P36');
 chapter.value='IX';chapter.events.change();assert.equal(results.children.length,0);assert.match(status.textContent,/Nenhuma/);assert.equal(changes,0);
 nav.children[0].events.click();assert.equal(q.value,'');assert.equal(chapter.value,'all');assert(q.focused);assert.equal(results.children.length,A.PAGE_SIZE);
 nav.children[2].events.click();assert.match(status.textContent,/13–24 de 508/);
 q.value='p36';q.events.input();const stale=results.children[0];select.options=options(R.labels({P01:'Maternas'},'pt'));stale.events.click();assert.equal(changes,0);assert.equal(select.value,'total');
 select.options=options(R.labels(D,'pt'));a.refresh();q.value='p36';q.events.input();results.children[0].events.click();assert.equal(select.value,'P36');assert.equal(changes,1);assert(!details.open);assert(select.focused);
 details.open=true;details.events.toggle();results.children[0].events.click();assert.equal(changes,1,'reselection does not request recalculation');
 assert.equal(parent.children.length,2);
}
for(const file of ['index.html','en/index.html','es/index.html']){
 const html=fs.readFileSync(path.join(__dirname,file),'utf8');assert(html.includes('cause_search.css'));for(const id of ['cmpCause','trendCause','stdCause'])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
}
for(const file of ['inicio.html','en/inicio.html','es/inicio.html'])assert(!fs.readFileSync(path.join(__dirname,file),'utf8').includes('cause_search'));
assert(require('./journey_entry.js').files.after.includes('cause_search.js'));assert(!require('./journey_entry.js').files.before.includes('cause_search.js'));
console.log('OK: 508 selectable entries × 3 languages; chapter intervals/residuals, search, accents, pagination, explicit change, stale option guard, no duplicates/home changes.');
