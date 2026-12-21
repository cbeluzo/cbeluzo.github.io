"""OM-CR-002 / RD-02.01: deterministic static guide, no analytical data."""
from global_navigation import render_header, LOCAL_LABEL
from pathlib import Path
from html import escape as e
from urllib.parse import urlencode
from build_journey_home import T as HOME
from build_glossary import TEXT as GLOSSARY
ROOT=Path(__file__).resolve().parent
EXAMPLES=[
 ('causes','▥',2024,0,'60',{},'territorialProfile'),
 ('infant','♥',2024,35,'neonatal',{},'territorialProfile'),
 ('comparison','⇄',2024,35,'all',{'cmp':'1'},'comparisonHost'),
 ('map','▧',2024,35,'all',{'cmp':'1','cmp_map':'1'},'mapHost'),
 ('series','▤',2024,35,'all',{'serie':'1'},'trendHost'),
 ('standard','≋',2024,35,'all',{'pad':'1'},'stdHost'),
]
TEXT={
 'pt':{
 'title':'Guia de primeiros passos','lead':'Aprenda a explorar os dados de mortalidade, interpretar os resultados e reproduzir suas consultas. Siga as etapas ou escolha diretamente o tema de interesse.',
 'steps':['Conheça os dados','Escolha a análise','Defina o recorte','Interprete os resultados','Exporte e cite'],
 'home':'Voltar ao início','report':'Abrir relatório completo','resume':'Retomar consulta anterior','back':'Anterior','next':'Próximo','done':'Concluir guia','invalid':'O contexto recebido não é reconhecido. Abra o relatório para revisar a seleção.',
 'source':'O Observatório apresenta óbitos não fetais registrados por causa básica (CID-10), residência, idade e ano de ocorrência. É um recurso científico independente, descritivo e não oficial; não estima causalidade.',
 'source_cards':[('SIM','Sistema de Informações sobre Mortalidade: óbitos e causas básicas.'),('SINASC','Sistema de Informações sobre Nascidos Vivos: denominador das taxas infantis e neonatais.'),('IBGE','Projeções populacionais (revisão 2024): denominadores das taxas gerais e etárias.')],
 'status':'Período 2010–2025; 2025 é preliminar nesta edição. A edição territorial v1 e a nacional histórica 2.5 têm contratos distintos. Confira a edição e as fontes antes de comparar.',
 'explore':'Configurar minha própria consulta','explore_note':'Escolha o objetivo e os filtros em um percurso de três etapas, sem alterar a consulta anterior.',
 'goals':'Os links abaixo abrem exemplos reais da edição territorial v1, com recortes explícitos de 2024. São novas consultas: use o botão Voltar do navegador para retornar a este guia sem perder o contexto anterior.',
 'examples':['Brasil · 60–64 anos · causas mais frequentes','São Paulo · neonatal · por mil nascidos vivos','São Paulo em comparação com Brasil · todas as idades','Mapa por UF · todas as idades','São Paulo · série 2010–2025','São Paulo · taxas padronizadas · todas as idades'],
 'map':'Mapa por UF','filters':'No relatório, selecione o ano de análise, o território (Brasil, região ou UF) e o grupo etário ou componente infantil. Os itens de comparação, série e padronização possuem seleções de causa próprias; a padronização é sempre de todas as idades. Para estudar o envelhecimento, escolha o agregado 60+; a taxa é por mil habitantes de 60 anos ou mais. Não some o agregado às faixas quinquenais ou ao 90+.',
 'example_title':'Exemplo: mortalidade neonatal em São Paulo','example_text':'Escolha 2024, São Paulo e Neonatal. Aguarde o carregamento e confira o recorte: a taxa neonatal apresentada na edição territorial v1 é 7,52 por mil nascidos vivos (valor arredondado).',
 'example_link':'Abrir esse exemplo','filter_note':'Mudar o recorte altera os resultados. A ajuda não calcula nem transfere valores de um recorte para outro.',
 'metrics':[('Contagem','Número de óbitos registrados no recorte.'),('Proporção','Participação dos óbitos de uma causa no total do perfil; não é probabilidade de morrer.'),('Taxa','Óbitos por mil nascidos vivos (infantil/neonatal) ou por mil habitantes (taxas gerais e etárias territoriais); observe a unidade e o denominador.'),('Intervalo de confiança (IC95%)','Intervalo condicional ao modelo de Poisson e ao denominador fixo; não é margem de erro amostral nem corrige sub-registro.'),('Qualidade e limitações','Idades ignoradas, causas mal definidas, cobertura, datas divergentes e preliminaridade podem afetar a interpretação. Ausência de denominador não equivale a zero.')],
 'method':'Consultar metodologia do relatório','export':'Ao concluir uma análise, use os controles de CSV do perfil ou módulo e o recurso Imprimir relatório / PDF. Aguarde o carregamento e verifique fontes, unidade, edição e recorte no documento.',
 'share':'Copie o endereço da consulta (com parâmetros) e registre a edição, a data de acesso e os metadados. A página Como citar oferece ABNT, IEEE, APA, Vancouver e formatos de reprodução. Use os controles de cada módulo; exportações não são cálculos novos.',
 'cite':'Abrir Como citar','legacy':'Para a edição nacional histórica 2.5, a razão 0–4 usa nascidos vivos e não equivale à taxa territorial 0–4 nem à probabilidade de morrer antes dos cinco anos.',
 'guide_nav':'Etapas do guia','context':'Consulta anterior preservada; os exemplos são consultas independentes.'
 },
 'en':{
 'title':'Getting started','lead':'Learn to explore mortality data, interpret results and reproduce queries. Follow the steps or choose a topic directly.',
 'steps':['Understand the data','Choose an analysis','Set the selection','Interpret results','Export and cite'],
 'home':'Back to home','report':'Open full report','resume':'Resume previous query','back':'Previous','next':'Next','done':'Finish guide','invalid':'The received context is not recognised. Open the report to review the selection.',
 'source':'The Observatory describes registered non-fetal deaths by underlying cause (ICD-10), residence, age and year of occurrence. It is an independent, descriptive, unofficial scientific resource; it does not estimate causality.',
 'source_cards':[('SIM','Mortality Information System: deaths and underlying causes.'),('SINASC','Live Birth Information System: denominator for infant and neonatal rates.'),('IBGE','Population projections (2024 revision): denominators for general and age-specific rates.')],
 'status':'Period 2010–2025; 2025 is preliminary in this edition. The territorial v1 and historical national 2.5 editions have distinct contracts. Check the edition and sources before comparing.',
 'explore':'Build my own query','explore_note':'Choose a goal and the relevant filters in three steps without changing the previous query.',
 'goals':'The links below open real territorial v1 examples with explicit 2024 selections. They are new queries: use the browser Back button to return to this guide without losing the previous context.',
 'examples':['Brazil · ages 60–64 · leading causes','São Paulo · neonatal · per 1,000 live births','São Paulo compared with Brazil · all ages','Map by state · all ages','São Paulo · 2010–2025 series','São Paulo · standardised rates · all ages'],
 'map':'Map by state','filters':'In the report, select the analysis year, territory (Brazil, region or state) and age group or infant component. Comparison, time series and standardisation have their own cause selections; standardisation always covers all ages. To study ageing, choose the 60+ aggregate, with rates per 1,000 people aged 60 and over. Do not add it to the five-year groups or 90+.',
 'example_title':'Example: neonatal mortality in São Paulo','example_text':'Choose 2024, São Paulo and Neonatal. Wait for loading and check the selection: the neonatal rate in territorial v1 is 7.52 per 1,000 live births (rounded value).',
 'example_link':'Open this example','filter_note':'Changing the selection changes the results. The guide does not calculate or transfer values between selections.',
 'metrics':[('Count','Number of registered deaths in the selection.'),('Proportion','Share of deaths from one cause in the profile total; not a probability of dying.'),('Rate','Deaths per 1,000 live births (infant/neonatal) or per 1,000 inhabitants (territorial general and age-specific rates); check the unit and denominator.'),('Confidence interval (95% CI)','Conditional on the Poisson model and fixed denominator; not a sampling margin of error and does not correct under-registration.'),('Quality and limitations','Unknown age, ill-defined causes, coverage, conflicting dates and preliminary status can affect interpretation. A missing denominator is not zero.')],
 'method':'Read report methodology','export':'After completing an analysis, use the profile or module CSV controls and Print report / PDF. Wait for loading and check the sources, unit, edition and selection in the document.',
 'share':'Copy the query URL (with parameters) and record the edition, access date and metadata. How to cite provides ABNT, IEEE, APA, Vancouver and reproducibility formats. Use the controls of each module; exports are not new calculations.',
 'cite':'Open How to cite','legacy':'In historical national edition 2.5, the age 0–4 ratio uses live births and is not equivalent to the territorial 0–4 rate or the probability of dying before age five.',
 'guide_nav':'Guide steps','context':'Previous query preserved; examples are independent queries.'
 },
 'es':{
 'title':'Guía de primeros pasos','lead':'Aprenda a explorar datos de mortalidad, interpretar resultados y reproducir consultas. Siga los pasos o elija directamente un tema.',
 'steps':['Conozca los datos','Elija el análisis','Defina la selección','Interprete los resultados','Exporte y cite'],
 'home':'Volver al inicio','report':'Abrir informe completo','resume':'Retomar consulta anterior','back':'Anterior','next':'Siguiente','done':'Finalizar guía','invalid':'No se reconoce el contexto recibido. Abra el informe para revisar la selección.',
 'source':'El Observatorio describe defunciones no fetales registradas por causa básica (CIE-10), residencia, edad y año de ocurrencia. Es un recurso científico independiente, descriptivo y no oficial; no estima causalidad.',
 'source_cards':[('SIM','Sistema de Información sobre Mortalidad: defunciones y causas básicas.'),('SINASC','Sistema de Información sobre Nacidos Vivos: denominador de las tasas infantil y neonatal.'),('IBGE','Proyecciones de población (revisión 2024): denominadores de tasas generales y por edad.')],
 'status':'Periodo 2010–2025; 2025 es preliminar en esta edición. Las ediciones territorial v1 y nacional histórica 2.5 tienen contratos distintos. Compruebe la edición y fuentes antes de comparar.',
 'explore':'Configurar mi propia consulta','explore_note':'Elija el objetivo y los filtros en tres pasos sin cambiar la consulta anterior.',
 'goals':'Los enlaces abren ejemplos reales de la edición territorial v1 con selecciones explícitas de 2024. Son consultas nuevas: use el botón Atrás del navegador para volver a esta guía sin perder el contexto anterior.',
 'examples':['Brasil · 60–64 años · causas principales','São Paulo · neonatal · por mil nacidos vivos','São Paulo en comparación con Brasil · todas las edades','Mapa por UF · todas las edades','São Paulo · serie 2010–2025','São Paulo · tasas estandarizadas · todas las edades'],
 'map':'Mapa por UF','filters':'En el informe, elija año de análisis, territorio (Brasil, región o estado) y grupo de edad o componente infantil. Comparación, series y estandarización tienen selecciones de causa propias; la estandarización siempre abarca todas las edades. Para estudiar el envejecimiento, elija el agregado 60+; tasa por mil habitantes de 60 años o más. No lo sume a los grupos quinquenales ni a 90+.',
 'example_title':'Ejemplo: mortalidad neonatal en São Paulo','example_text':'Elija 2024, São Paulo y Neonatal. Espere la carga y compruebe la selección: la tasa neonatal en territorial v1 es de 7,52 por mil nacidos vivos (valor redondeado).',
 'example_link':'Abrir este ejemplo','filter_note':'Cambiar la selección modifica los resultados. La guía no calcula ni transfiere valores entre selecciones.',
 'metrics':[('Recuento','Número de defunciones registradas en la selección.'),('Proporción','Participación de las defunciones por una causa en el total del perfil; no es probabilidad de morir.'),('Tasa','Defunciones por mil nacidos vivos (infantil/neonatal) o por mil habitantes (tasas generales y por edad territoriales); compruebe unidad y denominador.'),('Intervalo de confianza (IC95%)','Condicional al modelo de Poisson y al denominador fijo; no es margen de error muestral ni corrige el subregistro.'),('Calidad y limitaciones','Edad ignorada, causas mal definidas, cobertura, fechas divergentes y datos preliminares pueden afectar la interpretación. La falta de denominador no equivale a cero.')],
 'method':'Consultar metodología del informe','export':'Al concluir un análisis, use los controles CSV del perfil o módulo y la opción Imprimir informe / PDF. Espere la carga y compruebe fuentes, unidad, edición y selección en el documento.',
 'share':'Copie la URL de la consulta (con parámetros) y registre edición, fecha de acceso y metadatos. Cómo citar proporciona ABNT, IEEE, APA, Vancouver y formatos de reproducción. Use los controles de cada módulo; las exportaciones no son cálculos nuevos.',
 'cite':'Abrir Cómo citar','legacy':'En la edición nacional histórica 2.5, la razón 0–4 usa nacidos vivos y no equivale a la tasa territorial 0–4 ni a la probabilidad de morir antes de los cinco años.',
 'guide_nav':'Pasos de la guía','context':'Consulta anterior conservada; los ejemplos son consultas independientes.'
 }}
def example(i):
 key,icon,year,uf,group,extra,anchor=EXAMPLES[i]
 return 'index.html?'+e(urlencode({'ano':year,'uf':uf,'grupo':group,**extra}))+'#'+anchor

def render(lang):
 t=TEXT[lang]; h=HOME[lang]; prefix='' if lang=='pt' else '../'
 esc=lambda k:e(t[k]); he=lambda k:e(h[k])
 titles=[*h['titles'][:3],t['map'],h['titles'][3],h['titles'][4]]
 cards=''.join(f'<a class="om-task om-tone-{key}" href="{example(i)}" data-example="{key}"><span class="om-icon" aria-hidden="true">{icon}</span><span class="om-copy"><strong>{e(titles[i])}</strong><small>{e(t["examples"][i])}</small></span></a>' for i,(key,icon,*_) in enumerate(EXAMPLES))
 sources=''.join(f'<div><h3>{e(n)}</h3><p>{e(d)}</p></div>' for n,d in t['source_cards'])
 metrics=''.join(f'<dt>{e(n)}</dt><dd>{e(d)}</dd>' for n,d in t['metrics'])
 method='index.html?ano=2025&amp;uf=0&amp;grupo=all#territorialMethods'
 cite={'pt':'citar.html','en':'cite.html','es':'citar.html'}[lang]
 content=[
  f'<p>{esc("source")}</p><div class="om-guide-sources">{sources}</div><p class="om-guide-note">{esc("status")}</p>',
  f'<div class="om-guide-case om-tone-guide"><p>{esc("explore_note")}</p><a class="om-btn" href="explorar.html" data-guide-explore>{esc("explore")}</a></div><p>{esc("goals")}</p><div class="om-card-grid om-guide-examples">{cards}</div>',
  f'<p>{esc("filters")}</p><div class="om-guide-case om-tone-infant"><h3>{esc("example_title")}</h3><p>{esc("example_text")}</p><a class="om-btn" href="{example(1)}" data-example="case">{esc("example_link")}</a></div><p>{esc("filter_note")}</p>',
  f'<dl class="om-guide-metrics">{metrics}</dl><p class="om-guide-note">{esc("legacy")}</p><p><a href="{method}" data-guide-method>{esc("method")}</a> · <a href="glossario.html?retorno=guia" data-guide-glossary>{e(GLOSSARY[lang]["title"])}</a></p>',
  f'<p>{esc("export")}</p><p>{esc("share")}</p><p><a href="{cite}" data-guide-cite>{esc("cite")}</a></p>',
 ]
 tabs=''.join(f'<li><a href="#passo-{i}" data-guide-step="{i}"><span>{i}</span> {e(title)}</a></li>' for i,title in enumerate(t['steps'],1))
 sections=''
 for i,body in enumerate(content,1):
  prev=f'<a class="om-btn om-btn-alt" href="#passo-{i-1}">{esc("back")}</a>' if i>1 else f'<a class="om-btn om-btn-alt" data-guide-home href="inicio.html">{esc("home")}</a>'
  nxt=f'<a class="om-btn" href="#passo-{i+1}">{esc("next")}</a>' if i<5 else f'<a class="om-btn" data-guide-done href="inicio.html">{esc("done")}</a>'
  sections+=f'<section id="passo-{i}" class="om-panel om-guide-step" data-guide-panel="{i}" aria-labelledby="om-step-heading-{i}"><h2 tabindex="-1" id="om-step-heading-{i}">{e(t["steps"][i-1])}</h2>{body}<div class="om-guide-controls">{prev}{nxt}</div></section>\n'
 secondary=f'''<nav class="om-global-context-links" aria-label="{LOCAL_LABEL[lang]}"><a href="inicio.html" data-guide-home>{esc('home')}</a><a href="index.html?ano=2025&amp;uf=0&amp;grupo=all" data-guide-resume data-default="{esc('report')}" data-resume="{esc('resume')}">{esc('report')}</a></nav>'''
 return f'''<!doctype html>
<html lang="{'pt-BR' if lang=='pt' else lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc('title')} · {he('name')}</title><meta name="description" content="{esc('lead')}"><link rel="stylesheet" href="{prefix}journey.css"><link rel="stylesheet" href="{prefix}getting_started.css"><link rel="stylesheet" href="{prefix}global_navigation.css?v=20261221-sexo-r2-sidebar"></head>
<body class="om-home om-getting-started"><a class="om-skip" href="#conteudo">{he('skip')}</a>{render_header(lang, "guide", secondary)}
<main class="om-wrap om-main" id="conteudo"><div class="om-guide-head"><h1>{esc('title')}</h1><p>{esc('lead')}</p><p class="om-guide-context" id="omGuideContext" data-valid="{esc('context')}" data-invalid="{esc('invalid')}" hidden></p></div>
<nav aria-label="{esc('guide_nav')}"><ol class="om-guide-steps">{tabs}</ol></nav>
{sections}
</main><footer class="om-footer"><div class="om-wrap"><span>{he('independent')}</span><a href="{prefix}../">{he('personal')}</a></div></footer><script src="{prefix}journey_entry.js?v=20261220-60plus-r1"></script><script src="{prefix}getting_started.js"></script><script src="{prefix}project_navigation.js?v=20261221-sexo-r2-sidebar"></script></body></html>'''
if __name__=='__main__':
 import sys
 for lang in TEXT:
  file=ROOT/('' if lang=='pt' else lang)/'guia.html'
  contents=render(lang)
  if '--verify' in sys.argv: assert file.read_text()==contents,file
  else: file.write_text(contents)
 print('3 guide pages generated/verified')
