/* On-demand choropleth over the verified geographic comparison rows. No external map service. */
(function(root,factory){
  const browser=typeof module!=='object'||!module.exports;
  const base=browser&&root.document?.currentScript?new URL('dados/territorial/map_v1/',root.document.currentScript.src).href:null;
  const api=factory(browser?root.MortalidadeReport:require('./territorial_report.js'),base);
  if(browser)root.MortalidadeMap=api;else module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(reportAPI,defaultBase){
  'use strict';
  const SHA='dc045f5b9aa1e644f9500a18fe80ba15dad3a05600794c6b9ccc99061fb68a58';
  const SOURCE_SHA='be61a1e11bf86b265098b5a0b02eb836237421ad73354b1f0892fb6be4598866';
  const SOURCE='https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2024/Brasil/BR_UF_2024.zip';
  const CODES='11 12 13 14 15 16 17 21 22 23 24 25 26 27 28 29 31 32 33 35 41 42 43 50 51 52 53'.split(' ');
  const COLORS=['#d9efeb','#a9d8d2','#64b1ac','#2c8286','#15515f'];
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const L={
    pt:{open:'Mapa por UF',close:'Ocultar mapa',heading:'Mapa de mortalidade por UF',metric:'Indicador do mapa',rate:'Taxa observada',count:'Óbitos registrados',all:'O mapa inclui as 27 UFs e utiliza a causa selecionada na comparação.',select:'Abrir perfil da UF',choose:'Selecione uma UF',loading:'Carregando a malha e os indicadores verificados…',ready:'Mapa disponível',fail:'Não foi possível verificar a malha cartográfica. A tabela de comparação permanece disponível.',retry:'Tentar carregar a malha novamente',unverified:'Dado não verificado',noden:'Sem denominador',zero:'Zero registrado',noPositive:'Nenhum valor positivo verificado neste recorte.',noRate:'Este grupo não tem denominador específico. Selecione óbitos registrados para visualizar as contagens.',legend:'Classes do indicador',selected:'UF selecionada',detail:'Passe o cursor ou use Tab para consultar os valores; selecione uma UF para abrir seu relatório.',scale:'Cinco intervalos de mesma amplitude entre zero e o máximo positivo das UFs verificadas. A legenda é recalculada para cada recorte: cores de mapas diferentes não representam necessariamente os mesmos valores. Limites exibidos arredondados.',countNote:'Contagens absolutas dependem do tamanho da população; para comparação de mortalidade use taxas quando disponíveis.',notes:'Taxas brutas, não padronizadas. IC95% e denominadores na tabela; sem imputações. Zero registrado não significa ausência de risco. Fonte cartográfica: IBGE, Malha Municipal Digital 2024 (UFs), simplificada para visualização; mesmos limites em todos os anos. DF com marcador ampliado para seleção. Não usar para análise espacial de precisão.',source:'Malha IBGE 2024',status:'Situação',deaths:'Óbitos',den:'Denominador',ci:'IC95%',small:'Contagem positiva inferior a 20',nd:'n/d'},
    en:{open:'Map by state',close:'Hide map',heading:'Mortality map by federative unit',metric:'Map indicator',rate:'Observed rate',count:'Recorded deaths',all:'The map includes all 27 federative units and uses the cause selected in the comparison.',select:'Open federative unit profile',choose:'Select a federative unit',loading:'Loading boundaries and verified indicators…',ready:'Map available',fail:'The geographic boundaries could not be verified. The comparison table remains available.',retry:'Retry boundary loading',unverified:'Data not verified',noden:'No denominator',zero:'Recorded zero',noPositive:'No verified positive value in this selection.',noRate:'This group has no specific denominator. Select recorded deaths to view counts.',legend:'Indicator classes',selected:'Selected federative unit',detail:'Hover or use Tab to consult values; select a federative unit to open its report.',scale:'Five equal-width intervals between zero and the maximum positive value of the verified federative units. The legend is recalculated for each selection: colors in different maps do not necessarily represent the same values. Displayed limits are rounded.',countNote:'Absolute counts depend on population size; use rates when available to compare mortality.',notes:'Crude, non-standardized rates. 95% CIs and denominators are in the table; no imputation. A recorded zero does not imply absence of risk. Cartographic source: IBGE, 2024 Digital Municipal Mesh (federative units), simplified for display; identical boundaries across years. DF has an enlarged selection marker. Not for precision spatial analysis.',source:'IBGE 2024 boundaries',status:'Status',deaths:'Deaths',den:'Denominator',ci:'95% CI',small:'Positive count below 20',nd:'n/a'},
    es:{open:'Mapa por UF',close:'Ocultar mapa',heading:'Mapa de mortalidad por UF',metric:'Indicador del mapa',rate:'Tasa observada',count:'Defunciones registradas',all:'El mapa incluye las 27 UFs y utiliza la causa seleccionada en la comparación.',select:'Abrir perfil de la UF',choose:'Seleccione una UF',loading:'Cargando límites e indicadores verificados…',ready:'Mapa disponible',fail:'No se pudieron verificar los límites cartográficos. La tabla de comparación sigue disponible.',retry:'Volver a cargar los límites',unverified:'Dato no verificado',noden:'Sin denominador',zero:'Cero registrado',noPositive:'Ningún valor positivo verificado en esta selección.',noRate:'Este grupo no tiene denominador específico. Seleccione defunciones registradas para visualizar los recuentos.',legend:'Clases del indicador',selected:'UF seleccionada',detail:'Pase el cursor o use Tab para consultar los valores; seleccione una UF para abrir su informe.',scale:'Cinco intervalos de igual amplitud entre cero y el máximo positivo de las UFs verificadas. La leyenda se recalcula para cada selección: los colores de distintos mapas no necesariamente representan los mismos valores. Límites mostrados redondeados.',countNote:'Los recuentos absolutos dependen del tamaño de la población; use tasas cuando estén disponibles para comparar mortalidad.',notes:'Tasas brutas, no estandarizadas. IC95% y denominadores en la tabla; sin imputaciones. Un cero registrado no implica ausencia de riesgo. Fuente cartográfica: IBGE, Malla Municipal Digital 2024 (UFs), simplificada para visualización; mismos límites en todos los años. DF con marcador ampliado para selección. No usar para análisis espacial de precisión.',source:'Malla IBGE 2024',status:'Situación',deaths:'Defunciones',den:'Denominador',ci:'IC95%',small:'Recuento positivo inferior a 20',nd:'n/d'}
  };
  const locale=lang=>L[lang]||L.pt;
  function validate(g){
    if(g?.schema_version!==1||g.source_sha256!==SOURCE_SHA||g.source_url!==SOURCE||g.boundary_year!==2024||g.projection_epsg!==5880||g.simplification_m!==5000||g.mapshaper_version!=='0.8.23'||
       !Array.isArray(g.view_box)||g.view_box.join(',')!=='0,0,780,717'||!Array.isArray(g.features)||g.features.length!==27||
       new Set(g.features.map(f=>f.code)).size!==27)throw new Error('Invalid boundary dataset identity');
    for(const f of g.features){
      if(!CODES.includes(f.code)||typeof f.path!=='string'||!/^M[0-9.,LZM]+Z$/.test(f.path)||!Array.isArray(f.label)||f.label.length!==2||
         !f.label.every((x,i)=>Number.isFinite(x)&&x>=0&&x<=g.view_box[i+2]))throw new Error('Invalid boundary feature');
    }
    return g;
  }
  function createLoader({baseUrl=defaultBase,fetchImpl=globalThis.fetch,cryptoImpl=globalThis.crypto}={}){
    let pending=null;
    return function load(){
      if(!pending)pending=(async()=>{
        if(!baseUrl||!cryptoImpl?.subtle||typeof fetchImpl!=='function')throw new Error('Boundary verification unavailable');
        const res=await fetchImpl(new URL('uf_paths.json',baseUrl).href);
        if(!res.ok)throw new Error('Boundary request failed');
        const bytes=await res.arrayBuffer();
        const digest=Array.from(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        if(digest!==SHA)throw new Error('Boundary SHA-256 mismatch');
        return validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
      })().catch(e=>{pending=null;throw e;});
      return pending;
    };
  }
  function value(row,metric){
    if(row?.status!=='verified')return {kind:'unverified',number:null};
    const number=metric==='count'?row.count:row.rate;
    if(number===null&&metric==='rate')return {kind:'noden',number:null};
    if(!Number.isFinite(number)||number<0)return {kind:'unverified',number:null};
    return {kind:number===0?'zero':'positive',number};
  }
  function scale(rows,metric){
    const byCode=new Map(rows.filter(r=>CODES.includes(r.code)).map(r=>[r.code,value(r,metric)]));
    const max=Math.max(0,...[...byCode.values()].filter(x=>x.kind==='positive').map(x=>x.number));
    const bounds=max>0?COLORS.map((_,i)=>i===COLORS.length-1?max:max*(i+1)/COLORS.length):[];
    return {max,bounds,code(code){
      const v=byCode.get(code)||{kind:'unverified',number:null};
      const index=v.kind==='positive'?bounds.findIndex(b=>v.number<=b):-1;
      return {...v,index:index<0?-1:index,fill:v.kind==='unverified'?'url(#mapUnavailable)':v.kind==='noden'?'url(#mapNoDen)':v.kind==='zero'?'#fff':COLORS[index]};
    }};
  }
  function num(n,lang){
    if(n==null)return locale(lang).nd;
    return new Intl.NumberFormat({pt:'pt-BR',en:'en-US',es:'es-ES'}[lang]||'pt-BR',{maximumSignificantDigits:5}).format(n);
  }
  function description(row,territory,metric,lang){
    const m=locale(lang),i=reportAPI.locale(lang),v=value(row,metric);
    if(v.kind==='unverified')return territory.name+' · '+m.unverified;
    const rate=row.rate==null?m.noden:num(row.rate,lang)+' '+i.unit(row.unit);
    return territory.name+' · '+m.rate+': '+rate+' · '+m.deaths+': '+i.fmt(row.count)+' · '+m.den+': '+i.fmt(row.denominator)+
      (row.ci95?' · '+m.ci+': '+row.ci95.map(x=>num(x,lang)).join(' – '):'')+
      (v.kind==='zero'?' · '+m.zero:'')+(row.count>0&&row.count<20?' · '+m.small:'');
  }
  const labelOffset={'24':[12,-5],'25':[16,3],'27':[18,-5],'28':[27,8],'53':[22,-16]};
  function render(geometry,rows,{payload,group,causeLabel,metric='rate',catalogue,lang='pt'}){
    const m=locale(lang),i=reportAPI.locale(lang),items=new Map(catalogue.filter(x=>x.kind==='uf').map(x=>[x.code,x]));
    const sourceRows=new Map(rows.filter(r=>CODES.includes(r.code)).map(r=>[r.code,r]));
    const s=scale(rows,metric),selected=geometry.features.find(f=>f.code===payload.code),profile=reportAPI.profiles(payload).find(p=>p.id===group);
    const unit=metric==='count'?m.count:i.unit(profile.unit),dataStatus=i.status(payload);
    const title=[payload.year,i.title(group),causeLabel,unit,dataStatus,...(group==='60+'?[payload.supplement.version]:[])].join(' · ')+reportAPI.analysisLabel(payload,lang);
    const svg='<svg class="uf-map-svg" xmlns="http://www.w3.org/2000/svg" viewBox="'+geometry.view_box.join(' ')+'" role="group" aria-label="'+escape(m.heading+' — '+title)+'">'+
      '<defs><pattern id="mapUnavailable" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#c8cdd1"/><path d="M0 0L8 8M8 0L0 8" stroke="#848d95" stroke-width="1.2"/></pattern><pattern id="mapNoDen" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f9eed7"/><path d="M0 7L7 0" stroke="#a28045" stroke-width="1.5"/></pattern></defs>'+
      geometry.features.map(f=>{
        const row=sourceRows.get(f.code),t=items.get(f.code),desc=description(row,t,metric,lang);
        return '<path d="'+f.path+'" class="uf-map-shape" fill="'+s.code(f.code).fill+'" fill-rule="evenodd" role="button" tabindex="0" data-map-uf="'+f.code+'" data-map-description="'+escape(desc)+'" aria-label="'+escape(desc)+'" aria-pressed="'+String(payload.code===f.code)+'"><title>'+escape(desc)+'</title></path>';
      }).join('')+
      (selected?'<path d="'+selected.path+'" class="uf-map-outline" fill="none" aria-hidden="true"/>':'')+
      geometry.features.map(f=>{
        const [x,y]=f.label,[dx,dy]=labelOffset[f.code]||[0,0],selectedAttr=f.code===payload.code?' uf-map-active':'';
        // The tiny DF polygon remains the actual geometry; marker is a selection aid.
        const df=f.code==='53'?'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+s.code(f.code).fill+'" class="uf-map-df'+selectedAttr+'" data-map-uf="53" data-map-description="'+escape(description(sourceRows.get(f.code),items.get(f.code),metric,lang))+'"><title>'+escape(description(sourceRows.get(f.code),items.get(f.code),metric,lang))+'</title></circle>':'';
        const line=dx||dy?'<line x1="'+x+'" y1="'+y+'" x2="'+(x+dx)+'" y2="'+(y+dy)+'" class="uf-map-leader"/>':'';
        return df+'<g aria-hidden="true" class="uf-map-label">'+line+'<text x="'+(x+dx)+'" y="'+(y+dy)+'">'+escape(items.get(f.code).abbr)+'</text></g>';
      }).join('')+'</svg>';
    const swatch=(css,name)=>'<div class="uf-map-key"><span class="uf-map-swatch '+css+'"></span><span>'+escape(name)+'</span></div>';
    const legend=s.bounds.map((b,j)=>'<div class="uf-map-key"><span class="uf-map-swatch" style="background:'+COLORS[j]+'"></span><span>'+escape('> '+num(j?s.bounds[j-1]:0,lang)+' – ≤ '+num(b,lang))+'</span></div>').join('');
    const noDen=metric==='rate'&&profile.denominator===null;
    return '<div class="uf-map-print"><h3>'+escape(m.heading)+'</h3><p class="muted uf-map-context">'+escape(title)+'</p>'+
      (noDen?'<p class="tr-warning">'+escape(m.noRate)+'</p>':'')+
      '<div class="uf-map-layout"><div class="uf-map-figure">'+svg+'</div><div class="uf-map-legend"><h4>'+escape(m.legend)+'</h4>'+
      swatch('uf-map-zero',m.zero)+legend+(!s.bounds.length?'<p class="tr-small">'+escape(m.noPositive)+'</p>':'')+
      (metric==='rate'?swatch('uf-map-noden',m.noden):'')+swatch('uf-map-unverified',m.unverified)+
      (selected?swatch('uf-map-selected',m.selected):'')+'</div></div>'+
      '<p class="tr-small">'+escape(m.scale)+(metric==='count'?' '+escape(m.countNote):'')+'</p><p class="tr-small">'+escape(m.notes)+' <a href="'+SOURCE+'">'+escape(m.source)+'</a>.</p></div>';
  }
  function mount({window:w,document:d,catalogue,onToggle,onMetric,onSelect,loadGeometry=createLoader()}){
    const el=id=>d.getElementById(id),lang=reportAPI.locale((d.documentElement.lang||'pt').split('-')[0]).lang,m=locale(lang);
    const items=catalogue(lang).filter(x=>x.kind==='uf');
    let sequence=0,active=false,last=null,pending=Promise.resolve(null),geometry=null;
    const setStatus=(text,error=false)=>{el('mapStatus').textContent=text;el('mapStatus').setAttribute('role',error?'alert':'status');};
    el('mapSelect').innerHTML='<option value="">'+escape(m.choose)+'</option>'+items.map(t=>'<option value="'+t.code+'">'+escape(t.name+' ('+t.abbr+')')+'</option>').join('');
    function clear(){
      sequence++;last=null;el('mapResult').innerHTML='';el('mapResult').hidden=true;el('mapRetry').hidden=true;el('mapDetail').textContent=m.detail;setStatus(active?m.loading:'');
    }
    function configure(enabled,metric,code){
      active=!!enabled;el('mapHost').hidden=!active;el('mapToggle').textContent=active?m.close:m.open;
      el('mapToggle').setAttribute('aria-expanded',String(active));el('mapMetric').value=metric;
      el('mapSelect').value=CODES.includes(code)?code:'';
      if(!active)clear();
    }
    function show(context){
      last=context;const current=++sequence;el('mapResult').hidden=true;el('mapRetry').hidden=true;setStatus(m.loading);
      if(!active){pending=Promise.resolve(null);return pending;}
      pending=(async()=>{
        try{
          geometry=geometry||await loadGeometry();
          if(current!==sequence||!active)return null;
          el('mapResult').innerHTML=render(geometry,context.rows,{...context,catalogue:items,lang});
          el('mapResult').hidden=false;setStatus(m.ready);el('mapDetail').textContent=m.detail;return geometry;
        }catch{
          if(current===sequence&&active){setStatus(m.fail,true);el('mapRetry').hidden=false;}
          return null;
        }
      })();return pending;
    }
    const target=e=>e.target.closest?.('[data-map-uf]');
    function select(code){if(CODES.includes(code))return onSelect?.(code);}
    el('mapToggle').addEventListener('click',onToggle);
    el('mapMetric').addEventListener('change',()=>onMetric(el('mapMetric').value==='count'?'count':'rate'));
    el('mapSelect').addEventListener('change',()=>select(el('mapSelect').value));
    el('mapResult').addEventListener('click',e=>{const t=target(e);if(t)return select(t.dataset.mapUf);});
    el('mapResult').addEventListener('keydown',e=>{const t=target(e);if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return select(t.dataset.mapUf);}});
    for(const event of ['pointerover','focusin'])el('mapResult').addEventListener(event,e=>{const t=target(e);if(t)el('mapDetail').textContent=t.dataset.mapDescription;});
    el('mapRetry').addEventListener('click',()=>last&&show(last));
    return {clear,configure,show,ready:()=>pending};
  }
  return {mount,render,scale,value,description,validate,createLoader,CODES,COLORS,SHA,SOURCE_SHA,L};
});
