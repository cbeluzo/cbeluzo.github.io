/* Reports consume verified territorial-v1 data, never the legacy national rates. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MortalidadeReport=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nf=new Intl.NumberFormat('pt-BR'),df=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fmt=x=>x==null?'n/d':nf.format(x),dec=x=>x==null?'n/d':df.format(x);
  const range=(x,f=dec)=>x==null?'n/d':f(x[0])+' – '+f(x[1]);
  const status=p=>p.data_status==='preliminary'?'Dados preliminares':'Edição publicada';
  const CID_MIRROR_SHA='173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9';
  const units={per_1000_population:'por mil habitantes',per_1000_live_births:'por mil nascidos vivos'};
  const names={all:'Todas as idades', '90+':'90 anos ou mais (agregado)', '100':'100 anos ou mais',
    infantil:'Mortalidade infantil (menores de 1 ano)',neonatal:'Mortalidade neonatal (0–27 dias)',
    precoce:'Neonatal precoce (0–6 dias)',tardia:'Neonatal tardia (7–27 dias)',pos:'Pós-neonatal (28 dias a menos de 1 ano)'};
  const title=id=>names[id]||id+' a '+(Number(id)+4)+' anos';
  const profiles=p=>[p.territory.overall,...p.territory.profiles,p.territory.older90plus];
  const role=id=>id==='all'?'overall':id==='90+'?'supplementary':'main';
  const small=n=>n===0?'zero':n<20?'low_count':'none';
  function labels(territorialNames){
    return Object.assign(Object.create(null),territorialNames||{},{SEM:'Causa básica ausente (residual)',INV:'Formato de causa inválido (residual)'});
  }
  const label=(code,dict)=>dict[code]||'Descrição não disponível nesta referência';
  const quality=p=>p.cause_quality;
  function table(p,dict){
    const unit=units[p.unit]||p.unit;
    return '<div class="table-wrap"><table class="data-table tr-ranking"><caption>Categoria CID-10 · taxa '+esc(unit)+' · IC95% condicional</caption><thead><tr><th>Pos.</th><th>CID-10</th><th>Categoria</th><th class="num">Óbitos</th><th class="num">%</th><th class="num">Taxa</th><th class="num">IC95%</th></tr></thead><tbody>'+
      (p.top.length?p.top.map((r,i)=>'<tr'+(r.kind!=='recorded_category'?' class="cmd"':'')+'><td>'+(i+1)+'</td><td><strong>'+esc(r.code)+'</strong></td><td>'+esc(label(r.code,dict))+'</td><td class="num">'+fmt(r.count)+(small(r.count)==='low_count'?' †':'')+'</td><td class="num">'+dec(r.share_percent)+'</td><td class="num">'+dec(r.rate)+'</td><td class="num">'+range(r.ci95)+'</td></tr>').join(''):'<tr><td colspan="7">Nenhuma categoria com contagem positiva registrada.</td></tr>')+'</tbody></table></div>';
  }
  const card=(name,value,detail)=>'<div class="stat"><div class="label">'+esc(name)+'</div><div class="value">'+esc(value)+'</div><div class="detail">'+esc(detail)+'</div></div>';
  function profileHTML(payload,p,dict,geo){
    const t=payload.territory,q=quality(p),s=p.sensitivity,lead=p.top[0],unit=units[p.unit]||p.unit;
    const sum=p.top.reduce((acc,r)=>acc+r.count,0);
    const age90=p.denominator_unavailable_reason==='IBGE_90PLUS_ONLY';
    const warnings=[p.total<20?'† '+(p.total===0?'Contagem zero; o limite superior do IC, quando disponível, é positivo.':'Menos de 20 óbitos no perfil; taxa instável.'):'',
      age90?'Sem denominador específico do IBGE para esta faixa. Agregado 90+: '+fmt(t.older90plus.total)+' óbitos / '+fmt(t.older90plus.denominator)+' habitantes; taxa '+dec(t.older90plus.rate)+' (IC95% '+range(t.older90plus.ci95)+') por mil habitantes.':p.denominator==null?'Denominador indisponível; não foi imputado.':'',
      p.id==='0'?'O denominador deste perfil é a população residente de 0–4 anos. Razão legada: '+dec(p.legacy_0_4_ratio_per_1000_births)+' por mil nascidos vivos; não é probabilidade de morrer antes dos cinco anos.':'',
      ['infantil','neonatal','precoce','tardia','pos'].includes(p.id)?'Perfil infantil sobreposto às faixas etárias; não somar esses perfis ao total.':''].filter(Boolean);
    const alt=s.date_based_age_total==null?'':' Idade por datas válidas: '+fmt(s.date_based_age_total)+' óbitos; taxa '+dec(s.date_based_age_rate)+'; idades ignoradas recuperáveis neste perfil: '+fmt(s.date_recoverable_unknown_age)+'.';
    const leadAnalysis=lead?'A categoria líder é '+lead.code+' ('+label(lead.code,dict)+'), com '+fmt(lead.count)+' óbitos ('+dec(lead.share_percent)+'%). As '+p.top.length+' categorias exibidas concentram '+dec(p.total?100*sum/p.total:null)+'% do perfil.':'Não há categoria com contagem positiva.';
    const leadSensitivity=lead?' Categoria líder: participação extrema por idade ignorada '+range(lead.age_uncertainty_share_bounds)+'%; taxa extrema '+range(lead.age_uncertainty_rate_bounds)+'.'+(lead.unclear_cause_proportional_scenario?' Cenário proporcional de redistribuição: '+dec(lead.unclear_cause_proportional_scenario.share_percent)+'% e taxa '+dec(lead.unclear_cause_proportional_scenario.rate)+'; extremos por causa incerta '+range(lead.unclear_cause_rate_bounds)+'.':' Cenário proporcional não aplicável à categoria líder.'):'';
    return '<article class="tr-profile" lang="pt-BR"><header class="tr-profile-head"><div class="muted">'+esc(geo)+' · '+payload.year+' · '+esc(status(payload))+' · Base territorial v1</div><h3>'+esc(title(p.id))+'</h3></header>'+
      '<div class="profile-stats">'+card('Óbitos',fmt(p.total),fmt(p.sex.male)+' masc. · '+fmt(p.sex.female)+' fem. · '+fmt(p.sex.unknown)+' ignorado')+card('Taxa observada',dec(p.rate),unit+' · denominador: '+fmt(p.denominator))+card('IC95% Poisson',range(p.ci95),'Garwood · exposição fixa')+'</div>'+
      (warnings.length?'<p class="tr-warning">'+esc(warnings.join(' '))+'</p>':'')+table(p,dict)+
      '<p class="tr-small">† Contagem positiva inferior a 20; alerta exploratório de instabilidade, não supressão. n/d: indisponível ou não aplicável. SEM/INV são residuais, não diagnósticos.</p>'+
      '<h4>Análise descritiva</h4><p>'+esc(leadAnalysis)+' Não representa prevalência, risco individual ou inferência causal.</p>'+((payload.year>=2020&&payload.year<=2022&&p.top.some(r=>r.code==='B34'))?'<p class="tr-small">B34 não é uma contagem exclusiva de COVID-19: consulte as orientações de codificação do Ministério da Saúde.</p>':'')+''+
      '<h4>Qualidade e sensibilidade</h4><p>'+fmt(q.ill_defined)+' causas R00–R99; '+fmt(q.cause_missing)+' ausentes; '+fmt(q.cause_invalid_format)+' inválidas; conjunto Q = '+fmt(q.unclear_cause)+' ('+dec(q.unclear_cause_share)+'%). Datas de nascimento inválidas/ausentes: '+fmt(p.record_quality.invalid_or_missing_birthdate||0)+'; divergências de faixa por datas: '+fmt(p.record_quality.group_diff||0)+'.</p>'+
      '<p>Alocação extrema de '+fmt(s.possible_unassigned_age_or_infant_subperiod)+' registros sem idade/subperíodo: '+range(s.count_bounds,fmt)+' óbitos; taxa '+range(s.rate_bounds)+'.'+esc(alt+leadSensitivity)+'</p>'+
      '<p class="tr-small">Cenários independentes, não imputações nem IC; IC95% não corrige sub-registro, classificação ou incerteza do denominador. Fontes: SIM e SINASC '+payload.year+'; IBGE Projeções 2024 (1º de julho); CID-10; Garwood (1936). Ver metodologia e SHA-256 no relatório.</p></article>';
  }
  function methodsHTML(payload){
    const t=payload.territory,a=t.audit,q=a.sim;
    return '<section class="panel tr-methods" lang="pt-BR"><h3>Metodologia, auditoria e fontes</h3><p>Estudo descritivo de registros administrativos. SIM: óbitos não fetais, ano de ocorrência e UF brasileira de residência. SINASC: nascidos vivos por residência materna. Regiões e Brasil: soma de contagens e exposições estaduais antes de calcular taxas; não média de taxas estaduais. Classificação pela idade declarada (IDADE) e causa básica CAUSABAS, categoria de três caracteres. Empates no ranking ordenados pelo código.</p>'+
      '<p><strong>Denominadores:</strong> por mil nascidos vivos do mesmo ano para os cinco componentes infantis; por mil habitantes da faixa/território no mesmo ano para mortalidade geral e faixas de 0–4 a 85–89, e 90+ agregado. Projeções IBGE revisão 2024, referência '+esc(payload.population_reference_date)+'. Sem denominador para 90–94, 95–99 e 100+. Os componentes infantis são razões de eventos, não probabilidades de coorte. A versão legada 2.5 é independente.</p>'+
      '<p><strong>Incerteza:</strong> taxa = 1.000 × D/E. IC95% exato de Garwood sob Poisson, LI = 0,5 × χ²(0,025; 2D) × 1.000/E (zero se D=0), LS = 0,5 × χ²(0,975; 2D+2) × 1.000/E. Não é margem de erro amostral; exposição fixa, sem correção de sub-registro, erros de classificação ou incerteza da projeção. Alerta exploratório para 0 &lt; D &lt; 20.</p>'+
      '<p><strong>Dados faltantes:</strong> idade ignorada mantida no total; subperíodo infantil ignorado mantido no infantil. Cenários de idade: [D, D+U], com U registros passíveis de alocação; participação específica entre 100n/(D+U−u) e 100(n+u)/(D+u), onde u corresponde à causa. Causa incerta Q = R00–R99 + SEM + INV. Para categorias fora de Q, redistribuição proporcional n × D/(D−Q), se D &gt; Q; extremos [n,n+Q]. Cenários separados, não imputações. Idade alternativa por datas válidas para faixas quinquenais e 90+. Nenhuma correção arbitrária de cobertura; R00–R99 não constitui lista completa de garbage codes.</p>'+
      '<p><strong>Auditoria territorial:</strong> '+fmt(t.deaths)+' óbitos; '+fmt(t.births)+' nascidos vivos; '+fmt(a.unknown_age)+' idades ignoradas; '+fmt(a.unknown_infant_subperiod)+' subperíodos infantis ignorados; '+fmt(q.invalid_or_missing_birthdate||0)+' datas de nascimento ausentes/inválidas; '+fmt(q.both_ages||0)+' idades confrontáveis, '+fmt(q.age_year_diff||0)+' divergências em anos completos e '+fmt(q.group_diff||0)+' divergências de faixa. '+esc(status(payload))+'. 2025 está sujeito à consolidação. Comparações brutas não controlam estrutura etária.</p>'+
      '<ol><li><a href="https://dadosabertos.saude.gov.br/dataset/sim">Ministério da Saúde — SIM, Mortalidade Geral '+payload.year+'</a>.</li><li><a href="https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc">Ministério da Saúde — SINASC '+payload.year+'</a>.</li><li><a href="https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx">IBGE — Projeções da População, revisão 2024, tabela 2.</a></li><li><a href="http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip">DATASUS — CID-10, versão 2008.</a> Descrições obtidas de duas cópias do arquivo CID-10-CATEGORIAS.CSV, com SHA-256 idêntico: <a href="https://github.com/cleytonferrari/CidDataSus/blob/b6eb7d0fe8be752307741d156d67eacf539a186c/CIDImport/Repositorio/Resources/CID-10-CATEGORIAS.CSV">cópia 1</a> e <a href="https://github.com/msrodrigues/cid10/blob/6685326bdcd946921de973c59da598dbb6aabb40/data-raw/CID-10-CATEGORIAS.CSV">cópia 2</a>. Não foi possível conferir o ZIP oficial nesta etapa. A97 (dengue) é da <a href="https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97">CID-10 OMS, edição 2019</a>. SEM/INV são rótulos operacionais.</li><li><a href="https://doi.org/10.1093/biomet/28.3-4.437">Garwood F. Fiducial limits for the Poisson distribution. Biometrika, 28, 437–442, 1936.</a></li><li><a href="https://svs.aids.gov.br/daent/cgiae/sistemas-informacao/sim/documentacao/dicionario-de-dados-SIM-tabela-DO.pdf">Ministério da Saúde — Dicionário do SIM, tabela DO.</a></li><li><a href="https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/anomalias-congenitas/saude-brasil-2022-analise-da-situacao-de-saude-e-uma-visao-integrada-sobre-os-fatores-de-risco-para-anomalias-congenitas">Ministério da Saúde — Saúde Brasil 2022, método direto da mortalidade infantil.</a></li><li><a href="https://doi.org/10.1590/S0034-8910.2014048005146">França et al. Causas mal definidas de óbito no Brasil. Rev Saúde Pública, 48, 671–681, 2014.</a> Contexto para redistribuição; o cenário deste relatório não reproduz o método baseado em investigação.</li><li><a href="https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/covid-19/publicacoes-tecnicas/recomendacoes/orientacoes-para-codificacao-das-causas-de-morte">Ministério da Saúde — Orientações de codificação no contexto da COVID-19.</a></li></ol>'+
      '<h4>SHA-256 das fontes</h4><div class="tr-hashes">'+Object.entries({...payload.source_hashes,cid10_categorias_espelho:CID_MIRROR_SHA}).map(([k,v])=>'<div><strong>'+esc(k.toUpperCase())+'</strong> <code>'+esc(v)+'</code></div>').join('')+'</div><p>Elaboração técnica própria, assistida por IA. Não é publicação oficial do Ministério da Saúde ou IBGE. Consulte a documentação de reprodução do repositório; necessária revisão científica humana antes da publicação.</p></section>';
  }
  // Semicolon-delimited, UTF-8 BOM, machine-readable decimal point. Total rows retain even zero-count profiles.
  const columns=['ano','territorio_codigo','territorio_nome','territorio_tipo','edicao','schema_version','grupo_id','grupo','grupo_tipo','linha_tipo','posicao','cid10','descricao','categoria_tipo','obitos','total_grupo','percentual','denominador','unidade_taxa','taxa_por_mil','ic95_li','ic95_ls','ic95_largura_relativa','alerta_contagem','flag_precisao','motivo_denominador_ausente','sexo_masculino','sexo_feminino','sexo_ignorado','causas_R','causas_ausentes','causas_invalidas','causas_incertas','causas_incertas_pct','registros_idade_subperiodo_incerto','sens_idade_obitos_li','sens_idade_obitos_ls','sens_idade_taxa_li','sens_idade_taxa_ls','sens_idade_pct_li','sens_idade_pct_ls','cenario_proporcional_obitos','cenario_proporcional_taxa','cenario_proporcional_pct','sens_causa_taxa_li','sens_causa_taxa_ls','idade_por_datas_obitos','idade_por_datas_taxa','idade_ignorada_recuperavel','legado_0_4_por_mil_nv','idade_ignorada_territorio','subperiodo_ignorado_territorio','data_referencia_populacao','sha256_sim','sha256_sinasc','sha256_ibge','sha256_cid10_categorias_espelho','fonte_descricao_cid10'];
  function exportCSV(payload,selected,dict){
    const t=payload.territory,rows=[columns],pair=x=>x??[null,null];
    for(const p of selected){
      const q=quality(p),s=p.sensitivity;
      for(const [i,r] of [null,...p.top].entries()){
        const a=r||p,sc=r?.unclear_cause_proportional_scenario;
        rows.push([payload.year,payload.code,t.metadata.name,t.metadata.kind,payload.data_status,payload.schema_version,p.id,title(p.id),role(p.id),r?'ranking':'total',r?i:null,r?.code,r?label(r.code,dict):null,r?.kind,r?r.count:p.total,p.total,r?r.share_percent:(p.total?100:null),p.denominator,p.unit,a.rate,...pair(a.ci95),a.relative_ci_width,small(r?r.count:p.total),a.precision_flag,p.denominator_unavailable_reason,p.sex.male,p.sex.female,p.sex.unknown,q.ill_defined,q.cause_missing,q.cause_invalid_format,q.unclear_cause,q.unclear_cause_share,s.possible_unassigned_age_or_infant_subperiod,...pair(r?null:s.count_bounds),...pair(r?r.age_uncertainty_rate_bounds:s.rate_bounds),...pair(r?.age_uncertainty_share_bounds),sc?.count,sc?.rate,sc?.share_percent,...pair(r?.unclear_cause_rate_bounds),s.date_based_age_total,s.date_based_age_rate,s.date_recoverable_unknown_age,p.legacy_0_4_ratio_per_1000_births,t.audit.unknown_age,t.audit.unknown_infant_subperiod,payload.population_reference_date,payload.source_hashes.sim,payload.source_hashes.sinasc,payload.source_hashes.ibge,CID_MIRROR_SHA,r?(r.code==='A97'?'WHO_ICD10_2019':r.code==='SEM'||r.code==='INV'?'operational_residual':dict[r.code]?'DATASUS_category_csv_mirror':'unavailable'):null]);
      }
    }
    return '\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  }
  function filename(p,id,ext='csv'){return 'mortalidade_territorial_'+p.year+'_uf'+p.code+'_'+id+'.'+ext;}
  function mount({window:w,document:d,onProfile,initialGroup}){
    const el=id=>d.getElementById(id),dict=labels(w.MortalidadeCidPT);let payload=null,group=initialGroup||'0',geo='';
    function clear(){payload=null;el('territorialReport').hidden=true;el('territorialProfile').innerHTML='';el('territorialPrint').innerHTML='';el('territorialMethods').innerHTML='';el('territorialOverview').innerHTML='';}
    function select(id,write=true){
      if(!payload)return;
      const list=profiles(payload),p=list.find(x=>x.id===id)||list.find(x=>x.id==='0');group=p.id;
      el('territorialProfileSelect').value=group;el('territorialProfile').innerHTML=profileHTML(payload,p,dict,geo);
      const i=list.indexOf(p);el('territorialPrev').disabled=i===0;el('territorialNext').disabled=i===list.length-1;
      if(write)onProfile(group);
    }
    function show(p,g,id=group){
      payload=p;geo=g;
      el('territorialProfileSelect').innerHTML=profiles(p).map(x=>'<option value="'+esc(x.id)+'">'+esc(title(x.id))+'</option>').join('');
      el('territorialMethods').innerHTML=methodsHTML(p);
      el('territorialOverview').innerHTML='<div class="tr-age-grid">'+profiles(p).map(x=>'<button type="button" data-territorial-profile="'+esc(x.id)+'"><strong>'+esc(title(x.id))+'</strong><span>'+fmt(x.total)+' óbitos</span></button>').join('')+'</div>';
      el('territorialReport').hidden=false;
      select(id,false);
    }
    function download(ids,name){
      if(!payload)return;
      const out=exportCSV(payload,ids,dict);
      const url=w.URL.createObjectURL(new w.Blob([out],{type:'text/csv;charset=utf-8'})),a=d.createElement('a');a.href=url;a.download=filename(payload,name);d.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);
    }
    function preparePrint(){
      if(!payload)return;
      el('territorialPrint').innerHTML=profiles(payload).map(p=>'<section class="tr-print-page">'+profileHTML(payload,p,dict,geo)+'</section>').join('');
    }
    el('territorialProfileSelect').addEventListener('change',()=>select(el('territorialProfileSelect').value));
    for(const [id,delta] of [['territorialPrev',-1],['territorialNext',1]])el(id).addEventListener('click',()=>{if(payload){const list=profiles(payload),i=list.findIndex(x=>x.id===group);if(list[i+delta])select(list[i+delta].id);}});
    el('territorialOverview').addEventListener('click',e=>{const b=e.target.closest('[data-territorial-profile]');if(b){select(b.dataset.territorialProfile);el('territorialProfileSelect').scrollIntoView?.({block:'center'});}});
    el('territorialCSV').addEventListener('click',()=>{if(payload)download(profiles(payload),'todos');});
    el('territorialSelectedCSV').addEventListener('click',()=>{if(payload)download([profiles(payload).find(p=>p.id===group)],group);});
    el('territorialPrintBtn').addEventListener('click',()=>{if(payload){preparePrint();w.print();}});
    w.addEventListener('beforeprint',preparePrint);
    return {clear,show,select,group:()=>group,payload:()=>payload,preparePrint};
  }
  return {mount,profiles,labels,profileHTML,methodsHTML,exportCSV,filename,title,columns};
});
