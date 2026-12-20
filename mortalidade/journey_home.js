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
  const names={12:'Acre',27:'Alagoas',16:'Amapá',13:'Amazonas',29:'Bahia',23:'Ceará',53:'Distrito Federal',32:'Espírito Santo',52:'Goiás',21:'Maranhão',51:'Mato Grosso',50:'Mato Grosso do Sul',31:'Minas Gerais',15:'Pará',25:'Paraíba',41:'Paraná',26:'Pernambuco',22:'Piauí',33:'Rio de Janeiro',24:'Rio Grande do Norte',43:'Rio Grande do Sul',11:'Rondônia',14:'Roraima',42:'Santa Catarina',35:'São Paulo',28:'Sergipe',17:'Tocantins'};
  const areas=L==='en'?['Brazil','North','Northeast','Southeast','South','Central-West']:L==='es'?['Brasil','Norte','Nordeste','Sudeste','Sur','Centro-Oeste']:['Brasil','Norte','Nordeste','Sudeste','Sul','Centro-Oeste'];
  const groups=L==='en'?['All ages','Infant','Neonatal','Early neonatal','Late neonatal','Post-neonatal']:L==='es'?['Todas las edades','Infantil','Neonatal','Neonatal precoz','Neonatal tardía','Posneonatal']:['Todas as idades','Infantil','Neonatal','Neonatal precoce','Neonatal tardia','Pós-neonatal'];
  function groupName(g){const i=['all','infantil','neonatal','precoce','tardia','pos'].indexOf(g);return i>=0?groups[i]:g==='90+'||g==='60+'||g==='100'?g:g+'–'+(Number(g)+4);}
  caption.textContent=ctx?[(ctx.has('uf')?labels[1]:labels[0]),labels[2]+' '+ctx.get('ano'),ctx.has('uf')?labels[3]+' '+(areas[Number(ctx.get('uf'))]||names[ctx.get('uf')]||ctx.get('uf')):areas[0],ctx.has('grupo')?labels[4]+' '+groupName(ctx.get('grupo')):''].filter(Boolean).join(' · '):caption.dataset.invalid;
  for(const a of document.querySelectorAll('[data-language],[data-editorial]')){const u=new URL(a.href);u.search=raw.toString();a.href=u.href;}
 }
 const show=document.querySelector('a[href="#guia"]'),guide=document.getElementById('guia');
 if(show&&guide)show.addEventListener('click',()=>{guide.open=true;});
 if(location.hash==='#guia')guide.open=true;
})();
