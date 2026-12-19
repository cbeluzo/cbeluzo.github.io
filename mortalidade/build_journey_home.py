"""Generate the three static, light discovery pages. No analytical data or third-party assets."""
from pathlib import Path
from html import escape
from urllib.parse import urlencode
ROOT=Path(__file__).resolve().parent
T={
'pt': dict(name='Observatório da Mortalidade',hero='Explore a mortalidade no Brasil',intro='Investigue as principais causas de morte, grupos etários, diferenças territoriais e evolução histórica.',prelim='2025: dados preliminares',question='O que você deseja investigar?',sub='Escolha seu objetivo. Os filtros e resultados ficam na área de análise.',titles=['Causas de morte e perfis etários','Mortalidade infantil e neonatal','Comparação territorial','Evolução histórica','Padronização por idade','Guia de utilização'],desc=['Veja as causas mais frequentes por faixa etária.','Explore o período infantil, neonatal e pós-neonatal.','Compare Brasil, regiões e estados, inclusive pelo mapa.','Consulte séries de mortalidade de 2010 a 2025.','Compare taxas ajustadas à estrutura etária.','Entenda os recursos, indicadores e fontes.'],menu=['Início','Relatório completo','Metodologia','Sobre','Como citar'],direct='Ir ao relatório completo',directdesc='Acesse indicadores e todos os módulos da edição territorial v1.',historic='Relatório nacional histórico 2.5',histdesc='Acesso preservado aos dados, denominadores e exportações da edição histórica. O perfil 0–4 tem unidade distinta da territorial.',resume='Retomar consulta',new='Nova consulta',invalid='O contexto recebido não é reconhecido. Abra o relatório para verificar os parâmetros.',guide='Como interpretar os indicadores',guideitems=['Selecione ano, território e perfil. A edição territorial apresenta comparação, mapa, série e padronização.','Taxas infantis/neonatais por mil nascidos vivos; taxas gerais e etárias territoriais por mil habitantes.','Dados preliminares, intervalos condicionais e análises de sensibilidade não corrigem o sub-registro. Consulte os métodos e fontes.','Use a URL, os arquivos CSV/PDF e os formatos de referência para reproduzir o recorte.'],independent='Recurso científico independente · Prof. Dr. Carlos Eduardo Beluzo',skip='Pular para conteúdo',personal='Site do autor'),
'en': dict(name='Mortality Observatory',hero='Explore mortality in Brazil',intro='Investigate leading causes of death, age groups, geographical differences and historical trends.',prelim='2025: preliminary data',question='What would you like to investigate?',sub='Choose your goal. Filters and results are in the analysis workspace.',titles=['Causes of death and age profiles','Infant and neonatal mortality','Geographical comparison','Historical trends','Age standardisation','Getting started'],desc=['Find frequent causes by age group.','Explore infant, neonatal and post-neonatal components.','Compare Brazil, regions and states, including the map.','Explore mortality time series from 2010 to 2025.','Compare rates adjusted for age structure.','Understand features, indicators and sources.'],menu=['Home','Full report','Methodology','About','How to cite'],direct='Go to the full report',directdesc='Access indicators and all territorial v1 modules.',historic='Historical national report 2.5',histdesc='Preserved access to the historical edition, denominators and exports. The age 0–4 profile uses a different unit from the territorial edition.',resume='Resume query',new='New query',invalid='The received context is not recognised. Open the report to check parameters.',guide='How to interpret indicators',guideitems=['Choose year, territory and profile. The territorial edition includes comparison, map, time series and standardisation.','Infant/neonatal rates per 1,000 live births; general and age-specific territorial rates per 1,000 inhabitants.','Preliminary data, conditional intervals and sensitivity analyses do not correct under-registration. See methods and sources.','Use the URL, CSV/PDF files and citation formats to reproduce the selection.'],independent='Independent scientific resource · Prof. Dr. Carlos Eduardo Beluzo',skip='Skip to content',personal='Author’s website'),
'es': dict(name='Observatorio de la Mortalidad',hero='Explore la mortalidad en Brasil',intro='Investigue las principales causas de muerte, grupos de edad, diferencias territoriales y evolución histórica.',prelim='2025: datos preliminares',question='¿Qué desea investigar?',sub='Elija su objetivo. Los filtros y resultados están en el área de análisis.',titles=['Causas de muerte y perfiles de edad','Mortalidad infantil y neonatal','Comparación territorial','Evolución histórica','Estandarización por edad','Guía de uso'],desc=['Conozca las causas más frecuentes por grupo de edad.','Explore los componentes infantil, neonatal y posneonatal.','Compare Brasil, regiones y estados, incluso mediante el mapa.','Consulte series de mortalidad de 2010 a 2025.','Compare tasas ajustadas por estructura etaria.','Conozca los recursos, indicadores y fuentes.'],menu=['Inicio','Informe completo','Metodología','Acerca de','Cómo citar'],direct='Ir al informe completo',directdesc='Acceda a los indicadores y módulos de la edición territorial v1.',historic='Informe nacional histórico 2.5',histdesc='Acceso conservado a la edición histórica, denominadores y exportaciones. El perfil 0–4 usa una unidad distinta de la territorial.',resume='Retomar consulta',new='Nueva consulta',invalid='No se reconoce el contexto recibido. Abra el informe para comprobar los parámetros.',guide='Cómo interpretar los indicadores',guideitems=['Elija año, territorio y perfil. La edición territorial incluye comparación, mapa, serie y estandarización.','Tasas infantil/neonatal por mil nacidos vivos; general y etaria territorial por mil habitantes.','Los datos preliminares, intervalos condicionales y análisis de sensibilidad no corrigen el subregistro. Consulte métodos y fuentes.','Use URL, archivos CSV/PDF y formatos de referencia para reproducir el recorte.'],independent='Recurso científico independiente · Prof. Dr. Carlos Eduardo Beluzo',skip='Saltar al contenido',personal='Sitio del autor')}
def render(lang):
 t=T[lang];prefix='' if lang=='pt' else '../';local=lambda f: f
 about={'pt':'sobre.html','en':'about.html','es':'acerca.html'}[lang]
 cite={'pt':'citar.html','en':'cite.html','es':'citar.html'}[lang]
 tasks=['causes','infant','comparison','series','standard','guide']
 icons=['▥','♥','⇄','▤','≋','?']
 def dest(task):
  q={'ano':'2025','uf':'0','grupo':'infantil' if task=='infant' else 'all'}
  if task=='legacy':return 'index.html?ano=2025&grupo=0'
  if task=='comparison':q['cmp']='1'
  if task=='series':q['serie']='1'
  if task=='standard':q['pad']='1'
  if task=='map':q.update(cmp='1',cmp_map='1')
  a={'infant':'territorialProfile','causes':'territorialProfile','comparison':'comparisonHost','series':'trendHost','standard':'stdHost','map':'mapHost','method':'territorialMethods'}.get(task)
  return 'index.html?'+escape(urlencode(q))+('#'+a if a else '')
 def card(i):
  key=tasks[i]
  href='guia.html' if key=='guide' else dest(key)
  attr=' data-editorial data-guide-link' if key=='guide' else f' data-task="{key}"'
  return f'<a class="om-task om-tone-{key}" href="{href}"{attr}><span class="om-icon" aria-hidden="true">{icons[i]}</span><span class="om-copy"><strong>{escape(t["titles"][i])}</strong><small>{escape(t["desc"][i])}</small></span><span class="om-chevron" aria-hidden="true">›</span></a>'
 languages=''
 for l,n,flag in [('pt','Português','🇧🇷 PT'),('en','English','🇬🇧 EN'),('es','Español','🇪🇸 ES')]:
  href=(('' if l=='pt' else l+'/')+'inicio.html') if lang=='pt' else (('../' if l=='pt' else ('' if l==lang else '../'+l+'/'))+'inicio.html')
  languages+=f'<a href="{href}" data-language="{l}" lang="{l}" aria-label="{n}"'+(' aria-current="page"' if l==lang else '')+f'>{flag}</a>'
 el=lambda x:escape(t[x])
 label='pt-BR' if lang=='pt' else lang
 return f'''<!doctype html>
<html lang="{label}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="{el('intro')}"><title>{el('name')}</title><link rel="stylesheet" href="{prefix}journey.css"></head>
<body class="om-home"><a class="om-skip" href="#conteudo">{el('skip')}</a>
<header class="om-header"><div class="om-wrap om-header-row"><a class="om-brand" href="inicio.html"><span class="om-mark" aria-hidden="true">▥</span>{el('name')}</a>
<nav class="om-menu" aria-label="{el('name')}"><a href="inicio.html" aria-current="page">{escape(t['menu'][0])}</a><a href="{dest('report')}" data-task="report">{escape(t['menu'][1])}</a><a href="{dest('method')}" data-task="method">{escape(t['menu'][2])}</a><a href="{about}" data-editorial>{escape(t['menu'][3])}</a><a href="{cite}" data-editorial>{escape(t['menu'][4])}</a></nav>
<div class="om-languages" aria-label="Idioma / Language">{languages}</div></div></header>
<section class="om-hero"><div class="om-wrap"><h1>{el('hero')}</h1><p>{el('intro')}</p><p class="om-meta">SIM · SINASC · IBGE &nbsp; | &nbsp; 2010–2025 &nbsp; | &nbsp; {el('prelim')}</p></div></section>
<main class="om-wrap om-main" id="conteudo">
<section id="omResume" class="om-panel om-access om-resume" hidden><div><h3>{el('resume')}</h3><p id="omResumeContext" data-invalid="{el('invalid')}"></p></div><div><a id="omResumeLink" class="om-btn" href="index.html">{el('resume')}</a> <a href="inicio.html" class="om-btn om-btn-alt">{el('new')}</a></div></section>
<div class="om-intro"><h2>{el('question')}</h2><p>{el('sub')}</p></div>
<div class="om-card-grid">{''.join(card(i) for i in range(4))}</div><div class="om-card-grid om-secondary">{card(4)}{card(5)}</div>
<section class="om-panel om-access"><div><h3>{escape(t['menu'][1])}</h3><p>{el('directdesc')}</p></div><a class="om-btn" href="{dest('report')}" data-task="report">{el('direct')}</a></section>
<section class="om-panel om-access"><div><h3>{el('historic')}</h3><p>{el('histdesc')}</p></div><a class="om-btn om-btn-alt" href="{dest('legacy')}" data-task="legacy">{el('historic')}</a></section>
<details id="guia" class="om-panel om-guide om-tone-guide"><summary>{el('guide')}</summary><ul>{''.join('<li>'+escape(v)+'</li>' for v in t['guideitems'])}</ul></details>
</main><footer class="om-footer"><div class="om-wrap"><span>{el('independent')}</span><a href="{prefix}../">{el('personal')}</a></div></footer>
<script src="{prefix}journey_entry.js"></script><script src="{prefix}journey_home.js"></script></body></html>'''
if __name__=='__main__':
 import sys
 for lang in T:
  dest=ROOT / ('' if lang=='pt' else lang) / 'inicio.html'
  content=render(lang)
  if '--verify' in sys.argv: assert dest.read_text()==content, dest
  else: dest.write_text(content)
 print('3 discovery pages generated/verified')
