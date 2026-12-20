/* OM-CR-004: local search and safe URL-only return context. */
(function(root,factory){
 const J=typeof module==='object'&&module.exports?require('./journey_entry.js'):root.MortalidadeJourney;
 const api=factory(J);if(typeof module==='object'&&module.exports)module.exports=api;else api.mount(root,document);
})(typeof globalThis!=='undefined'?globalThis:this,function(J){
 'use strict';
 const legacy=['visao','infantil','perfis','metodo'];
 const territory=['territorialProfile','territorialMethods','comparisonHost','mapHost','trendHost','stdHost'];
 const required={comparisonHost:['cmp'],mapHost:['cmp','cmp_map'],trendHost:['serie'],stdHost:['pad']};
 const fallback='index.html?ano=2025&uf=0&grupo=all';
 const geos=new Set(['0','1','2','3','4','5','12','27','16','13','29','23','53','32','52','21','51','50','31','15','25','41','26','22','33','24','43','11','14','42','35','28','17']);
 function validModules(q){
  const domains={cmp:['1'],cmp_map:['1'],serie:['1'],pad:['1'],cmp_metric:['rate','count'],serie_ind:['rate','count','share'],pad_view:['geo','series'],pad_scope:['default','all']};
  for(const [k,values] of Object.entries(domains))if(q.has(k)&&!values.includes(q.get(k)))return false;
  for(const k of ['cmp_cid','serie_cid','pad_cid'])if(q.has(k)&&!(/^(?:[A-Z][0-9]{2}|SEM|INV|total)$/.test(q.get(k))))return false;
  if(q.has('cmp_uf')&&!q.get('cmp_uf').split(',').every(x=>geos.has(x)))return false;
  for(const [prefix,flag] of [['cmp_','cmp'],['serie_','serie'],['pad_','pad']])if([...q.keys()].some(k=>k.startsWith(prefix))&&q.get(flag)!=='1')return false;
  return !q.has('cmp_metric')||q.get('cmp_map')==='1';
 }
 function normalise(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();}
 function matches(text,query){const hay=normalise(text);return normalise(query).split(' ').every(word=>hay.includes(word));}
 function links(query){
  const input=new URLSearchParams(query),raw=J.context(input),hasContext=J.keys.some(k=>input.has(k));
  const malformed=J.keys.some(k=>input.has(k)&&(input.getAll(k).length!==1||raw.get(k)!==input.get(k)));
  const valid=malformed||!validModules(raw)?null:J.validContext(raw);
  const suffix=valid?'?'+raw.toString():'';
  const anchor=input.get('retorno'),isTerr=!!valid?.has('uf');
  const guide=anchor==='guia'&&input.getAll('retorno').length===1;
  const section=!!valid&&(isTerr?territory:legacy).includes(anchor)&&(!required[anchor]||required[anchor].every(k=>raw.get(k)==='1'));
  const recognized=!input.has('retorno')||(input.getAll('retorno').length===1&&(guide||section));
  const method=valid?'index.html'+suffix+'#'+(isTerr?'territorialMethods':'metodo'):fallback+'#territorialMethods';
  const guideUrl='guia.html'+suffix+'#passo-4';
  const invalid=(hasContext&&!valid)||!recognized;
  const back=guide?guideUrl:valid?'index.html'+suffix+(recognized&&section?'#'+anchor:''):fallback;
  const locale=new URLSearchParams(valid?raw:'');if(recognized&&(guide||section))locale.set('retorno',anchor);
  return {back,method,guide:guideUrl,guideBack:guide,valid:!!valid&&hasContext,invalid,locale:locale.toString()};
 }
 function mount(w,d){
  if(!J)return;
  const el=id=>d.getElementById(id),q=s=>[...d.querySelectorAll(s)],state=links(w.location.search);
  const message=el('omGlossaryContext'),search=el('omGlossarySearch'),category=el('omGlossaryCategory'),count=el('omGlossaryCount');
  const entries=q('[data-glossary-entry]'),categories=q('[data-glossary-category]');
  const validHash=hash=>[...entries,...categories].some(node=>'#'+node.id===hash);
  for(const a of q('[data-glossary-back]')){a.href=state.back;if(state.guideBack)a.textContent=a.dataset.guideLabel;}
  for(const a of q('[data-glossary-guide]'))a.href=state.guide;
  for(const a of q('[data-glossary-method]'))a.href=state.method;
  if(state.valid||state.invalid){message.hidden=false;message.textContent=state.invalid?message.dataset.invalid:message.dataset.valid;}
  function locales(){for(const a of q('[data-glossary-lang]')){const u=new URL(a.href,w.location.href);u.search=state.locale;u.hash=validHash(w.location.hash)?w.location.hash:'';a.href=u.href;}}
  function filter(){
   let n=0;
   for(const c of categories){
    let shown=0;for(const item of c.querySelectorAll('[data-glossary-entry]')){
     const visible=(!category.value||category.value===c.dataset.glossaryCategory)&&matches(item.dataset.search,search.value);
     item.hidden=!visible;if(visible){shown++;n++;}
    }c.hidden=!shown;
   }
   count.textContent=n?count.dataset.template.replace('{n}',n).replace('{total}',entries.length):count.dataset.empty;
  }
  function reset(){search.value='';category.value='';filter();}
  function reveal(){
   locales();if(!validHash(w.location.hash))return;
   const target=el(w.location.hash.slice(1));
   if(target.hidden||target.closest('[data-glossary-category]')?.hidden){reset();target.scrollIntoView({block:'start',behavior:'auto'});}
  }
  search.addEventListener('input',filter);category.addEventListener('change',filter);
  el('omGlossaryClear').addEventListener('click',()=>{reset();search.focus();});
  // Native anchor navigation remains functional even if a category was filtered out.
  w.addEventListener('hashchange',reveal);
  for(const a of q('.om-glossary-nav a,.om-glossary-anchor'))a.addEventListener('click',()=>{const target=el(a.hash.slice(1));if(target?.hidden||target?.closest('[data-glossary-category]')?.hidden)reset();});
  el('omGlossaryFilters').hidden=false;filter();reveal();
 }
 return {normalise,matches,links,mount};
});
