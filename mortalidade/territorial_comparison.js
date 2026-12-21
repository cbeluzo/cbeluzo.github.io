/* Geographic comparisons over verified territorial-v1 payloads. */
(function(root,factory){
  const browser=typeof module!=='object'||!module.exports;
  const base=browser&&root.document?.currentScript?new URL('dados/territorial/comparison_v1/',root.document.currentScript.src).href:null;
  const api=factory(browser?root.MortalidadeReport:require('./territorial_report.js'),base,browser?root.MortalidadeMap:require('./territorial_map.js'),browser?root.MortalidadeTerritorial:require('./territorial_loader.js'));
  if(browser)root.MortalidadeComparison=api;else module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(reportAPI,defaultBase,mapAPI,loaderAPI){
  'use strict';
  const G=reportAPI.groups;
  const SUPPLEMENT=loaderAPI.SUPPLEMENT;
  const LOOKUP_SHA='b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5';
  const MANIFEST_SHA='d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L={
    pt:{heading:'Comparação geográfica',open:'Comparar territórios',close:'Ocultar comparação',cause:'Causa de morte',total:'Todas as causas',top:'Principais causas do perfil',other:'Demais categorias disponíveis',add:'Adicionar território',choose:'Selecione um território',allUF:'Adicionar todas as UFs',clear:'Limpar adicionais',remove:'Remover',loading:'Carregando e verificando os territórios da comparação…',ready:'Comparação de taxas observadas',partial:'Territórios indisponíveis: {n}. Os dados verificados permanecem disponíveis; nenhuma substituição foi feita.',fail:'Não foi possível verificar os dados da comparação.',retry:'Tentar novamente',export:'Exportar comparação (CSV)',territory:'Território',selected:'Selecionado',brazil:'Brasil (referência)',region:'Região',additional:'Adicional',deaths:'Óbitos',den:'Denominador',share:'% do grupo',rate:'Taxa',ci:'IC95%',diff:'Dif. vs. Brasil',ratio:'Razão vs. Brasil',unavailable:'Não verificado',noDen:'Sem denominador específico',precision:'† Contagem positiva inferior a 20; ‡ contagem zero (IC superior positivo se há denominador). n/d: indisponível ou não aplicável.',notes:'As taxas são observadas, não padronizadas; total e causa usam o mesmo denominador do grupo em cada território. Diferença = taxa − taxa Brasil; razão = taxa / taxa Brasil (apenas se Brasil > 0). Comparações com agregados sobrepostos não são independentes; IC95% condicionais de Garwood não constituem teste de diferenças. Não corrigem sub-registro ou classificação. Contagem zero registrada não equivale à ausência de risco. Os valores exibidos são arredondados; o CSV preserva a precisão. Fontes: SIM, SINASC e IBGE (Projeções 2024).',noRate:'Sem denominador específico para este grupo: compare contagens, não taxas. Não houve imputação.',residual:'SEM/INV são categorias residuais de informação, não diagnósticos.',context:'{year} · {group} · {cause} · {unit}',noExtra:'Nenhum território adicional.',allSelected:'Todas as UFs já incluídas',nd:'n/d'},
    en:{heading:'Geographic comparison',open:'Compare territories',close:'Hide comparison',cause:'Cause of death',total:'All causes',top:'Leading causes in this profile',other:'Other available categories',add:'Add territory',choose:'Select a territory',allUF:'Add all federative units',clear:'Clear additional territories',remove:'Remove',loading:'Loading and verifying comparison territories…',ready:'Comparison of observed rates',partial:'Unavailable territories: {n}. Verified data remain available; no substitution was made.',fail:'Comparison data could not be verified.',retry:'Try again',export:'Export comparison (CSV)',territory:'Territory',selected:'Selected',brazil:'Brazil (reference)',region:'Region',additional:'Additional',deaths:'Deaths',den:'Denominator',share:'% of group',rate:'Rate',ci:'95% CI',diff:'Diff. vs. Brazil',ratio:'Ratio vs. Brazil',unavailable:'Not verified',noDen:'No specific denominator',precision:'† Positive count below 20; ‡ zero count (positive upper CI if a denominator exists). n/a: unavailable or not applicable.',notes:'Rates are observed, not standardized; total and cause use the same group denominator within each territory. Difference = rate − Brazil rate; ratio = rate / Brazil rate (only if Brazil > 0). Comparisons with overlapping aggregates are not independent; conditional Garwood 95% CIs are not tests of differences. They do not correct for underreporting or classification. A recorded zero does not imply absence of risk. Displayed values are rounded; CSV preserves precision. Sources: SIM, SINASC and IBGE (2024 Projections).',noRate:'No specific denominator for this group: compare counts, not rates. No imputation was made.',residual:'SEM/INV are residual information categories, not diagnoses.',context:'{year} · {group} · {cause} · {unit}',noExtra:'No additional territories.',allSelected:'All federative units included',nd:'n/a'},
    es:{heading:'Comparación geográfica',open:'Comparar territorios',close:'Ocultar comparación',cause:'Causa de muerte',total:'Todas las causas',top:'Principales causas del perfil',other:'Otras categorías disponibles',add:'Añadir territorio',choose:'Seleccione un territorio',allUF:'Añadir todas las UFs',clear:'Quitar adicionales',remove:'Quitar',loading:'Cargando y verificando los territorios de la comparación…',ready:'Comparación de tasas observadas',partial:'Territorios no disponibles: {n}. Los datos verificados siguen disponibles; no se realizó ninguna sustitución.',fail:'No se pudieron verificar los datos de comparación.',retry:'Intentar de nuevo',export:'Exportar comparación (CSV)',territory:'Territorio',selected:'Seleccionado',brazil:'Brasil (referencia)',region:'Región',additional:'Adicional',deaths:'Defunciones',den:'Denominador',share:'% del grupo',rate:'Tasa',ci:'IC95%',diff:'Dif. vs. Brasil',ratio:'Razón vs. Brasil',unavailable:'No verificado',noDen:'Sin denominador específico',precision:'† Recuento positivo inferior a 20; ‡ recuento cero (IC superior positivo si hay denominador). n/d: no disponible o no aplicable.',notes:'Las tasas son observadas, no estandarizadas; el total y la causa usan el mismo denominador del grupo dentro de cada territorio. Diferencia = tasa − tasa de Brasil; razón = tasa / tasa de Brasil (solo si Brasil > 0). Las comparaciones con agregados superpuestos no son independientes; los IC95% condicionales de Garwood no constituyen pruebas de diferencias. No corrigen el subregistro ni la clasificación. Un cero registrado no equivale a ausencia de riesgo. Los valores mostrados se redondean; el CSV conserva la precisión. Fuentes: SIM, SINASC e IBGE (Proyecciones 2024).',noRate:'Sin denominador específico para este grupo: compare recuentos, no tasas. No se realizó imputación.',residual:'SEM/INV son categorías residuales de información, no diagnósticos.',context:'{year} · {group} · {cause} · {unit}',noExtra:'Ningún territorio adicional.',allSelected:'Todas las UFs incluidas',nd:'n/d'}
  };
  const message=(lang,key,v={})=>(L[lang]||L.pt)[key].replace(/\{(\w+)\}/g,(_,k)=>String(v[k]));
  function findProfile(payload,id){
    const p=reportAPI.profiles(payload).find(p=>p.id===id);
    if(!p)throw new Error('Unknown profile: '+id);
    return p;
  }
  function defaults(code){
    code=String(code);
    if(code==='0')return ['0','1','2','3','4','5'];
    return code.length===2?[code,code[0],'0']:[code,'0'];
  }
  function comparisonCodes(code,extras,catalogue){
    const valid=new Set(catalogue.map(x=>x.code));
    if(!valid.has(code))throw new Error('Unknown selected territory');
    return [...new Set([...defaults(code),...extras])].filter(c=>valid.has(c));
  }
  function readParams(params,catalogue,dict){
    const valid=new Set(catalogue.map(x=>x.code)),active=params.get('cmp')==='1';
    if(!active)return {active:false,extras:[],cause:'total',map:false,metric:'rate'};
    const extras=[...new Set((params.get('cmp_uf')||'').split(','))].filter(c=>valid.has(c));
    const raw=params.get('cmp_cid');
    const map=params.get('cmp_map')==='1';
    return {active,extras,cause:raw&&Object.hasOwn(dict,raw)?raw:'total',map,metric:map&&params.get('cmp_metric')==='count'?'count':'rate'};
  }
  function writeParams(params,state,enabled=true){
    for(const k of ['cmp','cmp_uf','cmp_cid','cmp_map','cmp_metric'])params.delete(k);
    if(enabled&&state.active){
      params.set('cmp','1');
      if(state.extras.length)params.set('cmp_uf',state.extras.join(','));
      if(state.cause!=='total')params.set('cmp_cid',state.cause);
      if(state.map){params.set('cmp_map','1');if(state.metric==='count')params.set('cmp_metric','count');}
    }
  }
  function assertComparable(base,other,id,code){
    if(!reportAPI.analysisSame(base,other)||!other||other.code!==code||base.schema_version!==other.schema_version||String(base.year)!==String(other.year)||base.data_status!==other.data_status||base.population_reference_date!==other.population_reference_date||
       ['sim','sinasc','ibge'].some(k=>base.source_hashes?.[k]!==other.source_hashes?.[k]))throw new Error('Incompatible territorial edition');
    if(id==='60+'&&!sameSupplement(base,other))throw new Error('Incompatible 60+ supplement');
    const a=findProfile(base,id),b=findProfile(other,id);
    if(a.unit!==b.unit||(a.denominator===null)!==(b.denominator===null))throw new Error('Incompatible exposure');
    return b;
  }
  function sameSupplement(a,b){
    return reportAPI.analysisSame(a,b)&&[a,b].every(p=>p?.supplement?.version===(p.analysisEdition&&Number(p.year)===2025?'territorial-2025-revision-candidate-r1-60plus':SUPPLEMENT.version)&&p.supplement.manifest_sha256===(p.analysisEdition&&Number(p.year)===2025?reportAPI.analysisAPI.PLUS:SUPPLEMENT.manifestSHA)&&/^[a-f0-9]{64}$/.test(p.supplement.raw_sha256));
  }
  function needsLimits(p,cause){return !G?.isGroup(cause)&&cause!=='total'&&p.denominator!==null&&!p.top.some(r=>r.code===cause);}
  function measure(p,cause,limits){
    if(G?.isGroup(cause))return G.measure(p,cause);
    const total=cause==='total',rank=total?null:p.top.find(r=>r.code===cause);
    const count=total?p.total:Object.hasOwn(p.counts,cause)?p.counts[cause]:0;
    if(!Number.isSafeInteger(count)||count<0||count>p.total)throw new Error('Invalid count');
    const den=p.denominator;
    if(den!==null&&(!Number.isSafeInteger(den)||den<=0))throw new Error('Invalid denominator');
    let rate=null,ci95=null,lookupUsed=false;
    if(den!==null){
      if(total||rank){const r=total?p:rank;rate=r.rate;ci95=r.ci95;}
      else{
        const b=limits?.get(count);
        if(!b)throw new Error('Missing Garwood count limits');
        rate=1000*count/den;ci95=b.map(x=>1000*x/den);lookupUsed=true;
      }
      if(!Number.isFinite(rate)||!Array.isArray(ci95)||ci95.length!==2||ci95.some(x=>!Number.isFinite(x))||ci95[0]>rate||ci95[1]<rate)throw new Error('Invalid rate or confidence interval');
    }
    return {count,denominator:den,rate,ci95,share:p.total?100*count/p.total:null,unit:p.unit,
      precision:den===null?'no_denominator':count===0?'zero_count':count<20?'small_count':'none',
      denominatorReason:p.denominator_unavailable_reason??null,lookupUsed,...(lookupUsed?{lookupSHA:limits?.lookupSHA||(limits?.revisedCounts?.has(count)?limits.revisedLookupSHA:limits?.supplementCounts?.has(count)?SUPPLEMENT.lookupSHA:LOOKUP_SHA)}:{})};
  }
  function relativeToBrazil(rows){
    const ref=rows.find(r=>r.code==='0'&&r.status==='verified')?.rate??null;
    return rows.map(r=>({...r,difference:r.status==='verified'&&r.rate!==null&&ref!==null?r.rate-ref:null,
      ratio:r.status==='verified'&&r.rate!==null&&ref!==null&&ref>0?r.rate/ref:null}));
  }
  function createLimitsLoader({baseUrl=defaultBase,supplementBaseUrl=defaultBase?new URL('../60plus_r1/',defaultBase).href:null,fetchImpl=globalThis.fetch,cryptoImpl=globalThis.crypto}={}){
    let promise=null,seniorPromise=null;
    function baseLimits(){
      if(!promise)promise=(async()=>{
        if(!baseUrl||typeof fetchImpl!=='function'||!cryptoImpl?.subtle)throw new Error('Count limits loader unavailable');
        const res=await fetchImpl(new URL('poisson_counts.json',baseUrl).href);
        if(!res.ok)throw new Error('Count limits unavailable');
        const bytes=await res.arrayBuffer();
        const hash=Array.from(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
        if(hash!==LOOKUP_SHA)throw new Error('Count limits SHA-256 mismatch');
        const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
        if(data.schema_version!==1||data.territorial_manifest_sha256!==MANIFEST_SHA||data.count_limits?.length!==4717)throw new Error('Incorrect count limits identity');
        const map=new Map(data.count_limits.map(([n,lo,hi])=>{
          if(!Number.isSafeInteger(n)||n<0||!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||lo>n||hi<n)throw new Error('Invalid count limits');
          return [n,[lo,hi]];
        }));
        if(map.size!==4717||!map.has(0))throw new Error('Incomplete count limits');
        return map;
      })().catch(e=>{promise=null;throw e;});
      return promise;
    }
    return function load(group){
      if(group!=='60+')return baseLimits();
      if(!seniorPromise)seniorPromise=(async()=>{
        const base=await baseLimits();
        if(!supplementBaseUrl)throw new Error('60+ limits unavailable');
        const response=await fetchImpl(new URL('poisson_counts.json',supplementBaseUrl).href);
        if(!response.ok)throw new Error('60+ limits unavailable');
        const bytes=await response.arrayBuffer();
        const hash=Array.from(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
        if(hash!==SUPPLEMENT.lookupSHA)throw new Error('60+ limits SHA-256 mismatch');
        const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
        if(data.schema_version!==1||data.version!==SUPPLEMENT.version||data.base_manifest_sha256!==MANIFEST_SHA||
          data.base_count_limits_sha256!==LOOKUP_SHA||data.count_limits?.length!==SUPPLEMENT.lookupCount)throw new Error('Incorrect 60+ lookup identity');
        const merged=new Map(base),extras=new Set();
        for(const [n,lo,hi] of data.count_limits){
          if(!Number.isSafeInteger(n)||n<=0||!Number.isFinite(lo)||!Number.isFinite(hi)||lo<0||lo>n||hi<n||merged.has(n))throw new Error('Invalid supplementary limits');
          merged.set(n,[lo,hi]);extras.add(n);
        }
        merged.supplementCounts=extras;return merged;
      })().catch(e=>{seniorPromise=null;throw e;});
      return seniorPromise;
    };
  }
  const role=(code,base)=>code===base?'selected':code==='0'?'brazil':defaults(base).includes(code)?'region':'additional';
  function contextLabel(payload,group,cause,dict,lang){
    const i=reportAPI.locale(lang);
    return message(lang,'context',{year:payload.year,group:i.title(group),cause:cause==='total'?message(lang,'total'):reportAPI.causeLabel(cause,dict),unit:i.unit(findProfile(payload,group).unit)})+(group==='60+'?' · '+payload.supplement.version:'')+reportAPI.analysisLabel(payload,lang);
  }
  function displayNumber(n,lang){
    if(n==null)return message(lang,'nd');
    // Preserve visibility of a small non-zero rate; the CSV contains full precision.
    const locale={pt:'pt-BR',en:'en-US',es:'es-ES'}[lang]||'pt-BR';
    return new Intl.NumberFormat(locale,{minimumFractionDigits:2,maximumFractionDigits:Math.abs(n)>0&&Math.abs(n)<0.00005?6:4}).format(n);
  }
  function tableHTML(payload,group,cause,dict,rows,lang='pt'){
    const i=reportAPI.locale(lang),m=k=>message(lang,k),p=findProfile(payload,group),num=n=>displayNumber(n,lang);
    const max=Math.max(0,...rows.filter(r=>r.status==='verified'&&r.rate!==null).map(r=>r.rate));
    const showShare=cause!=='total';
    const headings=['territory','deaths','den',...(showShare?['share']:[]),'rate','ci','diff','ratio'];
    return '<div class="cmp-content" lang="'+i.htmlLang+'"><h3 class="print-only">'+esc(m('heading'))+'</h3><p class="muted cmp-context">'+esc(contextLabel(payload,group,cause,dict,lang))+' · '+esc(i.status(payload))+'</p>'+
      (p.denominator===null?'<p class="tr-warning">'+esc(m('noRate'))+'</p>':'')+
      (G?.noteHTML(cause,lang)||'')+reportAPI.descriptionAttributionHTML(lang)+(['SEM','INV'].includes(cause)?'<p class="tr-warning">'+esc(m('residual'))+'</p>':'')+
      '<div class="table-wrap"><table class="data-table cmp-table"><caption>'+esc(i.unit(p.unit))+'</caption><thead><tr>'+headings.map((k,j)=>'<th'+(j?' class="num"':'')+'>'+esc(m(k))+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(r=>{
        const name='<strong>'+esc(r.name)+'</strong><small>'+esc(m(r.role))+'</small>';
        if(r.status!=='verified')return '<tr class="cmp-failed"><td>'+name+'</td><td colspan="'+(headings.length-1)+'">'+esc(m('unavailable'))+'</td></tr>';
        const marker=r.count===0?' ‡':r.count<20?' †':'';
        const bar=r.rate!==null&&max>0?'<span class="cmp-bar" aria-hidden="true"><span style="width:'+Math.max(0,Math.min(100,100*r.rate/max)).toFixed(3)+'%"></span></span>':'';
        return '<tr'+(r.role==='selected'?' class="cmp-selected"':'')+'><td>'+name+'</td><td class="num">'+i.fmt(r.count)+marker+'</td><td class="num">'+i.fmt(r.denominator)+(r.denominator===null?'<small>'+esc(m('noDen'))+'</small>':'')+'</td>'+
          (showShare?'<td class="num">'+num(r.share)+'</td>':'')+'<td class="num">'+num(r.rate)+bar+'</td><td class="num">'+(r.ci95?r.ci95.map(num).join(' – '):m('nd'))+'</td><td class="num">'+num(r.difference)+'</td><td class="num">'+num(r.ratio)+'</td></tr>';
      }).join('')+'</tbody></table></div><p class="tr-small">'+esc(m('precision'))+'</p><p class="tr-small">'+esc(m('notes'))+'</p></div>';
  }
  const columns=['ano','territorio_base_codigo','grupo_id','grupo','causa_cid10','descricao_causa','territorio_codigo','territorio_nome','papel','edicao','estado','unidade_taxa','obitos','denominador','percentual_grupo','taxa_por_mil','ic95_li','ic95_ls','diferenca_vs_brasil','razao_vs_brasil','flag_precisao','motivo_denominador_ausente','data_referencia_populacao','sha256_sim','sha256_sinasc','sha256_ibge','sha256_limites_poisson','fonte_descricao_cid10','sha256_fonte_descricao_cid10','idioma'];
  function exportCSV(payload,group,cause,dict,rows,lang='pt'){
    const i=reportAPI.locale(lang),p=findProfile(payload,group),d=cause==='total'?message(lang,'total'):reportAPI.description(cause,dict),h=payload.source_hashes;
    const senior=group==='60+',out=[[...columns,...(senior?reportAPI.supplementColumns:[]),...(payload.analysisEdition?reportAPI.analysisColumns:[]),...(G?.isGroup(cause)?G.provenanceColumns:[]),...reportAPI.descriptionColumns],...rows.map(r=>[payload.year,payload.code,group,i.title(group),cause,d,r.code,r.name,r.role,payload.data_status,r.status,p.unit,r.count,r.denominator,r.share,r.rate,r.ci95?.[0],r.ci95?.[1],r.difference,r.ratio,r.precision,r.denominatorReason,payload.population_reference_date,h.sim,h.sinasc,h.ibge,r.lookupUsed?(r.lookupSHA||LOOKUP_SHA):null,...reportAPI.labelSource(cause==='total'?null:cause,dict,lang),lang,...(senior?reportAPI.supplementFields(r.supplement):[]),...(payload.analysisEdition?reportAPI.analysisFields(r.analysis):[]),...(G?.isGroup(cause)?G.fields(cause,r.analysis):[]),...reportAPI.descriptionFields(cause)])];
    return '\uFEFF'+out.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  }
  async function parallel(items,limit,fn){
    let next=0;const out=new Array(items.length);
    await Promise.all(Array.from({length:Math.min(items.length,limit)},async()=>{while(next<items.length){const j=next++;out[j]=await fn(items[j]);}}));
    return out;
  }
  function mount({window:w,document:d,getLoader,catalogue,onChange,onSelectTerritory,loadLimits=createLimitsLoader(),loadGeometry}){
    const el=id=>d.getElementById(id),lang=reportAPI.locale((d.documentElement.lang||'pt').split('-')[0]).lang,m=(k,v)=>message(lang,k,v);
    const items=catalogue(lang),byCode=Object.fromEntries(items.map(x=>[x.code,x]));
    const baseDict=reportAPI.labels(w.MortalidadeCidPT,lang);
    const dict=G?G.extend(baseDict,lang):baseDict;
    const cidSearch=w.MortalidadeCIDSearch?.mount({document:d,select:el('cmpCause'),dict:baseDict,lang});
    const groupSelector=G?.selector({document:d,select:el('cmpCause'),dict,lang,cidSearch,change:c=>{state.cause=c;changed();}});
    let state=readParams(new URL(w.location.href).searchParams,items,dict),context=null,rows=[],sequence=0,controller=null,cacheYear=null,cache=new Map(),pending=Promise.resolve([]);
    const map=mapAPI?.mount({window:w,document:d,catalogue,loadGeometry,onSelect:onSelectTerritory,
      onToggle:()=>{state.map=!state.map;if(state.map)state.active=true;return changed();},
      onMetric:metric=>{state.metric=metric;onChange?.();if(context&&rows.length&&state.map)return showMap();}});
    const effectiveExtras=()=>state.map?[...state.extras,...items.filter(x=>x.kind==='uf').map(x=>x.code)]:state.extras;
    function showMap(){
      if(!map||!context||!state.active||!state.map)return;
      return map.show({...context,rows,causeLabel:state.cause==='total'?m('total'):reportAPI.causeLabel(state.cause,dict),metric:state.metric});
    }
    function status(text,error=false){el('cmpStatus').textContent=text;el('cmpStatus').setAttribute('role',error?'alert':'status');}
    function clearResult(){map?.clear();rows=[];el('cmpResult').innerHTML='';el('cmpResult').hidden=true;el('cmpExport').disabled=true;el('cmpRetry').hidden=true;el('comparisonHost').className='section cmp-section';}
    function cancel(){sequence++;if(controller)controller.abort();controller=null;}
    function controls(){
      if(!context)return;
      el('cmpToggle').textContent=m(state.active?'close':'open');el('cmpToggle').setAttribute('aria-expanded',String(state.active));el('cmpPanel').hidden=!state.active;map?.configure(state.active&&state.map,state.metric,context.payload.code);
      if(!state.active)return;
      const p=findProfile(context.payload,context.group),used=new Set(comparisonCodes(context.payload.code,effectiveExtras(),items));
      const top=p.top.filter(r=>Object.hasOwn(dict,r.code)).map(r=>r.code),topSet=new Set(top),other=Object.keys(baseDict).filter(k=>!topSet.has(k)).sort();
      const opt=k=>'<option value="'+esc(k)+'">'+esc(reportAPI.causeLabel(k,dict))+'</option>';
      el('cmpCause').innerHTML='<option value="total">'+esc(m('total'))+'</option>'+ (top.length?'<optgroup label="'+esc(m('top'))+'">'+top.map(opt).join('')+'</optgroup>':'')+'<optgroup label="'+esc(m('other'))+'">'+other.map(opt).join('')+'</optgroup>';
      el('cmpCause').value=state.cause;if(groupSelector)groupSelector.sync(state.cause,m('total'));else cidSearch?.sync();
      el('cmpAdd').innerHTML='<option value="">'+esc(m('choose'))+'</option>'+items.filter(x=>!used.has(x.code)).map(x=>'<option value="'+x.code+'">'+esc(x.name+(x.abbr?' ('+x.abbr+')':''))+'</option>').join('');
      el('cmpAdd').value='';el('cmpAdd').disabled=used.size===items.length;
      el('cmpAll').disabled=items.filter(x=>x.kind==='uf').every(x=>used.has(x.code));
      const extra=state.extras.filter(c=>!defaults(context.payload.code).includes(c));
      el('cmpClear').disabled=state.extras.length===0;
      el('cmpChips').innerHTML=extra.length?extra.map(c=>'<button type="button" data-cmp-remove="'+esc(c)+'" aria-label="'+esc(m('remove')+' '+byCode[c].name)+'">'+esc(byCode[c].name)+' ×</button>').join(''):'<span class="muted">'+esc(m('noExtra'))+'</span>';
    }
    function refresh(){
      cancel();clearResult();controls();
      if(!state.active||!context){pending=Promise.resolve([]);return pending;}
      const {payload,group}=context,cause=state.cause,current=++sequence;
      const abort=new AbortController();controller=abort;
      const codes=comparisonCodes(payload.code,effectiveExtras(),items);
      status(m('loading'));
      pending=(async()=>{
        const packets=await parallel(codes,5,async code=>{
          if(abort.signal.aborted)return {code,error:true};
          try{
            let data=code===payload.code?payload:cache.get(code);
            if(!data||group==='60+'&&!data.territory.older60plus)data=await getLoader().load(payload.year,code,{signal:abort.signal,include60plus:group==='60+'});
            if(abort.signal.aborted)return {code,error:true};
            const p=assertComparable(payload,data,group,code);cache.set(code,data);
            return {code,p,analysis:data,supplement:group==='60+'?data.supplement:undefined};
          }catch{return {code,error:true};}
        });
        if(current!==sequence||abort.signal.aborted)return [];
        let limits=null;
        if(packets.some(x=>x.p&&needsLimits(x.p,cause))){
          try{limits=await loadLimits(group);}catch{/* affected rows explicitly unavailable */}
        }
        if(current!==sequence||abort.signal.aborted)return [];
        const raw=packets.map(x=>{
          const meta={code:x.code,name:byCode[x.code].name,role:role(x.code,payload.code)};
          if(x.error)return {...meta,status:'unavailable'};
          try{return {...meta,status:'verified',...measure(x.p,cause,limits),analysis:x.analysis,...(x.supplement?{supplement:x.supplement}:{})};}catch{return {...meta,status:'unavailable'};}
        });
        rows=relativeToBrazil(raw);
        const failed=rows.filter(x=>x.status!=='verified').length;
        status(failed===rows.length?m('fail'):failed?m('partial',{n:failed}):m('ready'),failed>0);
        el('cmpResult').innerHTML=tableHTML(payload,group,cause,dict,rows,lang);el('cmpResult').hidden=false;
        el('comparisonHost').className='section cmp-section'+(failed<rows.length?' cmp-ready':'');
        el('cmpExport').disabled=failed===rows.length;el('cmpRetry').hidden=failed===0;
        showMap();
        return rows;
      })().catch(()=>{
        if(current===sequence){clearResult();status(m('fail'),true);el('cmpRetry').hidden=false;}return [];
      });
      return pending;
    }
    function changed(){onChange?.();return refresh();}
    function show(payload,group){
      const key=[payload.year,payload.analysisEdition,payload.analysisSex].join('/');if(cacheYear!==key){cache.clear();cacheYear=key;}
      context={payload,group};cache.set(payload.code,payload);
      el('comparisonHost').hidden=false;return refresh();
    }
    function clear(){cancel();map?.configure(false,state.metric,null);clearResult();context=null;el('comparisonHost').hidden=true;}
    function reset(){clear();groupSelector?.reset();cidSearch?.reset(true);state={active:false,extras:[],cause:'total',map:false,metric:'rate'};cache.clear();cacheYear=null;}
    function restore(url){state=readParams(url.searchParams,items,dict);}
    function updateGroup(group){if(context){context={...context,group};return refresh();}}
    function download(){
      if(!context||!rows.some(r=>r.status==='verified'))return;
      const {payload,group}=context,output=exportCSV(payload,group,state.cause,dict,rows,lang);
      const url=w.URL.createObjectURL(new w.Blob([output],{type:'text/csv;charset=utf-8'})),a=d.createElement('a');
      a.href=url;a.download='mortalidade_comparacao_'+payload.year+'_uf'+payload.code+'_'+group+'_'+state.cause+'_'+lang+'.csv';
      d.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);
    }
    el('cmpToggle').addEventListener('click',()=>{state.active=!state.active;if(!state.active)state.map=false;return changed();});
    el('cmpCause').addEventListener('change',()=>{const c=el('cmpCause').value;state.cause=Object.hasOwn(dict,c)?c:'total';return changed();});
    el('cmpAdd').addEventListener('change',()=>{const c=el('cmpAdd').value;if(Object.hasOwn(byCode,c)&&context&&!comparisonCodes(context.payload.code,effectiveExtras(),items).includes(c)){state.extras.push(c);return changed();}});
    el('cmpAll').addEventListener('click',()=>{if(context){state.extras=[...new Set([...state.extras,...items.filter(x=>x.kind==='uf').map(x=>x.code)])];return changed();}});
    el('cmpClear').addEventListener('click',()=>{state.extras=[];return changed();});
    el('cmpChips').addEventListener('click',e=>{const b=e.target.closest('[data-cmp-remove]');if(b){state.extras=state.extras.filter(c=>c!==b.dataset.cmpRemove);return changed();}});
    el('cmpRetry').addEventListener('click',refresh);el('cmpExport').addEventListener('click',download);
    return {show,clear,reset,restore,updateGroup,appendParams:(params,enabled)=>writeParams(params,state,enabled),ready:()=>pending,rows:()=>rows,map,loadLimits};
  }
  return {mount,defaults,comparisonCodes,readParams,writeParams,assertComparable,sameSupplement,measure,needsLimits,relativeToBrazil,createLimitsLoader,tableHTML,exportCSV,columns,LOOKUP_SHA,MANIFEST_SHA,L};
});
