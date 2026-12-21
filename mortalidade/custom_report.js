/* OM-CR-012: compose a read-only printable snapshot of verified report results. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.MortalidadeCustomReport=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const L={
 pt:{title:'Relatório personalizado',open:'Personalizar relatório / PDF',context:'Recorte da consulta',profiles:'Perfis etários',selectAll:'Selecionar todos',clear:'Limpar seleção',ranking:'Incluir tabelas de causas dos perfis',modules:'Módulos da consulta atual',comparison:'Comparação geográfica (tabela)',map:'Mapa por UF (com tabela de referência)',trend:'Série histórica (tabela)',chart:'Gráfico da série histórica',standard:'Padronização por idade',notReady:'Ative o módulo e aguarde resultados verificados na consulta.',moduleNote:'Os módulos mantêm a causa, o grupo etário e o indicador da consulta atual; a padronização usa todas as idades. O mapa inclui a tabela de referência e o gráfico da série inclui sua tabela.',required:'Metodologia, fontes, edição e limitações são sempre incluídas.',missing60:'O suplemento 60+ não foi verificado e não está disponível para seleção.',preview:'Pré-visualizar relatório',cancel:'Cancelar',back:'Voltar à consulta',print:'Imprimir / salvar PDF',choose:'Selecione pelo menos um perfil ou módulo disponível.',changed:'A consulta mudou. Feche e reabra a personalização.',snapshot:'Documento composto a partir dos resultados exibidos na consulta; não atualiza automaticamente. Perfis agregados e períodos sobrepostos não devem ser somados.',generated:'Data de composição',included:'Perfis incluídos',noProfiles:'Nenhum perfil etário individual selecionado.',citation:'Referência e versão dos dados',source:'Consulta de origem',archive:'Arquivo da edição',manifest:'Manifesto da edição',den:'Denominador populacional',legacy:'Para personalizar, abra a base territorial (Brasil). O relatório histórico mantém suas exportações originais.',profileTablesOff:'As tabelas de causas dos perfis foram omitidas por escolha do usuário.',status:'Situação da verificação',base:'Base territorial v1',preliminary:'2025: dados preliminares quando presentes na série.'},
 en:{title:'Custom report',open:'Customize report / PDF',context:'Query selection',profiles:'Age profiles',selectAll:'Select all',clear:'Clear selection',ranking:'Include profile cause-of-death tables',modules:'Current query modules',comparison:'Geographic comparison (table)',map:'Map by federative unit (with reference table)',trend:'Time series (table)',chart:'Time series chart',standard:'Age standardization',notReady:'Activate the module and wait for verified results in the query.',moduleNote:'Modules retain the cause, age group and indicator of the current query; standardization uses all ages. The map includes its reference table and the time series chart includes its table.',required:'Methods, sources, edition and limitations are always included.',missing60:'The 60+ supplement was not verified and is unavailable for selection.',preview:'Preview report',cancel:'Cancel',back:'Back to query',print:'Print / save PDF',choose:'Select at least one profile or available module.',changed:'The query changed. Close and reopen customization.',snapshot:'Document composed from the displayed query results; it does not update automatically. Overlapping age aggregates and periods must not be added.',generated:'Composition date',included:'Included profiles',noProfiles:'No individual age profile selected.',citation:'Reference and data version',source:'Source query',archive:'Edition archive',manifest:'Edition manifest',den:'Population denominator',legacy:'To customize, open the territorial Brazil edition. The historical report retains its original exports.',profileTablesOff:'Profile cause-of-death tables were omitted by user choice.',status:'Verification status',base:'Territorial data v1',preliminary:'2025: preliminary data when included in the series.'},
 es:{title:'Informe personalizado',open:'Personalizar informe / PDF',context:'Selección de la consulta',profiles:'Perfiles etarios',selectAll:'Seleccionar todos',clear:'Limpiar selección',ranking:'Incluir tablas de causas de los perfiles',modules:'Módulos de la consulta actual',comparison:'Comparación geográfica (tabla)',map:'Mapa por unidad federativa (con tabla de referencia)',trend:'Serie histórica (tabla)',chart:'Gráfico de la serie histórica',standard:'Estandarización por edad',notReady:'Active el módulo y espere resultados verificados en la consulta.',moduleNote:'Los módulos mantienen la causa, el grupo etario y el indicador de la consulta actual; la estandarización usa todas las edades. El mapa incluye su tabla de referencia y el gráfico de la serie incluye su tabla.',required:'Se incluyen siempre métodos, fuentes, edición y limitaciones.',missing60:'El suplemento 60+ no se verificó y no está disponible para selección.',preview:'Vista previa del informe',cancel:'Cancelar',back:'Volver a la consulta',print:'Imprimir / guardar PDF',choose:'Seleccione al menos un perfil o módulo disponible.',changed:'La consulta cambió. Cierre y vuelva a abrir la personalización.',snapshot:'Documento compuesto a partir de los resultados mostrados; no se actualiza automáticamente. No se deben sumar agregados etarios y períodos superpuestos.',generated:'Fecha de composición',included:'Perfiles incluidos',noProfiles:'No se seleccionó ningún perfil etario individual.',citation:'Referencia y versión de los datos',source:'Consulta de origen',archive:'Archivo de la edición',manifest:'Manifiesto de la edición',den:'Denominador poblacional',legacy:'Para personalizar, abra la edición territorial de Brasil. El informe histórico conserva sus exportaciones originales.',profileTablesOff:'Las tablas de causas de los perfiles se omitieron por elección del usuario.',status:'Estado de verificación',base:'Base territorial v1',preliminary:'2025: datos preliminares cuando estén incluidos en la serie.'}
 };
 const modules=['comparison','map','trend','chart','standard'];
 const specs={comparison:['cmpResult','comparisonHost','cmp-ready','cmpStatus'],map:['mapResult','mapHost',null,'mapStatus'],trend:['trendResult','trendHost','trend-ready','trendStatus'],standard:['stdResult','stdHost','std-ready','stdStatus']};
 function selection(ids,available,requested,enabled){
  const profiles=available.filter(id=>ids.includes(id));
  const chosen=modules.filter(id=>requested.includes(id)&&enabled.includes(id));
  if(chosen.includes('map')&&!enabled.includes('comparison'))chosen.splice(chosen.indexOf('map'),1);
  if(chosen.includes('chart')&&!enabled.includes('trend'))chosen.splice(chosen.indexOf('chart'),1);
  if(chosen.includes('map')&&!chosen.includes('comparison'))chosen.unshift('comparison');
  if(chosen.includes('chart')&&!chosen.includes('trend'))chosen.push('trend');
  return {profiles,modules:modules.filter(k=>chosen.includes(k))};
 }
 function staticCopy(d,source,prefix){
  const clone=source.cloneNode(true);
  clone.removeAttribute('id');clone.removeAttribute('hidden');
  // Retain scientific print labels, but remove screen-only controls and duplicate IDs.
  clone.querySelectorAll('.screen-only,script,style,input,select,textarea').forEach(e=>e.remove());
  clone.querySelectorAll('.print-only').forEach(e=>e.classList.remove('print-only'));
  clone.querySelectorAll('button').forEach(e=>{const span=d.createElement('span');span.textContent=e.textContent;e.replaceWith(span);});
  const ids=new Map();
  clone.querySelectorAll('[id]').forEach(e=>{const old=e.id;ids.set(old,prefix+old);e.id=prefix+old;});
  clone.querySelectorAll('*').forEach(e=>{
   for(const a of Array.from(e.attributes)){
    if(a.name==='tabindex'||a.name.startsWith('data-')||a.name.startsWith('on')||a.name==='aria-pressed'||a.name==='aria-current'||a.name==='aria-controls')e.removeAttribute(a.name);
    else if(a.name==='role'&&a.value==='button')e.removeAttribute('role');
    else if(a.name==='aria-labelledby'||a.name==='aria-describedby')e.setAttribute(a.name,a.value.split(/\s+/).map(x=>ids.get(x)||x).join(' '));
    else if(a.value.includes('url(#'))e.setAttribute(a.name,a.value.replace(/url\(#([^)]*)\)/g,(_,x)=>'url(#'+(ids.get(x)||x)+')'));
   }
  });
  return clone;
 }
 function mount({window:w,document:d,report,standard}){
  const el=id=>d.getElementById(id),R=w.MortalidadeReport,C=w.MortalidadeCitation;
  const host=d.querySelector('.tr-actions');if(!host||!R||!C)return;
  const lang=(d.documentElement.lang||'pt').split('-')[0],t=L[lang]||L.pt,i=R.locale(lang);
  const dict=R.labels(lang==='pt'?w.MortalidadeCidPT:w.MortalidadeCidLocales?.[lang],lang);
  const node=(tag,text,cls)=>{const e=d.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  const button=(text,id,cls='btn')=>{const e=node('button',text,cls);e.type='button';e.id=id;return e;};
  const trigger=button(t.open,'omCustomOpen','btn screen-only');host.append(trigger);
  // The archived national edition remains untouched; the adjacent existing
  // territorial-Brazil action supplies the supported national scope.
  el('territorialBrazil')?.setAttribute('title',t.legacy);
  const dialog=node('dialog',null,'om-custom-dialog screen-only');dialog.id='omCustomDialog';dialog.setAttribute('aria-labelledby','omCustomTitle');
  const title=node('h2',t.title);title.id='omCustomTitle';title.tabIndex=-1;
  const context=node('p',null,'om-custom-context');context.id='omCustomContext';
  const warning=node('p',null,'tr-warning');warning.hidden=true;
  const field=(label,id)=>{const f=node('fieldset');f.id=id;f.append(node('legend',label));return f;};
  const ages=field(t.profiles,'omCustomProfiles'),ageGrid=node('div',null,'om-custom-age-grid');
  const ageActions=node('div',null,'om-custom-actions');const all=button(t.selectAll,'omCustomAll'),none=button(t.clear,'omCustomNone');ageActions.append(all,none);ages.append(ageActions,ageGrid);
  const check=(group,id,label,checked=false,disabled=false)=>{
   const row=node('label',null,'om-custom-check'),input=node('input');input.type='checkbox';input.value=id;input.name=group;input.checked=checked;input.disabled=disabled;row.append(input,node('span',label));return {row,input};
  };
  const rank=check('option','ranking',t.ranking,true);ages.append(rank.row);
  const mod=field(t.modules,'omCustomModules'),modGrid=node('div',null,'om-custom-mod-grid');
  mod.append(node('p',t.moduleNote,'muted'),modGrid,node('p',t.notReady,'muted'));
  const feedback=node('p',null,'tr-warning');feedback.id='omCustomFeedback';feedback.setAttribute('role','alert');feedback.hidden=true;
  const actions=node('div',null,'om-custom-actions'),preview=button(t.preview,'omCustomPreview','btn primary'),cancel=button(t.cancel,'omCustomCancel');actions.append(preview,cancel);
  dialog.append(title,context,warning,ages,mod,node('p',t.required,'muted'),feedback,actions);d.body.append(dialog);
  const output=node('main',null,'om-custom-output');output.id='omCustomOutput';output.hidden=true;d.body.append(output);
  let opened=null,scroll=0,priorTitle='',priorFocus=null;
  function visible(id){const e=el(id);return e&&!e.closest('[hidden]');}
  function moduleReady(id){
   if(id==='chart')return moduleReady('trend')&&!!el('trendResult').querySelector('svg.trend-chart');
   const [result,section,ready]=specs[id];return !!(visible(result)&&visible(section)&&(!ready||el(section).classList.contains(ready))&&(id!=='map'||el(result).querySelector('svg.uf-map-svg')&&moduleReady('comparison')));
  }
  const inputs=(parent)=>Array.from(parent.querySelectorAll('input[type=checkbox]'));
  function update(){
   const map=modGrid.querySelector('[value=map]'),cmp=modGrid.querySelector('[value=comparison]'),chart=modGrid.querySelector('[value=chart]'),trend=modGrid.querySelector('[value=trend]');
   if(map?.checked)cmp.checked=true;if(chart?.checked)trend.checked=true;
   if(cmp)cmp.disabled=!!map?.checked||!opened?.enabled.includes('comparison');
   if(trend)trend.disabled=!!chart?.checked||!opened?.enabled.includes('trend');
   preview.disabled=!inputs(ageGrid).some(x=>x.checked)&&!inputs(modGrid).some(x=>x.checked&&!x.disabled);
   rank.input.disabled=!inputs(ageGrid).some(x=>x.checked);
  }
  function open(){
   const payload=report.payload();if(!payload)return;
   opened={payload,group:report.group(),url:w.location.href,geo:w.MortalidadeGeography.catalogue(lang).find(x=>x.code===payload.code)?.name||el('geoSelect').selectedOptions[0].textContent,enabled:modules.filter(moduleReady)};
   context.textContent=opened.geo+' · '+payload.year+' · '+i.status(payload)+' · '+(payload.analysisEdition||payload.supplement?.version||t.base)+R.analysisLabel(payload,lang);
   warning.hidden=!payload.supplementUnavailable;warning.textContent=t.missing60;
   ageGrid.replaceChildren();modGrid.replaceChildren();feedback.hidden=true;rank.input.checked=true;
   const ordered=R.profiles(payload),priority=[opened.group,'all','60+','90+','infantil','neonatal','precoce','tardia','pos'];
   const displayOrder=[...new Set([...priority,...ordered.map(x=>x.id)])].filter(id=>ordered.some(x=>x.id===id));
   for(const id of displayOrder)ageGrid.append(check('profile',id,i.title(id),id===opened.group).row);
   for(const k of modules)modGrid.append(check('module',k,t[k],false,!opened.enabled.includes(k)).row);
   update();dialog.showModal();title.focus({preventScroll:true});dialog.scrollTop=0;ageGrid.scrollTop=0;
  }
  function showError(msg){feedback.textContent=msg;feedback.hidden=false;}
  function selected(parent){return inputs(parent).filter(x=>x.checked&&!x.disabled).map(x=>x.value);}
  function addStatus(section,key){
   const status=el(specs[key][3]);if(status?.textContent){const n=node('p',t.status+': '+status.textContent,'tr-small om-custom-status');const heading=section.querySelector('h3');if(heading)heading.after(n);else section.prepend(n);}
  }
  function appendModule(root,key,sel){
   const [id]=specs[key],section=node('section',null,'om-custom-section');section.dataset.customModule=key;
   const clone=staticCopy(d,el(id),'custom-'+key+'-');
   if(key==='trend'&&!sel.modules.includes('chart'))clone.querySelectorAll('.trend-chart-wrap,.trend-legend').forEach(x=>x.remove());
   // The standardized table reports population-based rates; preserve each
   // observed population denominator in the printable table without recalculation.
   if(key==='standard'){
    const rows=standard?.rows()||[],table=clone.querySelector('table'),series=new URL(opened.url).searchParams.get('pad_view')==='series';
    const index=series?2:1,head=table?.tHead?.rows[0];
    if(head){const th=node('th',t.den,'num om-custom-den');head.insertBefore(th,head.cells[index]);
     Array.from(table.tBodies[0].rows).forEach((tr,j)=>{const r=rows[j],td=node('td',i.fmt(r?.status==='verified'?r.denominator:null),'num om-custom-den');tr.insertBefore(td,tr.cells[index]);});
    }
   }
   section.append(clone);addStatus(section,key);root.append(section);
  }
  function provenance(root,sel){
   const p=opened.payload,groups=new Set(sel.profiles);
   if(sel.modules.some(k=>['comparison','map','trend','chart'].includes(k)))groups.add(opened.group);
   if(sel.modules.includes('standard'))groups.add('all');
   const section=node('section',null,'om-custom-section om-custom-provenance');
   section.append(node('h3',t.citation));
   if(p.analysisEdition){section.append(node('p',R.analysisLabel(p,lang)));section.append(node('p',C.EXP[lang].note));for(const [j,h] of R.analysisFields(p).entries())section.append(node('p',R.analysisColumns[j]+': '+h,'tr-hashes'));}
   const addLink=(label,url)=>{const row=node('p');row.append(node('strong',label+': '));const a=node('a',url);a.href=url;row.append(a);section.append(row);};
   for(const group of groups){
    const params=new URLSearchParams({ano:String(p.year),uf:p.code,grupo:group});
    if(p.analysisEdition){params.set('edicao',p.analysisEdition);params.set('sexo',p.analysisSex);}
    const source=new URL(opened.url).searchParams;
    if(group===opened.group)for(const k of ['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind']){
     const include=k.startsWith('cmp')?sel.modules.includes('comparison'):sel.modules.includes('trend');
     if(include&&source.has(k)&&(!['cmp_map','cmp_metric'].includes(k)||sel.modules.includes('map')))params.set(k,source.get(k));
    }
    if(group==='all'&&sel.modules.includes('standard'))for(const k of ['pad','pad_cid','pad_scope','pad_view'])if(source.has(k))params.set(k,source.get(k));
    if(sel.profiles.includes(group)&&rank.input.checked&&report.rankLevel?.()!=='category'&&report.rankLevel?.())params.set('rank_level',report.rankLevel());
    w.MortalidadeCIDGroups?.stamp(params);
    const record=C.makeRecord(C.normalizeSelection(params),'selection',lang,C.localDate());
    const ref=C.references(record)[lang==='pt'?'abnt':'apa'];
    section.append(node('p',ref.before+ref.title+ref.after));
    section.append(node('p','SHA-256 ('+i.title(group)+'): '+record.selectedDataSHA256,'tr-hashes'));
    if(record.groupingCatalogSHA256)section.append(node('p','CID-10 '+record.groupingCatalogVersion+' · SHA-256: '+record.groupingCatalogSHA256,'tr-hashes'));
    if(record.baseSelectedDataSHA256)section.append(node('p','SHA-256 ('+(record.versioned?'base':'v1')+'): '+record.baseSelectedDataSHA256,'tr-hashes'));
    if(record.versioned){section.append(node('p','SHA-256 (60+): '+record.supplementarySelectedDataSHA256,'tr-hashes'));section.append(node('p','Query: '+record.reproductionQuery,'tr-hashes'));section.append(node('p','Git commit: '+record.archivedDataCommit,'tr-hashes'));}
    // Archive and manifest are repeated only when the edition changes.
    if(!section.querySelector('[data-edition="'+record.version+'"]')){
     const h=node('p','SHA-256 ('+t.manifest+'): '+record.dataManifestSHA256,'tr-hashes');h.dataset.edition=record.version;section.append(h);
     addLink(t.archive,record.archivedDataURL);addLink(t.manifest,record.dataManifestURL);
    }
   }
   root.append(section);
  }
  function render(){
   if(!opened||report.payload()!==opened.payload||report.group()!==opened.group||w.location.href!==opened.url){showError(t.changed);return;}
   const p=opened.payload,available=R.profiles(p),requested=selected(modGrid);
   if(requested.some(k=>!moduleReady(k))){showError(t.changed);return;}
   const sel=selection(selected(ageGrid),available.map(x=>x.id),requested,modules.filter(moduleReady));
   if(!sel.profiles.length&&!sel.modules.length){showError(t.choose);return;}
   const body=node('div',null,'om-custom-document'),head=node('header',null,'om-custom-header');
   head.append(node('p',t.generated+': '+C.localDate(),'muted'),node('h1',t.title),node('p',context.textContent,'om-custom-context'),node('p',sel.profiles.length?t.included+': '+sel.profiles.map(i.title).join(' · '):t.noProfiles),node('p',t.snapshot,'tr-small'));
   if(sel.profiles.length&&!rank.input.checked)head.append(node('p',t.profileTablesOff,'tr-small'));
   if(p.supplementUnavailable)head.append(node('p',t.missing60,'tr-warning'));
   body.append(head);
   for(const id of sel.profiles){
    const section=node('section',null,'om-custom-section om-custom-profile');section.dataset.customProfile=id;
    section.innerHTML=R.profileHTML(p,available.find(x=>x.id===id),dict,opened.geo,lang,report.rankLevel?.()||'category');
    if(!rank.input.checked){section.querySelector('.table-wrap')?.remove();section.querySelector('.om-group-rank')?.remove();}
    body.append(section);
   }
   // Map and series graph always retain their numerical tables and notes.
   for(const k of ['map','comparison','trend','standard'])if(sel.modules.includes(k))appendModule(body,k,sel);
   const methods=node('section',null,'om-custom-section');methods.dataset.customModule='methods';methods.innerHTML=R.methodsHTML(p,lang);body.append(methods);
   provenance(body,sel);
   const bar=node('div',null,'om-custom-toolbar screen-only'),back=button(t.back,'omCustomBack'),print=button(t.print,'omCustomPrint','btn primary');bar.append(back,print);
   if(p.analysisEdition)output.dataset.analysisEdition=p.analysisEdition;else delete output.dataset.analysisEdition;output.replaceChildren(bar,body);dialog.close();priorTitle=d.title;priorFocus=trigger;scroll=w.scrollY;output.hidden=false;d.documentElement.classList.add('om-custom-preview');d.title=t.title+' — '+opened.geo+' — '+p.year;w.scrollTo({top:0,left:0,behavior:'instant'});back.focus({preventScroll:true});
   back.addEventListener('click',leave);print.addEventListener('click',()=>w.print());
  }
  function leave(){
   if(output.hidden)return;
   d.documentElement.classList.remove('om-custom-preview');output.hidden=true;output.replaceChildren();d.title=priorTitle;w.scrollTo({top:scroll,left:0,behavior:'instant'});priorFocus?.focus({preventScroll:true});
  }
  trigger.addEventListener('click',open);cancel.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{if(output.hidden)trigger.focus();});
  all.addEventListener('click',()=>{inputs(ageGrid).forEach(x=>x.checked=true);update();});none.addEventListener('click',()=>{inputs(ageGrid).forEach(x=>x.checked=false);update();});
  dialog.addEventListener('change',update);preview.addEventListener('click',render);
  w.addEventListener('keydown',e=>{if(e.key==='Escape'&&!output.hidden){e.preventDefault();leave();}});
 }
 return {L,selection,staticCopy,mount};
});
