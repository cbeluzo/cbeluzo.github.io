/* Static hub enhancement: only recognized query parameters are shared. */
(function(){
 'use strict';const J=window.MortalidadeJourney;if(!J)return;
 const original=new URLSearchParams(location.search),ctx=J.validContext(original);
 const raw=J.context(original);
 for(const a of document.querySelectorAll('[data-task]')){
  const r=J.analysis(a.dataset.task,ctx||undefined);
  a.href='index.html?'+r.query+(r.anchor?'#'+r.anchor:'');
 }
 if(raw.size){
  const box=document.getElementById('omResume'),link=document.getElementById('omResumeLink'),caption=document.getElementById('omResumeContext');
  box.hidden=false;link.href='index.html?'+raw.toString();
  const L=document.documentElement.lang, labels=L==='en'?['National historical edition','Territorial edition','Year','Territory','Group']:L==='es'?['Edición nacional histórica','Edición territorial','Año','Territorio','Grupo']:['Edição nacional histórica','Edição territorial','Ano','Território','Grupo'];
  caption.textContent=ctx?[(ctx.has('uf')?labels[1]:labels[0]),labels[2]+' '+ctx.get('ano'),ctx.has('uf')?labels[3]+' '+ctx.get('uf'):'',ctx.has('grupo')?labels[4]+' '+ctx.get('grupo'):''].filter(Boolean).join(' · '):caption.dataset.invalid;
  for(const a of document.querySelectorAll('[data-language],[data-editorial]')){const u=new URL(a.href);u.search=raw.toString();a.href=u.href;}
 }
 const show=document.querySelector('a[href="#guia"]'),guide=document.getElementById('guia');
 if(show&&guide)show.addEventListener('click',()=>{guide.open=true;});
 if(location.hash==='#guia')guide.open=true;
})();
