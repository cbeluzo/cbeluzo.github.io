/* OM-CR-003: a draft URL builds navigation only; no analytical calculations or data requests. */
(function(root,factory){
 const J=typeof module==='object'&&module.exports?require('./journey_entry.js'):root.MortalidadeJourney;
 const api=factory(J);if(typeof module==='object'&&module.exports)module.exports=api;else api.mount(root,document);
})(typeof globalThis!=='undefined'?globalThis:this,function(J){
 'use strict';
 const objectives=['causes','infant','comparison','map','series','standard'];
 const ages=['all',...Array.from({length:21},(_,i)=>String(i*5)),'90+','60+'];
 const infant=['infantil','neonatal','precoce','tardia','pos'];
 const groups=[...ages,...infant], geos=['0','1','2','3','4','5','12','27','16','13','29','23','53','32','52','21','51','50','31','15','25','41','26','22','33','24','43','11','14','42','35','28','17'];
 const years=Array.from({length:16},(_,i)=>String(2010+i));
 const noDen=g=>['90','95','100'].includes(g);
 const allowedGroups=o=>o==='standard'?['all']:o==='infant'?infant:o==='causes'?ages:groups;
 const defaultGroup=o=>o==='infant'?'infantil':'all';
 const defaults=code=>code==='0'?['0','1','2','3','4','5']:code.length===2?[code,code[0],'0']:[code,'0'];
 const extraAllowed=(code,extra)=>extra===''||(geos.includes(extra)&&!defaults(code).includes(extra));
 function previous(query){
  const input=new URLSearchParams(query),raw=J.context(input),hasContext=J.keys.some(k=>input.has(k));
  const malformed=J.keys.some(k=>input.has(k)&&(input.getAll(k).length!==1||raw.get(k)!==input.get(k)));
  const valid=malformed?null:J.validContext(raw);
  // Keep the previous report isolated from the draft. Its URL is never used as a redirect target.
  const suffix=valid&&raw.size?'?'+raw.toString():'';
  return {raw:valid?raw.toString():'',valid:!!valid&&hasContext,hasContext,territorial:!!valid?.has('uf'),suffix,
   guide:'guia.html'+suffix+'#passo-2',home:'inicio.html'+suffix,
   report:valid&&hasContext?'index.html'+suffix:'index.html?ano=2025&uf=0&grupo=all',
   seed:{step:1,objective:'',year:valid?.get('ano')||'2025',geo:valid?.get('uf')||'0',group:valid?.get('grupo')||'all',extra:''}};
 }
 function choose(s,o){
  if(!objectives.includes(o))return {...s,objective:'',step:1};
  return {...s,objective:o,group:allowedGroups(o).includes(s.group)?s.group:defaultGroup(o),extra:o==='comparison'&&extraAllowed(s.geo,s.extra)?s.extra:''};
 }
 function normalize(s){
  const objective=objectives.includes(s.objective)?s.objective:'';
  const year=years.includes(s.year)?s.year:'2025',geo=geos.includes(s.geo)?s.geo:'0';
  const group=allowedGroups(objective).includes(s.group)?s.group:defaultGroup(objective);
  const extra=objective==='comparison'&&extraAllowed(geo,s.extra)?s.extra:'';
  return {step:objective&&[2,3].includes(s.step)?s.step:1,objective,year,geo,group,extra};
 }
 function encode(s){
  const n=normalize(s);
  return '#'+new URLSearchParams({etapa:String(n.step),objetivo:n.objective,ano:n.year,uf:n.geo,grupo:n.group,comparador:n.extra}).toString();
 }
 function decode(hash,seed){
  if(!hash||hash==='#conteudo')return {state:normalize(seed),invalid:false};
  const p=new URLSearchParams(hash.replace(/^#/,'')),fields=['etapa','objetivo','ano','uf','grupo','comparador'];
  if(Array.from(p.keys()).length!==fields.length||fields.some(k=>p.getAll(k).length!==1))
   return {state:normalize(seed),invalid:true};
  const s={step:Number(p.get('etapa')),objective:p.get('objetivo'),year:p.get('ano'),geo:p.get('uf'),group:p.get('grupo'),extra:p.get('comparador')},n=normalize(s);
  // Reject malformed drafts rather than quietly generating a different report.
  if(!fields.every((k,i)=>String([n.step,n.objective,n.year,n.geo,n.group,n.extra][i])===p.get(k)))
   return {state:normalize(seed),invalid:true};
  return {state:n,invalid:false};
 }
 function report(s){
  const n=normalize(s);if(!n.objective||Object.keys(n).some(k=>n[k]!==s[k]))return null;
  const geo=n.objective==='map'?'0':n.geo,group=n.objective==='standard'?'all':n.group;
  const q=new URLSearchParams({ano:n.year,uf:geo,grupo:group});
  const anchors={causes:'territorialProfile',infant:'territorialProfile',comparison:'comparisonHost',map:'mapHost',series:'trendHost',standard:'stdHost'};
  if(n.objective==='comparison'||n.objective==='map'){q.set('cmp','1');if(n.objective==='comparison'&&n.extra)q.set('cmp_uf',n.extra);}
  if(n.objective==='map'){q.set('cmp_map','1');if(noDen(group))q.set('cmp_metric','count');}
  if(n.objective==='series'){q.set('serie','1');if(noDen(group))q.set('serie_ind','count');}
  if(n.objective==='standard')q.set('pad','1');
  const unit=noDen(group)?'count':infant.includes(group)?'births':'population';
  return {url:'index.html?'+q.toString()+'#'+anchors[n.objective],geo,group,unit,year:n.year,
   series:n.objective==='series',preliminary:n.year==='2025'||n.objective==='series',
   comparators:n.objective==='comparison'?[...defaults(geo),...(n.extra?[n.extra]:[])]:[]};
 }
 function mount(w,d){
  if(!J)return;
  const el=id=>d.getElementById(id),q=s=>[...d.querySelectorAll(s)],prior=previous(w.location.search),root=el('omExploreApp'),msg=el('omExploreMessage');
  if(!root)return;
  const labels=Object.fromEntries(q('[data-explore-text]').map(x=>[x.dataset.exploreText,x.textContent]));
  const fields={year:el('omExploreYear'),geo:el('omExploreGeo'),group:el('omExploreGroup'),extra:el('omExploreCompare')};
  const radios=q('[name="om-objective"]'),options=Array.from(fields.group.options),extraOptions=Array.from(fields.extra.options);
  const geoLabels=Object.fromEntries(Array.from(fields.geo.options).map(x=>[x.value,x.textContent]));
  const groupLabels=Object.fromEntries(options.map(x=>[x.value,x.textContent]));
  const objectiveLabels=Object.fromEntries(q('[data-objective-label]').map(x=>[x.dataset.objectiveLabel,x.textContent]));
  let decoded=decode(w.location.hash,prior.seed),state=decoded.state,invalidDraft=decoded.invalid;
  function message(){
   const parts=[];if(invalidDraft)parts.push(labels.invalidDraft);
   if(prior.hasContext&&!prior.valid)parts.push(labels.invalidContext);
   if(prior.valid)parts.push(prior.territorial?labels.context:labels.legacy);
   msg.textContent=parts.join(' ');msg.hidden=!parts.length;
  }
  for(const a of q('[data-explore-guide]'))a.href=prior.guide;
  for(const a of q('[data-explore-home]'))a.href=prior.home;
  for(const a of q('[data-explore-direct]')){a.href=prior.report;if(prior.valid)a.textContent=labels.resume;}
  function render(focus=false){
   message();
   for(const p of q('[data-explore-panel]'))p.hidden=Number(p.dataset.explorePanel)!==state.step;
   for(const p of q('[data-explore-progress]')){if(Number(p.dataset.exploreProgress)===state.step)p.setAttribute('aria-current','step');else p.removeAttribute('aria-current');}
   for(const r of radios)r.checked=r.value===state.objective;
   el('omExploreNext1').disabled=!state.objective;el('omExploreCancel').hidden=state.step===1;
   const o=state.objective;
   root.className='om-explore-app om-tone-'+(o||'guide');
   fields.year.value=state.year;fields.geo.value=state.geo;
   el('omExploreYearField').hidden=o==='series';el('omExploreGeoField').hidden=o==='map';el('omExploreGroupField').hidden=o==='standard';el('omExploreCompareField').hidden=o!=='comparison';
   for(const opt of options){opt.disabled=!allowedGroups(o).includes(opt.value);opt.hidden=opt.disabled;}
   fields.group.value=state.group;
   for(const opt of extraOptions){opt.disabled=!extraAllowed(state.geo,opt.value);opt.hidden=opt.disabled;}
   fields.extra.value=state.extra;
   el('omExploreSeriesNote').hidden=o!=='series';el('omExploreMapNote').hidden=o!=='map';el('omExploreStandardNote').hidden=o!=='standard';
   el('omExploreNoDen').hidden=!noDen(state.group);
   const r=report(state);
   if(r){
    el('omExploreSummaryGoal').textContent=objectiveLabels[o];
    el('omExploreSummaryYear').textContent=r.series?'2010–2025 · '+labels.referenceYear+' '+r.year:r.year;
    el('omExploreSummaryGeo').textContent=o==='map'?labels.mapTerritories:geoLabels[r.geo];
    el('omExploreSummaryGroup').textContent=groupLabels[r.group];
    el('omExploreSummaryUnit').textContent=labels[r.unit];
    el('omExploreSummaryCause').textContent=labels[['causes','infant'].includes(o)?'ranking':'totalCauses'];
    el('omExploreSummaryEdition').textContent=r.preliminary?(r.series?labels.seriesPreliminary:labels.preliminary):labels.published;
    el('omExploreSummaryComparisonRow').hidden=o!=='comparison';
    el('omExploreSummaryComparison').textContent=r.comparators.map(c=>geoLabels[c]).join(' · ');
    el('omExploreOpen').href=r.url;
   }else el('omExploreOpen').removeAttribute('href');
   for(const a of q('[data-explore-lang]')){const u=new URL(a.href,w.location.href);u.search=prior.raw;u.hash=encode(state).slice(1);a.href=u.href;}
   if(focus){const p=el('omExploreHeading'+state.step);p.focus({preventScroll:true});p.scrollIntoView({block:'start',behavior:'auto'});}
  }
  function update(next,push=false,focus=false){
   state=normalize(next);invalidDraft=false;
   w.history[push?'pushState':'replaceState'](null,'',encode(state));render(focus);
  }
  radios.forEach(r=>r.addEventListener('change',()=>{if(r.checked)update(choose(state,r.value));}));
  for(const [key,input] of Object.entries(fields))input.addEventListener('change',()=>update({...state,[key]:input.value}));
  for(const b of q('[data-explore-go]'))b.addEventListener('click',()=>{const step=Number(b.dataset.exploreGo);if(step===1||state.objective)update({...state,step},true,true);});
  const restore=()=>{decoded=decode(w.location.hash,prior.seed);state=decoded.state;invalidDraft=decoded.invalid;render(true);};
  w.addEventListener('popstate',restore);w.addEventListener('hashchange',restore);
  for(const a of q('.om-skip'))a.addEventListener('click',e=>{e.preventDefault();const h=el('omExploreHeading'+state.step);h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'auto'});});
  root.hidden=false;el('omExploreFallback').hidden=true;render(false);
 }
 return {objectives,ages,infant,groups,geos,years,noDen,allowedGroups,defaults,extraAllowed,previous,choose,normalize,encode,decode,report,mount};
});
