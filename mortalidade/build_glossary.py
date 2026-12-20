"""OM-CR-004: build a static multilingual glossary and contextual help."""
from pathlib import Path
from html import escape as e
import re
from build_journey_home import T as HOME
from glossary_content import TERMS,CATEGORIES,SOURCES
ROOT=Path(__file__).resolve().parent
LANGS=('pt','en','es')
PIN='https://github.com/cbeluzo/cbeluzo.github.io/blob/83fb2436f61be92136bf14466c6bb0f258b25e61/mortalidade/TERRITORIAL_METHODOLOGY.md'
TEXT={
 'pt':dict(title='Glossário de mortalidade',lead='Consulte conceitos, unidades e limitações dos indicadores. As definições descrevem os métodos desta edição, sem recalcular resultados.',search='Buscar termo ou sinônimo',placeholder='Ex.: óbito, IC95%, população',filter='Categoria',all='Todas as categorias',clear='Limpar',count='{n} de {total} termos',empty='Nenhum termo encontrado. Tente outro termo ou limpe os filtros.',back='Voltar à análise',guideback='Voltar ao guia',guide='Guia de primeiros passos',method='Metodologia do relatório',source='Referências',contract='Metodologia técnica (versão de referência)',invalid='O contexto ou a seção de retorno não foi reconhecido. Revise a consulta no relatório.',valid='O recorte anterior foi preservado no link de retorno.',help='Entenda os indicadores:',open='Glossário completo',nav='Categorias do glossário'),
 'en':dict(title='Mortality glossary',lead='Consult concepts, units and indicator limitations. Definitions describe the methods in this edition without recalculating results.',search='Search for a term or synonym',placeholder='E.g. deaths, 95% CI, population',filter='Category',all='All categories',clear='Clear',count='{n} of {total} terms',empty='No matching terms. Try another term or clear the filters.',back='Back to analysis',guideback='Back to guide',guide='Getting started',method='Report methodology',source='References',contract='Technical methodology (reference version)',invalid='The context or return section was not recognised. Review the query in the report.',valid='Previous selection preserved in the return link.',help='Understand the indicators:',open='Full glossary',nav='Glossary categories'),
 'es':dict(title='Glosario de mortalidad',lead='Consulte conceptos, unidades y limitaciones de los indicadores. Las definiciones describen los métodos de esta edición sin recalcular resultados.',search='Buscar término o sinónimo',placeholder='Ej.: defunción, IC95%, población',filter='Categoría',all='Todas las categorías',clear='Limpiar',count='{n} de {total} términos',empty='No se encontraron términos. Pruebe otro término o limpie los filtros.',back='Volver al análisis',guideback='Volver a la guía',guide='Guía de primeros pasos',method='Metodología del informe',source='Referencias',contract='Metodología técnica (versión de referencia)',invalid='No se reconoce el contexto o la sección de retorno. Revise la consulta en el informe.',valid='La selección anterior se conserva en el enlace de retorno.',help='Comprenda los indicadores:',open='Glosario completo',nav='Categorías del glosario')
}
HELP={
 'visao':('contagem','proporcao','causa-basica'),
 'infantil':('infantil','neonatal','pos-neonatal'),
 'perfis':('taxa','ic95','legado-0-4'),
 'metodo':('preliminar','causa-incerta','sensibilidade'),
 'territorialProfile':('taxa','denominador','ic95','sem-denominador'),
 'comparisonHost':('comparacao','taxa-bruta','pequenas-contagens'),
 'mapHost':('mapa','zero','sem-denominador'),
 'trendHost':('serie','preliminar','proporcao'),
 'stdHost':('padronizacao','taxa-bruta','ic95'),
 'territorialMethods':('idade-ignorada','causa-incerta','sensibilidade')
}
BY_ID={x[0]:x for x in TERMS}
def help_html(anchor,lang):
 t=TEXT[lang];i=LANGS.index(lang)+3
 links=[]
 for term in HELP[anchor]:
  links.append(f'<a href="glossario.html?retorno={anchor}#termo-{term}" data-glossary-term="{term}" data-glossary-return="{anchor}">{e(BY_ID[term][i][0])}</a>')
 links.append(f'<a href="glossario.html?retorno={anchor}" data-glossary-term="todos" data-glossary-return="{anchor}">{e(t["open"])}</a>')
 return f'<!-- om-help:{anchor} --><div class="om-glossary-help screen-only"><span>{e(t["help"])}</span> '+(' · '.join(links))+'</div><!-- /om-help -->'
def render_help_markers(html,lang):
 return re.sub(r'<!-- om-help:(\w+) -->.*?<!-- /om-help -->',lambda m:help_html(m[1],lang),html,flags=re.S)
def render(lang):
 t=TEXT[lang];h=HOME[lang];i=LANGS.index(lang);prefix='' if lang=='pt' else '../'
 tr=lambda k:e(t[k]); he=lambda k:e(h[k])
 langlinks=''.join(f'<a href="{prefix+("" if l=="pt" else l+"/")}glossario.html" data-glossary-lang lang="{l}" aria-label="{label}"'+(' aria-current="page"' if l==lang else '')+f'>{flag}</a>' for l,label,flag in [('pt','Português','🇧🇷 PT'),('en','English','🇬🇧 EN'),('es','Español','🇪🇸 ES')])
 nav=''.join(f'<a href="#categoria-{k}">{e(v[i])}</a>' for k,v in CATEGORIES.items())
 options=''.join(f'<option value="{k}">{e(v[i])}</option>' for k,v in CATEGORIES.items())
 sections=''
 for k,labels in CATEGORIES.items():
  entries=''
  for slug,cat,src,*translations in TERMS:
   if cat!=k:continue
   name,aliases,definition=translations[i]
   sources=' · '.join(f'<a href="{e(SOURCES[s])}">{e(s)}</a>' for s in src)
   entries+=f'<article class="om-glossary-term" id="termo-{slug}" data-glossary-entry data-search="{e(name+" "+aliases+" "+definition)}"><h3>{e(name)} <a class="om-glossary-anchor" href="#termo-{slug}" aria-label="{e(name)}">#</a></h3><p>{e(definition)}</p><p class="om-glossary-sources">{tr("source")}: {sources} · <a href="{PIN}">{tr("contract")}</a></p></article>\n'
  sections+=f'<section class="om-glossary-category" data-glossary-category="{k}" id="categoria-{k}"><h2>{e(labels[i])}</h2>{entries}</section>\n'
 fallback='index.html?ano=2025&amp;uf=0&amp;grupo=all'
 return f'''<!doctype html>
<html lang="{'pt-BR' if lang=='pt' else lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{tr('title')} · {he('name')}</title><meta name="description" content="{tr('lead')}"><link rel="stylesheet" href="{prefix}journey.css"><link rel="stylesheet" href="{prefix}glossary.css"></head>
<body class="om-home om-glossary"><a class="om-skip" href="#conteudo">{he('skip')}</a><header class="om-header"><div class="om-wrap om-header-row"><a class="om-brand" href="inicio.html"><span class="om-mark" aria-hidden="true">▥</span>{he('name')}</a><nav class="om-menu" aria-label="{he('name')}"><a href="{fallback}" data-glossary-back data-guide-label="{tr('guideback')}">{tr('back')}</a><a href="guia.html#passo-4" data-glossary-guide>{tr('guide')}</a><a href="{fallback}#territorialMethods" data-glossary-method>{tr('method')}</a></nav><div class="om-languages" aria-label="Idioma / Language">{langlinks}</div></div></header>
<main id="conteudo" class="om-wrap om-main"><h1>{tr('title')}</h1><p class="om-glossary-lead">{tr('lead')}</p><p id="omGlossaryContext" class="om-glossary-context" data-valid="{tr('valid')}" data-invalid="{tr('invalid')}" hidden></p>
<div id="omGlossaryFilters" class="om-panel om-glossary-filters" hidden><div><label for="omGlossarySearch">{tr('search')}</label><input id="omGlossarySearch" type="search" placeholder="{tr('placeholder')}" autocomplete="off"></div><div><label for="omGlossaryCategory">{tr('filter')}</label><select id="omGlossaryCategory"><option value="">{tr('all')}</option>{options}</select></div><button id="omGlossaryClear" type="button">{tr('clear')}</button><p id="omGlossaryCount" role="status" aria-live="polite" data-template="{tr('count')}" data-empty="{tr('empty')}"></p></div>
<nav class="om-glossary-nav" aria-label="{tr('nav')}">{nav}</nav>
{sections}
</main><footer class="om-footer"><div class="om-wrap"><span>{he('independent')}</span><a href="{prefix}../">{he('personal')}</a></div></footer><script src="{prefix}journey_entry.js"></script><script src="{prefix}glossary.js"></script></body></html>'''
if __name__=='__main__':
 import sys
 for lang in LANGS:
  p=ROOT/('' if lang=='pt' else lang)/'glossario.html'
  content=render(lang)
  if '--verify' in sys.argv:assert p.read_text()==content,p
  else:p.write_text(content)
 print(f'{len(TERMS)} terms × 3 languages generated/verified')
