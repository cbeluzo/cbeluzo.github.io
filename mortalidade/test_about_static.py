"""Offline editorial regression for the three localized About pages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import unittest
import build_about as about

# Independently specified editorial acceptance list; the Lattes CV is the
# documented source for the seminar, not a proceedings or event-program link.
EXPECTED = (
    ('2019', 'https://doi.org/10.18063/ijps.v5i2.1130'),
    ('2020', 'https://doi.org/10.1016/j.dib.2020.106093'),
    ('2020', 'https://doi.org/10.1016/j.imu.2020.100398'),
    ('2022', 'https://www.encontro2022.abep.org.br/conteudo/view?ID_CONTEUDO=1998'),
    ('2022', 'https://proceedings.science/proceedings/alap-2022/paper/153890?lang=es'),
    ('2022', 'https://chuva-inc.github.io/galoa-static-files/realm/alap/PROGRAMACION_ALAP%202022.pdf#page=38'),
    ('2024', 'https://www.nepo.unicamp.br/ano/2024/'),
    ('2025', 'https://higherlogicdownload.s3.amazonaws.com/POPULATIONASSOCIATION/3e04a602-09fe-49d8-93e4-1dd0069a7f14/UploadedFiles/5OPsevlrTli2bk84jFBs_PAA2025ProgramBook_Final.pdf#page=102'),
    ('2025', 'https://lattes.cnpq.br/0351306309236913'),
    ('2026', 'https://www.even3.com.br/anais/cobicet2026-628540/1640153-modelagem-de-dados-relacional-dos-microdados-do-sinasc-como-ferramenta-de-suporte-para-analise-de-indicadores/'),
    ('2026', 'https://proceedings.science/proceedings/alap-2026/paper/226626'),
    ('2026', 'https://proceedings.science/proceedings/abep-2026/paper/227550'),
)
TYPES = {
    'pt': ('Artigo','Artigo de dados','Artigo','Minicurso','Trabalho em anais','Trabalho em anais','Tese de doutorado','Resumo expandido / apresentação','Seminário','Trabalho em anais','Trabalho em anais','Trabalho em anais'),
    'en': ('Journal article','Data article','Journal article','Short course','Conference proceedings','Conference proceedings','Doctoral dissertation','Extended abstract / presentation','Seminar','Conference proceedings','Conference proceedings','Conference proceedings'),
    'es': ('Artículo','Artículo de datos','Artículo','Minicurso','Trabajo en actas','Trabajo en actas','Tesis doctoral','Resumen ampliado / presentación','Seminario','Trabajo en actas','Trabajo en actas','Trabajo en actas'),
}

class EditorialParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_research = False
        self.in_meta = False
        self.in_title = False
        self.entries = []
        self.internal = []
        self.lang = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'ul' and a.get('class') == 'research-list':
            self.in_research = True
        if self.in_research:
            if tag == 'li':
                self.entries.append({'meta':'','title':'','href':None,'extra':[]})
            if tag == 'div' and a.get('class') == 'publication-info':
                self.in_meta = True
            if tag == 'h3':
                self.in_title = True
            if tag == 'a':
                if self.in_title:
                    self.entries[-1]['href'] = a['href']
                else:
                    self.entries[-1]['extra'].append(a['href'])
        if tag in ('a', 'script', 'link'):
            url = a.get('href') or a.get('src') or ''
            if url and not urlsplit(url).scheme and not url.startswith('#'):
                self.internal.append(url)

    def handle_endtag(self, tag):
        if tag == 'ul':
            self.in_research = False
        if tag == 'div':
            self.in_meta = False
        if tag == 'h3':
            self.in_title = False

    def handle_data(self, data):
        if self.in_meta:
            self.entries[-1]['meta'] += data
        if self.in_title:
            self.entries[-1]['title'] += data

class AboutEditorial(unittest.TestCase):
    def test_pages(self):
        for lang, rel in about.PATHS.items():
            with self.subTest(lang=lang):
                path = about.ROOT / rel
                html = path.read_text()
                self.assertEqual(html, about.render(lang))
                parser = EditorialParser()
                parser.feed(html)
                self.assertEqual(parser.lang, about.LANG[lang])
                self.assertEqual(tuple((item['meta'][:4],item['href']) for item in parser.entries), EXPECTED)
                self.assertEqual(tuple(item['meta'].rsplit(' · ',1)[1] for item in parser.entries),TYPES[lang])
                self.assertEqual(parser.entries[5]['extra'], ['https://proceedings.science/proceedings/100294/_papers/153783/download/fulltext_file1/galoa-proceedings-alap-2022-maternal-and-assistance-profile-associated-with-neonatal-mortali.pdf#page=1'])
                self.assertTrue(all(not item['extra'] for i,item in enumerate(parser.entries) if i!=5))
                self.assertEqual(html.count('class="panel project-entry"'), 4)
                self.assertIn('id="projects-title"', html)
                self.assertIn('class="project-topics"', html)
                for url in (
                    'https://laddem.nepo.unicamp.br:8890/',
                    'https://plataformasami.com.br/',
                    'https://malaria.nepo.unicamp.br/',
                    'https://www.youtube.com/watch?v=El3yzPkaaB0',
                    'https://www.linkedin.com/in/cbeluzo/',
                ):
                    self.assertIn(f'href="{url}"', html)
                self.assertNotIn('PAA2023Program_Final', html)
                self.assertTrue(all(item['title'].strip() for item in parser.entries))
                for link in parser.internal:
                    self.assertTrue((path.parent / urlsplit(link).path).is_file(), (lang, link))
                self.assertNotIn('/dados/', html)
                self.assertNotIn('.xml', html)

if __name__ == '__main__':
    unittest.main()
