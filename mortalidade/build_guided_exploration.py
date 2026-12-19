"""OM-CR-003: static trilingual wizard, using the existing territorial catalogue and labels."""
from pathlib import Path
from html import escape as e
import subprocess
import json
import sys
from build_journey_home import T as HOME

ROOT = Path(__file__).resolve().parent
GOALS = [('causes','▥'),('infant','♥'),('comparison','⇄'),('map','▧'),('series','▤'),('standard','≋')]
TEXT = {
'pt': dict(title='Exploração guiada', lead='Monte sua consulta em três etapas. Os resultados serão exibidos nos módulos do Observatório.',
 steps=['Escolher objetivo','Configurar análise','Revisar consulta'], guide='Voltar ao guia', home='Início', direct='Abrir relatório completo', resume='Retomar consulta anterior',
 next='Continuar', back='Voltar', open='Abrir análise', cancel='Cancelar e voltar ao guia',
 goal='O que você deseja investigar?', configure='Defina os parâmetros', review='Confira sua seleção',
 objectives=['Causas de morte','Mortalidade infantil e neonatal','Comparação territorial','Mapa por UF','Evolução histórica','Padronização por idade'],
 descriptions=['Principais causas por faixa etária.','Taxas por mil nascidos vivos.','Compare territórios em um ano.','Consulte a distribuição entre as 27 UFs.','Observe a série anual de 2010 a 2025.','Compare taxas ajustadas à estrutura etária.'],
 year='Ano', geo='Território de residência', group='Grupo etário ou componente', compare='Território adicional (opcional)', none='Nenhum adicional',
 compareHelp='O relatório também inclui Brasil e as referências geográficas do território selecionado.',
 seriesNote='A série inclui 2010–2025. O ano de referência será preservado na abertura do relatório.',
 mapNote='O mapa apresenta as 27 UFs, com Brasil como recorte de referência.',
 standardNote='Padronização direta para todas as idades, com população-padrão Brasil 2022. O módulo abre na comparação geográfica.',
 noDen='Este grupo não possui denominador específico na edição territorial v1. A análise utiliza contagens; não há estimativa de taxa.',
 reviewLead='Confira os parâmetros antes de abrir o relatório. A seleção não modifica os dados nem a consulta anterior.',
 objective='Objetivo', cause='Causa', ranking='Ranking de categorias CID-10', totalCauses='Todas as causas', unit='Unidade', edition='Edição e situação', included='Territórios incluídos', source='Fontes: SIM, SINASC e IBGE. Resultados sujeitos às limitações da metodologia do relatório.',
 invalidDraft='A seleção no endereço não é válida. Escolha novamente o objetivo e revise os filtros.', invalidContext='A consulta anterior não é reconhecida; revise a seleção no relatório completo.',
 context='Consulta anterior preservada. Esta exploração monta uma nova consulta.', legacy='Consulta histórica preservada. A nova análise usa exclusivamente a edição territorial v1.',
 referenceYear='ano de referência', mapTerritories='Brasil · 27 UFs', count='Óbitos registrados (sem taxa)', births='Por mil nascidos vivos', population='Por mil habitantes',
 preliminary='Territorial v1 · 2025 preliminar', seriesPreliminary='Territorial v1 · 2010–2024 publicados; 2025 preliminar', published='Territorial v1 · edição publicada',
 fallback='O assistente interativo requer JavaScript. O relatório e o guia continuam acessíveis pelos links abaixo.', skip='Pular para conteúdo'),
'en': dict(title='Guided exploration', lead='Build your query in three steps. Results will open in the Observatory’s analytical modules.',
 steps=['Choose a goal','Configure analysis','Review query'], guide='Back to guide', home='Home', direct='Open full report', resume='Resume previous query',
 next='Continue', back='Back', open='Open analysis', cancel='Cancel and return to guide',
 goal='What would you like to investigate?', configure='Set the parameters', review='Review your selection',
 objectives=['Causes of death','Infant and neonatal mortality','Geographic comparison','Map by state','Historical trends','Age standardization'],
 descriptions=['Leading causes by age group.','Rates per 1,000 live births.','Compare territories in one year.','Explore patterns across 27 federative units.','View the annual 2010–2025 series.','Compare rates adjusted for age structure.'],
 year='Year', geo='Territory of residence', group='Age group or infant component', compare='Additional territory (optional)', none='None',
 compareHelp='The report also includes Brazil and geographic references for the selected territory.',
 seriesNote='The series covers 2010–2025. The reference year is preserved when opening the report.',
 mapNote='The map covers all 27 federative units, with Brazil as the reference selection.',
 standardNote='Direct standardization for all ages, using the Brazil 2022 standard population. The module opens in geographic comparison mode.',
 noDen='This group has no specific denominator in territorial v1. The analysis uses counts; no rate is estimated.',
 reviewLead='Check the parameters before opening the report. This selection does not alter the data or the previous query.',
 objective='Goal', cause='Cause', ranking='ICD-10 category ranking', totalCauses='All causes', unit='Unit', edition='Edition and status', included='Territories included', source='Sources: SIM, SINASC and IBGE. Results are subject to the limitations stated in the report methodology.',
 invalidDraft='The selection in the URL is invalid. Choose the goal again and review the filters.', invalidContext='The previous query is not recognized; review the selection in the full report.',
 context='Previous query preserved. This exploration builds a new query.', legacy='Historical query preserved. The new analysis uses territorial v1 only.',
 referenceYear='reference year', mapTerritories='Brazil · 27 federative units', count='Recorded deaths (no rate)', births='Per 1,000 live births', population='Per 1,000 inhabitants',
 preliminary='Territorial v1 · 2025 preliminary', seriesPreliminary='Territorial v1 · 2010–2024 published; 2025 preliminary', published='Territorial v1 · published edition',
 fallback='Interactive exploration requires JavaScript. The report and guide remain accessible via the links below.', skip='Skip to content'),
'es': dict(title='Exploración guiada', lead='Configure su consulta en tres pasos. Los resultados se abrirán en los módulos analíticos del Observatorio.',
 steps=['Elegir objetivo','Configurar análisis','Revisar consulta'], guide='Volver a la guía', home='Inicio', direct='Abrir informe completo', resume='Retomar consulta anterior',
 next='Continuar', back='Volver', open='Abrir análisis', cancel='Cancelar y volver a la guía',
 goal='¿Qué desea investigar?', configure='Defina los parámetros', review='Revise su selección',
 objectives=['Causas de muerte','Mortalidad infantil y neonatal','Comparación territorial','Mapa por UF','Evolución histórica','Estandarización por edad'],
 descriptions=['Causas principales por grupo de edad.','Tasas por mil nacidos vivos.','Compare territorios en un año.','Explore la distribución entre las 27 UFs.','Consulte la serie anual de 2010 a 2025.','Compare tasas ajustadas por estructura etaria.'],
 year='Año', geo='Territorio de residencia', group='Grupo de edad o componente', compare='Territorio adicional (opcional)', none='Ninguno',
 compareHelp='El informe también incluye Brasil y las referencias geográficas del territorio seleccionado.',
 seriesNote='La serie comprende 2010–2025. El año de referencia se conserva al abrir el informe.',
 mapNote='El mapa presenta las 27 UFs, con Brasil como selección de referencia.',
 standardNote='Estandarización directa para todas las edades, con población estándar de Brasil 2022. El módulo abre en comparación geográfica.',
 noDen='Este grupo no dispone de denominador específico en la edición territorial v1. El análisis usa recuentos; no se estima una tasa.',
 reviewLead='Compruebe los parámetros antes de abrir el informe. La selección no modifica los datos ni la consulta anterior.',
 objective='Objetivo', cause='Causa', ranking='Clasificación de categorías CIE-10', totalCauses='Todas las causas', unit='Unidad', edition='Edición y estado', included='Territorios incluidos', source='Fuentes: SIM, SINASC e IBGE. Los resultados están sujetos a las limitaciones de la metodología del informe.',
 invalidDraft='La selección en la URL no es válida. Elija de nuevo el objetivo y revise los filtros.', invalidContext='No se reconoce la consulta anterior; revise la selección en el informe completo.',
 context='Consulta anterior conservada. Esta exploración construye una nueva consulta.', legacy='Consulta histórica conservada. El nuevo análisis usa únicamente la edición territorial v1.',
 referenceYear='año de referencia', mapTerritories='Brasil · 27 UFs', count='Defunciones registradas (sin tasa)', births='Por mil nacidos vivos', population='Por mil habitantes',
 preliminary='Territorial v1 · 2025 preliminar', seriesPreliminary='Territorial v1 · 2010–2024 publicados; 2025 preliminar', published='Territorial v1 · edición publicada',
 fallback='El asistente interactivo requiere JavaScript. El informe y la guía siguen disponibles mediante los enlaces.', skip='Saltar al contenido')
}

def metadata():
    # No new catalogue: compile labels from the authoritative JS modules at build time.
    js="""const G=require('./territorial_filter.js'), R=require('./territorial_report.js'), W=require('./guided_exploration.js');console.log(JSON.stringify(Object.fromEntries(['pt','en','es'].map(l=>[l,{geo:G.catalogue(l),groups:W.groups.map(g=>[g,R.title(g,l)])}]))));"""
    return json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT,text=True))

def render(lang,meta):
    t=TEXT[lang]; h=HOME[lang]; prefix='' if lang=='pt' else '../'
    x=lambda k:e(t[k])
    def opt(value,label):
        return f'<option value="{e(str(value))}">{e(str(label))}</option>'
    geos=''.join(opt(g['code'],g['name']+(' ('+g['abbr']+')' if 'abbr' in g else '')) for g in meta['geo'])
    groups=''.join(opt(id,label) for id,label in meta['groups'])
    years=''.join(opt(y,y) for y in range(2025,2009,-1))
    radios=''.join(f'<label class="om-task om-explore-choice om-tone-{key}"><input type="radio" name="om-objective" value="{key}"><span class="om-icon" aria-hidden="true">{icon}</span><span class="om-copy"><strong data-objective-label="{key}">{e(t["objectives"][i])}</strong><small>{e(t["descriptions"][i])}</small></span></label>' for i,(key,icon) in enumerate(GOALS))
    flags=''.join(f'<a href="{prefix+("" if l=="pt" else l+"/")}explorar.html" data-explore-lang lang="{l}" aria-label="{name}"'+(' aria-current="page"' if l==lang else '')+f'>{flag}</a>' for l,name,flag in [('pt','Português','🇧🇷 PT'),('en','English','🇬🇧 EN'),('es','Español','🇪🇸 ES')])
    progress=''.join(f'<li data-explore-progress="{i}"><span aria-hidden="true">{i}</span> {e(title)}</li>' for i,title in enumerate(t['steps'],1))
    texts=''.join(f'<span data-explore-text="{k}">{x(k)}</span>' for k in ['resume','invalidDraft','invalidContext','context','legacy','referenceYear','mapTerritories','count','births','population','preliminary','seriesPreliminary','published','ranking','totalCauses'])
    def field(id,label,opts,help=''):
        return f'<div id="{id}Field" class="om-explore-field"><label for="{id}">{x(label)}</label><select id="{id}"'+(f' aria-describedby="{id}Help"' if help else '')+f'>{opts}</select>'+ (f'<p id="{id}Help">{x(help)}</p>' if help else '')+'</div>'
    rows=''.join(f'<div'+(' id="omExploreSummaryComparisonRow" hidden' if key=='Comparison' else '')+f'><dt>{x(label)}</dt><dd id="omExploreSummary{key}"></dd></div>' for key,label in [('Goal','objective'),('Year','year'),('Geo','geo'),('Group','group'),('Cause','cause'),('Comparison','included'),('Unit','unit'),('Edition','edition')])
    fallback='index.html?ano=2025&amp;uf=0&amp;grupo=all'
    return f'''<!doctype html>
<html lang="{'pt-BR' if lang=='pt' else lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{x('title')} · {e(h['name'])}</title><meta name="description" content="{x('lead')}"><link rel="stylesheet" href="{prefix}journey.css"><link rel="stylesheet" href="{prefix}guided_exploration.css"></head>
<body class="om-home om-explore"><a class="om-skip" href="#conteudo">{x('skip')}</a><header class="om-header"><div class="om-wrap om-header-row"><a class="om-brand" data-explore-home href="inicio.html"><span class="om-mark" aria-hidden="true">▥</span>{e(h['name'])}</a><nav class="om-menu" aria-label="{e(h['name'])}"><a href="guia.html#passo-2" data-explore-guide>{x('guide')}</a><a href="{fallback}" data-explore-direct>{x('direct')}</a></nav><div class="om-languages" aria-label="Idioma / Language">{flags}</div></div></header>
<main class="om-wrap om-main" id="conteudo" tabindex="-1"><div class="om-explore-head"><h1>{x('title')}</h1><p>{x('lead')}</p><p id="omExploreMessage" role="status" hidden></p></div>
<div id="omExploreFallback" class="om-panel"><p>{x('fallback')}</p><div class="om-explore-actions"><a class="om-btn om-btn-alt" href="guia.html#passo-2" data-explore-guide>{x('guide')}</a><a class="om-btn" href="{fallback}" data-explore-direct>{x('direct')}</a></div></div>
<div id="omExploreApp" class="om-explore-app om-tone-guide" hidden>
<ol class="om-explore-progress">{progress}</ol>
<section class="om-panel om-explore-panel" data-explore-panel="1" aria-labelledby="omExploreHeading1"><h2 id="omExploreHeading1" tabindex="-1">{x('goal')}</h2><div role="radiogroup" aria-labelledby="omExploreHeading1" class="om-card-grid om-explore-choices">{radios}</div><div class="om-explore-actions"><a data-explore-guide href="guia.html#passo-2" class="om-btn om-btn-alt">{x('cancel')}</a><button id="omExploreNext1" type="button" class="om-btn" data-explore-go="2" disabled>{x('next')}</button></div></section>
<section class="om-panel om-explore-panel" data-explore-panel="2" aria-labelledby="omExploreHeading2" hidden><h2 id="omExploreHeading2" tabindex="-1">{x('configure')}</h2>
<div class="om-explore-fields">{field('omExploreYear','year',years)}{field('omExploreGeo','geo',geos)}{field('omExploreGroup','group',groups)}{field('omExploreCompare','compare',opt('',t['none'])+geos,'compareHelp')}</div>
<p class="om-explore-note" id="omExploreSeriesNote" hidden>{x('seriesNote')}</p><p class="om-explore-note" id="omExploreMapNote" hidden>{x('mapNote')}</p><p class="om-explore-note" id="omExploreStandardNote" hidden>{x('standardNote')}</p><p class="om-explore-note" id="omExploreNoDen" hidden>{x('noDen')}</p>
<div class="om-explore-actions"><button type="button" class="om-btn om-btn-alt" data-explore-go="1">{x('back')}</button><button type="button" class="om-btn" data-explore-go="3">{x('next')}</button></div></section>
<section class="om-panel om-explore-panel" data-explore-panel="3" aria-labelledby="omExploreHeading3" hidden><h2 id="omExploreHeading3" tabindex="-1">{x('review')}</h2><p>{x('reviewLead')}</p><dl class="om-explore-summary">{rows}</dl><p>{x('source')}</p><div class="om-explore-actions"><button type="button" class="om-btn om-btn-alt" data-explore-go="2">{x('back')}</button><a class="om-btn" id="omExploreOpen">{x('open')}</a></div></section>
<div class="om-explore-cancel" id="omExploreCancel" hidden><a data-explore-guide href="guia.html#passo-2">{x('cancel')}</a></div></div>
<div hidden>{texts}</div></main><footer class="om-footer"><div class="om-wrap"><span>{e(h['independent'])}</span><a href="{prefix}../">{e(h['personal'])}</a></div></footer><script src="{prefix}journey_entry.js"></script><script src="{prefix}guided_exploration.js"></script></body></html>'''

if __name__=='__main__':
    meta=metadata()
    for lang in TEXT:
        target=ROOT/('' if lang=='pt' else lang)/'explorar.html'
        content=render(lang,meta[lang])
        if '--verify' in sys.argv:
            assert target.read_text()==content,target
        else:
            target.write_text(content)
    print('3 guided exploration pages generated/verified')
