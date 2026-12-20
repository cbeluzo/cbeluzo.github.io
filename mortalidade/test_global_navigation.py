"""Static navigation and destination contract across the 21 generated pages."""
import unittest
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, parse_qs
from global_navigation import PAGES, ORDER, LABELS, DEFAULT_QUERY, HIGHLIGHTS, MODULES, NAV_REV

ROOT=Path(__file__).resolve().parent

class HeaderParser(HTMLParser):
    def __init__(self, html):
        super().__init__(); self.ids=[]; self.links=[]; self.languages=[]; self.primary=False; self.featured=False; self.highlights=[]; self.masthead=False; self.assets=[]
        self.feed(html)
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='header' and a.get('id')=='omGlobalHeader':self.masthead=True
        if tag=='nav' and a.get('id')=='projectNav':self.primary=True
        if tag=='nav' and a.get('id')=='omHighlights':self.featured=True
        if tag=='a' and self.primary:self.links.append(a)
        if tag=='a' and self.featured:self.highlights.append(a)
        if tag=='a' and self.masthead and 'hreflang' in a:self.languages.append(a)
        if tag in ('link','script'):self.assets.append(a.get('href',a.get('src','')))
    def handle_endtag(self, tag):
        if tag=='nav':self.primary=False; self.featured=False
        if tag=='header':self.masthead=False

class NavigationContract(unittest.TestCase):
    def test_pages(self):
        for lang, pages in PAGES.items():
            folder=ROOT if lang=='pt' else ROOT/lang
            for key,name in pages.items():
                if key=='method':continue
                with self.subTest(lang=lang, page=key):
                    source=(folder/name).read_text(); p=HeaderParser(source)
                    self.assertEqual(p.ids.count('omGlobalHeader'),1)
                    self.assertEqual(p.ids.count('projectNav'),1)
                    self.assertEqual([a['data-om-nav'] for a in p.links],list(ORDER))
                    self.assertEqual(sum('aria-current' in a for a in p.links),1)
                    self.assertEqual(next(a['data-om-nav'] for a in p.links if 'aria-current' in a),key)
                    self.assertEqual([a['data-om-nav'] for a in p.highlights],list(HIGHLIGHTS))
                    self.assertEqual(sum('aria-current' in a for a in p.highlights),int(key in HIGHLIGHTS))
                    self.assertEqual(p.ids.count('omNavDisclosure'),1)
                    self.assertEqual(p.ids.count('omNavToggle'),1)
                    self.assertEqual(len(p.languages),3)
                    self.assertEqual(sum('aria-current' in a for a in p.languages),1)
                    for a in p.links+p.highlights:
                        u=urlsplit(a['href'])
                        self.assertFalse(u.netloc or u.scheme)
                        self.assertEqual(u.path,pages['report' if a['data-om-nav'] in MODULES else a['data-om-nav']])
                        self.assertTrue((folder/u.path).is_file())
                        if a['data-om-nav'] in ('report','method'): self.assertEqual(u.query,DEFAULT_QUERY)
                        if a['data-om-nav'] in MODULES:
                            params,anchor=MODULES[a['data-om-nav']]
                            self.assertEqual(u.query,DEFAULT_QUERY+'&'+params)
                            self.assertEqual(u.fragment,anchor)
                        if a['data-om-nav']=='method':
                            self.assertEqual(u.fragment,'territorialMethods')
                    for a in p.languages:
                        self.assertTrue((folder/urlsplit(a['href']).path).is_file())
                    self.assertTrue(any(x.endswith('global_navigation.css?v='+NAV_REV) for x in p.assets))
                    self.assertTrue(key=='report' or any(x.endswith('project_navigation.js?v='+NAV_REV) for x in p.assets))
                    if key=='report':
                        for id in ['nationalNav','langPt','langEn','langEs','aboutLink','citeLink','guideLink','territorialMethods','metodo']:
                            self.assertEqual(p.ids.count(id),1,id)
                    self.assertEqual(len(p.ids),len(set(p.ids)), 'duplicate ID')

if __name__=='__main__':unittest.main()
