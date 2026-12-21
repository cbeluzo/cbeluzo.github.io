/* OM-CR-001 / OM-RF-057–058: entry routing, fixed report assets and query contracts. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else{
  root.MortalidadeJourney=api;
  const route=api.entry(root.location.href);root.MortalidadeJourneyHome=route.home;
  if(route.home){
   document.documentElement.classList.add('om-entry-pending');
   root.location.replace(route.destination);
  }
 }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const keys=['ano','uf','grupo','edicao','sexo','cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope','rank_level','cid_catalog'];
 const states=['12','27','16','13','29','23','53','32','52','21','51','50','31','15','25','41','26','22','33','24','43','11','14','42','35','28','17'];
 const geos=new Set(['0','1','2','3','4','5',...states]), groups=new Set(['all','90+','60+','infantil','neonatal','precoce','tardia','pos',...Array.from({length:21},(_,i)=>String(i*5))]);
 const query=input=>new URLSearchParams(input);
 function context(input){const src=query(input),out=query();for(const k of keys){const v=src.get(k);if(v!==null&&v.length>0&&v.length<=200&&(/^[A-Za-z0-9+,\-]+$/.test(v)||(['cmp_cid','serie_cid','pad_cid'].includes(k)&&/^(?:chapter|block|supplement|residual):[A-Za-z0-9:\-]+$/.test(v))))out.set(k,v);}return out;}
 function entry(input){
  const u=new URL(input);
  const empty=u.pathname.endsWith('/')&&!u.search&&!u.hash;
  const explicit=u.searchParams.get('view')==='home'&&!u.hash;
  if(!empty&&!explicit)return {home:false};
  const out=new URL('inicio.html',u);out.search=context(u.search).toString();return {home:true,destination:out.href};
 }
 const files=Object.freeze({before:[...Array.from({length:16},(_,i)=>'dados/'+(2010+i)+'.js'),'project_navigation.js'],after:['territorial_loader.js','sex_citation_catalog.js','territorial_sex.js','territorial_cid_pt.js','territorial_cid_locales.js','territorial_texts.js','cid_search.js','cid_groups_catalog.js','cid_groups.js','territorial_report.js','territorial_map.js','territorial_comparison.js','territorial_trends.js','standard_population.js','territorial_standardized.js','integrated_context.js','citation_metadata.js','citation.js','query_share.js','custom_report.js','territorial_filter.js','journey_navigation.js']});
 /* Synchronous parser-inserted fixed, same-origin scripts preserve the existing
    load order and VM/browser test semantics. Never interpolate query values. */
 function reportScripts(phase,doc=typeof document!=='undefined'?document:null,win=typeof window!=='undefined'?window:null){
  if(!doc||!win||win.MortalidadeJourneyHome)return;
  const translated=['en','es'].includes(doc.documentElement.lang);
  const list=files[phase];if(!list||doc.readyState!=='loading')return;
  const names=phase==='before'&&translated?[...list,'locale_data.js']:list;
  for(const name of names)doc.write('<'+'script src="'+(translated?'../':'')+name+(phase==='after'? (['custom_report.js','territorial_filter.js'].includes(name)?'?v=20261221-cid-groups-r1':['citation_metadata.js','sex_citation_catalog.js','citation.js','query_share.js'].includes(name)?'?v=20261221-cid-groups-r1':'?v=20261221-cid-groups-r1'):name==='project_navigation.js'?'?v=20261221-cid-groups-r1':'')+'"><'+'/script>');
 }
 function validContext(params){
  const q=context(params);const y=q.get('ano'),uf=q.get('uf'),g=q.get('grupo');
  if(!/^(201[0-9]|202[0-5])$/.test(y||'')||(uf!==null&&!geos.has(uf))||(g!==null&&!groups.has(g)))return null;
  if(uf===null&&(['all','90+','60+'].includes(g)||['cmp','serie','pad'].some(k=>q.has(k))))return null;
  return q;
 }
 function analysis(task,params){
  const c=validContext(params),q=new URLSearchParams();
  q.set('ano',c?.get('ano')||'2025');
  if(task==='legacy'){q.set('grupo',c?.get('grupo')&&!['all','90+','60+'].includes(c.get('grupo'))?c.get('grupo'):'0');return {query:q.toString(),anchor:''};}
  q.set('uf',c?.get('uf')||'0');for(const k of ['edicao','sexo'])if(c?.has(k))q.set(k,c.get(k));
  q.set('grupo',task==='infant'?'infantil':(c?.get('uf')!==null&&c?.get('grupo')?c.get('grupo'):'all'));
  const anchors={causes:'territorialProfile',infant:'territorialProfile',comparison:'comparisonHost',map:'mapHost',series:'trendHost',standard:'stdHost',method:'territorialMethods'};
  if(task==='comparison'||task==='map')q.set('cmp','1');if(task==='map')q.set('cmp_map','1');
  if(task==='series')q.set('serie','1');if(task==='standard')q.set('pad','1');
  return {query:q.toString(),anchor:anchors[task]||''};
 }
 return {entry,reportScripts,validContext,analysis,context,files,keys};
});
