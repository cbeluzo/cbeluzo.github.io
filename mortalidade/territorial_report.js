/* Reports consume verified territorial-v1 data, never the legacy national rates. */
(function(root,factory){
  const browser=typeof module!=='object'||!module.exports;
  const api=factory(browser?root.MortalidadeTerritorialTexts:require('./territorial_texts.js'),browser?root.MortalidadeSex:require('./territorial_sex.js'),browser?root.MortalidadeCIDGroups:require('./cid_groups.js'));
  if(browser)root.MortalidadeReport=api;else module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(TEXT,S,G){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const normalizeLang=lang=>Object.hasOwn(TEXT,lang)?lang:'pt';
  function locale(lang='pt'){
    lang=normalizeLang(lang);const m=TEXT[lang];
    const nf=new Intl.NumberFormat(m.locale),df=new Intl.NumberFormat(m.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
    const fmt=x=>x==null?m.nd:nf.format(x),dec=x=>x==null?m.nd:df.format(x);
    const range=(x,f=dec)=>x==null?m.nd:f(x[0])+' – '+f(x[1]);
    const t=(key,v={})=>{
      if(!Object.hasOwn(m,key))throw new Error('Missing '+lang+' report message: '+key);
      return m[key].replace(/\{(\w+)\}/g,(_,name)=>{
        if(!Object.hasOwn(v,name))throw new Error('Missing report placeholder: '+name);
        return String(v[name]);
      });
    };
    return {lang,htmlLang:m.htmlLang,fmt,dec,range,t,status:p=>p.analysisEdition&&p.data_status!=='preliminary'?({pt:'Dados históricos publicados',en:'Published historical source data',es:'Datos históricos publicados'}[lang]):t(p.data_status==='preliminary'?'preliminary':'published'),
      title:id=>Object.hasOwn(m,id)?t(id):t('age',{from:id,to:Number(id)+4}),unit:id=>t(id)};
  }
  const SOURCE={
    pt:'173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9',
    en08:'26f8889eff9d33bf86c64ecf9b82df28f4292b11fc1c812334bc922529dc707b',
    en19:'a9fa787fa79076e199e46ca645bbc076449853e93e62cd3b2050b96dc96bbc1d',
    opasPT:G.source.pdf_sha256
  };
  const title=(id,lang='pt')=>locale(lang).title(id);
  const profiles=p=>[p.territory.overall,...p.territory.profiles,p.territory.older90plus,...(p.territory.older60plus?[p.territory.older60plus]:[])];
  const role=id=>id==='all'?'overall':['90+','60+'].includes(id)?'supplementary':'main';
  const small=n=>n===0?'zero':n<20?'low_count':'none';
  function labels(territorialNames,lang='pt'){
    const {t}=locale(lang);
    const dict=Object.assign(Object.create(null),territorialNames||{},{SEM:t('sem'),INV:t('inv')});
    // Operational exceptions do not modify the frozen nomenclature or grouping catalogue.
    for(const code of G?.historicalIndividualCodes||[])if(!Object.hasOwn(dict,code))dict[code]=code;
    return dict;
  }
  const label=(code,dict,i)=>Object.hasOwn(dict,code)?dict[code]:code;
  const causeLabel=(code,dict)=>G?.isGroup(code)?dict[code]||code:!dict[code]||dict[code]===code?code:code+' — '+dict[code];
  const description=(code,dict)=>dict[code]===code||!Object.hasOwn(dict,code)?null:dict[code];
  const descriptionColumns=G?.descriptionColumns||[];
  const descriptionFields=(code)=>G?.descriptionFields(code)||[];
  function labelSource(code,dict,lang){
    if(code==null)return [null,null];
    if(code==='SEM'||code==='INV'||code===G?.RES)return ['operational_residual',null];
    if(G?.named(code))return [G.source.id,G.source.pdf_sha256];
    if(G?.isGroup(code))return [G.C.version,G.C.sha256];
    return ['historical_code_only',null];
  }
  function descriptionAttributionHTML(lang='pt',full=false){
    if(!G?.source)return '';
    const a=G.source,copy={
      pt:'Descrições de causas em português em todos os idiomas; códigos sem correspondência permanecem sem descrição. Não há recodificação.',
      en:'Cause descriptions are in Portuguese in every interface language; codes without a match have no description. Codes are not changed.',
      es:'Las descripciones de causas están en portugués en todos los idiomas; los códigos sin correspondencia no tienen descripción. Los códigos no cambian.'
    }[lang]||'';
    return '<p class="tr-small om-cid-source">'+esc(copy)+' <a href="'+esc(a.reference)+'" lang="pt-BR">OPAS, CID-10 (2019; 2026)</a> · <a href="'+esc(a.license_url)+'">'+esc(a.license)+'</a>'+(full?'<span lang="pt-BR"> · '+esc(a.citation)+' '+esc(a.adaptation_notice)+'</span> · SHA-256: <code style="overflow-wrap:anywhere">'+esc(a.pdf_sha256)+'</code>':'')+'</p>';
  }
  const quality=p=>p.cause_quality;
  function table(p,dict,i){
    const {t,fmt,dec,range,unit}=i;
    return '<div class="table-wrap"><table class="data-table tr-ranking"><caption>'+esc(t('caption',{unit:unit(p.unit)}))+'</caption><thead><tr>'+
      ['position','icd','category','deaths','%','rate','ci'].map((k,j)=>'<th'+(j>=3?' class="num"':'')+'>'+esc(k==='%'?k:t(k))+'</th>').join('')+'</tr></thead><tbody>'+
      (p.top.length?p.top.map((r,j)=>'<tr'+(r.kind!=='recorded_category'?' class="cmd"':'')+'><td>'+(j+1)+'</td><td><strong>'+esc(r.code)+'</strong></td><td>'+esc(description(r.code,dict)||'—')+'</td><td class="num">'+fmt(r.count)+(small(r.count)==='low_count'?' †':'')+'</td><td class="num">'+dec(r.share_percent)+'</td><td class="num">'+dec(r.rate)+'</td><td class="num">'+range(r.ci95)+'</td></tr>').join(''):'<tr><td colspan="7">'+esc(t('emptyRank'))+'</td></tr>')+'</tbody></table></div>';
  }
  const card=(name,value,detail)=>'<div class="stat"><div class="label">'+esc(name)+'</div><div class="value">'+esc(value)+'</div><div class="detail">'+esc(detail)+'</div></div>';
  function profileHTML(payload,p,dict,geo,lang='pt',level='category'){
    const i=locale(lang),{t,fmt,dec,range,status,unit,title}=i;
    const territory=payload.territory,q=quality(p),s=p.sensitivity,lead=p.top[0],o=territory.older90plus;
    const sum=p.top.reduce((acc,r)=>acc+r.count,0);
    const warnings=[
      p.total<20?'† '+t(p.total===0?'warnZero':'warnSmall'):'',
      p.denominator_unavailable_reason==='IBGE_90PLUS_ONLY'?t('warn90',{n:fmt(o.total),den:fmt(o.denominator),rate:dec(o.rate),ci:range(o.ci95)}):p.denominator==null?t('warnDen'):'',
      p.id==='60+'?t('warn60'):'',
      p.id==='0'&&p.legacy_0_4_ratio_per_1000_births!==null?t('warnLegacy',{ratio:dec(p.legacy_0_4_ratio_per_1000_births)}):'',
      ['infantil','neonatal','precoce','tardia','pos'].includes(p.id)?t('warnOverlap'):''
    ].filter(Boolean);
    const alt=s.date_based_age_total==null?'':' '+t('altAge',{n:fmt(s.date_based_age_total),rate:dec(s.date_based_age_rate),recovered:fmt(s.date_recoverable_unknown_age)});
    const leadAnalysis=lead?t('leadAnalysis',{code:lead.code,name:label(lead.code,dict,i),n:fmt(lead.count),share:dec(lead.share_percent),k:p.top.length,totalShare:dec(p.total?100*sum/p.total:null)}):t('noPositive');
    const sc=lead?.unclear_cause_proportional_scenario;
    const leadSensitivity=lead?' '+t('leadSensitivity',{share:range(lead.age_uncertainty_share_bounds),rate:range(lead.age_uncertainty_rate_bounds)})+' '+(sc?t('redistribution',{share:dec(sc.share_percent),rate:dec(sc.rate),bounds:range(lead.unclear_cause_rate_bounds)}):t('noRedistribution')):'';
    const qualityText=t('quality',{r:fmt(q.ill_defined),missing:fmt(q.cause_missing),invalid:fmt(q.cause_invalid_format),q:fmt(q.unclear_cause),share:dec(q.unclear_cause_share),dates:fmt(p.record_quality.invalid_or_missing_birthdate||0),diff:fmt(p.record_quality.group_diff||0)});
    const allocation=t('allocation',{n:fmt(s.possible_unassigned_age_or_infant_subperiod),counts:range(s.count_bounds,fmt),rates:range(s.rate_bounds)});
    return '<article class="tr-profile" lang="'+i.htmlLang+'"><header class="tr-profile-head"><div class="muted">'+esc(geo)+' · '+payload.year+' · '+esc(status(payload))+' · '+esc((payload.analysisEdition?payload.analysisEdition+(p.id==='60+'?' · '+payload.supplement?.version:''):(p.id==='60+'?payload.supplement?.version:t('base')))+(S?.label(payload,lang)||''))+'</div><h3>'+esc(title(p.id))+'</h3></header>'+
      '<div class="profile-stats">'+card(t('deaths'),fmt(p.total),t('sex',{m:fmt(p.sex.male),f:fmt(p.sex.female),u:fmt(p.sex.unknown)}))+card(t('rateObserved'),dec(p.rate),t('den',{unit:unit(p.unit),den:fmt(p.denominator)}))+card(t('poisson'),range(p.ci95),t('fixed'))+'</div>'+
      (p.sexContext?'<p class="tr-small">'+esc(S.L[lang].note)+' · '+esc(t('sex',{m:fmt(p.sexContext.male),f:fmt(p.sexContext.female),u:fmt(p.sexContext.unknown)}))+'</p>':'')+(warnings.length?'<p class="tr-warning">'+esc(warnings.join(' '))+'</p>':'')+table(p,dict,i)+descriptionAttributionHTML(lang)+(G?.rankHTML(p,level,dict,i)||'')+
      '<p class="tr-small">'+esc(t('precisionNote'))+'</p><h4>'+esc(t('descriptive'))+'</h4><p>'+esc(leadAnalysis+' '+t('notCausal'))+'</p>'+
      ((payload.year>=2020&&payload.year<=2022&&p.top.some(r=>r.code==='B34'))?'<p class="tr-small">'+esc(t('covid'))+'</p>':'')+
      '<h4>'+esc(t('qualityHeading'))+'</h4><p>'+esc(qualityText)+'</p>'+
      '<p>'+esc(allocation+alt+leadSensitivity)+'</p><p class="tr-small">'+esc(t('profileFooter',{year:payload.year}))+'</p></article>';
  }
  const URLS={
    documentation:'https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/TERRITORIAL_METHODOLOGY.md',
    releaseAudit:'https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/territorial_release_audit.json',
    sim:'https://dadosabertos.saude.gov.br/dataset/sim',
    sinasc:'https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc',
    ibge:'https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx',
    cid:'http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip',
    mirror1:'https://github.com/cleytonferrari/CidDataSus/blob/b6eb7d0fe8be752307741d156d67eacf539a186c/CIDImport/Repositorio/Resources/CID-10-CATEGORIAS.CSV',
    mirror2:'https://github.com/msrodrigues/cid10/blob/6685326bdcd946921de973c59da598dbb6aabb40/data-raw/CID-10-CATEGORIAS.CSV',
    a97:'https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97',
    who08:'https://icdcdn.who.int/icd10/meta/icd102008enMeta.zip',who19:'https://icdcdn.who.int/icd10/meta/icd102019enMeta.zip',
    garwood:'https://doi.org/10.1093/biomet/28.3-4.437',
    dictionary:'https://svs.aids.gov.br/daent/cgiae/sistemas-informacao/sim/documentacao/dicionario-de-dados-SIM-tabela-DO.pdf',
    child:'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/anomalias-congenitas/saude-brasil-2022-analise-da-situacao-de-saude-e-uma-visao-integrada-sobre-os-fatores-de-risco-para-anomalias-congenitas',
    franca:'https://doi.org/10.1590/S0034-8910.2014048005146',
    covid:'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/covid-19/publicacoes-tecnicas/recomendacoes/orientacoes-para-codificacao-das-causas-de-morte'
  };
  function methodsHTML(payload,lang='pt'){
    const i=locale(lang),{t,fmt,status}=i,territory=payload.territory,a=territory.audit,q=a.sim;
    const h=(k,v)=>esc(t(k,v)),para=(k,body,v)=>'<p><strong>'+h(k)+'</strong> '+h(body,v)+'</p>';
    const link=(url,k,v)=>'<a href="'+esc(URLS[url])+'">'+h(k,v)+'</a>';
    const li=(url,k,v)=>'<li>'+link(url,k,v)+'</li>';
    const hashes=[...Object.entries(payload.source_hashes).map(([k,v])=>[k.toUpperCase(),v]),['CID-10 historical CSV / DATASUS mirror',SOURCE.pt],['WHO ICD-10 2008 metadata',SOURCE.en08],['WHO ICD-10 2019 metadata',SOURCE.en19],['OPAS CID-10 2019 PT (2026) PDF',G.source.pdf_sha256]];
    return '<section class="panel tr-methods" lang="'+i.htmlLang+'"><h3>'+h('methodsHeading')+'</h3><p>'+h('intro')+'</p>'+
      para('denominators','denText',{date:payload.population_reference_date})+(payload.supplement?'<p>'+h('seniorMethod')+' <code>'+esc(payload.supplement.version)+'</code></p><p>SHA-256 (manifest): <code>'+esc(payload.supplement.manifest_sha256)+'</code> · SHA-256 (60+): <code>'+esc(payload.supplement.raw_sha256)+'</code></p>':'')+para('uncertainty','uncText')+para('missing','missText')+
      (payload.analysisSex&&payload.analysisSex!=='all'?'<p>'+esc(S.L[lang].note)+'<br>SIM: '+fmt(territory.deaths)+' · SINASC: '+fmt(territory.births)+'</p>':para('audit','auditText',{deaths:fmt(territory.deaths),births:fmt(territory.births),age:fmt(a.unknown_age),sub:fmt(a.unknown_infant_subperiod),dates:fmt(q.invalid_or_missing_birthdate||0),both:fmt(q.both_ages||0),diff:fmt(q.age_year_diff||0),groupDiff:fmt(q.group_diff||0),status:status(payload)}))+(payload.analysisEdition?'<p>'+esc(S.label(payload,lang)+' — '+S.L[lang].note)+'</p><p>SHA-256: <code>'+esc(payload.analysisManifestSHA)+'</code> · <code>'+esc(payload.analysisPayloadSHA)+'</code></p>':'')+
      '<ol>'+li('sim','sourceSIM',{year:payload.year})+li('sinasc','sourceSINASC',{year:payload.year})+li('ibge','sourceIBGE')+
      '<li>'+link('cid','sourceCID')+' · '+link('mirror1','mirror1')+' · '+link('mirror2','mirror2')+' · '+link('who08','sourceWHO08')+' · '+link('who19','sourceWHO19')+'. '+esc({pt:'Referências de composição histórica; não são a fonte das descrições exibidas.',en:'Historical catalogue sources, not the displayed description source.',es:'Fuentes del catálogo histórico, no de las descripciones mostradas.'}[lang]||'')+' '+h('residual')+'</li>'+
      '<li>'+descriptionAttributionHTML(lang,true)+'</li>'+
      li('garwood','sourceGarwood')+li('dictionary','sourceDictionary')+li('child','sourceChild')+'<li>'+link('franca','sourceFranca')+' '+h('francaNote')+'</li>'+li('covid','sourceCovid')+'</ol>'+
      '<h4>'+h('hashes')+'</h4><div class="tr-hashes">'+hashes.map(([k,v])=>'<div><strong>'+esc(k)+'</strong> <code>'+esc(v)+'</code></div>').join('')+'</div><p>'+h('credits')+' '+(payload.analysisEdition&&S.ARCHIVE?('<a href="https://github.com/cbeluzo/cbeluzo.github.io/blob/'+esc(S.ARCHIVE)+'/mortalidade/REVISAO_2025_RD_04_01.md">'+h('documentationLink')+'</a> · <a href="'+esc(S.MANIFEST_URL)+'">'+esc({pt:'Manifesto arquivado da edição por sexo (JSON)',en:'Archived sex-edition manifest (JSON)',es:'Manifiesto archivado de la edición por sexo (JSON)'}[lang])+'</a>'):link('documentation','documentationLink')+' · '+link('releaseAudit','auditLink'))+'</p></section>';
  }
  // Semicolon-delimited, UTF-8 BOM, machine-readable decimal point. Total rows retain even zero-count profiles.
  const columns=['ano','territorio_codigo','territorio_nome','territorio_tipo','edicao','schema_version','grupo_id','grupo','grupo_tipo','linha_tipo','posicao','cid10','descricao','categoria_tipo','obitos','total_grupo','percentual','denominador','unidade_taxa','taxa_por_mil','ic95_li','ic95_ls','ic95_largura_relativa','alerta_contagem','flag_precisao','motivo_denominador_ausente','sexo_masculino','sexo_feminino','sexo_ignorado','causas_R','causas_ausentes','causas_invalidas','causas_incertas','causas_incertas_pct','registros_idade_subperiodo_incerto','sens_idade_obitos_li','sens_idade_obitos_ls','sens_idade_taxa_li','sens_idade_taxa_ls','sens_idade_pct_li','sens_idade_pct_ls','cenario_proporcional_obitos','cenario_proporcional_taxa','cenario_proporcional_pct','sens_causa_taxa_li','sens_causa_taxa_ls','idade_por_datas_obitos','idade_por_datas_taxa','idade_ignorada_recuperavel','legado_0_4_por_mil_nv','idade_ignorada_territorio','subperiodo_ignorado_territorio','data_referencia_populacao','sha256_sim','sha256_sinasc','sha256_ibge','sha256_cid10_categorias_espelho','fonte_descricao_cid10','idioma','sha256_fonte_descricao_cid10'];
  const supplementColumns=['versao_suplemento','sha256_manifesto_suplemento','sha256_payload_suplemento','sha256_payload_base'];
  const supplementFields=(p)=>p?[p.version,p.manifest_sha256,p.raw_sha256,p.base_raw_sha256]:[null,null,null,null];
  function exportCSV(payload,selected,dict,lang='pt',geo=payload.territory.metadata.name){
    const i=locale(lang),t=payload.territory,withSenior=selected.some(p=>p.id==='60+'),rows=[[...columns,...(withSenior?supplementColumns:[]),...(payload.analysisEdition?S.columns:[]),...descriptionColumns]],pair=x=>x??[null,null];
    for(const p of selected){
      const q=quality(p),s=p.sensitivity;
      for(const [j,r] of [null,...p.top].entries()){
        const a=r||p,sc=r?.unclear_cause_proportional_scenario;
        rows.push([payload.year,payload.code,geo,t.metadata.kind,payload.data_status,payload.schema_version,p.id,i.title(p.id),role(p.id),r?'ranking':'total',r?j:null,r?.code,r?description(r.code,dict):null,r?.kind,r?r.count:p.total,p.total,r?r.share_percent:(p.total?100:null),p.denominator,p.unit,a.rate,...pair(a.ci95),a.relative_ci_width,small(r?r.count:p.total),a.precision_flag,p.denominator_unavailable_reason,p.sex.male,p.sex.female,p.sex.unknown,q.ill_defined,q.cause_missing,q.cause_invalid_format,q.unclear_cause,q.unclear_cause_share,s.possible_unassigned_age_or_infant_subperiod,...pair(r?null:s.count_bounds),...pair(r?r.age_uncertainty_rate_bounds:s.rate_bounds),...pair(r?.age_uncertainty_share_bounds),sc?.count,sc?.rate,sc?.share_percent,...pair(r?.unclear_cause_rate_bounds),s.date_based_age_total,s.date_based_age_rate,s.date_recoverable_unknown_age,p.legacy_0_4_ratio_per_1000_births,t.audit.unknown_age,t.audit.unknown_infant_subperiod,payload.population_reference_date,payload.source_hashes.sim,payload.source_hashes.sinasc,payload.source_hashes.ibge,SOURCE.pt,labelSource(r?.code,dict,i.lang)[0],i.lang,labelSource(r?.code,dict,i.lang)[1],...(withSenior?supplementFields(p.id==='60+'?payload.supplement:null):[]),...(payload.analysisEdition?S.fields(payload):[]),...descriptionFields(r?.code)]);
      }
    }
    return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  }
  function filename(p,id,ext='csv',lang='pt'){return 'mortalidade_territorial_'+p.year+'_uf'+p.code+'_'+id+(p.analysisEdition?'_'+p.analysisEdition+'_'+p.analysisSex:'')+(lang==='pt'?'':'_'+normalizeLang(lang))+'.'+ext;}
  function mount({window:w,document:d,onProfile,initialGroup,onRank}){
    const el=id=>d.getElementById(id),i=locale((d.documentElement.lang||'pt').split('-')[0]);
    const localized=w.MortalidadeCidPT;
    const dict=labels(localized,i.lang);let payload=null,group=initialGroup||'0',geo='',level='category';
    let rankSelect,rankDownload;
    function restoreRank(url){const k=url.searchParams.get('rank_level');level=G&&['chapter','block'].includes(k)?k:'category';if(rankSelect)rankSelect.value=level;}
    if(G&&d.createElement&&el('territorialProfile')?.parentNode){restoreRank(new URL(w.location.href));const m=G.text(i.lang),host=el('territorialProfile'),bar=d.createElement('div'),lab=d.createElement('label');bar.className='screen-only';bar.style.cssText='display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0';rankSelect=d.createElement('select');rankSelect.id='rankLevel';lab.htmlFor=rankSelect.id;lab.textContent=m.rank;for(const [k,v] of [['category',m.original],['chapter',m.chapter],['block',m.block]]){const opt=d.createElement('option');opt.value=k;opt.textContent=v;rankSelect.append(opt);}rankSelect.value=level;rankDownload=d.createElement('button');rankDownload.type='button';rankDownload.className='btn';rankDownload.id='rankGroupedCSV';rankDownload.textContent=m.csv;rankDownload.hidden=level==='category';bar.append(lab,rankSelect,rankDownload);host.parentNode.insertBefore(bar,host);rankSelect.addEventListener('change',()=>{level=rankSelect.value;select(group,false);onRank?.();});rankDownload.addEventListener('click',()=>{if(!payload||level==='category')return;const p=profiles(payload).find(x=>x.id===group),sc=group==='60+'?supplementColumns:[],sf=group==='60+'?supplementFields(payload.supplement):[],ac=payload.analysisEdition?S.columns:[],af=payload.analysisEdition?S.fields(payload):[];downloadText(G.rankCSV(payload,p,level,dict,i,[...sc,...ac],[...sf,...af]),filename(payload,group+'_'+level,'csv',i.lang));});}
    function clear(){payload=null;el('territorialReport').hidden=true;el('territorialProfile').innerHTML='';el('territorialPrint').innerHTML='';el('territorialMethods').innerHTML='';el('territorialOverview').innerHTML='';}
    function select(id,write=true){
      if(!payload)return;
      if(id==='60+'&&!payload.territory.older60plus)throw new Error('60+ unavailable');
      const list=profiles(payload),p=list.find(x=>x.id===id)||list.find(x=>x.id==='0');group=p.id;
      el('territorialProfileSelect').value=group;el('territorialProfile').innerHTML=profileHTML(payload,p,dict,geo,i.lang,level);if(rankDownload)rankDownload.hidden=level==='category';
      const index=list.indexOf(p);el('territorialPrev').disabled=index===0;el('territorialNext').disabled=index===list.length-1;
      if(write)onProfile(group);
    }
    function show(p,g,id=group){
      if(!localized||Object.keys(localized).length!==506)throw new Error('Incomplete ICD-10 dictionary: '+i.lang);
      payload=p;geo=g;
      el('territorialProfileSelect').innerHTML=profiles(p).map(x=>'<option value="'+esc(x.id)+'">'+esc(i.title(x.id))+'</option>').join('');
      el('territorialMethods').innerHTML=methodsHTML(p,i.lang);
      el('territorialOverview').innerHTML='<div class="tr-age-grid">'+profiles(p).map(x=>'<button type="button" data-territorial-profile="'+esc(x.id)+'"><strong>'+esc(i.title(x.id))+'</strong><span>'+esc(i.t('deathsCount',{n:i.fmt(x.total)}))+'</span></button>').join('')+'</div>';
      el('territorialReport').hidden=false;
      select(id,false);
    }
    function download(ids,name){
      if(!payload)return;
      const out=exportCSV(payload,ids,dict,i.lang,geo);downloadText(out,filename(payload,name,'csv',i.lang));
    }
    function downloadText(out,name){
      const url=w.URL.createObjectURL(new w.Blob([out],{type:'text/csv;charset=utf-8'})),a=d.createElement('a');a.href=url;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);
    }
    function preparePrint(){
      if(!payload)return;
      el('territorialPrint').innerHTML=profiles(payload).map(p=>'<section class="tr-print-page">'+profileHTML(payload,p,dict,geo,i.lang,level)+'</section>').join('');
    }
    el('territorialProfileSelect').addEventListener('change',()=>select(el('territorialProfileSelect').value));
    for(const [id,delta] of [['territorialPrev',-1],['territorialNext',1]])el(id).addEventListener('click',()=>{if(payload){const list=profiles(payload),i=list.findIndex(x=>x.id===group);if(list[i+delta])select(list[i+delta].id);}});
    el('territorialOverview').addEventListener('click',e=>{const b=e.target.closest('[data-territorial-profile]');if(b){select(b.dataset.territorialProfile);el('territorialProfile').scrollIntoView?.({block:'start'});}});
    el('territorialCSV').addEventListener('click',()=>{if(payload)download(profiles(payload),'todos');});
    el('territorialSelectedCSV').addEventListener('click',()=>{if(payload)download([profiles(payload).find(p=>p.id===group)],group);});
    el('territorialPrintBtn').addEventListener('click',()=>{if(payload){preparePrint();w.print();}});
    w.addEventListener('beforeprint',preparePrint);
    return {clear,show,select,group:()=>group,payload:()=>payload,preparePrint,rankLevel:()=>level,restoreRank,appendRank:(params,enabled)=>{params.delete('rank_level');if(enabled&&level!=='category')params.set('rank_level',level);}};
  }
  return {groups:G,mount,profiles,labels,causeLabel,description,descriptionColumns,descriptionFields,descriptionAttributionHTML,profileHTML,methodsHTML,exportCSV,filename,title,columns,supplementColumns,supplementFields,locale,labelSource,SOURCE,analysisLabel:S?.label||(()=>''),analysisFields:S?.fields,analysisColumns:S?.columns,analysisSame:S?.same,analysisAPI:S};
});
