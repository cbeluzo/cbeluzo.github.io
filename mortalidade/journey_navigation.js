/* OM-RF-058/059: navigation to existing modules; no numerical computation. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else if(!root.MortalidadeJourneyHome)api.mount(root,document);})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const items=[
  ['causes','▥','territorialProfile',null],
  ['infant','♥','territorialProfile',null],
  ['comparison','⇄','comparisonHost','cmpToggle'],
  ['map','▧','mapHost','mapToggle'],
  ['series','▤','trendHost','trendToggle'],
  ['standard','≋','stdHost','stdToggle'],
  ['guide','?','territorialMethods',null]
 ];
 const labels={pt:['Explorar resultados','Causas e perfis','Infantil e neonatal','Comparação','Mapa por UF','Série histórica','Padronização por idade','Metodologia','Início'],en:['Explore results','Causes and profiles','Infant and neonatal','Comparison','Map by state','Time series','Age standardisation','Methodology','Home'],es:['Explorar resultados','Causas y perfiles','Infantil y neonatal','Comparación','Mapa por UF','Serie histórica','Estandarización por edad','Metodología','Inicio']};
 const child=new Set(['infantil','neonatal','precoce','tardia','pos']);
 const compatible={'territorialProfile':'causes','comparisonHost':'comparison','mapHost':'map','trendHost':'series','stdHost':'standard','territorialMethods':'guide'};
 function mount(w,d){
  const host=d.getElementById('territorialReport');if(!host)return;
  const ls=labels[(d.documentElement.lang||'pt').split('-')[0]]||labels.pt;
  const nav=d.createElement('nav');nav.className='om-modules screen-only';nav.id='omModuleNav';nav.setAttribute('aria-label',ls[0]);
  const tag=d.createElement('span');tag.className='om-module-label';tag.textContent=ls[0];nav.append(tag);
  for(const [i,[key,icon,id]] of items.entries()){
   const a=d.createElement('a');a.href='#'+id;a.className='om-module-link om-tone-'+key;a.dataset.module=key;a.setAttribute('aria-label',ls[i+1]);const s=d.createElement('span');s.textContent=icon;s.setAttribute('aria-hidden','true');a.append(s,d.createTextNode(ls[i+1]));nav.append(a);
  }
  host.prepend(nav);
  const el=id=>d.getElementById(id);
  function visible(x){return !!x&&x.getClientRects().length>0&&!x.closest('[hidden]');}
  function open(key,update=true){
   const item=items.find(x=>x[0]===key);if(!item||!visible(host))return false;
   const [, ,id,toggle]=item;
   if(key==='infant'){
    const select=el('territorialProfileSelect');
    if(select&&!child.has(select.value)){select.value='infantil';select.dispatchEvent(new w.Event('change',{bubbles:true}));}
   }
   if(toggle){
    const b=el(toggle);
    // The existing map toggle atomically enables comparison and map.
    if(b&&b.getAttribute('aria-expanded')!=='true')b.click();
   }
   let target=el(id);
   if(!visible(target)&&key==='map')target=el('comparisonHost');
   if(!visible(target))return false;
   if(update){const u=new URL(w.location.href);u.hash=id;w.history.replaceState(null,'',u.pathname+u.search+u.hash);}
   for(const a of nav.querySelectorAll('a')){if(a.dataset.module===key)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
   const h=target.matches('h2,h3')?target:(target.querySelector('h2,h3')||target);h.setAttribute('tabindex','-1');h.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});return true;
  }
  nav.addEventListener('click',e=>{const a=e.target.closest('a[data-module]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();open(a.dataset.module);});
  // Initial deep links scroll only when the actual report/module becomes available.
  const h=w.location.hash.slice(1),key=compatible[h];
  if(key){
   const jump=()=>{if(!visible(host))return false;if(key==='map'&&!visible(el('mapHost')))return false;return open(key,false);};
   if(!jump()&&typeof w.MutationObserver==='function'){
    const observer=new w.MutationObserver(()=>{if(jump())observer.disconnect();});
    observer.observe(host,{attributes:true,childList:true,subtree:true,attributeFilter:['hidden','aria-expanded']});
    // Never scroll a later, unrelated selection after a failed load or user interaction.
    nav.addEventListener('click',()=>observer.disconnect(),{once:true});
    for(const id of ['yearSelect','geoSelect','territorialProfileSelect'])el(id)?.addEventListener('change',()=>observer.disconnect(),{once:true});
    w.setTimeout(()=>observer.disconnect(),15000);
   }
  }
  // The existing headings retain their scientific content and controls; use
  // accents on module boundaries, not on map scales or plotted measures.
  for(const [key,,id] of items)if(['comparison','map','series','standard'].includes(key))el(id)?.classList.add('om-module-section','om-tone-'+key);
  const profileSection=d.querySelector('.tr-screen-profile'), select=el('territorialProfileSelect');
  function styleProfile(){if(!profileSection||!select)return;profileSection.classList.add('om-module-section');profileSection.classList.toggle('om-tone-causes',!child.has(select.value));profileSection.classList.toggle('om-tone-infant',child.has(select.value));}
  select?.addEventListener('change',styleProfile);styleProfile();
  if(select&&typeof w.MutationObserver==='function')new w.MutationObserver(styleProfile).observe(select,{childList:true,subtree:true});
 }
 return {mount,items,labels,compatible};
});
