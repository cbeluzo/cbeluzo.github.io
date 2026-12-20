/* OM-CR-006 / RD-03.02: search the existing cause selector, never the data.
 * Chapter ranges: Brazilian Ministry of Health, VISAT guide, vol. 1, table 6,
 * https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/saude-do-trabalhador/colecao-visat-volume-1.pdf#page=47
 * Short navigation labels (not official translated chapter titles).
 */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MortalidadeCauseSearch=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const CHAPTERS=[
 ['I','A00','B99','Infecciosas e parasitárias','Infectious and parasitic','Infecciosas y parasitarias'],
 ['II','C00','D48','Neoplasias','Neoplasms','Neoplasias'],
 ['III','D50','D89','Sangue e imunidade','Blood and immunity','Sangre e inmunidad'],
 ['IV','E00','E90','Endócrinas, nutrição e metabolismo','Endocrine, nutrition and metabolism','Endocrinas, nutrición y metabolismo'],
 ['V','F00','F99','Transtornos mentais e comportamentais','Mental and behavioural disorders','Trastornos mentales y del comportamiento'],
 ['VI','G00','G99','Sistema nervoso','Nervous system','Sistema nervioso'],
 ['VII','H00','H59','Olho e anexos','Eye and adnexa','Ojo y anexos'],
 ['VIII','H60','H95','Ouvido e mastoide','Ear and mastoid','Oído y mastoides'],
 ['IX','I00','I99','Sistema circulatório','Circulatory system','Sistema circulatorio'],
 ['X','J00','J99','Sistema respiratório','Respiratory system','Sistema respiratorio'],
 ['XI','K00','K93','Sistema digestório','Digestive system','Sistema digestivo'],
 ['XII','L00','L99','Pele e tecido subcutâneo','Skin and subcutaneous tissue','Piel y tejido subcutáneo'],
 ['XIII','M00','M99','Osteomuscular e conjuntivo','Musculoskeletal and connective tissue','Osteomuscular y tejido conjuntivo'],
 ['XIV','N00','N99','Sistema geniturinário','Genitourinary system','Sistema genitourinario'],
 ['XV','O00','O99','Gestação, parto e puerpério','Pregnancy, childbirth and puerperium','Embarazo, parto y puerperio'],
 ['XVI','P00','P96','Condições perinatais','Perinatal conditions','Afecciones perinatales'],
 ['XVII','Q00','Q99','Malformações e anomalias congênitas','Congenital malformations and anomalies','Malformaciones y anomalías congénitas'],
 ['XVIII','R00','R99','Sintomas, sinais e achados anormais','Symptoms, signs and abnormal findings','Síntomas, signos y hallazgos anormales'],
 ['XIX','S00','T98','Lesões e intoxicações','Injuries and poisoning','Lesiones e intoxicaciones'],
 ['XX','V01','Y98','Causas externas','External causes','Causas externas'],
 ['XXI','Z00','Z99','Contato com serviços e fatores de saúde','Health factors and service contact','Factores de salud y contacto con servicios'],
 ['XXII','U00','U99','Propósitos especiais','Special purposes','Propósitos especiales']
 ];
 const L={
 pt:{open:'Buscar CID-10',query:'Código ou descrição',placeholder:'Ex.: P36 ou septicemia',chapter:'Capítulo CID-10',all:'Todos os capítulos',residual:'Residuais operacionais (não diagnósticos)',other:'Sem capítulo mapeado',clear:'Limpar busca',prev:'Anterior',next:'Próxima',empty:'Nenhuma categoria disponível corresponde à busca.',count:'{start}–{end} de {n} categorias',one:'1 categoria',help:'Somente as categorias disponíveis neste seletor. O capítulo organiza a busca, sem agregar indicadores. Selecione uma categoria de três caracteres; resultados da busca não são contagens de óbitos.',source:'Fonte dos capítulos',selected:'Selecionada'},
 en:{open:'Search ICD-10',query:'Code or description',placeholder:'E.g. P36 or sepsis',chapter:'ICD-10 chapter',all:'All chapters',residual:'Operational residuals (not diagnoses)',other:'No mapped chapter',clear:'Clear search',prev:'Previous',next:'Next',empty:'No available category matches the search.',count:'{start}–{end} of {n} categories',one:'1 category',help:'Only categories available in this selector. Chapters organise search without aggregating indicators. Select a three-character category; search results are not death counts.',source:'Chapter reference',selected:'Selected'},
 es:{open:'Buscar CIE-10',query:'Código o descripción',placeholder:'Ej.: P36 o sepsis',chapter:'Capítulo CIE-10',all:'Todos los capítulos',residual:'Residuales operativos (no diagnósticos)',other:'Sin capítulo asignado',clear:'Limpiar búsqueda',prev:'Anterior',next:'Siguiente',empty:'Ninguna categoría disponible coincide con la búsqueda.',count:'{start}–{end} de {n} categorías',one:'1 categoría',help:'Solo las categorías disponibles en este selector. El capítulo organiza la búsqueda, sin agregar indicadores. Seleccione una categoría de tres caracteres; los resultados no son recuentos de defunciones.',source:'Referencia de capítulos',selected:'Seleccionada'}
 };
 const PAGE_SIZE=12, mounted=new WeakMap();
 const CHAPTER_SOURCE='https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/saude-do-trabalhador/colecao-visat-volume-1.pdf#page=47';
 const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 function chapter(code){
  if(code==='SEM'||code==='INV')return 'residual';
  if(!/^[A-Z][0-9]{2}$/.test(code))return null;
  return CHAPTERS.find(([,lo,hi])=>code>=lo&&code<=hi)?.[0]||'other';
 }
 function catalog(options){
  const entries=new Map();
  for(const o of Array.from(options||[])){
   const code=o.value,group=chapter(code);
   if(!group||o.disabled||o.parentElement?.disabled||entries.has(code))continue;
   const label=String(o.label||o.textContent||code).trim();
   entries.set(code,{code,label,chapter:group,haystack:normalize(code+' '+label)});
  }
  return [...entries.values()].sort((a,b)=>a.code.localeCompare(b.code,'en'));
 }
 function search(entries,query='',group='all'){
  const q=normalize(query),tokens=q.split(/\s+/).filter(Boolean);
  const filtered=entries.filter(e=>(group==='all'||group===e.chapter)&&tokens.every(t=>e.haystack.includes(t)));
  if(!q)return filtered;
  const rank=e=>normalize(e.code)===q?0:normalize(e.code).startsWith(q)?1:2;
  return filtered.sort((a,b)=>rank(a)-rank(b)||a.code.localeCompare(b.code,'en'));
 }
 function attach(w,d,id){
  const select=d.getElementById(id);
  if(!select?.parentElement||!select.options||!d.createElement||!w.Event)return null;
  if(mounted.has(select)){const existing=mounted.get(select);existing.refresh();return existing;}
  const lang=(d.documentElement.lang||'pt').split('-')[0],t=L[lang]||L.pt,li=lang==='en'?4:lang==='es'?5:3;
  function node(tag,cls,txt){const el=d.createElement(tag);if(cls)el.className=cls;if(txt)el.textContent=txt;return el;}
  const details=node('details','om-cid-search screen-only om-tone-'+({cmpCause:'comparison',trendCause:'series',stdCause:'standard'}[id]||'causes'));details.id=id+'Search';
  const summary=node('summary','om-cid-summary',t.open);
  const body=node('div','om-cid-body');
  const field=node('div','om-cid-field'),qLabel=node('label','',t.query),q=node('input','om-cid-input');q.id=id+'SearchText';q.type='search';q.maxLength=120;q.autocomplete='off';q.placeholder=t.placeholder;qLabel.htmlFor=q.id;field.append(qLabel,q);
  const field2=node('div','om-cid-field'),cLabel=node('label','',t.chapter),c=node('select','om-cid-chapter');c.id=id+'SearchChapter';cLabel.htmlFor=c.id;field2.append(cLabel,c);
  const fields=node('div','om-cid-fields');fields.append(field,field2);
  const help=node('p','om-cid-help',t.help+' ');const source=node('a','',t.source);source.href=CHAPTER_SOURCE;source.target='_blank';source.rel='noopener noreferrer';help.append(source);
  const status=node('p','om-cid-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const list=node('div','om-cid-results');list.id=id+'SearchResults';list.setAttribute('role','group');list.setAttribute('aria-label',t.open);
  const nav=node('div','om-cid-nav'),clear=node('button','om-cid-clear',t.clear),prev=node('button','',t.prev),next=node('button','',t.next);
  for(const b of [clear,prev,next])b.type='button';
  nav.append(clear,prev,next);body.append(fields,help,status,list,nav);details.append(summary,body);select.parentElement.append(details);
  let entries=[],page=0,signature='';
  function option(value,label){const o=node('option','',label);o.value=value;return o;}
  function refresh(){
   const updated=catalog(select.options),key=updated.map(e=>e.code+'\t'+e.label).join('\n');
   if(key!==signature){
    entries=updated;signature=key;const prior=c.value,groups=new Set(entries.map(e=>e.chapter));
    c.replaceChildren(option('all',t.all),...CHAPTERS.filter(x=>groups.has(x[0])).map(x=>option(x[0],x[0]+' · '+x[1]+'–'+x[2]+' · '+x[li])),...(groups.has('residual')?[option('residual',t.residual)]:[]),...(groups.has('other')?[option('other',t.other)]:[]));
    c.value=groups.has(prior)?prior:'all';page=0;
   }
   if(details.open)render();
  }
  function render(){
   const hits=search(entries,q.value,c.value||'all'),pages=Math.max(1,Math.ceil(hits.length/PAGE_SIZE));page=Math.min(page,pages-1);
   const start=page*PAGE_SIZE,end=Math.min(start+PAGE_SIZE,hits.length);list.replaceChildren();
   status.textContent=hits.length===1?t.one:hits.length?t.count.replace('{start}',start+1).replace('{end}',end).replace('{n}',hits.length):t.empty;
   for(const e of hits.slice(start,end)){
    const b=node('button','om-cid-result');b.type='button';b.dataset.code=e.code;
    const current=e.code===select.value;
    b.textContent=e.label+(current?' · '+t.selected:'');if(current)b.setAttribute('aria-current','true');
    b.addEventListener('click',()=>{
     // Re-check the actual current selector; never manufacture options or dispatch for stale entries.
     if(!catalog(select.options).some(x=>x.code===e.code))return refresh();
     const changed=select.value!==e.code;select.value=e.code;details.open=false;
     if(changed)select.dispatchEvent(new w.Event('change',{bubbles:true}));
     select.focus();
    });list.append(b);
   }
   prev.disabled=page<=0;next.disabled=page>=pages-1;
  }
  const resetPage=()=>{page=0;render();};
  q.addEventListener('input',resetPage);c.addEventListener('change',resetPage);
  clear.addEventListener('click',()=>{q.value='';c.value='all';resetPage();q.focus();});
  prev.addEventListener('click',()=>{if(page>0){page--;render();q.focus();}});next.addEventListener('click',()=>{page++;render();q.focus();});
  details.addEventListener('toggle',()=>{if(details.open)refresh();});
  const api={refresh};mounted.set(select,api);refresh();return api;
 }
 return {CHAPTERS,CHAPTER_SOURCE,L,PAGE_SIZE,normalize,chapter,catalog,search,attach};
});
