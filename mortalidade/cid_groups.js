/* RD-04.02 experimental historical CID-10 unions, category-level counts only. */
(function(root,factory){
 const node=typeof module==='object'&&module.exports;
 const api=factory(node?require('./cid_groups_catalog.js'):root.MortalidadeCIDGroupsCatalog,
 node?require('./cid_search.js'):root.MortalidadeCIDSearch,node?require('./territorial_cid_pt.js'):root.MortalidadeCidPT);
 if(node)module.exports=api;else root.MortalidadeCIDGroups=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(C,S,CID){
 'use strict';
 if(!C||C.sha256!=='88402c2dece5fd1861dc6cd528548e16f4f530af7a5e116babb88f20354375bb'||C.version!=='rd0402-historical-union-series-r3')throw Error('Unexpected CID grouping catalogue');
 const members=new Map(Object.entries({...C.chapter_members,...C.block_members}).map(([k,v])=>[k,new Set(v)]));
 const chapters='I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI XXII'.split(' ').map(x=>'chapter:'+x),blocks=Object.keys(C.block_members),terminal=C.terminal_blocks.slice();
 const universe=new Set(chapters.flatMap(k=>[...members.get(k)]));
 if(universe.size!==2059||chapters.length!==22||blocks.length!==276||terminal.length!==265)throw Error('Unexpected catalogue dimensions');
 for(const code of universe)if(chapters.filter(k=>members.get(k).has(code)).length!==1||terminal.filter(k=>members.get(k).has(code)).length!==1)throw Error('Non-disjoint catalogue');
 // Approved historical individual consultation exceptions, do not extend catalogue membership or descriptions.
 const historicalIndividualCodes=Object.freeze(['B59','I84']);
 const RES='residual:UNMAPPED',residuals=['SEM','INV',RES],isGroup=id=>members.has(id)||id===RES;
 const groupType=id=>id?.startsWith('chapter:')||id===RES?'chapter':id?.startsWith('block:')||id?.startsWith('supplement:')?'block':'category';
 const L={
 pt:{level:'Nível de análise',category:'Categoria CID-10',chapter:'Capítulo CID-10',block:'Bloco CID-10',rank:'Agrupamentos do perfil',original:'Somente ranking original',csv:'Exportar agrupamentos (CSV)',search:'Filtrar agrupamentos',residual:'Código CID-10 não mapeado',supplement:'Subconjunto suplementar',nonterminal:'Grupo não terminal',historical:'ID histórico',naming:'Descrições em português da edição OPAS 2019 (2026), quando há correspondência; nos demais blocos, apenas a faixa e o ID. A denominação do capítulo não implica igualdade de composição histórica. Prevalece a lista explícita de categorias.',source:'OPAS — CID-10 em português (2026)',deaths:'Óbitos',share:'% do perfil',rate:'Taxa',ci:'IC95%',den:'Denominador',note:'Catálogo histórico experimental; grupos definidos por conjuntos explícitos de categorias. Não some grupos sobrepostos. Residuais não são diagnósticos. IC95% recalculado a partir da contagem do grupo.',rankNote:'Dez grupos com maior contagem e os três residuais. Nos blocos, somente os terminais formam uma partição; CSV inclui todos os grupos do nível e residuais. O ranking original é preservado.',mismatch:'Catálogo de agrupamentos incompatível com a consulta. Os resultados solicitados não serão tratados como reprodução.',unavailable:'Agrupamento indisponível'},
 en:{level:'Level of analysis',category:'ICD-10 category',chapter:'ICD-10 chapter',block:'ICD-10 block',rank:'Profile groupings',original:'Original ranking only',csv:'Export groupings (CSV)',search:'Filter groupings',residual:'Unmapped ICD-10 code',supplement:'Supplementary subset',nonterminal:'Non-terminal group',historical:'Historical ID',naming:'Descriptions are in Portuguese, from the PAHO 2019 edition (2026), where matched; other blocks show only the range and ID. Chapter titles do not imply identical historical membership. The explicit category list determines membership.',source:'PAHO — ICD-10 in Portuguese (2026)',deaths:'Deaths',share:'% of profile',rate:'Rate',ci:'95% CI',den:'Denominator',note:'Experimental historical catalogue; groups defined by explicit sets of categories. Do not add overlapping groups. Residuals are not diagnoses. 95% CIs are recalculated from the group count.',rankNote:'Ten groups with the highest counts and the three residuals. Only terminal blocks form a partition; CSV includes every group at the selected level and residuals. Original ranking is retained.',mismatch:'Grouping catalogue is incompatible with this query. Requested results will not be treated as a reproduction.',unavailable:'Grouping unavailable'},
 es:{level:'Nivel de análisis',category:'Categoría CIE-10',chapter:'Capítulo CIE-10',block:'Bloque CIE-10',rank:'Agrupaciones del perfil',original:'Solo clasificación original',csv:'Exportar agrupaciones (CSV)',search:'Filtrar agrupaciones',residual:'Código CIE-10 no asignado',supplement:'Subconjunto suplementario',nonterminal:'Grupo no terminal',historical:'ID histórico',naming:'Descripciones en portugués de la edición OPS 2019 (2026), cuando hay correspondencia; los demás bloques muestran solo el intervalo y el ID. El título del capítulo no implica identidad histórica. Prevalece la lista explícita de categorías.',source:'OPS — CIE-10 en portugués (2026)',deaths:'Defunciones',share:'% del perfil',rate:'Tasa',ci:'IC95%',den:'Denominador',note:'Catálogo histórico experimental; grupos definidos por conjuntos explícitos de categorías. No sume grupos superpuestos. Los residuales no son diagnósticos. Los IC95% se recalculan a partir del recuento del grupo.',rankNote:'Diez grupos con mayor recuento y los tres residuales. Solo los bloques terminales forman una partición; CSV incluye todos los grupos del nivel y residuales. Se conserva la clasificación original.',mismatch:'Catálogo de agrupaciones incompatible con la consulta. Los resultados solicitados no se tratarán como reproducción.',unavailable:'Agrupación no disponible'}
 };
 const text=lang=>L[lang]||L.pt,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // Titles are separated from the immutable historical membership catalogue.
 const source=CID.metadata,groupTitles=CID.groupTitles;
 function named(id){return Object.hasOwn(groupTitles,id)||Object.hasOwn(CID,id)&&CID[id]!==id;}
 const descriptionColumns=['fonte_nomenclatura_cid10','idioma_descricao_cid10','sha256_documento_descricao_cid10','referencia_descricao_cid10','licenca_descricao_cid10','citacao_descricao_cid10','aviso_adaptacao_descricao_cid10'];
 function descriptionFields(id){return named(id)?[source.id,source.language,source.pdf_sha256,source.reference,source.license_url,source.citation,source.adaptation_notice]:descriptionColumns.map(()=>null);}
  function label(id,lang='pt'){
  if(id===RES)return text(lang).residual;
  if(!members.has(id))throw Error('Unknown group');
  if(id.startsWith('chapter:'))return id.split(':')[1]+' · '+groupTitles[id];
  const span=C.block_display_range[id].join('–'),name=groupTitles[id];
  const t=text(lang),supplement=id.startsWith('supplement:'),legacy=id.slice(6);
  // The interval describes the historical union, not an official tabular title
  // or a promise that every category in the interval belongs to the set.
  return [span,supplement?t.supplement:null,name,!terminal.includes(id)?t.nonterminal:null,
    !supplement&&legacy!==C.block_display_range[id].join('-')?t.historical+': '+legacy:null].filter(Boolean).join(' · ');
 }
 function extend(dict,lang){return Object.assign(Object.create(null),dict,Object.fromEntries([...chapters,...blocks,RES].map(k=>[k,label(k,lang)])));}
 function sum(counts,id){
  if(!counts||typeof counts!=='object')throw Error('Missing complete counts');
  if(id===RES)return Object.entries(counts).reduce((n,[k,v])=>!universe.has(k)&&k!=='SEM'&&k!=='INV'?n+checked(v):n,0);
  if(!members.has(id))return checked(Object.hasOwn(counts,id)?counts[id]:0);
  let n=0;for(const c of members.get(id))if(Object.hasOwn(counts,c))n+=checked(counts[c]);return checked(n);
 }
 function checked(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid count');return n;}
 // Same convergent gamma algorithm as the homologated standardization module.
  const lanczos=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-0.13857109526572012,9.984369578019572e-6,1.5056327351493116e-7];
  function logGamma(z){
    if(!Number.isFinite(z)||z<=0)throw new Error('Invalid gamma shape');
    if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
    z-=1;let x=.99999999999980993;
    for(let i=0;i<lanczos.length;i++)x+=lanczos[i]/(z+i+1);
    const t=z+7.5;
    return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x);
  }
  function gammaP(a,x,lg=logGamma(a)){
    if(x<=0)return 0;if(x===Infinity)return 1;
    const factor=Math.exp(a*Math.log(x)-x-lg),eps=2e-14,tiny=1e-300;
    if(x<a+1){
      let term=1/a,sum=term;
      for(let i=1;i<=200000;i++){
        term*=x/(a+i);sum+=term;
        if(Math.abs(term)<=Math.abs(sum)*eps)return Math.max(0,Math.min(1,sum*factor));
      }
    }else{
      let b=x+1-a,c=1/tiny,d=1/b,h=d;
      for(let i=1;i<=200000;i++){
        const an=i*(a-i);b+=2;d=an*d+b;if(Math.abs(d)<tiny)d=tiny;
        c=b+an/c;if(Math.abs(c)<tiny)c=tiny;d=1/d;const delta=d*c;h*=delta;
        if(Math.abs(delta-1)<=eps)return Math.max(0,Math.min(1,1-factor*h));
      }
    }
    throw new Error('Gamma CDF did not converge');
  }
  function gammaQuantile(a,q){
    if(!Number.isFinite(a)||a<.999999999999||a>1e8||!(q>0&&q<1))throw new Error('Invalid gamma quantile parameters');
    if(Math.abs(a-1)<1e-13)return -Math.log1p(-q);
    const lg=logGamma(a);
    let lo=0,hi=a+12*Math.sqrt(a)+20;
    while(gammaP(a,hi,lg)<q)hi*=2;
    for(let i=0;i<80;i++){
      const mid=(lo+hi)/2;
      if(gammaP(a,mid,lg)<q)lo=mid;else hi=mid;
      if(hi-lo<=2e-12*Math.max(1,hi))return (lo+hi)/2;
    }
    throw new Error('Gamma quantile did not converge');
  }
 const cache=new Map();
 function garwood(n){
  checked(n);if(cache.has(n))return cache.get(n).slice();
  const ci=[n?gammaQuantile(n,.025):0,gammaQuantile(n+1,.975)];if(cache.size>=4096)cache.clear();cache.set(n,ci);return ci.slice();
 }
 function measure(p,id){
  const count=sum(p.counts,id),den=p.denominator;
  if(count>checked(p.total)||den!==null&&(!Number.isSafeInteger(den)||den<=0))throw Error('Invalid grouped profile');
  const rate=den===null?null:1000*count/den,ci95=den===null?null:garwood(count).map(x=>1000*x/den);
  return {count,denominator:den,rate,ci95,share:p.total?100*count/p.total:null,unit:p.unit,precision:den===null?'no_denominator':count===0?'zero_count':count<20?'small_count':'none',denominatorReason:p.denominator_unavailable_reason??null,lookupUsed:false};
 }
 function rank(p,level,all=false){
  if(!['chapter','block'].includes(level))return [];
  const ids=level==='chapter'?chapters:all?blocks:terminal;
  const ranked=ids.map(id=>({id,count:sum(p.counts,id)})).sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id));
  const selected=all?ranked:ranked.slice(0,10);
  return [...selected.map(x=>x.id),...residuals].map(id=>({id,...measure(p,id)}));
 }
 function labelsFor(id,dict,lang){return isGroup(id)?label(id,lang):dict[id]||id;}
 function noteHTML(id,lang){return isGroup(id)?'<p class="tr-small om-group-provenance">'+esc(text(lang).note)+' '+esc(text(lang).naming)+' <a href="'+esc(source.reference)+'">'+esc(text(lang).source)+'</a> · <a href="'+esc(source.license_url)+'">'+esc(source.license)+'</a> · '+esc(C.version)+' · SHA-256: <code style="overflow-wrap:anywhere">'+C.sha256+'</code></p>':'';}
 function rankHTML(p,level,dict,i){
  if(!['chapter','block'].includes(level))return '';
  const m=text(i.lang),rows=rank(p,level);
  const precise=new Intl.NumberFormat({pt:'pt-BR',en:'en-US',es:'es-ES'}[i.lang]||'pt-BR',{maximumSignificantDigits:4});
  const metric=n=>n!==null&&n!==0&&Math.abs(n)<.01?precise.format(n):i.dec(n);
  return '<section class="om-group-rank"><h4>'+esc(m.rank+' · '+m[level])+'</h4><div class="table-wrap"><table class="data-table"><caption>'+esc(i.unit(p.unit))+'</caption><thead><tr>'+[m[level],m.deaths,m.share,m.rate,m.ci].map((x,j)=>'<th'+(j?' class="num"':'')+'>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(labelsFor(r.id,dict,i.lang))+'</td><td class="num">'+i.fmt(r.count)+(r.count===0?' ‡':r.count<20?' †':'')+'</td><td class="num">'+metric(r.share)+'</td><td class="num">'+metric(r.rate)+'</td><td class="num">'+i.range(r.ci95,metric)+'</td></tr>').join('')+'</tbody></table></div><p class="tr-small">'+esc(m.rankNote)+'</p>'+noteHTML(chapters[0],i.lang)+'</section>';
 }
 const provenanceColumns=['nivel_causa','catalogo_agrupamentos','sha256_catalogo_agrupamentos','sha256_manifesto_agrupamento_dados','sha256_recorte_agrupamento_dados'];
 function fields(id,payload){
  // The data loader verified the envelope against the frozen manifest. Use the
  // immutable publication metadata for original rows, and the actual sex-edition
  // verification fields for sex-r2 (no hash is invented for an unavailable row).
  const M=typeof module==='object'&&module.exports?require('./citation_metadata.js'):globalThis.MortalidadeCitationMetadata;
  const manifest=payload?(payload.analysisManifestSHA||M?.manifestHash):null;
  const recut=payload?(payload.analysisPayloadSHA||M?.territorial?.[payload.year]?.[payload.code]):null;
  return [residuals.includes(id)?'residual':groupType(id),C.version,C.sha256,manifest,recut];
 }
 function rankCSV(payload,p,level,dict,i,baseColumns,baseFields){
  const t=text(i.lang),rows=[['ano','territorio','perfil','nivel','id_agrupamento','descricao','particao_terminal','obitos','total_perfil','denominador','unidade','percentual_grupo','taxa_por_mil','ic95_li','ic95_ls','flag_precisao','edicao','sha256_sim','sha256_sinasc','sha256_ibge',...provenanceColumns,...baseColumns,...descriptionColumns],...rank(p,level,true).map(r=>[payload.year,payload.code,p.id,level,r.id,labelsFor(r.id,dict,i.lang),residuals.includes(r.id)?'residual':level==='chapter'||terminal.includes(r.id)?'sim':'nao',r.count,p.total,r.denominator,r.unit,r.share,r.rate,r.ci95?.[0],r.ci95?.[1],r.precision,payload.analysisEdition||payload.data_status,payload.source_hashes.sim,payload.source_hashes.sinasc,payload.source_hashes.ibge,...fields(r.id,payload),...baseFields,...descriptionFields(r.id)])];
  return '\uFEFF'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
 }
 // New level control is independent for each existing cause selector. Category
 // search remains untouched and is only shown at the original level.
 function selector({document:d,select,dict,lang,cidSearch,change}){
  if(!select?.parentNode||!d.createElement)return null;
  const m=text(lang),level=d.createElement('select'),labelEl=d.createElement('label'),search=d.createElement('input'),searchLabel=d.createElement('label');
  level.id=select.id+'Level';labelEl.htmlFor=level.id;labelEl.textContent=m.level;
  for(const k of ['category','chapter','block']){const o=d.createElement('option');o.value=k;o.textContent=m[k];level.append(o);}
  search.type='search';search.id=select.id+'GroupSearch';search.maxLength=150;searchLabel.htmlFor=search.id;searchLabel.textContent=m.search;search.hidden=searchLabel.hidden=true;
  const parent=select.parentNode;parent.insertBefore(labelEl,parent.firstChild);parent.insertBefore(level,labelEl.nextSibling);parent.insertBefore(searchLabel,level.nextSibling);parent.insertBefore(search,searchLabel.nextSibling);
  let selectedLevel='category',lastCause='total',lastTotalLabel='';
  function filter(cause=select.value){
   const ids=selectedLevel==='chapter'?chapters:blocks,query=(S?.normalize||String)(search.value);
   const sorted=ids.slice().sort((a,b)=>selectedLevel==='chapter'?chapters.indexOf(a)-chapters.indexOf(b):C.block_display_range[a][0].localeCompare(C.block_display_range[b][0])||a.localeCompare(b));
   const entries=[['total',lastTotalLabel],...sorted.filter(k=>k===cause||!query||(S?.normalize||String)(k+' '+dict[k]).includes(query)).map(k=>[k,dict[k]]),[RES,dict[RES]]];
   select.replaceChildren(...entries.map(([k,v])=>{const o=d.createElement('option');o.value=k;o.textContent=v;return o;}));select.value=entries.some(([k])=>k===cause)?cause:'total';
  }
  level.addEventListener('change',()=>{selectedLevel=level.value;search.value='';change('total');});
  search.addEventListener('input',()=>filter());
  function sync(cause,totalLabel){
   lastTotalLabel=totalLabel;lastCause=cause;
   if(cause!=='total'&&(cause!==RES||selectedLevel==='category'))selectedLevel=groupType(cause);
   level.value=selectedLevel;const category=selectedLevel==='category',panel=d.getElementById(select.id+'SearchPanel');
   if(panel)panel.hidden=!category;search.hidden=searchLabel.hidden=category;
   if(category)cidSearch?.sync();else filter(cause);
  }
  return {sync,reset(){selectedLevel='category';search.value='';level.value='category';}};
 }
 function uses(params){return ['cmp_cid','serie_cid','pad_cid'].some(k=>isGroup(params.get(k)))||['chapter','block'].includes(params.get('rank_level'));}
 function invalid(params){
  const groupKeys=['cmp_cid','serie_cid','pad_cid'];
  if(groupKeys.some(k=>/^(chapter|block|supplement|residual):/.test(params.get(k)||'')&&!isGroup(params.get(k))))return true;
  if(params.has('rank_level')&&!['chapter','block'].includes(params.get('rank_level')))return true;
  return params.has('cid_catalog')&&(!uses(params)||params.getAll('cid_catalog').length!==1||params.get('cid_catalog')!==C.sha256);
 }
 function guardURL(w,d,lang){
  const u=new URL(w.location.href);if(!invalid(u.searchParams))return;
  for(const key of ['cmp','serie','pad']){
   const cause=u.searchParams.get(key+'_cid');
   if(/^(chapter|block|supplement|residual):/.test(cause||''))for(const k of Array.from(u.searchParams.keys()))if(k===key||k.startsWith(key+'_'))u.searchParams.delete(k);
  }
  u.searchParams.delete('rank_level');u.searchParams.delete('cid_catalog');
  w.history.replaceState(w.history.state,'',u.pathname+u.search+u.hash);
  let notice=d.getElementById('omGroupMismatch');
  if(!notice){notice=d.createElement('p');notice.id='omGroupMismatch';notice.className='tr-warning';notice.setAttribute('role','alert');(d.querySelector('.hero .shell')||d.body).append(notice);}
  notice.textContent=text(lang).mismatch;
 }
 function stamp(params,enabled=true){if(enabled&&uses(params))params.set('cid_catalog',C.sha256);else params.delete('cid_catalog');}
 return {C,source,groupTitles,historicalIndividualCodes,named,descriptionColumns,descriptionFields,chapters,blocks,terminal,residuals,isGroup,groupType,extend,label,sum,measure,garwood,rank,rankHTML,rankCSV,selector,provenanceColumns,fields,noteHTML,uses,invalid,guardURL,stamp,text,RES};
});
