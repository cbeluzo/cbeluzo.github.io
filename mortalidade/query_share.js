/* OM-CR-011 / RD-03.03 — share the effective report selection, not a snapshot of results.
 * Reuses the canonical module parameters and the frozen citation metadata.
 * No requests, storage, new estimators or third-party sharing endpoints. */
(function(root,factory){
 const node=typeof module==='object'&&module.exports;
 const api=factory(node?require('./citation.js'):root.MortalidadeCitation,node?require('./project_navigation.js'):root.MortalidadeProjectNav);
 if(node)module.exports=api;else{root.MortalidadeQueryShare=api;api.mount(root,root.document);}
})(typeof globalThis!=='undefined'?globalThis:this,function(C,N){
 'use strict';
 const fields={share_edition:'version',share_manifest:'dataManifestSHA256',share_payload:'selectedDataSHA256'};
 const candidateFields={share_sex:'sex',share_base:'baseSelectedDataSHA256',share_60plus:'supplementarySelectedDataSHA256',share_archive:'archivedDataCommit',share_context:'reproductionQuery'};
 const allShareKeys=[...Object.keys(fields),...Object.keys(candidateFields),'share_grouping'];
 const candidateText={
  pt:{note:'Link interativo da edição por sexo. Para citar ou reproduzir posteriormente, utilize o arquivo imutável, os parâmetros e os hashes. 2025 revisado permanece preliminar.',matched:'Os parâmetros e hashes correspondem ao catálogo versionado arquivado; aguarde a verificação dos dados do relatório.',mismatch:'Os parâmetros, sexo ou hashes não correspondem ao catálogo versionado arquivado. Não trate esta consulta como reprodução da referência original.',sex:'Sexo',plus:'SHA-256 do recorte 60+',commit:'Commit do arquivo'},
  en:{note:'Interactive link for the sex-stratified edition. For citation and later reproduction, use the immutable archive, parameters and hashes. Revised 2025 remains preliminary.',matched:'Parameters and hashes match the archived versioned catalogue; wait for the report data verification.',mismatch:'Parameters, sex or hashes do not match the archived versioned catalogue. Do not treat this query as a reproduction of the original reference.',sex:'Sex',plus:'60+ payload SHA-256',commit:'Archive commit'},
  es:{note:'Enlace interactivo de la edición por sexo. Para citar o reproducir posteriormente, utilice el archivo inmutable, los parámetros y los hashes. 2025 revisado sigue siendo preliminar.',matched:'Los parámetros y hashes coinciden con el catálogo experimental archivado; espere la verificación de datos del informe.',mismatch:'Los parámetros, sexo o hashes no coinciden con el catálogo experimental archivado. No trate esta consulta como reproducción de la referencia original.',sex:'Sexo',plus:'SHA-256 del recorte 60+',commit:'Commit del archivo'}
 };
 function assertions(s,r){return {...Object.fromEntries(Object.entries(fields).map(([k,f])=>[k,r[f]])),...(s.experimental?Object.fromEntries(Object.entries(candidateFields).map(([k,f])=>[k,f==='sex'?s.sex:r[f]])): {}),...(r.groupingCatalogSHA256?{share_grouping:r.groupingCatalogSHA256}:{})};}
 const anchors={national:['visao','infantil','perfis','metodo','discussao','fontes'],territorial:['territorialMain','territorialOverview','territorialProfile','territorialMethods','comparisonHost','mapHost','trendHost','stdHost']};
 const requires={comparisonHost:'cmp',mapHost:'cmp_map',trendHost:'serie',stdHost:'pad'};
 const L={
  pt:{share:'Compartilhar consulta',title:'Compartilhar consulta',link:'Link da consulta',copy:'Copiar link',close:'Fechar',copied:'Link copiado.',manual:'Selecione e copie o link manualmente.',unavailable:'A consulta ainda não está disponível para compartilhamento.',edition:'Edição dos dados',provenance:'Proveniência técnica (SHA-256)',manifest:'SHA-256 do manifesto',payload:'SHA-256 do recorte de referência',baseManifest:'SHA-256 do manifesto base',basePayload:'SHA-256 do recorte base',archive:'Dados e documentação arquivados',citation:'Como citar esta consulta',note:'O link reproduz os filtros e os módulos, não uma captura dos resultados. A edição e os hashes de referência são conferidos ao abrir o link; o relatório verifica os dados conforme seu método. Para preservar os resultados de uma edição, guarde também a citação e os arquivos arquivados.',matched:'Os metadados de edição e hashes informados pelo link correspondem ao catálogo publicado. Consulte o estado de verificação dos dados no relatório.',mismatch:'A edição, os hashes ou o recorte informados pelo link não correspondem ao catálogo publicado. A consulta pode abrir com dados ou filtros diferentes; não trate os resultados como uma reprodução da edição original.'},
  en:{share:'Share query',title:'Share query',link:'Query link',copy:'Copy link',close:'Close',copied:'Link copied.',manual:'Select and copy the link manually.',unavailable:'This query is not ready to share.',edition:'Data edition',provenance:'Technical provenance (SHA-256)',manifest:'Manifest SHA-256',payload:'Reference selection SHA-256',baseManifest:'Base manifest SHA-256',basePayload:'Base selection SHA-256',archive:'Archived data and documentation',citation:'How to cite this query',note:'The link reproduces filters and modules, not a snapshot of results. Edition and reference hashes are checked when opening the link; the report verifies data according to its method. To preserve an edition’s results, also keep the citation and archived files.',matched:'The edition and hashes in the link match the published catalogue. See the data verification status in the report.',mismatch:'The edition, hashes or selection in the link do not match the published catalogue. The query may open with different data or filters; do not treat the results as a reproduction of the original edition.'},
  es:{share:'Compartir consulta',title:'Compartir consulta',link:'Enlace de la consulta',copy:'Copiar enlace',close:'Cerrar',copied:'Enlace copiado.',manual:'Seleccione y copie el enlace manualmente.',unavailable:'La consulta aún no está disponible para compartir.',edition:'Edición de los datos',provenance:'Procedencia técnica (SHA-256)',manifest:'SHA-256 del manifiesto',payload:'SHA-256 del recorte de referencia',baseManifest:'SHA-256 del manifiesto base',basePayload:'SHA-256 del recorte base',archive:'Datos y documentación archivados',citation:'Cómo citar esta consulta',note:'El enlace reproduce filtros y módulos, no una captura de los resultados. La edición y los hashes de referencia se comprueban al abrir el enlace; el informe verifica los datos según su método. Para conservar los resultados de una edición, guarde también la cita y los archivos archivados.',matched:'La edición y los hashes del enlace coinciden con el catálogo publicado. Consulte el estado de verificación de los datos en el informe.',mismatch:'La edición, los hashes o el recorte del enlace no coinciden con el catálogo publicado. La consulta puede abrir con datos o filtros distintos; no trate los resultados como una reproducción de la edición original.'}
 };
 function anchorFor(hash,s){
  const key=String(hash||'').replace(/^#/,'');
  return anchors[s.edition].includes(key)&&(!requires[key]||s.params.get(requires[key])==='1')?'#'+key:'';
 }
 function makeLink({href,params,lang='pt',anchor,date=C.localDate()}){
  const selection=C.normalizeSelection(params);
  if(!selection.valid)return null;
  const record=C.makeRecord(selection,'selection',lang,date),u=new URL('index.html',href);
  u.search=selection.params.toString();
  for(const [key,value] of Object.entries(assertions(selection,record)))u.searchParams.set(key,value);
  u.hash=anchorFor(anchor??new URL(href).hash,selection);
  const citation=new URL(lang==='en'?'cite.html':'citar.html',href);
  citation.search=selection.params.toString();
  return {url:u.href,record,selection,citation:citation.href};
 }
 function checkIncoming(input){
  const q=new URLSearchParams(input);
  if(!allShareKeys.some(k=>q.has(k)))return 'none';
  try{
   const s=C.normalizeSelection(q);
   if(!s.valid)return 'mismatch';
   const r=C.makeRecord(s,'selection','pt','2026-12-20');
   const expected=assertions(s,r);return allShareKeys.every(k=>Object.hasOwn(expected,k)?q.getAll(k).length===1&&q.get(k)===expected[k]:!q.has(k))?'matched':'mismatch';
  }catch{return 'mismatch';}
 }
 function effective(w,d){
  const query=new URLSearchParams(w.location.search);
  const el=id=>d.getElementById(id),year=el('yearSelect');
  if(!year||year.disabled||!year.value)return null;
  const territorial=!el('territorialMain').hidden;
  const p=new URLSearchParams({ano:year.value});
  if(territorial){
   const geo=el('geoSelect'),group=el('territorialProfileSelect');
   if(el('territorialReport').hidden||group.disabled||!geo.value||!group.value)return null;
   p.set('uf',geo.value);p.set('grupo',group.value);
   // The existing filter controller writes the actual, normalized module state.
   for(const [key,value] of N.context(w.location.search))if(!p.has(key))p.set(key,value);
  }else{
   const group=el('profileSelect');
   if(el('nationalMain').hidden||!group.value||query.has('edicao')||query.has('sexo'))return null;
   p.set('grupo',group.value);
  }
  return C.normalizeSelection(p).valid?p:null;
 }
 async function copy(w,input,feedback,t){
  try{
   if(!w.navigator?.clipboard?.writeText)throw Error('Clipboard unavailable');
   await w.navigator.clipboard.writeText(input.value);
   feedback.textContent=t.copied;
  }catch{input.focus();input.select();feedback.textContent=t.manual;}
 }
 function mount(w,d){
  const el=id=>d.getElementById(id),root=el('territorialMain');
  if(!root||!el('nationalActions')||!C||!N)return;
  const lang=(d.documentElement.lang||'pt').split('-')[0],t=L[lang]||L.pt;
  const node=(tag,text,cls)=>{const e=d.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
  // Consume incoming provenance assertions before the controller canonicalizes
  // filters. Keep the validation notice; do not leave stale hashes when users
  // change year/UF/group. Sharing again always reconstructs the complete link.
  const incoming=new URL(w.location.href),check=checkIncoming(incoming.search);
  if(check!=='none'){
   const candidate=incoming.searchParams.has('edicao')||incoming.searchParams.has('sexo')||incoming.searchParams.has('share_sex');
   const notice=node('p',candidate?(candidateText[lang]||candidateText.pt)[check]:t[check],'om-share-notice screen-only'+(check==='mismatch'?' om-share-warning':''));
   notice.id='omShareNotice';notice.setAttribute('role',check==='mismatch'?'alert':'status');
   d.querySelector('.hero .shell').append(notice);
   for(const k of allShareKeys)incoming.searchParams.delete(k);
   w.history.replaceState(w.history.state,'',incoming.pathname+incoming.search+incoming.hash);
  }
  const dialog=node('dialog',null,'om-share-dialog screen-only');dialog.id='omShareDialog';dialog.setAttribute('aria-labelledby','omShareTitle');
  const heading=node('h2',t.title);heading.id='omShareTitle';
  const summary=node('p',null,'om-share-summary');summary.id='omShareSummary';
  const label=node('label',t.link);label.htmlFor='omShareURL';
  const input=node('input');input.type='url';input.readOnly=true;input.id='omShareURL';input.setAttribute('autocomplete','off');
  const copyButton=node('button',t.copy,'btn primary');copyButton.id='omShareCopy';copyButton.type='button';
  const feedback=node('p',null,'om-share-feedback');feedback.id='omShareFeedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
  const provenance=node('details',null,'om-share-provenance');provenance.id='omShareProvenance';
  const provenanceLabel=node('summary',t.provenance);
  const metadata=node('dl',null,'om-share-metadata');metadata.id='omShareMetadata';provenance.append(provenanceLabel,metadata);
  const note=node('p',t.note,'muted');
  const cite=node('a',t.citation);cite.id='omShareCitation';
  const archive=node('a',t.archive);archive.id='omShareArchive';
  const links=node('div',null,'om-share-links');links.append(cite,archive);
  const close=node('button',t.close,'btn');close.type='button';close.id='omShareClose';
  const actions=node('div',null,'om-share-actions');actions.append(copyButton,close);
  dialog.append(heading,summary,label,input,actions,feedback,provenance,note,links);d.body.append(dialog);
  let trigger=null;
  function hide(){if(typeof dialog.close==='function'&&dialog.open)dialog.close();else{dialog.removeAttribute('open');trigger?.focus();}}
  close.addEventListener('click',hide);
  dialog.addEventListener('close',()=>trigger?.focus());
  copyButton.addEventListener('click',()=>copy(w,input,feedback,t));
  input.addEventListener('focus',()=>input.select());
  function open(button,anchor){
   trigger=button;
   const p=effective(w,d),result=p&&makeLink({href:w.location.href,params:p,lang,anchor});
   feedback.textContent='';metadata.replaceChildren();provenance.open=false;
   if(!result){
    summary.textContent=t.unavailable;input.value='';label.hidden=input.hidden=copyButton.hidden=links.hidden=note.hidden=provenance.hidden=true;
   }else{
    label.hidden=input.hidden=copyButton.hidden=links.hidden=note.hidden=provenance.hidden=false;
    const {record:r,selection:s}=result,ct=candidateText[lang]||candidateText.pt;note.textContent=s.experimental?ct.note:t.note;
    summary.textContent=C.describe(s,lang);provenanceLabel.textContent=t.edition+': '+r.version+' · '+t.provenance;input.value=result.url;cite.href=result.citation;archive.href=r.archivedDataURL;
    for(const [key,value] of [['edition',r.version],['manifest',r.dataManifestSHA256],['payload',r.selectedDataSHA256],['baseManifest',r.baseDataManifestSHA256],['basePayload',r.baseSelectedDataSHA256]]){
     if(value){const dt=node('dt',t[key]),dd=node('dd',value);metadata.append(dt,dd);}
    }
    if(r.groupingCatalogSHA256)metadata.append(node('dt','CID-10 '+r.groupingCatalogVersion),node('dd',r.groupingCatalogSHA256));
    if(s.experimental)for(const [title,value] of [[ct.sex,C.EXP[lang][s.sex]],[ct.plus,r.supplementarySelectedDataSHA256],[ct.commit,r.archivedDataCommit]])metadata.append(node('dt',title),node('dd',value));
   }
   if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
   if(result)copyButton.focus();else close.focus();
  }
  const targets=[
   [el('nationalActions'),'legacy'],[d.querySelector('.tr-actions'),'report'],
   [el('cmpExport')?.parentElement,'comparison','comparisonHost'],
   [el('mapHost')?.querySelector('.uf-map-controls'),'map','mapHost'],
   [el('trendExport')?.parentElement,'series','trendHost'],
   [el('stdExport')?.parentElement,'standard','stdHost']
  ];
  for(const [host,key,anchor] of targets){
   if(!host)continue;
   const b=node('button',t.share,'btn om-share-trigger screen-only');b.id='omShare_'+key;b.type='button';b.addEventListener('click',()=>open(b,anchor));host.append(b);
  }
 }
 return {makeLink,checkIncoming,effective,anchorFor,copy,mount,L,fields};
});
