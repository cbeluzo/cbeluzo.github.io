'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const api=require('./integrated_context.js');
class Node {
 constructor(id=''){this.id=id;this.children=[];this.listeners={};this.attributes={};this.style={props:{},setProperty(k,v){this.props[k]=v},removeProperty(k){delete this.props[k]}};this.classList=new Set();this.classList.remove=this.classList.delete;this.textContent='';}
 get parentElement(){return this.parentNode}
 get nextSibling(){return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]||null}
 insertBefore(n,ref){if(n.parentNode)n.parentNode.children.splice(n.parentNode.children.indexOf(n),1);const i=ref?this.children.indexOf(ref):this.children.length;assert(i>=0);this.children.splice(i,0,n);n.parentNode=this}
 append(...nodes){for(const n of nodes)this.insertBefore(n,null)}
 prepend(n){this.insertBefore(n,this.children[0]||null)}
 setAttribute(k,v){this.attributes[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 getBoundingClientRect(){return {height:48}}
}
for(const lang of ['pt','en','es']){
 const root=new Node();root.lang=lang;const host=new Node('territorialMain'),top=new Node(),hero=new Node(),year=new Node('yearSelect'),geo=new Node('geoSelect'),group=new Node('territorialProfileSelect'),label=new Node(),geoWrap=new Node(),groupWrap=new Node(),profile=new Node(),status=new Node(),exportBtn=new Node();
 hero.append(label,year,geoWrap,status);geoWrap.append(geo);groupWrap.append(group);profile.append(groupWrap,exportBtn);host.append(profile);
 function select(n,v,label){n.value=v;n.selectedOptions=[{textContent:label}]}
 select(year,'2024','2024');select(geo,'35','São Paulo');select(group,'neonatal','Neonatal');
 const lookup={territorialMain:host,yearSelect:year,geoSelect:geo,territorialProfileSelect:group};
 const d={documentElement:root,getElementById:k=>lookup[k],querySelector:k=>k==='.top'?top:label,createElement:()=>new Node(),createComment:()=>new Node()};
 const w={addEventListener(){},ResizeObserver:class{observe(){}}};
 let changes=0;group.addEventListener('change',()=>changes++);
 const c=api.mount(w,d),bar=host.children[0],value=bar.children[0].children[1],edit=bar.children[0].children[2];assert(c);assert(bar.hidden);
 c.setMode(true,'loading');assert(!bar.hidden);assert(group.disabled);assert(!geo.disabled&&!year.disabled);assert.match(value.textContent,/2024 · São Paulo/);assert(value.textContent.includes(api.L[lang].pending));
 c.setMode(true,'ready');assert(!group.disabled);assert.equal(value.textContent,'2024 · São Paulo · Neonatal');group.listeners.change();assert.equal(changes,1);
 const fields=bar.children[1].children[0];assert.deepEqual(fields.children[0].children,[label,year]);assert.equal(fields.children[1].children[0],geoWrap);assert.equal(fields.children[2].children[0],groupWrap);assert.equal(group.parentNode,groupWrap);
 select(group,'all','All ages');c.refresh();assert.equal(value.textContent,'2024 · São Paulo · All ages');
 bar.open=true;bar.listeners.toggle();assert.equal(edit.textContent,api.L[lang].close);
 c.setMode(true,'failed');assert(group.disabled);assert(value.textContent.includes(api.L[lang].unavailable));
 geo.value='';c.setMode(true,'invalid');assert(value.textContent.includes(api.L[lang].invalid));assert(value.textContent.includes(api.L[lang].unavailable));
 c.setMode(false);assert(bar.hidden);assert(!bar.open);assert(!group.disabled);assert(!root.classList.has('om-context-active'));assert.deepEqual(root.style.props,{});
 assert.deepEqual(hero.children.filter(n=>[label,year,geoWrap,status].includes(n)),[label,year,geoWrap,status]);assert.deepEqual(profile.children.filter(n=>[groupWrap,exportBtn].includes(n)),[groupWrap,exportBtn]);
 c.setMode(true,'ready');assert.equal(fields.children[0].children.length,2);assert.equal(group.parentNode,groupWrap);assert.equal(host.children.filter(n=>n.id==='omContextBar').length,1);
 for(const name of [lang==='pt'?'index.html':lang+'/index.html']){
  const html=fs.readFileSync(path.join(__dirname,name),'utf8');assert(html.includes('integrated_context.css'));for(const id of Object.keys(lookup))assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);
 }
}
assert.equal(api.mount({}, {getElementById:()=>null,querySelector:()=>null}),null);
const css=fs.readFileSync(path.join(__dirname,'integrated_context.css'),'utf8');assert(css.includes('@media(max-width:620px)'));assert(css.includes('@media print'));assert(css.includes('position:sticky'));
console.log('OK: PT/EN/ES, controles únicos e identidade/listeners preservados, contexto, falhas, restauração histórica e CSS responsivo/impressão.');
