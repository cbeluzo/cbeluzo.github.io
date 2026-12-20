"""Common static masthead for the seven Observatory destinations, PT/EN/ES."""
from html import escape
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PAGES = {
    "pt": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"sobre.html","cite":"citar.html"},
    "en": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"about.html","cite":"cite.html"},
    "es": {"home":"inicio.html","report":"index.html","method":"index.html","guide":"guia.html","explore":"explorar.html","glossary":"glossario.html","about":"acerca.html","cite":"citar.html"},
}
ORDER = ("home","report","method","guide","glossary","about","cite")
LABELS = {
    "pt": ("Início","Relatório","Metodologia","Guia","Glossário","Sobre","Como citar"),
    "en": ("Home","Report","Methodology","Guide","Glossary","About","How to cite"),
    "es": ("Inicio","Informe","Metodología","Guía","Glosario","Acerca de","Cómo citar"),
}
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
    files=PAGES[lang]; nav=[]
    for key,label in zip(ORDER,LABELS[lang]):
        target=files[key]
        href=target
        if key in ("report","method"):
            href+="?"+DEFAULT_QUERY+("#territorialMethods" if key=="method" else "")
        current=' aria-current="page"' if key==page else ' aria-current="location"' if page=="explore" and key=="guide" else ''
        ident={"about":"aboutLink","cite":"citeLink","guide":"guideLink"}.get(key) if page=="report" else None
        ident_attr=f' id="{ident}"' if ident else ''
        # Keep the existing context attribute on report links consumed by the legacy contract.
        compat=f' data-context-href="{target}"' if ident else ''
        nav.append(f'<a{ident_attr} href="{escape(href)}"{compat} data-om-nav="{key}" data-om-target="{target}"{current}>{escape(label)}</a>')
    locale=[]
    for l in ("pt","en","es"):
        path=PAGES[l][page]
        target=path if l==lang else ("" if lang=="pt" else "../")+("" if l=="pt" else l+"/")+path
        if page=="guide":target+="#passo-1"
        hooks={"home":' data-language="'+l+'"',"guide":' data-guide-lang',"explore":' data-explore-lang',"glossary":' data-glossary-lang',"about":f' data-context-href="{target}"',"cite":f' data-context-href="{target}" data-cite-lang="{l}"',"report":f' id="lang{l.title()}"'}[page]
        current=' aria-current="page"' if l==lang else ''
        locale.append(f'<a{hooks} href="{escape(target)}" hreflang="{LANG[l]}" lang="{LANG[l]}" title="{LANG_NAME[l]}" aria-label="{LANG_NAME[l]}"{current}>{FLAGS[l]}<span>{l.upper()}</span></a>')
    local=f'<div class="om-global-local">{secondary}</div>' if secondary else ''
    return ('<!-- om-global-nav:start -->'
            f'<header class="top om-global-header" id="omGlobalHeader"><div class="om-global-inner">'
            f'<div class="om-global-topline"><a class="om-global-brand" href="inicio.html" data-om-nav="home" data-om-target="inicio.html"><span class="om-global-mark" aria-hidden="true">▥</span><span>{TITLES[lang]}</span></a>'
            f'<div class="language-selection om-global-languages" role="navigation" aria-label="{LANG_LABEL[lang]}">{"".join(locale)}</div></div>'
            f'<nav id="projectNav" class="om-global-links" aria-label="{NAV_LABEL[lang]}">{"".join(nav)}</nav>{local}</div></header>'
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
