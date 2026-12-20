/* OM-RF-060/061: URL-only guide state; no data fetch, storage or analytics. */
(function(root,factory){
 const J=typeof module==='object'&&module.exports?require('./journey_entry.js'):root.MortalidadeJourney;
 const api=factory(J);if(typeof module==='object'&&module.exports)module.exports=api;else api.mount(root,document);
})(typeof globalThis!=='undefined'?globalThis:this,function(J){
 'use strict';
 const step=hash=>/^#passo-[1-5]$/.test(hash||'')?Number(hash.at(-1)):1;
 const fallback='index.html?ano=2025&uf=0&grupo=all';
 function links(query,hash){
  const raw=J.context(query),valid=J.validContext(raw),suffix=raw.size?'?'+raw.toString():'',st=step(hash);
  return {raw:raw.toString(),valid:!!valid&&raw.size>0,step:st,suffix,home:'inicio.html'+suffix,resume:raw.size?'index.html'+suffix:fallback,method:valid?.has('uf')?'index.html'+suffix+'#territorialMethods':valid?'index.html'+suffix+'#metodo':fallback+'#territorialMethods'};
 }
 function mount(w,d){
  if(!J)return;
  const state=links(w.location.search,w.location.hash),message=d.getElementById('omGuideContext');
  for(const a of d.querySelectorAll('[data-guide-home]'))a.href=state.home;
  for(const a of d.querySelectorAll('[data-guide-explore]'))a.href='explorar.html'+state.suffix;
  for(const a of d.querySelectorAll('[data-guide-done]'))a.href=state.valid?state.resume:state.home;
  for(const a of d.querySelectorAll('[data-guide-resume]')){a.href=state.resume;if(state.valid)a.textContent=a.dataset.resume;}
  if(state.raw){message.hidden=false;message.textContent=state.valid?message.dataset.valid:message.dataset.invalid;}
  for(const a of d.querySelectorAll('[data-guide-method]'))a.href=state.method;
  for(const a of d.querySelectorAll('[data-guide-glossary]')){const p=new URLSearchParams(state.valid?state.raw:'');p.set('retorno','guia');a.href='glossario.html?'+p.toString();}
  for(const a of d.querySelectorAll('[data-guide-cite]')){const u=new URL(a.href,w.location.href);u.search=state.raw;a.href=u.href;}
  const panels=[...d.querySelectorAll('[data-guide-panel]')],nav=[...d.querySelectorAll('[data-guide-step]')];
  function show(focus){
   const n=step(w.location.hash);
   for(const p of panels)p.hidden=Number(p.dataset.guidePanel)!==n;
   for(const a of nav){if(Number(a.dataset.guideStep)===n)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');}
   for(const a of d.querySelectorAll('.om-skip'))a.href='#passo-'+n;
   for(const a of d.querySelectorAll('[data-guide-lang]')){const u=new URL(a.href,w.location.href);u.search=state.raw;u.hash='passo-'+n;a.href=u.href;}
   if(focus){const current=panels.find(p=>Number(p.dataset.guidePanel)===n);const h=current?.querySelector('h2');h?.focus({preventScroll:true});current?.scrollIntoView({block:'start',behavior:'auto'});}
  }
  show(false);w.addEventListener('hashchange',()=>show(true));
 }
 return {step,links,mount};
});
