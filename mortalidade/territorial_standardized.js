/* Direct standardization, both sexes, fixed BR 2022 age distribution, Fay–Feuer intervals. */
(function(root,factory){
  const browser=typeof module!=='object'||!module.exports;
  const api=factory(browser?root.MortalidadeReport:require('./territorial_report.js'),browser?root.MortalidadeComparison:require('./territorial_comparison.js'),
    browser?root.MortalidadeTrends:require('./territorial_trends.js'),browser?root.MortalidadeStandardPopulation:require('./standard_population.js'));
  if(browser)root.MortalidadeStandardized=api;else module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,C,T,STD){
  'use strict';
  const G=R.groups;
  const IDS=Array.from({length:18},(_,i)=>String(i*5)).concat('90+');
  const STD_SHA='06045a045d7ef9b8b8131e18f5745fb7edeb4e65f64a34580884973ad38b379a';
  const UNIT='per_1000_population',METHOD='direct_fay_feuer_1997';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function validateStandard(s){
    if(s?.id!=='BR2022_IBGE2024_19'||s.reference_date!=='2022-07-01'||s.revision!==2024||s.territory!=='0'||s.sex!=='both'||s.total!==210862983||
       s.source_sha256!=='57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb'||s.territorial_payload_sha256!=='f6433f9d297096670f42df7e8dbc6e12ad86a21b2b47106ec69b65c22ca4bbc3'||
       !Array.isArray(s.groups)||s.groups.length!==IDS.length||s.groups.some(([id,n],i)=>id!==IDS[i]||!Number.isSafeInteger(n)||n<=0)||s.groups.reduce((a,[id,n])=>a+n,0)!==s.total)throw new Error('Invalid fixed standard');
    return s.groups.map(([id,pop])=>({id,pop,weight:pop/s.total}));
  }
  const WEIGHTS=validateStandard(STD);
  // Lanczos log-gamma and lower regularized incomplete gamma. Shape is >=1
  // (apart from floating-point roundoff) for weighted nonnegative event counts.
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
  function fayFeuer(rate,v,k){
    if(!Number.isFinite(rate)||rate<0||!Number.isFinite(v)||v<0||!Number.isFinite(k)||k<=0||((v===0)!==(rate===0)))throw new Error('Invalid rate moments');
    const lower=rate===0?0:gammaQuantile(rate*rate/v,.025)*v/rate;
    const r=rate+k,variance=v+k*k,upper=gammaQuantile(r*r/variance,.975)*variance/r;
    if(!Number.isFinite(lower)||!Number.isFinite(upper)||lower>rate||upper<rate)throw new Error('Invalid Fay–Feuer interval');
    return [lower,upper];
  }
  function count(p,cause){
    if(!p||!Number.isSafeInteger(p.total)||p.total<0||!p.counts||typeof p.counts!=='object')throw new Error('Invalid profile');
    const n=cause==='total'?p.total:G?.isGroup(cause)?G.sum(p.counts,cause):Object.hasOwn(p.counts,cause)?p.counts[cause]:0;
    if(!Number.isSafeInteger(n)||n<0||n>p.total)throw new Error('Invalid death count');
    return n;
  }
  function measure(payload,cause='total'){
    if(cause!=='total'&&!G?.isGroup(cause)&&!/^(?:[A-Z][0-9]{2}|SEM|INV)$/.test(cause))throw new Error('Invalid category');
    const t=payload.territory,all=t.overall,profiles=new Map(R.profiles(payload).map(p=>[p.id,p]));
    let rate=0,variance=0,known=0,population=0,minK=Infinity,maxK=0;
    const details=[];
    for(const {id,pop,weight} of WEIGHTS){
      const p=profiles.get(id),den=p?.denominator;
      if(p?.unit!==UNIT||!Number.isSafeInteger(den)||den<=0)throw new Error('Unavailable age-specific denominator');
      const n=count(p,cause),k=1000*weight/den;
      known+=n;population+=den;rate+=k*n;variance+=k*k*n;minK=Math.min(minK,k);maxK=Math.max(maxK,k);
      details.push({id,standardPopulation:pop,weight,count:n,denominator:den,coefficient:k,rate:1000*n/den,contribution:k*n});
    }
    const overall=count(all,cause),audit=t.audit,unknownBy=audit?.unknown_age_by_cause;
    if(!unknownBy||!Number.isSafeInteger(audit.unknown_age)||audit.unknown_age<0)throw new Error('Invalid unknown-age audit');
    const unknown=cause==='total'?audit.unknown_age:G?.isGroup(cause)?G.sum(unknownBy,cause):Object.hasOwn(unknownBy,cause)?unknownBy[cause]:0;
    if(!Number.isSafeInteger(unknown)||unknown<0||known+unknown!==overall||population!==t.population||population!==all.denominator||all.unit!==UNIT)throw new Error('Age reconciliation failed');
    const crude=1000*overall/population,crudeKnown=1000*known/population,ci95=fayFeuer(rate,variance,maxK);
    return {rate,ci95,variance,count:known,countAll:overall,unknown,denominator:population,crude,crudeKnown,unit:UNIT,minK,maxK,
      sensitivity:[rate+unknown*minK,rate+unknown*maxK],precision:known===0?'zero_count':known<20?'small_count':'none',details};
  }
  const L={
    pt:{heading:'Mortalidade padronizada por idade',open:'Consultar taxas padronizadas',close:'Ocultar taxas padronizadas',cause:'Causa da padronização',view:'Análise',scope:'Territórios da comparação',geo:'Comparação geográfica',series:'Série histórica (2010–2025)',default:'Território, região e Brasil',allUF:'Todas as UFs e referências',total:'Todas as causas',top:'Principais causas observadas no ano',other:'Demais categorias disponíveis',loading:'Calculando taxas padronizadas com dados verificados…',ready:'Taxas padronizadas verificadas',partial:'Observações indisponíveis: {n}. Os demais resultados foram mantidos.',fail:'Não foi possível calcular taxas padronizadas verificadas.',retry:'Tentar novamente',export:'Exportar taxas padronizadas (CSV)',weights:'População-padrão e pesos etários',exportWeights:'Exportar pesos (CSV)',exportStrata:'Exportar estratos (CSV)',standard:'Brasil, população projetada de 2022 (IBGE, revisão 2024), ambos os sexos; 210.862.983 habitantes. 19 estratos: 0–4 a 85–89 e 90+.',context:'Todas as idades · por mil habitantes · padrão Brasil 2022',age:'Idade',pop:'População-padrão',weight:'Peso (%)',territory:'Território',year:'Ano',edition:'Edição',published:'Publicada',preliminary:'Preliminar',selected:'Selecionado',known:'Óbitos com idade',unknown:'Idade ignorada',crude:'Taxa bruta (todos)',rate:'Taxa padronizada',ci:'IC95% (Fay–Feuer)',ratio:'Razão vs. Brasil',sensitivity:'Cenários idade ignorada',unavailable:'Não verificado',nd:'n/d',guide:'A padronização utiliza todas as idades, independentemente do grupo etário selecionado acima. Não é aplicável às taxas neonatal e infantil por nascidos vivos.',note:'Método direto: soma das taxas específicas multiplicadas pelos pesos fixos de população-padrão. A taxa bruta inclui idade ignorada; a padronizada exclui esses óbitos e exige os 19 denominadores. Os cenários de idade ignorada supõem a alocação de todos os óbitos de idade desconhecida nos estratos de menor ou maior contribuição por óbito; não são IC nem estimativas corrigidas. IC95% aproximados de Fay–Feuer, condicionais a contagens Poisson independentes e denominadores fixos. Não corrigem sub-registro, classificações ou incerteza populacional. † 1–19 óbitos com idade conhecida; ‡ nenhum óbito com idade conhecida. Razões são descritivas; agregados têm sobreposição. 2025 é preliminar. Taxa padronizada é índice comparativo, não risco observado. Não comparar diretamente com outros padrões; mudanças na cobertura e codificação podem afetar séries históricas. Fontes: SIM e IBGE (Projeções 2024).',residual:'SEM/INV são categorias residuais, não diagnósticos.',chart:'Série de taxas padronizadas',source:'Projeções IBGE 2024',paper:'Fay e Feuer (1997)'},
    en:{heading:'Age-standardized mortality',open:'View standardized rates',close:'Hide standardized rates',cause:'Standardization cause',view:'Analysis',scope:'Comparison territories',geo:'Geographic comparison',series:'Time series (2010–2025)',default:'Territory, region and Brazil',allUF:'All federative units and references',total:'All causes',top:'Leading observed causes in the year',other:'Other available categories',loading:'Calculating standardized rates from verified data…',ready:'Standardized rates verified',partial:'Unavailable observations: {n}. The remaining results are shown.',fail:'Verified standardized rates could not be calculated.',retry:'Try again',export:'Export standardized rates (CSV)',weights:'Standard population and age weights',exportWeights:'Export weights (CSV)',exportStrata:'Export strata (CSV)',standard:'Brazil, projected population in 2022 (IBGE, 2024 revision), both sexes; 210,862,983 inhabitants. 19 strata: 0–4 to 85–89 and 90+.',context:'All ages · per thousand inhabitants · Brazil 2022 standard',age:'Age',pop:'Standard population',weight:'Weight (%)',territory:'Territory',year:'Year',edition:'Edition',published:'Published',preliminary:'Preliminary',selected:'Selected',known:'Deaths with age',unknown:'Unknown age',crude:'Crude rate (all)',rate:'Standardized rate',ci:'95% CI (Fay–Feuer)',ratio:'Ratio vs. Brazil',sensitivity:'Unknown-age scenarios',unavailable:'Not verified',nd:'n/a',guide:'Standardization uses all ages, regardless of the age group selected above. It does not apply to neonatal and infant rates per live births.',note:'Direct method: weighted sum of age-specific rates using fixed standard population weights. The crude rate includes unknown age; the standardized rate excludes these deaths and requires all 19 denominators. Unknown-age scenarios allocate all deaths with unknown age to the strata with the smallest or largest contribution per death; they are neither confidence intervals nor corrected estimates. Approximate Fay–Feuer 95% CIs are conditional on independent Poisson counts and fixed denominators. They do not correct underreporting, misclassification or population uncertainty. † 1–19 deaths with known age; ‡ no deaths with known age. Ratios are descriptive; aggregates overlap. 2025 is preliminary. A standardized rate is a comparative index, not observed risk. Do not compare directly with other standards; coverage and coding changes may affect time series. Sources: SIM and IBGE (2024 Projections).',residual:'SEM/INV are residual categories, not diagnoses.',chart:'Standardized rate time series',source:'IBGE 2024 Projections',paper:'Fay and Feuer (1997)'},
    es:{heading:'Mortalidad estandarizada por edad',open:'Consultar tasas estandarizadas',close:'Ocultar tasas estandarizadas',cause:'Causa de la estandarización',view:'Análisis',scope:'Territorios de comparación',geo:'Comparación geográfica',series:'Serie histórica (2010–2025)',default:'Territorio, región y Brasil',allUF:'Todas las UFs y referencias',total:'Todas las causas',top:'Principales causas observadas en el año',other:'Otras categorías disponibles',loading:'Calculando tasas estandarizadas con datos verificados…',ready:'Tasas estandarizadas verificadas',partial:'Observaciones no disponibles: {n}. Los demás resultados se conservan.',fail:'No se pudieron calcular tasas estandarizadas verificadas.',retry:'Intentar de nuevo',export:'Exportar tasas estandarizadas (CSV)',weights:'Población estándar y pesos por edad',exportWeights:'Exportar pesos (CSV)',exportStrata:'Exportar estratos (CSV)',standard:'Brasil, población proyectada de 2022 (IBGE, revisión 2024), ambos sexos; 210.862.983 habitantes. 19 estratos: 0–4 a 85–89 y 90+.',context:'Todas las edades · por mil habitantes · estándar Brasil 2022',age:'Edad',pop:'Población estándar',weight:'Peso (%)',territory:'Territorio',year:'Año',edition:'Edición',published:'Publicada',preliminary:'Preliminar',selected:'Seleccionado',known:'Defunciones con edad',unknown:'Edad ignorada',crude:'Tasa bruta (todas)',rate:'Tasa estandarizada',ci:'IC95% (Fay–Feuer)',ratio:'Razón vs. Brasil',sensitivity:'Escenarios de edad ignorada',unavailable:'No verificado',nd:'n/d',guide:'La estandarización utiliza todas las edades, independientemente del grupo seleccionado arriba. No se aplica a las tasas neonatal e infantil por nacidos vivos.',note:'Método directo: suma de tasas específicas ponderadas por los pesos fijos de la población estándar. La tasa bruta incluye edad ignorada; la estandarizada excluye estas defunciones y requiere los 19 denominadores. Los escenarios de edad ignorada asignan todas las defunciones de edad desconocida a los estratos de menor o mayor contribución por defunción; no son IC ni estimaciones corregidas. IC95% aproximados de Fay–Feuer condicionados a recuentos Poisson independientes y denominadores fijos. No corrigen subregistro, clasificación incorrecta o incertidumbre poblacional. † 1–19 defunciones con edad conocida; ‡ ninguna defunción con edad conocida. Las razones son descriptivas; los agregados se superponen. 2025 es preliminar. La tasa estandarizada es un índice comparativo, no riesgo observado. No comparar directamente con otros estándares; cambios de cobertura y codificación pueden afectar las series. Fuentes: SIM e IBGE (Proyecciones 2024).',residual:'SEM/INV son categorías residuales, no diagnósticos.',chart:'Serie de tasas estandarizadas',source:'Proyecciones IBGE 2024',paper:'Fay y Feuer (1997)'}
  };
  const msg=lang=>L[lang]||L.pt;
  function readParams(params,dict){
    const active=params.get('pad')==='1',cause=params.get('pad_cid');
    return {active,cause:active&&cause&&Object.hasOwn(dict,cause)?cause:'total',view:active&&params.get('pad_view')==='series'?'series':'geo',scope:active&&params.get('pad_scope')==='all'?'all':'default'};
  }
  function writeParams(params,state,enabled=true){
    for(const k of ['pad','pad_cid','pad_view','pad_scope'])params.delete(k);
    if(enabled&&state.active){
      params.set('pad','1');if(state.cause!=='total')params.set('pad_cid',state.cause);
      if(state.view==='series')params.set('pad_view','series');if(state.scope==='all')params.set('pad_scope','all');
    }
  }
  function geographyCodes(code,scope,items){return C.comparisonCodes(code,scope==='all'?items.filter(x=>x.kind==='uf').map(x=>x.code):[],items);}
  function observation(base,data,meta,cause,view){
    if(!data)return {...meta,status:'unavailable'};
    try{
      if(view==='series')T.assertHistorical(base,data,meta.year,'all');else C.assertComparable(base,data,'all',meta.code);
      return {...meta,status:'verified',...measure(data,cause),analysis:data,sourceHashes:data.source_hashes,populationReference:data.population_reference_date};
    }catch{return {...meta,status:'unavailable'};}
  }
  function withReference(rows,view){
    const ref=view==='geo'?rows.find(r=>r.code==='0'&&r.status==='verified')?.rate:null;
    return rows.map(r=>({...r,difference:r.status==='verified'&&ref!=null?r.rate-ref:null,ratio:r.status==='verified'&&ref>0?r.rate/ref:null}));
  }
  function fmt(n,lang){return n==null?msg(lang).nd:new Intl.NumberFormat({pt:'pt-BR',en:'en-US',es:'es-ES'}[lang]||'pt-BR',{maximumSignificantDigits:6}).format(n);}
  function weightsHTML(lang){
    const i=R.locale(lang),m=msg(lang);
    return '<p>'+esc(m.standard)+'</p><div class="table-wrap"><table class="data-table std-weights"><thead><tr><th>'+esc(m.age)+'</th><th class="num">'+esc(m.pop)+'</th><th class="num">'+esc(m.weight)+'</th></tr></thead><tbody>'+WEIGHTS.map(w=>'<tr><td>'+esc(i.title(w.id))+'</td><td class="num">'+i.fmt(w.pop)+'</td><td class="num">'+fmt(100*w.weight,lang)+'</td></tr>').join('')+'</tbody></table></div>';
  }
  function render({payload,geo,rows,cause,dict,view,lang}){
    const i=R.locale(lang),m=msg(lang),series=view==='series',title=[series?geo+' · 2010–2025':payload.year+' · '+i.status(payload),cause==='total'?m.total:R.causeLabel(cause,dict),m.context].join(' · ')+R.analysisLabel(payload,lang);
    const headers=[series?m.year:m.territory,...(series?[m.edition]:[]),m.known,m.unknown,m.crude,m.rate,m.ci,...(!series?[m.ratio]:[]),m.sensitivity];
    const table='<div class="table-wrap"><table class="data-table std-table"><thead><tr>'+headers.map((h,j)=>'<th'+(j>(series?1:0)?' class="num"':'')+'>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>{
      const current=series?r.year===Number(payload.year):r.code===payload.code,name=series?r.year:r.name,attr=series?'data-trend-year="'+r.year+'"':'data-std-code="'+r.code+'"';
      const label='<button type="button" class="std-row-select screen-only" '+attr+(current?' aria-current="true"':'')+'>'+esc(name)+'</button><span class="print-only">'+esc(name)+'</span>';
      const start='<tr'+(current?' class="std-current"':'')+(series?' data-standard-year="'+r.year+'"':' data-standard-code="'+r.code+'"')+'><td>'+label+'</td>'+(series?'<td'+(r.edition==='preliminary'?' class="trend-edition-prelim"':'')+'>'+esc(m[r.edition])+'</td>':'');
      if(r.status!=='verified')return start+'<td colspan="'+(headers.length-(series?2:1))+'">'+esc(m.unavailable)+'</td></tr>';
      const f=x=>fmt(x,lang),range=x=>x.map(f).join(' – '),mark=r.count===0?' ‡':r.count<20?' †':'';
      return start+'<td class="num">'+i.fmt(r.count)+mark+'</td><td class="num">'+i.fmt(r.unknown)+'</td><td class="num">'+f(r.crude)+'</td><td class="num std-rate"><strong>'+f(r.rate)+'</strong></td><td class="num">'+range(r.ci95)+'</td>'+(!series?'<td class="num">'+f(r.ratio)+'</td>':'')+'<td class="num">'+(r.unknown?range(r.sensitivity):'—')+'</td></tr>';
    }).join('')+'</tbody></table></div>';
    return '<div class="std-print"><h3 class="print-only">'+esc(m.heading)+'</h3><p class="muted std-context">'+esc(title)+'</p><p class="tr-small">'+esc(m.standard)+'</p>'+
      (G?.noteHTML(cause,lang)||'')+R.descriptionAttributionHTML(lang)+(['SEM','INV'].includes(cause)?'<p class="tr-warning">'+esc(m.residual)+'</p>':'')+
      (series?T.renderChart(payload,rows,'all','rate',lang,{heading:m.chart,whisker:m.ci}):'')+table+
      '<p class="tr-small">'+esc(m.note)+' <a href="'+STD.source_url+'">'+esc(m.source)+'</a>; <a href="https://wonder.cdc.gov/controller/pdf/FayFeuerConfidenceIntervals.pdf">'+esc(m.paper)+'</a>.</p></div>';
  }
  const columns=['ano','territorio_codigo','territorio_nome','edicao','estado','causa_cid10','descricao_causa','grupo','unidade','metodo','padrao_id','data_padrao','populacao_padrao','sha256_fonte_padrao','sha256_payload_padrao','sha256_artefato_padrao','obitos_todas_idades','obitos_idade_conhecida','obitos_idade_ignorada','populacao','taxa_bruta_todos_por_mil','taxa_bruta_idade_conhecida_por_mil','taxa_padronizada_por_mil','ic95_li','ic95_ls','variancia','cenario_idade_ignorada_min','cenario_idade_ignorada_max','diferenca_vs_brasil','razao_vs_brasil','flag_precisao','data_referencia_populacao','sha256_sim','sha256_ibge','sha256_sinasc','fonte_descricao_cid10','sha256_fonte_descricao_cid10','idioma'];
  function csv(out){return '\uFEFF'+out.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');}
  function exportCSV({rows,cause,dict,lang}){
    const m=msg(lang),desc=cause==='total'?m.total:R.description(cause,dict);
    const candidate=rows.some(r=>r.analysis?.analysisEdition);return csv([[...columns,...(candidate?R.analysisColumns:[]),...(G?.isGroup(cause)?G.provenanceColumns:[]),...R.descriptionColumns],...rows.map(r=>[r.year,r.code,r.name,r.edition,r.status,cause,desc,'all_standardized_19',UNIT,METHOD,STD.id,STD.reference_date,STD.total,STD.source_sha256,STD.territorial_payload_sha256,STD_SHA,r.countAll,r.count,r.unknown,r.denominator,r.crude,r.crudeKnown,r.rate,r.ci95?.[0],r.ci95?.[1],r.variance,r.sensitivity?.[0],r.sensitivity?.[1],r.difference,r.ratio,r.precision,r.populationReference,r.sourceHashes?.sim,r.sourceHashes?.ibge,r.sourceHashes?.sinasc,...R.labelSource(cause==='total'?null:cause,dict,lang),lang,...(candidate?R.analysisFields(r.analysis):[]),...(G?.isGroup(cause)?G.fields(cause,r.analysis):[]),...R.descriptionFields(cause)])]);
  }
  function exportStrata({rows,cause,dict,lang}){
    const i=R.locale(lang),desc=cause==='total'?msg(lang).total:R.description(cause,dict);
    const fields=['ano','territorio_codigo','territorio_nome','edicao','estado','causa_cid10','descricao_causa','padrao_id','idade_id','idade','populacao_padrao_estrato','peso','obitos_estrato','populacao_estrato','taxa_especifica_por_mil','coeficiente_por_obito','contribuicao_por_mil','sha256_sim','sha256_ibge','sha256_artefato_padrao','idioma'];
    const candidate=rows.some(r=>r.analysis?.analysisEdition);return csv([[...fields,...(candidate?R.analysisColumns:[]),...(G?.isGroup(cause)?G.provenanceColumns:[]),...R.descriptionColumns],...rows.flatMap(r=>WEIGHTS.map((w,j)=>{
      const a=r.status==='verified'?r.details[j]:null;
      return [r.year,r.code,r.name,r.edition,r.status,cause,desc,STD.id,w.id,i.title(w.id),w.pop,w.weight,a?.count,a?.denominator,a?.rate,a?.coefficient,a?.contribution,r.sourceHashes?.sim,r.sourceHashes?.ibge,STD_SHA,lang,...(candidate?R.analysisFields(r.analysis):[]),...(G?.isGroup(cause)?G.fields(cause,r.analysis):[]),...R.descriptionFields(cause)];
    }))]);
  }
  function exportWeights(lang){const i=R.locale(lang);return csv([['padrao_id','idade_id','idade','populacao','peso','data_referencia','sha256_fonte','sha256_payload','idioma'],...WEIGHTS.map(w=>[STD.id,w.id,i.title(w.id),w.pop,w.weight,STD.reference_date,STD.source_sha256,STD.territorial_payload_sha256,lang])]);}
  async function parallel(items,limit,fn){let next=0;const out=new Array(items.length);await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(next<items.length){const j=next++;out[j]=await fn(items[j]);}}));return out;}
  function mount({window:w,document:d,getLoader,catalogue,onChange,onSelectTerritory,onSelectYear}){
    const el=id=>d.getElementById(id),lang=R.locale((d.documentElement.lang||'pt').split('-')[0]).lang,m=msg(lang),items=catalogue(lang),byCode=Object.fromEntries(items.map(t=>[t.code,t]));
    const baseDict=R.labels(w.MortalidadeCidPT,lang);
    const dict=G?G.extend(baseDict,lang):baseDict;
    const cidSearch=w.MortalidadeCIDSearch?.mount({document:d,select:el('stdCause'),dict:baseDict,lang});
    const groupSelector=G?.selector({document:d,select:el('stdCause'),dict,lang,cidSearch,change:c=>{state.cause=c;changed();}});
    let state=readParams(new URL(w.location.href).searchParams,dict),context=null,rows=[],sequence=0,abort=null,cache=new Map(),cacheKey=null,pending=Promise.resolve([]);
    el('stdWeights').innerHTML=weightsHTML(lang);
    function status(text,error=false){el('stdStatus').textContent=text;el('stdStatus').setAttribute('role',error?'alert':'status');}
    function clearResult(){rows=[];el('stdResult').innerHTML='';el('stdResult').hidden=true;el('stdRetry').hidden=true;el('stdExport').disabled=true;el('stdStrataCSV').disabled=true;el('stdHost').className='section std-section';}
    function cancel(){sequence++;abort?.abort();abort=null;}
    function controls(){
      if(!context)return;
      el('stdToggle').textContent=state.active?m.close:m.open;el('stdToggle').setAttribute('aria-expanded',String(state.active));el('stdPanel').hidden=!state.active;
      if(!state.active)return;
      const p=context.payload.territory.overall,top=p.top.filter(r=>Object.hasOwn(dict,r.code)).map(r=>r.code),set=new Set(top),opt=k=>'<option value="'+esc(k)+'">'+esc(R.causeLabel(k,dict))+'</option>';
      el('stdCause').innerHTML='<option value="total">'+esc(m.total)+'</option>'+(top.length?'<optgroup label="'+esc(m.top)+'">'+top.map(opt).join('')+'</optgroup>':'')+'<optgroup label="'+esc(m.other)+'">'+Object.keys(baseDict).filter(k=>!set.has(k)).sort().map(opt).join('')+'</optgroup>';
      el('stdCause').value=state.cause;if(groupSelector)groupSelector.sync(state.cause,m.total);else cidSearch?.sync();el('stdView').value=state.view;el('stdScope').value=state.scope;el('stdScopeWrap').hidden=state.view==='series';
    }
    function refresh(){
      cancel();clearResult();controls();if(!context||!state.active){pending=Promise.resolve([]);return pending;}
      const {payload,geo}=context,{cause,view,scope}=state,current=++sequence,ctrl=new AbortController();abort=ctrl;
      const key=(view==='geo'?'geo:'+payload.year:'series:'+payload.code)+'/'+payload.analysisEdition+'/'+payload.analysisSex;if(cacheKey!==key){cache.clear();cacheKey=key;}
      const packets=view==='geo'?geographyCodes(payload.code,scope,items).map(code=>({year:Number(payload.year),code,name:byCode[code].name,edition:payload.data_status})):
        T.YEARS.map(year=>({year,code:payload.code,name:geo,edition:year===2025?'preliminary':'published'}));
      status(m.loading);
      pending=(async()=>{
        const loaded=await parallel(packets,5,async meta=>{
          if(ctrl.signal.aborted)return {meta};
          try{
            const k=meta.year+'/'+meta.code;let data=meta.year===Number(payload.year)&&meta.code===payload.code?payload:cache.get(k);
            if(!data)data=await getLoader().load(meta.year,meta.code,{signal:ctrl.signal});
            if(ctrl.signal.aborted)return {meta};
            if(view==='geo')C.assertComparable(payload,data,'all',meta.code);else T.assertHistorical(payload,data,meta.year,'all');
            cache.set(k,data);return {meta,data};
          }catch{return {meta};}
        });
        if(current!==sequence||ctrl.signal.aborted)return [];
        rows=withReference(loaded.map(({meta,data})=>observation(payload,data,meta,cause,view)),view);
        const failed=rows.filter(r=>r.status!=='verified').length;
        status(failed===rows.length?m.fail:failed?m.partial.replace('{n}',String(failed)):m.ready,failed>0);
        el('stdResult').innerHTML=render({payload,geo,rows,cause,dict,view,lang});el('stdResult').hidden=false;
        el('stdHost').className='section std-section'+(failed<rows.length?' std-ready':'');el('stdRetry').hidden=failed===0;el('stdExport').disabled=failed===rows.length;el('stdStrataCSV').disabled=failed===rows.length;return rows;
      })().catch(()=>{if(current===sequence){clearResult();status(m.fail,true);el('stdRetry').hidden=false;}return [];});
      return pending;
    }
    function changed(){onChange?.();return refresh();}
    function show(payload,geo){context={payload,geo};el('stdHost').hidden=false;return refresh();}
    function clear(){cancel();clearResult();context=null;el('stdHost').hidden=true;}
    function reset(){clear();groupSelector?.reset();cidSearch?.reset(true);cache.clear();cacheKey=null;state={active:false,cause:'total',view:'geo',scope:'default'};}
    function download(content,name){const url=w.URL.createObjectURL(new w.Blob([content],{type:'text/csv;charset=utf-8'})),a=d.createElement('a');a.href=url;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);}
    function go(t){
      const code=t?.dataset.stdCode,year=t?.dataset.trendYear;
      if(context&&Object.hasOwn(byCode,code)&&code!==context.payload.code)return onSelectTerritory?.(code);
      if(context&&T.YEARS.includes(Number(year))&&Number(year)!==Number(context.payload.year))return onSelectYear?.(String(year));
    }
    el('stdToggle').addEventListener('click',()=>{state.active=!state.active;return changed();});
    el('stdCause').addEventListener('change',()=>{const c=el('stdCause').value;state.cause=Object.hasOwn(dict,c)?c:'total';return changed();});
    el('stdView').addEventListener('change',()=>{state.view=el('stdView').value==='series'?'series':'geo';return changed();});
    el('stdScope').addEventListener('change',()=>{state.scope=el('stdScope').value==='all'?'all':'default';return changed();});
    el('stdRetry').addEventListener('click',refresh);
    el('stdWeightsCSV').addEventListener('click',()=>download(exportWeights(lang),'mortalidade_padrao_BR2022_'+lang+'.csv'));
    el('stdStrataCSV').addEventListener('click',()=>{if(context&&rows.some(r=>r.status==='verified'))download(exportStrata({rows,cause:state.cause,dict,lang}),'mortalidade_padronizada_estratos_'+(state.view==='series'?'2010_2025':context.payload.year)+'_uf'+context.payload.code+'_'+state.cause+'_'+state.view+'_'+lang+'.csv');});
    el('stdExport').addEventListener('click',()=>{if(context&&rows.some(r=>r.status==='verified'))download(exportCSV({rows,cause:state.cause,dict,lang}),'mortalidade_padronizada_'+(state.view==='series'?'2010_2025':context.payload.year)+'_uf'+context.payload.code+'_'+state.cause+'_'+state.view+'_'+lang+'.csv');});
    el('stdResult').addEventListener('click',e=>go(e.target.closest?.('[data-std-code],[data-trend-year]')));
    el('stdResult').addEventListener('keydown',e=>{const t=e.target.closest?.('g[data-trend-year]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return go(t);}});
    return {show,clear,reset,restore:url=>{state=readParams(url.searchParams,dict);},appendParams:(p,enabled)=>writeParams(p,state,enabled),ready:()=>pending,rows:()=>rows};
  }
  return {mount,measure,fayFeuer,gammaP,gammaQuantile,validateStandard,observation,withReference,geographyCodes,readParams,writeParams,render,exportCSV,exportWeights,exportStrata,columns,WEIGHTS,STD,STD_SHA,UNIT,METHOD,L};
});
