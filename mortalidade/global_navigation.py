"""Common collapsible side navigation and curated header highlights, PT/EN/ES."""
from html import escape
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAGES = {
    "pt": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"sobre.html","cite":"citar.html"},
    "en": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"about.html","cite":"cite.html"},
    "es": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"acerca.html","cite":"citar.html"},
}
ORDER = ("home","report","comparison","map","series","standard","explore","method","guide","glossary","about","cite")
HIGHLIGHTS = ("report","explore","guide")
MODULES = {"comparison":("cmp=1","comparisonHost"),"map":("cmp=1&cmp_map=1","mapHost"),"series":("serie=1","trendHost"),"standard":("pad=1","stdHost")}
LABELS = {
    "pt": ("Início","Relatório","Comparação geográfica","Mapa por UF","Série histórica","Padronização por idade","Exploração guiada","Metodologia","Guia","Glossário","Sobre","Como citar"),
    "en": ("Home","Report","Geographic comparison","Map by state","Time series","Age standardisation","Guided exploration","Methodology","Guide","Glossary","About","How to cite"),
    "es": ("Inicio","Informe","Comparación geográfica","Mapa por UF","Serie histórica","Estandarización por edad","Exploración guiada","Metodología","Guía","Glosario","Acerca de","Cómo citar"),
}
MENU = {"pt":("Menu","Navegação principal","Análise e exploração","Referência e apoio","Em destaque","Recolher menu"),"en":("Menu","Main navigation","Analysis and exploration","Reference and help","Featured pages","Collapse menu"),"es":("Menú","Navegación principal","Análisis y exploración","Referencia y ayuda","Páginas destacadas","Contraer menú")}
NAV_ICONS = {"home":"⌂","report":"▥","comparison":"⇄","map":"▧","series":"▤","standard":"≋","explore":"↗","method":"≡","guide":"?","glossary":"Aa","about":"i","cite":"❞"}
NAV_REV = "20261220-sidebar-r1"
TITLES = {"pt":"Observatório da Mortalidade","en":"Mortality Observatory","es":"Observatorio de la Mortalidad"}
NAV_LABEL = {"pt":"Navegação do Observatório","en":"Observatory navigation","es":"Navegación del Observatorio"}
LANG_LABEL = {"pt":"Idioma da página","en":"Page language","es":"Idioma de la página"}
LOCAL_LABEL = {"pt":"Navegação contextual","en":"Contextual navigation","es":"Navegación contextual"}
LANG = {"pt":"pt-BR","en":"en","es":"es"}
LANG_NAME = {"pt":"Português","en":"English","es":"Español"}
DEFAULT_QUERY = "ano=2025&uf=0&grupo=all"
FLAGS = {'pt': '<svg class="flag" viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#009c3b"/><path fill="#ffdf00" d="M14 2 26 10 14 18 2 10Z"/><circle cx="14" cy="10" r="5.2" fill="#002776"/><path d="M9 8a15 15 0 0 1 10 4" stroke="#fff" stroke-width="1.25" fill="none"/><g fill="#fff"><circle cx="12" cy="12" r=".38"/><circle cx="14" cy="13.2" r=".38"/><circle cx="16.2" cy="12.7" r=".38"/><circle cx="15" cy="8" r=".35"/></g></svg>', 'en': '<svg class="flag" viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#012169"/><path d="M0 0 28 20M28 0 0 20" stroke="#fff" stroke-width="4"/><path d="M0 0 28 20M28 0 0 20" stroke="#c8102e" stroke-width="1.5"/><path d="M14 0v20M0 10h28" stroke="#fff" stroke-width="6"/><path d="M14 0v20M0 10h28" stroke="#c8102e" stroke-width="3.5"/></svg>', 'es': '<svg class="flag" viewBox="0 0 28 20" aria-hidden="true" focusable="false"><rect width="28" height="20" fill="#aa151b"/><path fill="#f1bf00" d="M0 5h28v10H0z"/><path fill="#aa151b" d="M8 8h5v3.8Q10.5 14 8 11.8z"/><path d="M9 7.4h3M10.5 8v4.5" stroke="#aa151b" stroke-width=".7"/><path d="M10.6 9h1.5v2.2h-1.5z" fill="#f1bf00"/></svg>'}

def render_header(lang, page, secondary=""):
    """Render identical primary destinations; retain page-specific language state hooks."""
    files=PAGES[lang]; nav=[]; highlights=[]; labels=dict(zip(ORDER,LABELS[lang]))
    def link(key,highlight=False):
        target=files["report"] if key in MODULES else files[key]
        href=target
        if key in ("report","method"):
            href+="?"+DEFAULT_QUERY+("#territorialMethods" if key=="method" else "")
        if key in MODULES:
            params,anchor=MODULES[key]; href+="?"+DEFAULT_QUERY+"&"+params+"#"+anchor
        current=' aria-current="page"' if key==page else ''
        ident={"about":"aboutLink","cite":"citeLink","guide":"guideLink"}.get(key) if page=="report" and not highlight else None
        ident_attr=f' id="{ident}"' if ident else ''
        compat=f' data-context-href="{target}"' if ident else ''
        icon='' if highlight else f'<span class="om-nav-icon" aria-hidden="true">{NAV_ICONS[key]}</span>'
        css=' class="om-nav-module"' if key in MODULES else ''
        return f'<a{ident_attr}{css} href="{escape(href)}"{compat} data-om-nav="{key}" data-om-target="{target}"{current}>{icon}<span>{escape(labels[key])}</span></a>'
    for key in ORDER:
        if key=="report":nav.append(f'<span class="om-nav-section">{MENU[lang][2]}</span>')
        if key=="method":nav.append(f'<span class="om-nav-section">{MENU[lang][3]}</span>')
        nav.append(link(key))
    highlights=[link(key,True) for key in HIGHLIGHTS]
    locale=[]
    for l in ("pt","en","es"):
        path=PAGES[l][page]
        target=path if l==lang else ("" if lang=="pt" else "../")+("" if l=="pt" else l+"/")+path
        if page=="guide":target+="#passo-1"
        hooks={"home":' data-language="'+l+'"',"guide":' data-guide-lang',"explore":' data-explore-lang',"glossary":' data-glossary-lang',"about":f' data-context-href="{target}"',"cite":f' data-context-href="{target}" data-cite-lang="{l}"',"report":f' id="lang{l.title()}"'}[page]
        current=' aria-current="page"' if l==lang else ''
        locale.append(f'<a{hooks} href="{escape(target)}" hreflang="{LANG[l]}" lang="{LANG[l]}" title="{LANG_NAME[l]}" aria-label="{LANG_NAME[l]}"{current}>{FLAGS[l]}<span>{l.upper()}</span></a>')
    local=f'<div class="om-global-local">{secondary}</div>' if secondary else ''
    menu,main,_,__,featured,close=MENU[lang]
    return ('<!-- om-global-nav:start -->'
            f'<header class="top om-global-header" id="omGlobalHeader"><div class="om-global-inner">'
            f'<div class="om-global-topline"><details id="omNavDisclosure" class="om-nav-disclosure">'
            f'<summary id="omNavToggle" aria-controls="projectNav"><span class="om-toggle-icon" aria-hidden="true">☰</span><span>{menu}</span></summary>'
            f'<nav id="projectNav" class="om-global-links" aria-label="{NAV_LABEL[lang]}">'
            f'<div class="om-nav-title"><span>{main}</span><button type="button" id="omNavClose" hidden aria-label="{close}">×</button></div>{"".join(nav)}</nav></details>'
            f'<a class="om-global-brand" href="inicio.html" data-om-nav="home" data-om-target="inicio.html"><span class="om-global-mark" aria-hidden="true">▥</span><span>{TITLES[lang]}</span></a>'
            f'<div class="language-selection om-global-languages" role="navigation" aria-label="{LANG_LABEL[lang]}">{"".join(locale)}</div></div>'
            f'<nav id="omHighlights" class="om-global-highlights" aria-label="{featured}">{"".join(highlights)}</nav>{local}</div></header>'
            '<!-- om-global-nav:end -->')

def install_report_header(html,lang):
    """Regenerate only the report masthead, keeping the legacy anchor menu."""
    if '<!-- om-global-nav:start -->' in html:
        pattern=r'<!-- om-global-nav:start -->.*?<!-- om-global-nav:end -->'
    else:
        pattern=r'<div class="top"><div class="shell">.*?(?=<header class="hero">)'
    m=re.search(pattern,html,re.S)
    if not m: raise ValueError("report masthead missing")
    national=re.search(r'<nav id="nationalNav".*?</nav>',m.group(),re.S)
    if not national: raise ValueError("legacy report navigation missing")
    return html[:m.start()]+render_header(lang,"report",national.group())+"\n"+html[m.end():].lstrip("\n")

if __name__=="__main__":
    p=ROOT/"index.html"
    p.write_text(install_report_header(p.read_text(),"pt"))
