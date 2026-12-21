/* OM-CR-005 / RD-03.01 — presentation of the existing territorial selectors.
 * No analytical state, calculation, fetch, history writes or parallel event handlers. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MortalidadeIntegratedContext=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const L={
  pt:{label:'Recorte do relatório',edit:'Alterar filtros',close:'Recolher filtros',pending:'Perfil a confirmar',unavailable:'Perfil indisponível',invalid:'Território inválido',scope:'A série histórica utiliza os anos de 2010 a 2025; a padronização utiliza todas as idades. As causas e opções específicas permanecem em cada módulo.'},
  en:{label:'Report selection',edit:'Edit filters',close:'Collapse filters',pending:'Profile pending verification',unavailable:'Profile unavailable',invalid:'Invalid territory',scope:'The historical series uses the years 2010–2025; age standardisation uses all ages. Causes and specific options remain in each module.'},
  es:{label:'Selección del informe',edit:'Editar filtros',close:'Contraer filtros',pending:'Perfil pendiente de verificación',unavailable:'Perfil no disponible',invalid:'Territorio no válido',scope:'La serie histórica utiliza los años 2010–2025; la estandarización usa todas las edades. Las causas y opciones específicas permanecen en cada módulo.'}
 };
 function selectedLabel(select){return select.value?String(select.selectedOptions?.[0]?.textContent||select.value).trim():'';}
 function describe(phase,year,geo,group,lang){
  const t=L[lang]||L.pt;
  return [year,geo||t.invalid,phase==='ready'?group||t.unavailable:phase==='loading'?t.pending:t.unavailable].join(' · ');
 }
 function mount(w,d){
  const el=id=>d.getElementById(id), host=el('territorialMain'),year=el('yearSelect'),geo=el('geoSelect'),group=el('territorialProfileSelect');
  const yearLabel=d.querySelector?.('label[for="yearSelect"]'),top=d.querySelector?.('.top');
  if(!host||!year||!geo||!group||!yearLabel||!top||!d.createComment||!geo.parentElement||!group.parentElement)return null;
  const lang=(d.documentElement.lang||'pt').split('-')[0],t=L[lang]||L.pt;
  const bar=d.createElement('details');bar.id='omContextBar';bar.className='om-context-bar screen-only';bar.hidden=true;
  // Fixed localized copy; no untrusted HTML. Values are read from the original select nodes.
  const summary=d.createElement('summary');
  const label=d.createElement('span');label.className='om-context-label';label.textContent=t.label;
  const value=d.createElement('span');value.className='om-context-value';value.id='omContextValue';value.setAttribute('aria-live','polite');value.setAttribute('aria-atomic','true');
  const action=d.createElement('span');action.className='om-context-edit';action.textContent=t.edit;
  summary.append(label,value,action);
  const body=d.createElement('div');body.className='om-context-body';
  const fields=d.createElement('div');fields.className='om-context-fields';
  const extra=['sexSelect','editionSelect'].map(el).filter(Boolean);if(extra.length)fields.classList.add('om-context-sex-fields');
  const slots=['year','geo','group',...extra.map(x=>x.id)].map(k=>{const x=d.createElement('div');x.className='om-context-field om-context-'+k;fields.append(x);return x;});
  const scope=d.createElement('p');scope.className='om-context-scope';scope.textContent=t.scope;
  body.append(fields,scope);bar.append(summary,body);host.prepend(bar);
  // The original controls, labels, options and installed listeners are moved,
  // not cloned. Comment anchors identify their exact positions in legacy mode.
  const placements=[[yearLabel,slots[0]],[year,slots[0]],[geo.parentElement,slots[1]],[group.parentElement,slots[2]],...extra.map((x,j)=>[x.parentElement,slots[j+3]])].map(([node,slot])=>{
   const anchor=d.createComment('OM-CR-005 control position');node.parentNode.insertBefore(anchor,node);return {node,slot,anchor};
  });
  let active=false,phase='loading';
  const root=d.documentElement;
  function measure(){
   if(!active)return;
   root.style.setProperty('--om-context-header',Math.ceil(top.getBoundingClientRect().height)+'px');
   root.style.setProperty('--om-context-height',Math.ceil(bar.getBoundingClientRect().height)+'px');
  }
  function refresh(){
   if(!active)return;
   const text=describe(phase,selectedLabel(year),selectedLabel(geo),selectedLabel(group),lang)+(extra.length?' · '+extra.map(selectedLabel).join(' · '):'');
   if(value.textContent!==text)value.textContent=text;
   group.disabled=phase!=='ready';measure();
  }
  function setMode(territorial,state='loading'){
   phase=state;
   if(territorial!==active){
    active=territorial;
    if(active){
     for(const {node,slot} of placements)slot.append(node);
     bar.hidden=false;root.classList.add('om-context-active');
    }else{
     bar.open=false;bar.hidden=true;group.disabled=false;
     for(const {node,anchor} of placements)anchor.parentNode.insertBefore(node,anchor.nextSibling);
     root.classList.remove('om-context-active');root.style.removeProperty('--om-context-header');root.style.removeProperty('--om-context-height');
    }
   }
   refresh();
  }
  bar.addEventListener('toggle',()=>{action.textContent=bar.open?t.close:t.edit;measure();});
  w.addEventListener('resize',measure);
  if(typeof w.ResizeObserver==='function'){const observer=new w.ResizeObserver(measure);observer.observe(top);observer.observe(bar);}
  return {setMode,refresh};
 }
 return {mount,describe,selectedLabel,L};
});
