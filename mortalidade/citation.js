/* Bibliographic templates and reproducibility metadata for the frozen Observatory editions. */
(function(root,factory){
  const node=typeof module==='object'&&module.exports;
  const api=factory(node?require('./citation_metadata.js'):root.MortalidadeCitationMetadata,node?require('./project_navigation.js'):root.MortalidadeProjectNav);
  if(node)module.exports=api;else{root.MortalidadeCitation=api;api.mount(root,root.document);}
})(typeof globalThis!=='undefined'?globalThis:this,function(M,NAV){
  'use strict';
  const BASE='https://cbeluzo.github.io/mortalidade/', REPO='https://github.com/cbeluzo/cbeluzo.github.io/';
  const paths={pt:'index.html',en:'en/index.html',es:'es/index.html'};
  const styles=['abnt','ieee','apa','vancouver'];
  const texts={
    pt:{site:'Observatório da Mortalidade',territorial:'Brasil, Grandes Regiões e Unidades da Federação, 2010–2025',national:'Brasil, 2010–2025',edition:'Edição',type:'Relatório interativo',preliminary:'dados preliminares de 2025',groupAll:'Todas as idades',group90:'90 anos ou mais (agregado)',group60:'60 anos ou mais (agregado)',age:(a,b)=>a+' a '+b+' anos',age100:'100 anos ou mais',infantil:'Mortalidade infantil (menores de 1 ano)',neonatal:'Mortalidade neonatal (0–27 dias)',precoce:'Neonatal precoce (0–6 dias)',tardia:'Neonatal tardia (7–27 dias)',pos:'Pós-neonatal (28 dias a menos de 1 ano)',regions:['Brasil','Norte','Nordeste','Sudeste','Sul','Centro-Oeste'],retrieve:d=>'Recuperado em '+d.day+' de '+d.ptFull+' de '+d.year+', de ',modules:{cmp:'comparação territorial',cmp_map:'mapa',serie:'série histórica 2010–2025',pad:'padronização por idade (todas as idades)'}},
    en:{site:'Mortality Observatory',territorial:'Brazil, Major Regions and Federative Units, 2010–2025',national:'Brazil, 2010–2025',edition:'Edition',type:'Interactive report',preliminary:'preliminary 2025 data',groupAll:'All ages',group90:'Ages 90+ (aggregate)',group60:'Ages 60+ (aggregate)',age:(a,b)=>'Ages '+a+'–'+b,age100:'Ages 100+',infantil:'Infant mortality (under 1 year)',neonatal:'Neonatal mortality (0–27 days)',precoce:'Early neonatal (0–6 days)',tardia:'Late neonatal (7–27 days)',pos:'Post-neonatal (28 days to under 1 year)',regions:['Brazil','North','Northeast','Southeast','South','Central-West'],retrieve:d=>'Retrieved '+d.enFull+' '+d.day+', '+d.year+', from ',modules:{cmp:'territorial comparison',cmp_map:'map',serie:'2010–2025 time series',pad:'age standardization (all ages)'}},
    es:{site:'Observatorio de la Mortalidad',territorial:'Brasil, Grandes Regiones y Unidades de la Federación, 2010–2025',national:'Brasil, 2010–2025',edition:'Edición',type:'Informe interactivo',preliminary:'datos preliminares de 2025',groupAll:'Todas las edades',group90:'90 años o más (agregado)',group60:'60 años o más (agregado)',age:(a,b)=>a+' a '+b+' años',age100:'100 años o más',infantil:'Mortalidad infantil (menores de 1 año)',neonatal:'Mortalidad neonatal (0–27 días)',precoce:'Neonatal precoz (0–6 días)',tardia:'Neonatal tardía (7–27 días)',pos:'Posneonatal (28 días a menos de 1 año)',regions:['Brasil','Norte','Nordeste','Sudeste','Sur','Centro-Oeste'],retrieve:d=>'Recuperado el '+d.day+' de '+d.esFull+' de '+d.year+', de ',modules:{cmp:'comparación territorial',cmp_map:'mapa',serie:'serie histórica 2010–2025',pad:'estandarización por edad (todas las edades)'}}
  };
  const groups=new Set(M.groups),territorialGroups=new Set([...M.groups,'all','90+','60+']),causes=new Set(M.causes);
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
    if(original.has('edicao')||original.has('sexo'))return {edition:'territorial',valid:false,reason:'experimental',params:p};
    const supplied=original.has('ano')||original.has('uf')||original.has('grupo')||['cmp','serie','pad'].some(k=>original.has(k));
    const territorial=!supplied||original.has('uf'),edition=territorial?'territorial':'national';
    if(!supplied)return {edition,valid:false,reason:'none',params:new URLSearchParams()};
    const year=p.get('ano'),uf=p.get('uf'),group=p.get('grupo');
    const invalid=()=>({edition,valid:false,reason:'invalid',params:p});
    for(const k of ['ano','uf','grupo',...['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope']]){
      if(original.getAll(k).length>1||(original.has(k)&&!p.has(k)))return invalid();
    }
    if(!year||!Object.hasOwn(M.national,year)||!group||!(territorial?territorialGroups:groups).has(group)||territorial&&(!uf||!Object.hasOwn(M.territories,uf)))return invalid();
    const q=new URLSearchParams({ano:year});
    if(territorial)q.set('uf',uf);
    q.set('grupo',group);
    const allowed={cmp:['1'],serie:['1'],pad:['1'],cmp_map:['1'],cmp_metric:['count','rate'],serie_ind:['rate','count','share'],pad_view:['geo','series'],pad_scope:['default','all']};
    for(const [k,vals] of Object.entries(allowed))if(p.has(k)&&(!territorial||!vals.includes(p.get(k))))return invalid();
    for(const k of ['cmp_cid','serie_cid','pad_cid'])if(p.has(k)&&(!territorial||!causes.has(p.get(k))))return invalid();
    if(p.has('cmp_uf')&&(!territorial||p.get('cmp_uf').split(',').some(c=>!Object.hasOwn(M.territories,c))))return invalid();
    // Do not silently cite inactive submodule parameters or a query that cannot be reproduced.
    for(const k of [...p.keys()]){
      if(/^(cmp_|serie_|pad_)/.test(k)&&p.get(k.split('_')[0])!=='1')return invalid();
    }
    if(p.has('cmp_metric')&&p.get('cmp_map')!=='1')return invalid();
    for(const k of ['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric','serie','serie_cid','serie_ind','pad','pad_cid','pad_view','pad_scope'])if(p.has(k))q.set(k,p.get(k));
    return {edition,valid:true,year,uf:territorial?uf:null,group,params:q};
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
    return [geoName(selection.uf,t),selection.year,groupName(selection.group,t),...module].join(' · ');
  }
  function makeRecord(selection,scope,lang,iso){
    lang=language(lang);dateParts(iso);if(selection.reason==='experimental')throw Error('Experimental edition is not archived for citation');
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
    const key='beluzo'+r.editionYear+(r.scope==='edition'?'_'+r.version.replace(/[^a-z0-9]/gi,'_'):'_'+r.query.year+'_'+(r.query.territory??'br')+'_'+r.query.group.replace('+','plus'));
    if(format==='bib'){
      const fields={author:'Beluzo, Carlos Eduardo',title:r.title,year:r.editionYear,howpublished:r.type,version:r.version,url:r.url,urldate:r.accessDate,note:'Accessed '+r.accessDate+'; edition '+r.version};
      return '@misc{'+key+',\n'+Object.entries(fields).map(([k,v])=>'  '+k+' = {'+safeBib(v)+'}').join(',\n')+'\n}\n';
    }
    if(format==='ris'){
      return ['TY  - ELEC','AU  - Beluzo, Carlos Eduardo','TI  - '+r.title,'PY  - '+r.editionYear,'ET  - '+r.version,'T2  - '+r.site,'UR  - '+r.url,'Y2  - '+r.accessDate.replace(/-/g,'/')+'/','N1  - '+r.type+'; accessed '+r.accessDate,'ER  - ',''].join('\r\n');
    }
    if(format==='json')return JSON.stringify({schema_version:1,...r},null,2)+'\n';
    throw Error('Unknown export format');
  }
  function mount(w,d){
    const el=id=>d.getElementById(id),app=el('citationApp');if(!app)return;
    const messages=JSON.parse(el('citationMessages').textContent),lang=language(d.documentElement.lang.split('-')[0]);
    const q=new URLSearchParams(w.location.search),selection=normalizeSelection(q);
    const scope=el('citeScope'),date=el('citeDate'),results=el('citationResults'),warning=el('citeWarning'),feedback=el('citeFeedback');
    if(selection.reason==='experimental'){
      const message={pt:'A edição experimental ainda não possui uma referência pública arquivada. Consulte os hashes no relatório exportado.',en:'The experimental edition does not yet have an archived public reference. See the hashes in the exported report.',es:'La edición experimental todavía no cuenta con una referencia pública archivada. Consulte los hashes en el informe exportado.'}[lang];
      el('citeEdition').textContent='sexo-r2';el('citeContext').textContent=message;results.hidden=true;warning.hidden=false;warning.textContent=message;scope.disabled=date.disabled=true;app.hidden=false;return;
    }
    scope.options[1].disabled=!selection.valid;
    scope.value=selection.valid&&q.get('cite_scope')!=='edition'?'selection':'edition';
    const today=localDate();
    try{dateParts(q.get('cite_access')||today);date.value=q.get('cite_access')||today;}catch{date.value=today;}
    el('citeEdition').textContent=(selection.valid&&selection.group==='60+'?M.supplement.version:M.versions[selection.edition])+' · '+M.editionYear;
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
      warning.hidden=selection.valid||selection.reason==='none';
      warning.textContent=selection.reason==='invalid'?messages.invalid:'';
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
      const u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download='observatorio-mortalidade-'+current.version+(current.query?'-'+current.query.year+'-'+(current.query.territory??'br')+'-'+current.query.group.replace('+','plus'):'')+'.'+format;d.body.append(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(u),1000);
    });
    app.hidden=false;render();
  }
  return {normalizeSelection,makeRecord,references,plain,dateParts,localDate,describe,exportReference,mount};
});
