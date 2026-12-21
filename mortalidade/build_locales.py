"""Generate English and Spanish HTML from the Portuguese canonical HTML.
The language-specific displays share the original annual JS data."""
from pathlib import Path
import re
from build_glossary import render_help_markers
from global_navigation import install_report_header
ROOT=Path(__file__).resolve().parent
template=(ROOT/'index.html').read_text()
entries=[line.split('\t') for line in (ROOT/'translations.tsv').read_text().splitlines() if line]
assert all(len(row)==3 for row in entries)
for lang,i,attr in [('en',1,'en'),('es',2,'es')]:
 mapping={row[0]:row[i] for row in entries}
 # One pass ensures translated fragments cannot be translated a second time.
 pattern=re.compile('|'.join(re.escape(x) for x in sorted(mapping,key=len,reverse=True)))
 result=pattern.sub(lambda m:mapping[m.group()],template)
 result=result.replace('<html lang="pt-BR">',f'<html lang="{attr}">',1)
 result=result.replace('href="../"','href="../../"')
 result=result.replace('href="index.html" hreflang="pt-BR" lang="pt-BR" aria-current="page"','href="../index.html" hreflang="pt-BR" lang="pt-BR"')
 result=result.replace('href="en/index.html" hreflang="en" lang="en"', 'href="../en/index.html" hreflang="en" lang="en"'+(' aria-current="page"' if lang=='en' else ''))
 result=result.replace('href="es/index.html" hreflang="es" lang="es"', 'href="../es/index.html" hreflang="es" lang="es"'+(' aria-current="page"' if lang=='es' else ''))
 result=result.replace("const languagePaths={pt:'index.html',en:'en/index.html',es:'es/index.html'};", "const languagePaths={pt:'../index.html',en:'../en/index.html',es:'../es/index.html'};")
 result=result.replace("Intl.NumberFormat('pt-BR')", f"Intl.NumberFormat('{ 'en-US' if lang=='en' else 'es-ES'}')").replace("Intl.NumberFormat('pt-BR',", f"Intl.NumberFormat('{ 'en-US' if lang=='en' else 'es-ES'}',")
 result=result.replace('src="dados/','src="../dados/')
 result=result.replace('href="project.css"','href="../project.css"')
 result=result.replace('href="cid_search.css?v=20261221-sexo-r2-cid"','href="../cid_search.css?v=20261221-sexo-r2-cid"')
 result=result.replace('href="global_navigation.css?v=20261221-sexo-r2-sidebar"','href="../global_navigation.css?v=20261221-sexo-r2-sidebar"')
 result=result.replace('href="journey.css"','href="../journey.css"')
 result=result.replace('href="glossary.css"','href="../glossary.css"')
 result=result.replace('href="integrated_context.css"','href="../integrated_context.css"')
 result=result.replace('href="query_share.css?v=20261221-sexo-r2-share"','href="../query_share.css?v=20261221-sexo-r2-share"')
 result=result.replace('href="custom_report.css?v=20261221-sexo-r2-custom"','href="../custom_report.css?v=20261221-sexo-r2-custom"')
 result=render_help_markers(result,lang)
 result=result.replace('src="journey_entry.js?v=20261221-sexo-r2-custom"','src="../journey_entry.js?v=20261221-sexo-r2-custom"')
 result=result.replace('data-context-href="inicio.html">Início</a>', 'data-context-href="inicio.html">'+('Home' if lang=='en' else 'Inicio')+'</a>')
 result=result.replace('>Início do Observatório</a>', '>'+('Observatory home' if lang=='en' else 'Inicio del Observatorio')+'</a>')
 result=result.replace('>Guia de primeiros passos</a>', '>'+('Getting started' if lang=='en' else 'Guía de primeros pasos')+'</a>')
 result=result.replace('src="project_navigation.js?v=20261221-sexo-r2-sidebar"','src="../project_navigation.js?v=20261221-sexo-r2-sidebar"')
 page={'en':'about.html','es':'acerca.html'}[lang]
 result=result.replace('href="sobre.html" data-context-href="sobre.html"',f'href="{page}" data-context-href="{page}"')
 cite_page={'en':'cite.html','es':'citar.html'}[lang]
 result=result.replace('href="citar.html" data-context-href="citar.html"',f'href="{cite_page}" data-context-href="{cite_page}"')
 for file in ('territorial_loader.js','territorial_cid_pt.js','territorial_cid_locales.js','territorial_texts.js','territorial_report.js','territorial_map.js','territorial_comparison.js','territorial_trends.js','standard_population.js','territorial_standardized.js','territorial_filter.js'):
  result=result.replace(f'src="{file}"',f'src="../{file}"')
 for file in ('audit_sim.py','neonatal_sinasc.py','build_data.py'):
  result=result.replace(f'href="{file}"',f'href="../{file}"')
 result=result.replace('const datasets=window.MORTALIDADE_DATA||{};',f"const datasets=window.localizeMortalityData(window.MORTALIDADE_DATA||{{}},'{lang}');")
 note={'en':'Category descriptions, analytical text and reference titles are translations of the Portuguese report; source documents remain in their original language. ICD-10 codes and all numerical results are unchanged.','es':'Las descripciones de categorías, los textos analíticos y los títulos de referencias son traducciones del informe en portugués; los documentos fuente conservan su idioma original. Los códigos CIE-10 y todos los resultados numéricos no cambian.'}[lang]
 result=result.replace('<article class="panel refs"><ol>',f'<article class="panel refs"><p class="muted">{note}</p><ol>')
 result=install_report_header(result,lang)
 folder=ROOT/lang;folder.mkdir(exist_ok=True);(folder/'index.html').write_text(result)
 print(lang,len(result.encode()))
