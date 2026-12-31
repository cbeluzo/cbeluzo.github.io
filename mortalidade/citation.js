/* Bibliographic templates and reproducibility metadata for the frozen Observatory editions. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./citation_metadata.js'):root.MortalidadeCitationMetadata,node?require('./project_navigation.js'):root.MortalidadeProjectNav,node?require('./sex_citation_catalog.js'):root.MortalidadeSexCitation,node?require('./cid_groups.js'):root.MortalidadeCIDGroups);
  if(node)module.exports=api;else{root.MortalidadeCitation=api;api.mount(root,root.document);}
})(typeof globalThis!=='undefined'?globalThis:this,function(M,NAV,X,G){
  'use strict';
  const BASE='https://cbeluzo.github.io/mortalidade/', REPO='https://github.com/cbeluzo/cbeluzo.github.io/';
  const paths={pt:'index.html',en:'en/index.html',es:'es/index.html'};
  const styles=['abnt','ieee','apa','vancouver'];
  const texts={
    pt:{site:'Observatório da Mortalidade',territorial:'Brasil, Grandes Regiões e Unidades da Federação, 2010–2025',national:'Brasil, 2010–2025',edition:'Edição',type:'Relatório interativo',preliminary:'dados preliminares de 2025',groupAll:'Todas as idades',group90:'90 anos ou mais (agregado)',group60:'60 anos ou mais (agregado)',age:(a,b)=>a+' a '+b+' anos',age100:'100 anos ou mais',infantil:'Mortalidade infantil (menores de 1 ano)',neonatal:'Mortalidade neonatal (0–27 dias)',precoce:'Neonatal precoce (0–6 dias)',tardia:'Neonatal tardia (7–27 dias)',pos:'Pós-neonatal (28 dias a menos de 1 ano)',regions:['Brasil','Norte','Nordeste','Sudeste','Sul','Centro-Oeste'],retrieve:d=>'Recuperado em '+d.day+' de '+d.ptFull+' de '+d.year+', de ',modules:{cmp:'comparação territorial',cmp_map:'mapa',serie:'série histórica 2010–2025',pad:'padronização por idade (todas as idades)'}},
    en:{site:'Mortality Observatory',territorial:'Brazil, Major Regions and Federative Units, 2010–2025',national:'Brazil, 2010–2025',edition:'Edition',type:'Interactive report',preliminary:'preliminary 2025 data',groupAll:'All ages',group90:'Ages 90+ (aggregate)',group60:'Ages 60+ (aggregate)',age:(a,b)=>'Ages '+a+'–'+b,age100:'Ages 100+',infantil:'Infant mortality (under 1 year)',neonatal:'Neonatal mortality (0–27 days)',precoce:'Early neonatal (0–6 days)',tardia:'Late neonatal (7–27 days)',pos:'Post-neonatal (28 days to under 1 year)',regions:['Brazil','North','Northeast','Southeast','South','Central-West'],retrieve:d=>'Retrieved '+d.enFull+' '+d.day+', '+d.year+', from ',modules:{cmp:'territorial comparison',cmp_map:'map',serie:'2010–2025 time series',pad:'age standardization (all ages)'}},
    es:{site:'Observatorio de la Mortalidad',territorial:'Brasil, Grandes Regiones y Unidades de la Federación, 2010–2025',national:'Brasil, 2010–2025',edition:'Edición',type:'Informe interactivo',preliminary:'datos preliminares de 2025',groupAll:'Todas las edades',group90:'90 años o más (agregado)',group60:'60 años o más (agregado)',age:(a,b)=>a+' a '+b+' años',age100:'100 años o más',infantil:'Mortalidad infantil (menores de 1 año)',neonatal:'Mortalidad neonatal (0–27 días)',precoce:'Neonatal precoz (0–6 días)',tardia:'Neonatal tardía (7–27 días)',pos:'Posneonatal (28 días a menos de 1 año)',regions:['Brasil','Norte','Nordeste','Sudeste','Sur','Centro-Oeste'],retrieve:d=>'Recuperado el '+d.day+' de '+d.esFull+' de '+d.year+', de ',modules:{cmp:'comparación territorial',cmp_map:'mapa',serie:'serie histórica 2010–2025',pad:'estandarización por edad (todas las edades)'}}
  };
  const EXP={pt:{name:'Edição por sexo (2025 revisado)',all:'Todos os sexos',male:'Masculino',female:'Feminino',archive:'Arquivo versionado de dados',note:'Edição homologada; 2025 revisado permanece preliminar e 2010–2024 foram preservados. A referência aponta ao arquivo imutável; o endereço interativo reproduz os filtros.'},
    en:{name:'Sex-stratified edition (revised 2025)',all:'All sexes',male:'Male',female:'Female',archive:'Versioned data archive',note:'Approved edition; revised 2025 remains preliminary and 2010–2024 were preserved. The reference points to the immutable archive; the interactive URL reproduces the filters.'},
    es:{name:'Edición por sexo (2025 revisado)',all:'Todos los sexos',male:'Masculino',female:'Femenino',archive:'Archivo versionado de datos',note:'Edición homologada; 2025 revisado sigue siendo preliminar y 2010–2024 se conservaron. La referencia apunta al archivo inmutable; la URL interactiva reproduce los filtros.'}};
  const groups=new Set(M.groups),territorialGroups=new Set([...M.groups,'all','90+','60+']),causes=new Set([...M.causes,...(G?.historicalIndividualCodes||[])]);
  function language(raw){return Object.hasOwn(texts,raw)?raw:'pt';}
  function localDate(date=new Date()){
    return String(date.getFullYear()).padStart(4,'0')+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
  }
  function dateParts(iso){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))throw Error('Invalid retrieval date');
    const y=Number(iso.slice(0,4)),m=Number(iso.slice(5,7)),day=Number(iso.slice(8));
    if(y<1900||y>9999||m<1||m>12||day<1||day>new Date(Date.UTC(y,m,0)).getUTCDate())throw Error('Invalid retrieval date');
    return {year:y,day,month:m,iso,pt:['jan.','fev.','mar.','abr.','maio','jun.','jul.','ago.','set.','out.','nov.','dez.'][m-1],
      ptFull:['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][m-1],
      en:['Jan.','Feb.','Mar.','Apr.','May','Jun.','Jul.','Aug.','Sep.','Oct.','Nov.','Dec.'][m-1],
      enFull:['January','February','March','April','May','June','July','August','September','October','November','December'][m-1],
      nlm:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1],
      esFull:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][m-1]};
  }
  function normalizeSelection(input){
    const original=new URLSearchParams(input),p=NAV.context(original);
    // Direct access without report context cites the territorial edition. The national
    // edition is selected only for an actual legacy report (no uf, explicit context).
    const experimental=original.has('edicao')||original.has('sexo'),sex=p.get('sexo')||'all';
    const supplied=experimental||original.has('ano')||original.has('uf')||original.has('grupo')||['cmp','serie','pad'].some(k=>original.has(k));
    const territorial=experimental||!supplied||original.has('uf'),edition=territorial?'territorial':'national';
    if(!supplied)return {edition,valid:false,reason:'none',params:new URLSearchParams()};
    const year=p.get('ano'),uf=p.get('uf'),group=p.get('grupo');
    const invalid=()=>({edition,experimental,valid:false,reason:'invalid',params:p});
    if(experimental&&(!X||!uf||p.has('edicao')&&p.get('edicao')!==X.version||!['all','male','female'].includes(sex)))return invalid();
    for(const k of ['ano','uf','grupo','edicao','sexo',...['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope','rank_level','cid_catalog']]){
      if(original.getAll(k).length>1||(original.has(k)&&!p.has(k)))return invalid();
    }
    if(!year||!Object.hasOwn(M.national,year)||!group||!(territorial?territorialGroups:groups).has(group)||territorial&&(!uf||!Object.hasOwn(M.territories,uf)))return invalid();
    const q=new URLSearchParams({ano:year});
    if(territorial)q.set('uf',uf);
    q.set('grupo',group);if(experimental){q.set('edicao',X.version);q.set('sexo',sex);}
    const allowed={cmp:['1'],serie:['1'],pad:['1'],cmp_map:['1'],cmp_metric:['count','rate'],serie_ind:['rate','count','share'],pad_view:['geo','series'],pad_scope:['default','all']};
    for(const [k,vals] of Object.entries(allowed))if(p.has(k)&&(!territorial||!vals.includes(p.get(k))))return invalid();
    for(const k of ['cmp_cid','serie_cid','pad_cid'])if(p.has(k)&&(!territorial||!causes.has(p.get(k))&&!G?.isGroup(p.get(k))))return invalid();
    if((p.has('rank_level')||p.has('cid_catalog'))&&(!territorial||!G)||G?.invalid(p)||G?.uses(p)&&!territorial)return invalid();
    if(p.has('cmp_uf')&&(!territorial||p.get('cmp_uf').split(',').some(c=>!Object.hasOwn(M.territories,c))))return invalid();
    // Do not silently cite inactive submodule parameters or a query that cannot be reproduced.
    for(const k of [...p.keys()]){
      if(/^(cmp_|serie_|pad_)/.test(k)&&p.get(k.split('_')[0])!=='1')return invalid();
    }
    if(p.has('cmp_metric')&&p.get('cmp_map')!=='1')return invalid();
    for(const k of ['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope','rank_level','cid_catalog'])if(p.has(k))q.set(k,p.get(k));
    G?.stamp(q);
    return {edition,valid:true,year,uf:territorial?uf:null,group,params:q,...(experimental?{experimental:true,sex}: {})};
  }
  function groupName(group,t){
    if(group==='all')return t.groupAll;if(group==='90+')return t.group90;if(group==='60+')return t.group60;if(group==='100')return t.age100;
    if(groups.has(group)&&!/^\d+$/.test(group))return t[group];
    return t.age(Number(group),Number(group)+4);
  }
  function geoName(uf,t){
    if(uf===null)return t.regions[0];const g=M.territories[uf];
    return g.kind==='uf'?g.name+' ('+g.abbr+')':t.regions[Number(uf)];
  }
  function moduleNames(selection,t){
    return Object.keys(t.modules).filter(k=>selection.params.get(k)==='1').map(k=>t.modules[k]);
  }
  function describe(selection,lang){
    if(!selection.valid)return '';
    const t=texts[language(lang)],module=moduleNames(selection,t);
    return [geoName(selection.uf,t),selection.year,groupName(selection.group,t),...(selection.experimental?[EXP[language(lang)][selection.sex],EXP[language(lang)].name]:[]),...module,...(G?.uses(selection.params)?['cmp_cid','serie_cid','pad_cid'].filter(k=>G.isGroup(selection.params.get(k))).map(k=>G.label(selection.params.get(k),lang)).concat(selection.params.has('rank_level')?[G.text(lang)[selection.params.get('rank_level')]]:[]):[])].join(' · ');
  }
  function candidateRecut(year,uf,sex){
    const y=X.years[year],hashes=y?.files[uf];if(!hashes)throw Error('Unknown archived selection');
    const [envelope,base,plus]=hashes,root='mortalidade/dados/territorial/',candidate=root+'sex_candidate_r2/';
    const revised=String(year)==='2025',baseDir=revised?candidate+'revised_base/':root+'v1/',plusDir=revised?candidate+'revised_60plus/':root+'60plus_r1/';
    const basePath=baseDir+year+'/'+uf+'.json',plusPath=plusDir+year+'/'+uf+'.json',payloadPath=sex==='all'?basePath:candidate+'payloads/'+year+'/'+uf+'.json';
    return {year:Number(year),territory:uf,sex,dataStatus:y.status,revision:y.revision,payloadSHA256:sex==='all'?base:envelope,baseSHA256:base,plusSHA256:plus,
      baseManifestSHA256:y.baseManifest,plusManifestSHA256:y.plusManifest,payloadPath,basePath,plusPath,sourceHashes:y.sources};
  }
  function candidateRecuts(selection){
    const {year,uf,sex,params}=selection,items=new Map(),add=(y,c)=>items.set(y+'/'+c,candidateRecut(y,c,sex));
    const stateCodes=Object.keys(M.territories).filter(c=>c.length===2);
    const defaults=uf==='0'?['0','1','2','3','4','5']:uf.length===2?[uf,uf[0],'0']:[uf,'0'];
    add(year,uf);
    if(params.get('cmp')==='1')for(const c of [...defaults,...(params.get('cmp_uf')||'').split(',').filter(Boolean),...(params.get('cmp_map')==='1'?stateCodes:[])])add(year,c);
    if(params.get('serie')==='1'||params.get('pad_view')==='series')for(const y of Object.keys(X.years))add(y,uf);
    if(params.get('pad')==='1'&&params.get('pad_view')!=='series')for(const c of [...defaults,...(params.get('pad_scope')==='all'?stateCodes:[])])add(year,c);
    return [...items.values()];
  }
  function experimentalRecord(s,scope,lang,iso){
    if(!X||!s.valid)throw Error('Invalid experimental reference');
    const t=texts[lang],e=EXP[lang],specific=scope==='selection',archive=REPO+'tree/'+X.archive+'/mortalidade/dados/territorial/sex_candidate_r2',manifest=REPO+'blob/'+X.archive+'/mortalidade/dados/territorial/sex_candidate_r2/manifest.json',
      recut=specific?candidateRecut(s.year,s.uf,s.sex):null,recuts=specific?candidateRecuts(s):[],prelim=!specific||recuts.some(r=>r.dataStatus==='preliminary'),
      desc=specific?describe(s,lang):t.territorial+' · '+e.name,title=t.site+': '+desc+(prelim?' ('+t.preliminary+')':''),
      params=specific?s.params:new URLSearchParams({ano:'2025',uf:'0',grupo:'all',edicao:X.version,sexo:'all'});
    return {author:M.author,orcid:'https://orcid.org/0000-0003-1760-5121',title,site:t.site,version:X.version,dataVersion:X.dataVersion,editionYear:2026,scope,language:lang,type:e.archive,url:archive,accessDate:iso,
      description:desc,versioned:true,experimental:false,releaseStatus:"published_versioned",archiveStatus:X.status,interactiveURL:BASE+paths[lang]+"?"+params.toString(),preliminary2025:prelim,parameters:Object.fromEntries(params),query:specific?{year:Number(s.year),territory:s.uf,group:s.group,sex:s.sex,modules:moduleNames(s,t)}:null,
      selectedDataSHA256:recut?.payloadSHA256??null,hashKind:specific?(s.sex==='all'?'uncompressed aggregate JSON payload; supplementary 60+ payload identified separately':'uncompressed sex-stratified JSON envelope; sex selection is a query parameter'):null,
      dataManifestSHA256:X.manifestHash,dataManifestURL:manifest,archivedDataCommit:X.archive,archivedDataURL:archive,nationalBaselineCommit:null,
      baseSelectedDataSHA256:recut?.baseSHA256??null,baseDataManifestSHA256:recut?.baseManifestSHA256??null,
      supplementarySelectedDataSHA256:recut?.plusSHA256??null,supplementaryManifestSHA256:recut?.plusManifestSHA256??null,
      selectedDataURL:recut?REPO+'blob/'+X.archive+'/'+recut.payloadPath:null,
      standardPopulationSHA256:X.standardPopulationHash,sexGarwoodSHA256:X.lookupHash,aggregateGarwoodSHA256:X.aggregateLookupHash,
      originalGarwoodSHA256:'b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5',originalSupplementaryGarwoodSHA256:M.supplement.lookupHash,
      referencedRecuts:recuts,reproductionQuery:params.toString(),note:e.note};
  }
  function makeBaseRecord(selection,scope,lang,iso){
    lang=language(lang);dateParts(iso);if(selection.experimental){if(!['edition','selection'].includes(scope))throw Error('Invalid reference scope');return experimentalRecord(selection,scope,lang,iso);}
    if(!['edition','selection'].includes(scope)||scope==='selection'&&!selection.valid)throw Error('Invalid reference scope');
    const t=texts[lang],ed=selection.edition,specific=scope==='selection',senior=ed==='territorial'&&selection.valid&&selection.group==='60+',version=senior?M.supplement.version:M.versions[ed];
    const project=t.site+': '+t[ed];
    const modules=specific?moduleNames(selection,t):[];
    const hasSeries=specific&&(selection.params.get('serie')==='1'||selection.params.get('pad_view')==='series');
    const prelim=specific&&(selection.year==='2025'||hasSeries);
    const description=specific?describe(selection,lang):t[ed];
    // Project-wide reference identifies the edition; detailed reference describes the
    // actual rendered query. The publication year describes the edition, not data year.
    const title=specific?t.site+': '+description+(prelim?' ('+t.preliminary+')':''):project;
    const params=specific?selection.params:new URLSearchParams(ed==='territorial'?(senior?{ano:'2025',uf:'0',grupo:'60+'}:{uf:'0'}):{});
    const url=BASE+paths[lang]+(params.size?'?'+params.toString():'');
    const baseHash=specific?(ed==='territorial'?M.territorial[selection.year][selection.uf]:M.national[selection.year]):null;
    const hash=specific&&senior?M.supplement.territorial[selection.year][selection.uf]:baseHash;
    const archiveCommit=senior?M.supplement.archive:M.archive,archive=REPO+'tree/'+archiveCommit+'/mortalidade';
    const manifest=REPO+'blob/'+archiveCommit+'/mortalidade/'+(senior?'dados/territorial/60plus_r1/manifest.json':ed==='territorial'?'dados/territorial/v1/manifest.json':'baseline-v2.5.json');
    return {author:M.author,orcid:'https://orcid.org/0000-0003-1760-5121',title,site:t.site,version,editionYear:M.editionYear,scope,language:lang,type:t.type,url,accessDate:iso,
      description,preliminary2025:specific?prelim:true,parameters:Object.fromEntries(params),query:specific?{year:Number(selection.year),territory:selection.uf,group:selection.group,modules}:null,
      selectedDataSHA256:hash,hashKind:specific?(ed==='territorial'?'uncompressed JSON payload':'annual JavaScript file'):null,
      dataManifestSHA256:senior?M.supplement.manifestHash:ed==='territorial'?M.manifestHash:M.baselineHash,dataManifestURL:manifest,archivedDataCommit:archiveCommit,archivedDataURL:archive,nationalBaselineCommit:ed==='national'?M.baselineCommit:null,
      ...(senior?{baseSelectedDataSHA256:baseHash,baseDataManifestSHA256:M.manifestHash,baseArchivedDataCommit:M.archive,supplementaryGarwoodSHA256:M.supplement.lookupHash}:{}),
      note:'Archived revision identifies the frozen data and methodology; record the actual published code SHA separately. No DOI is asserted.'};
  }
  function makeRecord(selection,scope,lang,iso){
    const r=makeBaseRecord(selection,scope,lang,iso);
    if(scope!=='selection'||!G?.uses(selection.params))return r;
    const note={pt:'Agrupamentos experimentais; requerem a versão candidata do Observatório.',en:'Experimental groupings; require the Observatory candidate version.',es:'Agrupaciones experimentales; requieren la versión candidata del Observatorio.'}[r.language];
    return {...r,groupingCatalogVersion:G.C.version,groupingCatalogSHA256:G.C.sha256,groupingCatalogURL:REPO+'blob/628b774f808fa1416db8985e912b428bf7b89053/mortalidade/estudos/rd0402_catalog_series.json',groupingReleaseStatus:'experimental',note:r.note+' '+note};
  }
  function references(r){
    const d=dateParts(r.accessDate),t=texts[r.language],v=r.version,y=r.editionYear,name=r.title,u=r.url;
    // Segments expose only the title for consistent emphasis in the rendered web page.
    return {
      abnt:{before:'BELUZO, Carlos Eduardo. ',title:name,after:'. Edição '+v+'. [S. l.]: Carlos Eduardo Beluzo, '+y+'. Disponível em: '+u+'. Acesso em: '+d.day+' '+d.pt+' '+d.year+'.',italic:true,intext:'(Beluzo, '+y+')'},
      ieee:{before:'[1] C. E. Beluzo. “',title:name,after:'.” '+r.site+', '+v+', '+y+'. Accessed: '+d.en+' '+d.day+', '+d.year+'. [Online]. Available: '+u,italic:false,intext:'[1]'},
      apa:{before:'Beluzo, C. E. ('+y+'). ',title:name,after:' ('+v+') ['+r.type+']. '+r.site+'. '+t.retrieve(d)+u,italic:true,intext:'(Beluzo, '+y+')'},
      vancouver:{before:'1. Beluzo CE. ',title:name,after:' [Internet]. '+v+'. [place unknown]: Carlos Eduardo Beluzo; '+y+' [cited '+d.year+' '+d.nlm+' '+d.day+']. Available from: '+u,italic:false,intext:'(1)'}
    };
  }
  const plain=r=>r.before+r.title+r.after;
  function safeBib(s){return String(s).replace(/[{}\\]/g,c=>({'{':'\\{','}':'\\}','\\':'\\textbackslash{}'}[c]));}
  function exportReference(r,format){
    const key='beluzo'+r.editionYear+(r.scope==='edition'?'_'+r.version.replace(/[^a-z0-9]/gi,'_'):'_'+r.query.year+'_'+(r.query.territory??'br')+'_'+r.query.group.replace('+','plus')+(r.versioned?'_'+r.query.sex+'_'+r.version.replace(/[^a-z0-9]/gi,'_'):''));
    if(format==='bib'){
      const fields={author:'Beluzo, Carlos Eduardo',title:r.title,year:r.editionYear,howpublished:r.type,version:r.version,url:r.url,urldate:r.accessDate,note:'Accessed '+r.accessDate+'; edition '+r.version+(r.versioned?'; SHA-256 '+r.dataManifestSHA256+'; '+r.reproductionQuery+'; '+r.note:'')+(r.groupingCatalogSHA256?'; CID-10 '+r.groupingCatalogVersion+'; SHA-256 '+r.groupingCatalogSHA256+'; '+r.groupingCatalogURL:'')};
      return '@misc{'+key+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+safeBib(v)+'}').join(',\n')+'\n}\n';
    }
    if(format==='ris'){
      return ['TY  - ELEC','AU  - Beluzo, Carlos Eduardo','TI  - '+r.title,'PY  - '+r.editionYear,'ET  - '+r.version,'T2  - '+r.site,'UR  - '+r.url,'Y2  - '+r.accessDate.replace(/-/g,'/')+'/','N1  - '+r.type+'; accessed '+r.accessDate+(r.versioned?'; SHA-256 '+r.dataManifestSHA256+'; '+r.reproductionQuery+'; '+r.note:'')+(r.groupingCatalogSHA256?'; CID-10 '+r.groupingCatalogVersion+'; SHA-256 '+r.groupingCatalogSHA256+'; '+r.groupingCatalogURL:''),'ER  - ',''].join('\r\n');
    }
    if(format==='json')return JSON.stringify({schema_version:1,...r},null,2)+'\n';
    throw Error('Unknown export format');
  }
  function mount(w,d){
    const el=id=>d.getElementById(id),app=el('citationApp');if(!app)return;
    const messages=JSON.parse(el('citationMessages').textContent),lang=language(d.documentElement.lang.split('-')[0]);
    const q=new URLSearchParams(w.location.search),selection=normalizeSelection(q);
    const scope=el('citeScope'),date=el('citeDate'),results=el('citationResults'),warning=el('citeWarning'),feedback=el('citeFeedback');
    if(selection.experimental&&!selection.valid){
      el('citeEdition').textContent='sexo-r2';el('citeContext').textContent=messages.invalid;results.hidden=true;warning.hidden=false;warning.textContent=messages.invalid;scope.disabled=date.disabled=true;app.hidden=false;return;
    }
    scope.options[1].disabled=!selection.valid;
    scope.value=selection.valid&&q.get('cite_scope')!=='edition'?'selection':'edition';
    const today=localDate();
    try{dateParts(q.get('cite_access')||today);date.value=q.get('cite_access')||today;}catch{date.value=today;}
    el('citeEdition').textContent=selection.experimental?X.version+' · '+EXP[lang].name:(selection.valid&&selection.group==='60+'?M.supplement.version:M.versions[selection.edition])+' · '+M.editionYear;
    el('citeContext').textContent=selection.valid?describe(selection,lang):(selection.reason==='none'?messages.none:messages.invalid);
    let current=null,formatted=null;
    function refreshFlags(){
      NAV.refresh(q,d);
      for(const a of d.querySelectorAll('[data-cite-lang]')){
        const next=new URL(a.href,w.location.href);next.searchParams.set('cite_scope',scope.value);
        if(date.value)next.searchParams.set('cite_access',date.value);a.href=next.href;
      }
    }
    function render(){
      current=null;formatted=null;feedback.textContent='';
      warning.hidden=!selection.experimental&&(selection.valid||selection.reason==='none');
      warning.textContent=selection.experimental?EXP[lang].note:selection.reason==='invalid'?messages.invalid:'';
      try{
        current=makeRecord(selection,scope.value,lang,date.value);
      }catch{
        results.hidden=true;warning.hidden=false;warning.textContent=messages.dateInvalid;refreshFlags();return;
      }
      results.hidden=false;formatted=references(current);
      for(const key of styles){
        const ref=formatted[key],p=el('ref-'+key);
        p.replaceChildren(d.createTextNode(ref.before));
        if(ref.italic){const em=d.createElement('em');em.textContent=ref.title;p.append(em);}else p.append(d.createTextNode(ref.title));
        p.append(d.createTextNode(ref.after));el('intext-'+key).textContent=ref.intext;
      }
      const a=el('citeUrl');a.href=current.url;a.textContent=current.url;
      el('citeHash').textContent=current.selectedDataSHA256||messages.notApplicable;
      if(current.versioned){
        let box=el('citeExperimentalProvenance');if(!box){box=d.createElement('div');box.id='citeExperimentalProvenance';el('citeHash').parentElement.after(box);}
        box.replaceChildren();for(const [key,value] of [['SHA-256 (manifest)',current.dataManifestSHA256],['SHA-256 (base)',current.baseSelectedDataSHA256],['SHA-256 (60+)',current.supplementarySelectedDataSHA256],['Git commit',current.archivedDataCommit],['Query',current.reproductionQuery]]){if(value){const line=d.createElement('p');line.textContent=key+': '+value;box.append(line);}}
        const link=d.createElement('a');link.href=current.dataManifestURL;link.textContent=EXP[lang].archive;box.append(link);
      }
      let grouping=el('citeGroupingProvenance');if(current.groupingCatalogSHA256){if(!grouping){grouping=d.createElement('p');grouping.id='citeGroupingProvenance';el('citeHash').parentElement.after(grouping);}grouping.textContent='CID-10 '+current.groupingCatalogVersion+' · SHA-256: '+current.groupingCatalogSHA256+' · '+current.note;grouping.style.overflowWrap='anywhere';const a=d.createElement('a');a.href=current.groupingCatalogURL;a.textContent=' · CID-10 JSON';grouping.append(a);grouping.hidden=false;}else if(grouping)grouping.hidden=true;
      refreshFlags();
    }
    scope.addEventListener('change',render);date.addEventListener('input',render);
    for(const b of d.querySelectorAll('[data-copy]'))b.addEventListener('click',async()=>{
      if(!formatted)return;
      try{await w.navigator.clipboard.writeText(plain(formatted[b.dataset.copy]));feedback.textContent=messages.copied;}
      catch{const range=d.createRange();range.selectNodeContents(el('ref-'+b.dataset.copy));const s=w.getSelection();s.removeAllRanges();s.addRange(range);feedback.textContent=messages.copyFail;}
    });
    for(const b of d.querySelectorAll('[data-export]'))b.addEventListener('click',()=>{
      if(!current)return;
      const format=b.dataset.export,blob=new Blob([exportReference(current,format)],{type:format==='json'?'application/json;charset=utf-8':'text/plain;charset=utf-8'});
      const u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download='observatorio-mortalidade-'+current.version+(current.query?'-'+current.query.year+'-'+(current.query.territory??'br')+'-'+current.query.group.replace('+','plus')+(current.versioned?'-'+current.query.sex:''):'')+'.'+format;d.body.append(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(u),1000);
    });
    app.hidden=false;render();
  }
  return {normalizeSelection,makeRecord,references,plain,dateParts,localDate,describe,exportReference,mount,candidateRecut,candidateRecuts,EXP};
});
