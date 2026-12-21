/* Annual series over verified territorial-v1 data, reusing the exact Garwood indicator engine. */
(function(root,factory){
  const browser=typeof module!=='object'||!module.exports;
  const api=factory(browser?root.MortalidadeReport:require('./territorial_report.js'),browser?root.MortalidadeComparison:require('./territorial_comparison.js'));
  if(browser)root.MortalidadeTrends=api;else module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,C){
  'use strict';
  const G=R.groups;
  const YEARS=Array.from({length:16},(_,i)=>2010+i),METRICS=['rate','count','share'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L={
    pt:{heading:'Série histórica de mortalidade',open:'Consultar série histórica',close:'Ocultar série histórica',cause:'Causa da série',metric:'Indicador da série',total:'Todas as causas',top:'Principais causas do ano selecionado',other:'Demais categorias disponíveis',rate:'Taxa observada',count:'Óbitos registrados',share:'Mortalidade proporcional (% dos óbitos do grupo)',loading:'Carregando e verificando os 16 anos…',ready:'Série histórica verificada',partial:'Anos indisponíveis: {n}. Os demais anos permanecem disponíveis; nenhuma substituição foi feita.',fail:'Não foi possível verificar os dados da série.',retry:'Tentar carregar novamente',export:'Exportar série histórica (CSV)',year:'Ano',edition:'Edição',published:'Publicada',preliminary:'Preliminar',deaths:'Óbitos',den:'Denominador',pct:'% do grupo',ci:'IC95%',unavailable:'Não verificado',noDen:'Sem denominador específico',nd:'n/d',selected:'Ano selecionado',noValue:'Nenhum valor verificável para o indicador selecionado neste recorte.',noRate:'Este grupo não tem denominador específico. Selecione contagens ou proporções; nenhuma taxa foi imputada.',zero:'Zero registrado',small:'Contagem positiva inferior a 20',guide:'Selecione um ponto, ano na tabela ou ano no seletor para abrir o relatório correspondente.',choose:'Abrir relatório do ano',chooseYear:'Selecione um ano',scr:'Deslize o gráfico ou a tabela para consultar todos os anos.',solid:'Edições publicadas',dash:'2025 preliminar',whisker:'IC95% (Garwood)',chartNote:'Taxas observadas, não padronizadas; os IC95% condicionais de Garwood são para taxas, não testes de tendência. O gráfico tem origem em zero, não interpola anos indisponíveis e diferencia 2025 pelo traço descontínuo. A proporção refere-se aos óbitos registrados do grupo, não à população. Contagens dependem do tamanho da população. Zero registrado não implica ausência de risco. Mudanças de cobertura, notificação e codificação CID-10 podem afetar a comparabilidade temporal. Os dados de 2025 são preliminares e sujeitos a revisão. Fontes: SIM, SINASC e IBGE (Projeções 2024).',residual:'SEM/INV são categorias residuais, não diagnósticos.',missingPct:'Proporção não calculável quando não há óbitos no grupo.'},
    en:{heading:'Mortality time series',open:'View time series',close:'Hide time series',cause:'Series cause',metric:'Series indicator',total:'All causes',top:'Leading causes in selected year',other:'Other available categories',rate:'Observed rate',count:'Recorded deaths',share:'Proportional mortality (% of group deaths)',loading:'Loading and verifying all 16 years…',ready:'Time series verified',partial:'Unavailable years: {n}. The remaining years are shown; no substitution was made.',fail:'The time series could not be verified.',retry:'Try again',export:'Export time series (CSV)',year:'Year',edition:'Edition',published:'Published',preliminary:'Preliminary',deaths:'Deaths',den:'Denominator',pct:'% of group',ci:'95% CI',unavailable:'Not verified',noDen:'No specific denominator',nd:'n/a',selected:'Selected year',noValue:'No verified value for the selected indicator in this selection.',noRate:'This group has no specific denominator. Select counts or proportions; no rate was imputed.',zero:'Recorded zero',small:'Positive count below 20',guide:'Select a point, year in the table or year in the selector to open its report.',choose:'Open annual report',chooseYear:'Select a year',scr:'Scroll the chart or table to view every year.',solid:'Published editions',dash:'2025 preliminary',whisker:'95% CI (Garwood)',chartNote:'Observed, non-standardized rates; conditional Garwood 95% CIs apply to rates and are not tests of trends. The chart starts at zero, does not interpolate unavailable years, and distinguishes 2025 with a dashed segment. Proportions refer to recorded deaths in the group, not the population. Counts depend on population size. A recorded zero does not imply absence of risk. Changes in coverage, reporting and ICD-10 coding can affect temporal comparability. The 2025 data are preliminary and subject to revision. Sources: SIM, SINASC and IBGE (2024 Projections).',residual:'SEM/INV are residual categories, not diagnoses.',missingPct:'The proportion cannot be calculated when no deaths were recorded in the group.'},
    es:{heading:'Serie histórica de mortalidad',open:'Consultar serie histórica',close:'Ocultar serie histórica',cause:'Causa de la serie',metric:'Indicador de la serie',total:'Todas las causas',top:'Principales causas del año seleccionado',other:'Otras categorías disponibles',rate:'Tasa observada',count:'Defunciones registradas',share:'Mortalidad proporcional (% de defunciones del grupo)',loading:'Cargando y verificando los 16 años…',ready:'Serie histórica verificada',partial:'Años no disponibles: {n}. Los demás años siguen disponibles; no se realizó ninguna sustitución.',fail:'No se pudo verificar la serie histórica.',retry:'Intentar de nuevo',export:'Exportar serie histórica (CSV)',year:'Año',edition:'Edición',published:'Publicada',preliminary:'Preliminar',deaths:'Defunciones',den:'Denominador',pct:'% del grupo',ci:'IC95%',unavailable:'No verificado',noDen:'Sin denominador específico',nd:'n/d',selected:'Año seleccionado',noValue:'Ningún valor verificable para el indicador seleccionado en este recorte.',noRate:'Este grupo no tiene denominador específico. Seleccione recuentos o proporciones; no se imputó ninguna tasa.',zero:'Cero registrado',small:'Recuento positivo inferior a 20',guide:'Seleccione un punto, año en la tabla o año en el selector para abrir su informe.',choose:'Abrir informe anual',chooseYear:'Seleccione un año',scr:'Desplace el gráfico o la tabla para consultar todos los años.',solid:'Ediciones publicadas',dash:'2025 preliminar',whisker:'IC95% (Garwood)',chartNote:'Tasas observadas, no estandarizadas; los IC95% condicionales de Garwood se aplican a las tasas y no constituyen pruebas de tendencias. El gráfico parte de cero, no interpola años no disponibles y diferencia 2025 con una línea discontinua. La proporción se refiere a las defunciones registradas del grupo, no a la población. Los recuentos dependen del tamaño de la población. Un cero registrado no implica ausencia de riesgo. Los cambios de cobertura, notificación y codificación CIE-10 pueden afectar la comparabilidad temporal. Los datos de 2025 son preliminares y sujetos a revisión. Fuentes: SIM, SINASC e IBGE (Proyecciones 2024).',residual:'SEM/INV son categorías residuales, no diagnósticos.',missingPct:'La proporción no se calcula si no hay defunciones registradas en el grupo.'}
  };
  const locale=lang=>L[lang]||L.pt;
  const profile=(payload,id)=>R.profiles(payload).find(p=>p.id===id);
  function readParams(params,dict){
    const active=params.get('serie')==='1',cause=params.get('serie_cid'),metric=params.get('serie_ind');
    return {active,cause:active&&cause&&Object.hasOwn(dict,cause)?cause:'total',metric:active&&METRICS.includes(metric)?metric:'rate'};
  }
  function writeParams(params,state,enabled=true){
    for(const k of ['serie','serie_cid','serie_ind'])params.delete(k);
    if(enabled&&state.active){
      params.set('serie','1');
      if(state.cause!=='total')params.set('serie_cid',state.cause);
      if(state.metric!=='rate')params.set('serie_ind',state.metric);
    }
  }
  const edition=year=>Number(year)===2025?'preliminary':'published';
  function assertHistorical(base,other,year,id){
    const a=profile(base,id),b=other&&profile(other,id);
    if(!R.analysisSame(base,other)||!other||!a||!b||!YEARS.includes(Number(year))||Number(other.year)!==Number(year)||other.code!==base.code||
      other.schema_version!==base.schema_version||other.schema_version!==1||other.territory.metadata.code!==base.code||
      other.territory.metadata.kind!==base.territory.metadata.kind||other.data_status!==edition(year)||
      other.population_reference_date!==String(year)+'-07-01'||a.unit!==b.unit||
      !['sim','sinasc','ibge'].every(k=>/^[0-9a-f]{64}$/.test(other.source_hashes?.[k]||'')))throw new Error('Incompatible historical edition');
    if(id==='60+'&&!C.sameSupplement(base,other))throw new Error('Incompatible 60+ supplement');
    return b;
  }
  function observation(base,payload,year,group,cause,limits){
    const meta={year:Number(year),edition:edition(year)};
    if(!payload)return {...meta,status:'unavailable'};
    try{
      const p=assertHistorical(base,payload,year,group);
      return {...meta,status:'verified',...C.measure(p,cause,limits),analysis:payload,sourceHashes:payload.source_hashes,populationReference:payload.population_reference_date,...(group==='60+'?{supplement:payload.supplement}:{})};
    }catch{return {...meta,status:'unavailable'};}
  }
  function value(row,metric){
    if(row?.status!=='verified')return null;
    const x=row[metric];
    return Number.isFinite(x)&&x>=0?x:null;
  }
  function segments(rows,metric){
    const out=[];
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      if(b.year===a.year+1&&value(a,metric)!==null&&value(b,metric)!==null)
        out.push({a,b,preliminary:a.edition==='preliminary'||b.edition==='preliminary'});
    }
    return out;
  }
  // Zero baseline, about four intervals, rounded in 1/2/2.5/5/10 steps.
  function axis(rows,metric){
    const max=Math.max(0,...rows.filter(r=>value(r,metric)!==null).flatMap(r=>metric==='rate'&&r.ci95?[r.rate,r.ci95[1]]:[value(r,metric)]));
    if(max===0)return metric==='count'?{max:4,step:1,ticks:[0,1,2,3,4]}:{max:1,step:.25,ticks:[0,.25,.5,.75,1]};
    const raw=metric==='count'?Math.max(1,max/4):max/4,power=10**Math.floor(Math.log10(raw)),step=((metric==='count'?[1,2,5,10]:[1,2,2.5,5,10]).find(x=>x>=raw/power)||10)*power;
    const count=Math.max(1,Math.ceil(max/step)),upper=count*step;
    return {max:upper,step,ticks:Array.from({length:count+1},(_,i)=>i*step)};
  }
  function numeric(n,lang,metric='rate'){
    if(n==null)return locale(lang).nd;
    return new Intl.NumberFormat({pt:'pt-BR',en:'en-US',es:'es-ES'}[lang]||'pt-BR',metric==='count'?{maximumFractionDigits:0}:{maximumSignificantDigits:5}).format(n);
  }
  function contextTitle(payload,group,cause,dict,metric,lang,geo){
    const m=locale(lang),i=R.locale(lang),p=profile(payload,group);
    return [geo,i.title(group),cause==='total'?m.total:R.causeLabel(cause,dict),metric==='rate'?i.unit(p.unit):m[metric],...(group==='60+'?[payload.supplement.version]:[])] .join(' · ')+R.analysisLabel(payload,lang);
  }
  function rowDescription(row,metric,lang,unit){
    const m=locale(lang),i=R.locale(lang),v=value(row,metric);
    return row.year+' · '+m[row.edition]+' · '+(row.status!=='verified'?m.unavailable:v===null?(metric==='rate'?m.noDen:m.nd):numeric(v,lang,metric)+(metric==='rate'?' '+i.unit(unit):metric==='share'?'%':'')+(metric==='rate'&&row.ci95?' · '+m.ci+': '+row.ci95.map(x=>numeric(x,lang)).join(' – '):'')+(row.count===0?' · '+m.zero:row.count<20?' · '+m.small:''));
  }
  function renderChart(payload,rows,group,metric,lang,labels={}){
    const m=locale(lang),p=profile(payload,group),n=Number(payload.year),a=axis(rows,metric);
    if(!rows.some(r=>value(r,metric)!==null))return '<p class="tr-warning">'+esc(m.noValue)+'</p>';
    const W=760,H=300,left=83,right=30,top=22,bottom=45,pw=W-left-right,ph=H-top-bottom;
    const x=year=>left+(year-2010)*pw/15,y=v=>top+ph-(v/a.max)*ph,round=v=>Number(v.toFixed(2));
    const grid=a.ticks.map(t=>'<line class="trend-grid" x1="'+left+'" x2="'+(W-right)+'" y1="'+round(y(t))+'" y2="'+round(y(t))+'"/><text class="trend-tick trend-y" x="'+(left-8)+'" y="'+round(y(t))+'">'+esc(numeric(t,lang,metric==='count'&&Number.isInteger(t)?'count':'rate'))+'</text>').join('');
    const shade='<rect class="trend-preliminary-zone" x="'+round(x(2025)-pw/30)+'" y="'+top+'" width="'+round(pw/30+right-4)+'" height="'+ph+'"/>';
    const selected='<line class="trend-selected-line" x1="'+round(x(n))+'" x2="'+round(x(n))+'" y1="'+top+'" y2="'+(H-bottom)+'"/>';
    const lines=segments(rows,metric).map(({a,b,preliminary})=>'<line class="trend-line'+(preliminary?' trend-prelim':'')+'" x1="'+round(x(a.year))+'" y1="'+round(y(value(a,metric)))+'" x2="'+round(x(b.year))+'" y2="'+round(y(value(b,metric)))+'"/>').join('');
    const whiskers=metric==='rate'?rows.filter(r=>value(r,metric)!==null&&r.ci95).map(r=>{
      const at=round(x(r.year)),lo=round(y(r.ci95[0])),hi=round(y(r.ci95[1]));
      return '<path class="trend-ci'+(r.edition==='preliminary'?' trend-prelim-ci':'')+'" d="M'+(at-3)+','+lo+'H'+(at+3)+'M'+at+','+lo+'V'+hi+'M'+(at-3)+','+hi+'H'+(at+3)+'"/>';
    }).join(''):'';
    const points=rows.filter(r=>value(r,metric)!==null).map(r=>{
      const label=rowDescription(r,metric,lang,p.unit),at=round(x(r.year)),v=round(y(value(r,metric)));
      return '<g class="trend-point'+(r.edition==='preliminary'?' trend-point-prelim':'')+(r.year===n?' trend-point-current':'')+'" role="button" tabindex="0" data-trend-year="'+r.year+'" aria-label="'+esc(label)+'" aria-pressed="'+String(r.year===n)+'"><title>'+esc(label)+'</title><circle class="trend-hit" cx="'+at+'" cy="'+v+'" r="13"/><circle class="trend-dot" cx="'+at+'" cy="'+v+'" r="4.7"/></g>';
    }).join('');
    const ticks=YEARS.map(year=>'<text class="trend-tick trend-x'+(year===2025?' trend-x-prelim':'')+(year===n?' trend-x-current':'')+'" x="'+round(x(year))+'" y="'+(H-bottom+22)+'">'+year+'</text>').join('');
    return '<div class="trend-chart-wrap"><svg class="trend-chart" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="'+esc(labels.heading||m.heading)+'">'+shade+grid+selected+whiskers+lines+points+ticks+'</svg></div>'+
      '<div class="trend-legend"><span><i class="trend-key"></i>'+esc(m.solid)+'</span><span><i class="trend-key trend-key-prelim"></i>'+esc(m.dash)+'</span>'+
      (metric==='rate'?'<span><i class="trend-key trend-key-ci"></i>'+esc(labels.whisker||m.whisker)+'</span>':'')+'<span><i class="trend-key trend-key-selected"></i>'+esc(m.selected)+'</span></div>';
  }
  function tableHTML(payload,rows,group,metric,lang){
    const i=R.locale(lang),m=locale(lang),p=profile(payload,group);
    const headers=[m.year,m.edition,m.deaths,m.den,m.pct,m.rate,m.ci];
    return '<div class="table-wrap"><table class="data-table trend-table"><caption>'+esc(i.unit(p.unit))+'</caption><thead><tr>'+headers.map((name,j)=>'<th'+(j>1?' class="num"':'')+'>'+esc(name)+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(r=>{
        const current=r.year===Number(payload.year),year='<button class="trend-year-btn screen-only" type="button" data-trend-year="'+r.year+'"'+(current?' aria-current="date"':'')+'>'+r.year+'</button><span class="print-only">'+r.year+'</span>';
        const rowStart='<tr data-series-year="'+r.year+'"'+(current?' class="trend-current-row"':'')+'><td>'+year+'</td><td'+(r.edition==='preliminary'?' class="trend-edition-prelim"':'')+'>'+esc(m[r.edition])+'</td>';
        if(r.status!=='verified')return rowStart+'<td colspan="5">'+esc(m.unavailable)+'</td></tr>';
        const flag=r.count===0?' ‡':r.count<20?' †':'';
        return rowStart+'<td class="num">'+i.fmt(r.count)+flag+'</td><td class="num">'+i.fmt(r.denominator)+(r.denominator===null?'<small>'+esc(m.noDen)+'</small>':'')+'</td><td class="num">'+numeric(r.share,lang)+'</td><td class="num">'+numeric(r.rate,lang)+'</td><td class="num">'+(r.ci95?r.ci95.map(x=>numeric(x,lang)).join(' – '):esc(m.nd))+'</td></tr>';
      }).join('')+'</tbody></table></div>';
  }
  function render({payload,group,cause,dict,metric,rows,lang,geo}){
    const m=locale(lang),p=profile(payload,group);
    return '<div class="trend-print"><h3 class="print-only">'+esc(m.heading)+'</h3><p class="muted trend-context">'+esc(contextTitle(payload,group,cause,dict,metric,lang,geo))+'</p>'+
      (metric==='rate'&&p.denominator===null?'<p class="tr-warning">'+esc(m.noRate)+'</p>':'')+
      (metric==='share'&&rows.some(r=>r.status==='verified'&&r.share===null)?'<p class="tr-warning">'+esc(m.missingPct)+'</p>':'')+
      (G?.noteHTML(cause,lang)||'')+R.descriptionAttributionHTML(lang)+(['SEM','INV'].includes(cause)?'<p class="tr-warning">'+esc(m.residual)+'</p>':'')+
      renderChart(payload,rows,group,metric,lang)+tableHTML(payload,rows,group,metric,lang)+
      '<p class="tr-small">† '+esc(m.small)+'; ‡ '+esc(m.zero)+'. '+esc(m.chartNote)+'</p></div>';
  }
  const columns=['ano','territorio_codigo','territorio_nome','grupo_id','grupo','causa_cid10','descricao_causa','edicao','estado','indicador_visualizado','unidade_taxa','obitos','denominador','percentual_grupo','taxa_por_mil','ic95_li','ic95_ls','flag_precisao','motivo_denominador_ausente','data_referencia_populacao','sha256_sim','sha256_sinasc','sha256_ibge','sha256_limites_poisson','fonte_descricao_cid10','sha256_fonte_descricao_cid10','idioma'];
  function exportCSV({payload,group,cause,dict,metric,rows,lang,geo}){
    const i=R.locale(lang),m=locale(lang),p=profile(payload,group),desc=cause==='total'?m.total:R.description(cause,dict);
    const senior=group==='60+',out=[[...columns,...(senior?R.supplementColumns:[]),...(payload.analysisEdition?R.analysisColumns:[]),...(G?.isGroup(cause)?G.provenanceColumns:[]),...R.descriptionColumns],...rows.map(r=>[r.year,payload.code,geo,group,i.title(group),cause,desc,r.edition,r.status,metric,p.unit,r.count,r.denominator,r.share,r.rate,r.ci95?.[0],r.ci95?.[1],r.precision,r.denominatorReason,r.populationReference,r.sourceHashes?.sim,r.sourceHashes?.sinasc,r.sourceHashes?.ibge,r.lookupUsed?(r.lookupSHA||C.LOOKUP_SHA):null,...R.labelSource(cause==='total'?null:cause,dict,lang),lang,...(senior?R.supplementFields(r.supplement):[]),...(payload.analysisEdition?R.analysisFields(r.analysis):[]),...(G?.isGroup(cause)?G.fields(cause,r.analysis):[]),...R.descriptionFields(cause)])];
    return '\uFEFF'+out.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  }
  async function parallel(items,limit,fn){
    let next=0;const out=new Array(items.length);
    await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{while(next<items.length){const j=next++;out[j]=await fn(items[j]);}}));
    return out;
  }
  function mount({window:w,document:d,getLoader,onChange,onSelectYear,loadLimits=C.createLimitsLoader()}){
    const el=id=>d.getElementById(id),lang=R.locale((d.documentElement.lang||'pt').split('-')[0]).lang,m=locale(lang);
    const baseDict=R.labels(w.MortalidadeCidPT,lang);
    const dict=G?G.extend(baseDict,lang):baseDict;
    const cidSearch=w.MortalidadeCIDSearch?.mount({document:d,select:el('trendCause'),dict:baseDict,lang});
    const groupSelector=G?.selector({document:d,select:el('trendCause'),dict,lang,cidSearch,change:c=>{state.cause=c;changed();}});
    let state=readParams(new URL(w.location.href).searchParams,dict),context=null,rows=[],sequence=0,controller=null,cacheCode=null,cache=new Map(),pending=Promise.resolve([]);
    function status(text,error=false){el('trendStatus').textContent=text;el('trendStatus').setAttribute('role',error?'alert':'status');}
    function clearResult(){rows=[];el('trendResult').innerHTML='';el('trendResult').hidden=true;el('trendRetry').hidden=true;el('trendExport').disabled=true;el('trendHost').className='section trend-section';}
    function cancel(){sequence++;controller?.abort();controller=null;}
    function controls(){
      if(!context)return;
      el('trendToggle').textContent=state.active?m.close:m.open;el('trendToggle').setAttribute('aria-expanded',String(state.active));el('trendPanel').hidden=!state.active;
      if(!state.active)return;
      const {payload,group}=context,p=profile(payload,group),top=p.top.filter(r=>Object.hasOwn(dict,r.code)).map(r=>r.code),topSet=new Set(top);
      const opt=k=>'<option value="'+esc(k)+'">'+esc(R.causeLabel(k,dict))+'</option>';
      el('trendCause').innerHTML='<option value="total">'+esc(m.total)+'</option>'+(top.length?'<optgroup label="'+esc(m.top)+'">'+top.map(opt).join('')+'</optgroup>':'')+'<optgroup label="'+esc(m.other)+'">'+Object.keys(baseDict).filter(k=>!topSet.has(k)).sort().map(opt).join('')+'</optgroup>';
      el('trendCause').value=state.cause;if(groupSelector)groupSelector.sync(state.cause,m.total);else cidSearch?.sync();el('trendMetric').value=state.metric;
      el('trendYear').innerHTML='<option value="">'+esc(m.chooseYear)+'</option>'+YEARS.map(y=>'<option value="'+y+'">'+y+(y===2025?' — '+esc(m.preliminary):'')+'</option>').join('');
      el('trendYear').value=String(payload.year);
    }
    function draw(){
      if(!context||!state.active||!rows.length)return;
      el('trendResult').innerHTML=render({...context,cause:state.cause,dict,metric:state.metric,rows,lang});
      el('trendResult').hidden=false;el('trendHost').className='section trend-section'+(rows.some(r=>r.status==='verified')?' trend-ready':'');
    }
    function refresh(){
      cancel();clearResult();controls();
      if(!state.active||!context){pending=Promise.resolve([]);return pending;}
      const {payload,group}=context,cause=state.cause,current=++sequence,abort=new AbortController();controller=abort;status(m.loading);
      pending=(async()=>{
        const packets=await parallel(YEARS,5,async year=>{
          if(abort.signal.aborted)return {year};
          try{
            let data=Number(payload.year)===year?payload:cache.get(year);
            if(!data||group==='60+'&&!data.territory.older60plus)data=await getLoader().load(year,payload.code,{signal:abort.signal,include60plus:group==='60+'});
            if(abort.signal.aborted)return {year};
            const p=assertHistorical(payload,data,year,group);cache.set(year,data);
            return {year,data,p};
          }catch{return {year};}
        });
        if(current!==sequence||abort.signal.aborted)return [];
        let limits=null;
        if(packets.some(x=>x.p&&C.needsLimits(x.p,cause))){try{limits=await loadLimits(group);}catch{/* affected observations remain unavailable */}}
        if(current!==sequence||abort.signal.aborted)return [];
        rows=packets.map(x=>observation(payload,x.data,x.year,group,cause,limits));
        const failed=rows.filter(r=>r.status!=='verified').length;
        status(failed===rows.length?m.fail:failed?m.partial.replace('{n}',String(failed)):m.ready,failed>0);
        el('trendRetry').hidden=failed===0;el('trendExport').disabled=failed===rows.length;draw();return rows;
      })().catch(()=>{if(current===sequence){clearResult();status(m.fail,true);el('trendRetry').hidden=false;}return [];});
      return pending;
    }
    function changed(){onChange?.();return refresh();}
    function show(payload,group,geo){
      const key=[payload.code,payload.analysisEdition,payload.analysisSex].join('/');if(cacheCode!==key){cache.clear();cacheCode=key;}
      context={payload,group,geo};cache.set(Number(payload.year),payload);el('trendHost').hidden=false;return refresh();
    }
    function clear(){cancel();clearResult();context=null;el('trendHost').hidden=true;}
    function reset(){clear();groupSelector?.reset();cidSearch?.reset(true);state={active:false,cause:'total',metric:'rate'};cache.clear();cacheCode=null;}
    function updateGroup(group){if(context){context={...context,group};return refresh();}}
    function select(year){if(YEARS.includes(Number(year))&&context&&Number(context.payload.year)!==Number(year))return onSelectYear?.(String(year));}
    function download(){
      if(!context||!rows.some(r=>r.status==='verified'))return;
      const {payload,group}=context,output=exportCSV({...context,cause:state.cause,dict,metric:state.metric,rows,lang});
      const url=w.URL.createObjectURL(new w.Blob([output],{type:'text/csv;charset=utf-8'})),a=d.createElement('a');
      a.href=url;a.download='mortalidade_serie_2010_2025_uf'+payload.code+'_'+group+'_'+state.cause+'_'+state.metric+'_'+lang+'.csv';
      d.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);
    }
    el('trendToggle').addEventListener('click',()=>{state.active=!state.active;return changed();});
    el('trendCause').addEventListener('change',()=>{const c=el('trendCause').value;state.cause=Object.hasOwn(dict,c)?c:'total';return changed();});
    el('trendMetric').addEventListener('change',()=>{const metric=el('trendMetric').value;state.metric=METRICS.includes(metric)?metric:'rate';onChange?.();draw();});
    el('trendYear').addEventListener('change',()=>select(el('trendYear').value));
    el('trendResult').addEventListener('click',e=>{const t=e.target.closest?.('[data-trend-year]');if(t)return select(t.dataset.trendYear);});
    el('trendResult').addEventListener('keydown',e=>{const t=e.target.closest?.('g[data-trend-year]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return select(t.dataset.trendYear);}});
    el('trendRetry').addEventListener('click',refresh);el('trendExport').addEventListener('click',download);
    return {show,clear,reset,updateGroup,restore:url=>{state=readParams(url.searchParams,dict);},appendParams:(params,enabled)=>writeParams(params,state,enabled),ready:()=>pending,rows:()=>rows};
  }
  return {mount,readParams,writeParams,assertHistorical,observation,value,segments,axis,render,renderChart,tableHTML,exportCSV,columns,YEARS,METRICS,L};
});
