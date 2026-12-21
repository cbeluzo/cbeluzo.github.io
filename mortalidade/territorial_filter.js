/* Geographic selection; explicit uf=0 uses territorial Brazil, absent uf preserves national v2.5. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else {
    root.MortalidadeGeography=api;
    api.mount({window:root,document:root.document,loaderFactory:()=>root.MortalidadeTerritorial.createLoader(),reportFactory:root.MortalidadeReport.mount,comparisonFactory:root.MortalidadeComparison?.mount,trendFactory:root.MortalidadeTrends?.mount,standardFactory:root.MortalidadeStandardized?.mount});
  }
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const REGIONS=['1','2','3','4','5'];
  const STATES=[
    ['12','AC','Acre'],['27','AL','Alagoas'],['16','AP','Amapá'],['13','AM','Amazonas'],
    ['29','BA','Bahia'],['23','CE','Ceará'],['53','DF','Distrito Federal'],['32','ES','Espírito Santo'],
    ['52','GO','Goiás'],['21','MA','Maranhão'],['51','MT','Mato Grosso'],['50','MS','Mato Grosso do Sul'],
    ['31','MG','Minas Gerais'],['15','PA','Pará'],['25','PB','Paraíba'],['41','PR','Paraná'],
    ['26','PE','Pernambuco'],['22','PI','Piauí'],['33','RJ','Rio de Janeiro'],['24','RN','Rio Grande do Norte'],
    ['43','RS','Rio Grande do Sul'],['11','RO','Rondônia'],['14','RR','Roraima'],['42','SC','Santa Catarina'],
    ['35','SP','São Paulo'],['28','SE','Sergipe'],['17','TO','Tocantins']
  ];
  const L={
    pt:{locale:'pt-BR',br:'Brasil',regions:['Norte','Nordeste','Sudeste','Sul','Centro-Oeste'],regionGroup:'Grandes regiões',stateGroup:'Unidades da Federação',
      choose:'Selecione um território',heading:'Consulta territorial',eyebrow:'Relatório técnico-científico',
      summary:'Indicadores por território de residência, com dados do SIM, SINASC e IBGE.',
      loading:'Carregando e verificando os dados territoriais…',ready:'Dados territoriais verificados · relatório completo.',partial:'Dados territoriais v1 verificados. O suplemento 60+ não pôde ser verificado; tente novamente.',seniorFailed:'O perfil 60+ não pôde ser verificado. Nenhum grupo foi usado como substituto.',
      invalid:'O território informado na URL não está disponível. Selecione uma opção válida.',
      failed:'Não foi possível carregar ou verificar os dados deste território. Tente novamente; nenhum resultado nacional foi usado como substituto.',
      unsupported:'Este navegador não oferece os recursos necessários para descompactar ou verificar os dados territoriais. Use um navegador compatível.',
      preliminary:'Dados preliminares',published:'Edição publicada',version:'Base territorial v1',title:'Mortalidade por território'},
    en:{locale:'en-US',br:'Brazil',regions:['North','Northeast','Southeast','South','Central-West'],regionGroup:'Major regions',stateGroup:'Federative units',
      choose:'Select a territory',heading:'Territorial query',eyebrow:'Technical and scientific report',
      summary:'Indicators by territory of residence, using SIM, SINASC and IBGE data.',
      loading:'Loading and verifying territorial data…',ready:'Territorial data verified · full report.',partial:'Territorial v1 data verified. The 60+ supplement could not be verified; try again.',seniorFailed:'The 60+ profile could not be verified. No group was substituted.',
      invalid:'The territory in the URL is unavailable. Select a valid option.',
      failed:'Territorial data could not be loaded or verified. Try again; no national results were substituted.',
      unsupported:'This browser cannot decompress or verify territorial data. Use a compatible browser.',
      preliminary:'Preliminary data',published:'Published edition',version:'Territorial data v1',title:'Mortality by territory'},
    es:{locale:'es-ES',br:'Brasil',regions:['Norte','Nordeste','Sudeste','Sur','Centro-Oeste'],regionGroup:'Grandes regiones',stateGroup:'Unidades de la Federación',
      choose:'Seleccione un territorio',heading:'Consulta territorial',eyebrow:'Informe técnico-científico',
      summary:'Indicadores por territorio de residencia, con datos del SIM, SINASC e IBGE.',
      loading:'Cargando y verificando los datos territoriales…',ready:'Datos territoriales verificados · informe completo.',partial:'Datos territoriales v1 verificados. No se pudo verificar el suplemento 60+; inténtelo de nuevo.',seniorFailed:'No se pudo verificar el perfil 60+. No se sustituyó por otro grupo.',
      invalid:'El territorio indicado en la URL no está disponible. Seleccione una opción válida.',
      failed:'No se pudieron cargar o verificar los datos del territorio. Intente de nuevo; no se sustituyeron por resultados nacionales.',
      unsupported:'Este navegador no puede descomprimir o verificar los datos territoriales. Utilice un navegador compatible.',
      preliminary:'Datos preliminares',published:'Edición publicada',version:'Base territorial v1',title:'Mortalidad por territorio'}
  };
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function catalogue(lang='pt'){
    const l=L[lang]||L.pt;
    return [{code:'0',name:l.br,kind:'country'},
      ...REGIONS.map((code,i)=>({code,name:l.regions[i],kind:'region'})),
      ...STATES.map(([code,abbr,name])=>({code,abbr,name,kind:'uf'}))];
  }
  function optionHTML(lang){
    const l=L[lang]||L.pt,items=catalogue(lang);
    const opt=g=>'<option value="'+g.code+'">'+escape(g.name+(g.abbr?' ('+g.abbr+')':''))+'</option>';
    return '<option value="" disabled hidden>'+escape(l.choose)+'</option>'+opt(items[0])
      +'<optgroup label="'+escape(l.regionGroup)+'">'+items.filter(x=>x.kind==='region').map(opt).join('')+'</optgroup>'
      +'<optgroup label="'+escape(l.stateGroup)+'">'+items.filter(x=>x.kind==='uf').map(opt).join('')+'</optgroup>';
  }
  function mount({window:w,document:d,loaderFactory,reportFactory,comparisonFactory,trendFactory,standardFactory}){
    const el=id=>d.getElementById(id);
    const select=el('geoSelect'),yearSelect=el('yearSelect');
    if(!select||!yearSelect||yearSelect.disabled)return null;
    const lang=(d.documentElement.lang||'pt').split('-')[0],l=L[lang]||L.pt;
    const G=w.MortalidadeCIDGroups;G?.guardURL(w,d,lang);
    const byCode=Object.fromEntries(catalogue(lang).map(g=>[g.code,g]));
    const nf=new Intl.NumberFormat(l.locale),df=new Intl.NumberFormat(l.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
    const fmt=n=>n==null?'—':nf.format(n),dec=n=>n==null?'—':df.format(n);
    const hideIds=['nationalMain','nationalNav','nationalActions','nationalFooter'];
    const showNational=visible=>{hideIds.forEach(id=>{el(id).hidden=!visible;});el('territorialMain').hidden=visible;d.documentElement.classList?.remove('territory-pending');};
    let loader=null,generation=0,lastCode=null,desiredGroup=new URL(w.location.href).searchParams.get('grupo')||w.MortalidadeNational?.profile()||'0';
    const S=w.MortalidadeSex, sl=S?.L[lang]||S?.L.pt;
    let choice=S?S.selection(new URL(w.location.href).searchParams):{valid:true,edition:null,sex:'all'},originalLimits=S&&w.MortalidadeComparison?.createLimitsLoader();
    let sexSelect,editionSelect;
    function newControl(id,title,options){
      const box=d.createElement('div'),label=d.createElement('label'),input=d.createElement('select');
      input.id=id;label.htmlFor=id;label.textContent=title;
      for(const [value,text] of options){const o=d.createElement('option');o.value=value;o.textContent=text;input.append(o);}
      box.hidden=true;box.append(label,input);select.parentElement.parentElement.append(box);return input;
    }
    if(S){sexSelect=newControl('sexSelect',sl.sex,[['all',sl.all],['male',sl.male],['female',sl.female]]);
      editionSelect=newControl('editionSelect',sl.edition,[['original',sl.original],[S.EDITION,sl.revised]]);}
    function syncChoice(){if(S){sexSelect.value=choice.sex||'all';editionSelect.value=choice.edition||'original';}}
    function changeChoice(next){loader?.cancel();loader=null;choice=next;syncChoice();return apply(lastCode??'0');}
    if(S){syncChoice();sexSelect.addEventListener('change',()=>changeChoice({valid:true,edition:sexSelect.value==='all'?choice.edition:S.EDITION,sex:sexSelect.value}));
      editionSelect.addEventListener('change',()=>changeChoice({valid:true,edition:editionSelect.value==='original'?null:S.EDITION,sex:editionSelect.value==='original'?'all':choice.sex||'all'}));}
    const report=reportFactory({window:w,document:d,initialGroup:desiredGroup,onRank:()=>persist(yearSelect.value,lastCode),onProfile:id=>{desiredGroup=id;persist(yearSelect.value,lastCode);comparison?.updateGroup(id);trend?.updateGroup(id);}});
    const comparison=comparisonFactory?.({window:w,document:d,getLoader,...(S&&originalLimits?{loadLimits:g=>getLoader().loadLimits?getLoader().loadLimits(g):originalLimits(g)}:{}),catalogue,onSelectTerritory:code=>apply(code),onChange:()=>persist(yearSelect.value,lastCode)});
    const trend=trendFactory?.({window:w,document:d,getLoader,loadLimits:comparison?.loadLimits,onChange:()=>persist(yearSelect.value,lastCode),
      onSelectYear:year=>{if(Array.from(yearSelect.options).some(o=>o.value===year)){yearSelect.value=year;w.MortalidadeNational?.refresh();return apply(lastCode);}}});
    const standard=standardFactory?.({window:w,document:d,getLoader,catalogue,onChange:()=>persist(yearSelect.value,lastCode),
      onSelectTerritory:code=>apply(code),onSelectYear:year=>{if(Array.from(yearSelect.options).some(o=>o.value===year)){yearSelect.value=year;w.MortalidadeNational?.refresh();return apply(lastCode);}}});
    select.innerHTML=optionHTML(lang);
    const contextBar=w.MortalidadeIntegratedContext?.mount(w,d);
    function getLoader(){return loader||(loader=choice.edition?S.createLoader({original:loaderFactory(),sex:choice.sex,originalLimits}):loaderFactory());}
    function query(){return new URL(w.location.href);}
    function writeChoice(p,code){if(code!==null&&choice.edition){p.set('edicao',choice.edition);p.set('sexo',choice.sex);}else{p.delete('edicao');p.delete('sexo');}}
    function persist(year,code){
      const u=query();
      u.searchParams.set('ano',String(year));writeChoice(u.searchParams,code);
      if(code===null)u.searchParams.delete('uf');else u.searchParams.set('uf',code);
      const group=code===null?(w.MortalidadeNational?.profile()||el('profileSelect')?.value):desiredGroup;
      if(group)u.searchParams.set('grupo',group);
      comparison?.appendParams(u.searchParams,code!==null);trend?.appendParams(u.searchParams,code!==null);standard?.appendParams(u.searchParams,code!==null);report.appendRank?.(u.searchParams,code!==null);G?.stamp(u.searchParams,code!==null);
      w.history.replaceState(null,'',u.pathname+u.search+u.hash);
      w.MortalidadeProjectNav?.refresh(u.searchParams);
      contextBar?.refresh();
      for(const id of ['langPt','langEn','langEs']){
        const a=el(id),target=new URL(a.href,w.location.href);
        target.searchParams.set('ano',String(year));writeChoice(target.searchParams,code);if(code===null)target.searchParams.delete('uf');else target.searchParams.set('uf',code);
        if(group)target.searchParams.set('grupo',group);
        comparison?.appendParams(target.searchParams,code!==null);trend?.appendParams(target.searchParams,code!==null);standard?.appendParams(target.searchParams,code!==null);report.appendRank?.(target.searchParams,code!==null);G?.stamp(target.searchParams,code!==null);
        a.href=target.href;
      }
    }
    function status(message,error=false){
      const box=el('territorialStatus');box.textContent=message;
      box.setAttribute('role',error?'alert':'status');
    }
    function clearPreview(){
      report.clear();comparison?.clear();trend?.clear();standard?.clear();
      el('territorialStats').hidden=true;
      el('territorialRetry').hidden=true;
      for(const id of ['territorialDeaths','territorialBirths','territorialInfant','territorialNeo'])el(id).textContent='—';
    }
    function previewContext(year,geo){
      el('heroYear').textContent=l.eyebrow+' · '+(geo?geo.name:l.heading)+' · '+year;
      el('heroSummary').textContent=l.summary;
      el('yearStatus').textContent=(Number(year)===2025?l.preliminary:l.published)+' · '+l.version;
      el('yearStatus').className='status'+(Number(year)===2025?'':' published');
      el('territorialTitle').textContent=geo?geo.name+' · '+year:l.heading;
      d.title=l.title+' | '+(geo?geo.name+' · ':'')+year;
    }
    async function apply(rawCode,{write=true}={}){
      const code=rawCode===null?null:String(rawCode),year=String(yearSelect.value),request=++generation;
      if(lastCode===null)desiredGroup=w.MortalidadeNational?.profile()||desiredGroup;
      lastCode=code;
      const geo=Object.prototype.hasOwnProperty.call(byCode,code)?byCode[code]:null;
      select.value=code===null?'0':geo?code:'';
      contextBar?.setMode(code!==null,'loading');
      if(S){sexSelect.parentElement.hidden=code===null;editionSelect.parentElement.hidden=code===null;}
      if(write&&choice.valid)persist(year,code);
      if(code===null){
        if(loader)loader.cancel();loader=null;choice={valid:true,edition:null,sex:'all'};syncChoice();
        clearPreview();comparison?.reset();trend?.reset();standard?.reset();showNational(true);
        w.MortalidadeNational?.refresh();
        w.MortalidadeNational?.selectProfile(['all','90+','60+'].includes(desiredGroup)?'0':desiredGroup);
        desiredGroup=w.MortalidadeNational?.profile()||'0';
        // Remove uf from the legacy links.
        if(write)persist(year,code);
        return null;
      }
      showNational(false);clearPreview();previewContext(year,geo);
      if(!choice.valid){status(sl.invalid,true);contextBar?.setMode(true,'invalid');return null;}
      if(!geo){
        if(loader)loader.cancel();
        status(l.invalid,true);contextBar?.setMode(true,'invalid');
        return null;
      }
      status(l.loading);
      try{
        const payload=await getLoader().select(year,code,{require60plus:desiredGroup==='60+'});
        if(request!==generation)return null;
        if(String(payload.year)!==year||payload.code!==code)throw new Error('Incorrect territorial identity');
        if(desiredGroup==='60+'&&!payload.territory.older60plus)throw new Error('Missing 60+ profile');
        if(payload.analysisEdition){el('yearStatus').textContent=(Number(year)===2025?l.preliminary:({pt:'Dados históricos publicados',en:'Published historical source data',es:'Datos históricos publicados'}[lang]||l.published))+S.label(payload,lang);el('territorialTitle').textContent+=S.label(payload,lang);}
        const t=payload.territory,profiles=Object.fromEntries(t.profiles.map(p=>[p.id,p]));
        el('territorialDeaths').textContent=fmt(t.deaths);
        el('territorialBirths').textContent=fmt(t.births);
        el('territorialInfant').textContent=dec(profiles.infantil.rate);
        el('territorialNeo').textContent=dec(profiles.neonatal.rate);
        report.show(payload,geo.name,desiredGroup);desiredGroup=report.group();
        el('territorialStats').hidden=false;status(payload.supplementUnavailable?l.partial:l.ready,!!payload.supplementUnavailable);el('territorialRetry').hidden=!payload.supplementUnavailable;contextBar?.setMode(true,'ready');
        persist(year,code);comparison?.show(payload,desiredGroup);trend?.show(payload,desiredGroup,geo.name);standard?.show(payload,geo.name);
        return payload;
      }catch(error){
        if(request!==generation||error?.name==='AbortError')return null;
        clearPreview();status(desiredGroup==='60+'?l.seniorFailed:['UNSUPPORTED_CRYPTO','UNSUPPORTED_COMPRESSION','UNSUPPORTED_FETCH'].includes(error?.code)?l.unsupported:l.failed,true);
        el('territorialRetry').hidden=false;contextBar?.setMode(true,'failed');return null;
      }
    }
    select.addEventListener('change',()=>apply(select.value));
    el('territorialBrazil').addEventListener('click',()=>apply('0'));
    el('territorialLegacy').addEventListener('click',()=>apply(null));
    yearSelect.addEventListener('change',()=>apply(lastCode));
    el('territorialRetry').addEventListener('click',()=>apply(lastCode));
    w.addEventListener('popstate',()=>{
      G?.guardURL(w,d,lang);const u=query(),y=u.searchParams.get('ano');report.restoreRank?.(u);
      comparison?.restore(u);trend?.restore(u);standard?.restore(u);
      if(y&&Array.from(yearSelect.options).some(o=>o.value===y)){
        yearSelect.value=y;
        w.MortalidadeNational?.refresh();
      }
      const group=u.searchParams.get('grupo');
      if(group){desiredGroup=group;w.MortalidadeNational?.selectProfile(group);}
      loader?.cancel();loader=null;choice=S?S.selection(u.searchParams):choice;syncChoice();
      lastCode=u.searchParams.get('uf')||(choice.edition||!choice.valid?'0':null);
      apply(lastCode,{write:false});
    });
    w.MortalidadeCustomReport?.mount({window:w,document:d,report,comparison,trend,standard});
    const initial=query().searchParams.get('uf')||(choice.edition||!choice.valid?'0':null);
    // Preserve the legacy national URL when no UF parameter was supplied.
    if(initial!==null)lastCode=initial; // retain explicitly requested supplemental profile
    const ready=apply(initial,{write:initial!==null||query().searchParams.get('grupo')==='60+'});
    return {apply,ready,comparison,trend,standard};
  }
  return {catalogue,optionHTML,mount};
});
