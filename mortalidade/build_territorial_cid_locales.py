"""Build EN/ES names for the 506 ranked ICD-10 codes; no data recoding.

Usage:
  python mortalidade/build_territorial_cid_locales.py icd102008enMeta.zip icd102019enMeta.zip cie-10.csv

Source URLs, pinned hashes and limits documented in TERRITORIAL_LOCALES.md.
The Spanish CSV is a public secondary reference, not an official edition.
"""
from pathlib import Path
import csv
import hashlib
import io
import json
import re
import sys
import zipfile

ROOT = Path(__file__).resolve().parent
SOURCES = (
    ('WHO_ICD10_2008_EN', '26f8889eff9d33bf86c64ecf9b82df28f4292b11fc1c812334bc922529dc707b'),
    ('WHO_ICD10_2019_EN', 'a9fa787fa79076e199e46ca645bbc076449853e93e62cd3b2050b96dc96bbc1d'),
    ('ES_CIE10_PUBLIC_REFERENCE', 'c3963d12c44706be2bc629c2beb401cd249a51db45cc24a4e22198f771824765'),
)
assert len(sys.argv) == 4, __doc__
data = [Path(p).read_bytes() for p in sys.argv[1:]]
for (name, sha), b in zip(SOURCES, data):
    assert hashlib.sha256(b).hexdigest() == sha, f'Unexpected {name} source'

def clean(s):
    return ' '.join(s.replace('\u00ad', '').split())

def english(b, member, encoding):
    with zipfile.ZipFile(io.BytesIO(b)) as z:
        rows = list(csv.reader(z.read(member).decode(encoding).splitlines(), delimiter=';'))
    categories = [r for r in rows if len(r) > 8 and r[0] == '3']
    out = {r[6]: clean(r[8]) for r in categories}
    assert len(out) == len(categories)
    assert all(re.fullmatch('[A-Z][0-9]{2}', k) and v for k, v in out.items())
    return out

en08 = english(data[0], 'categories.txt', 'cp1252')
en19 = english(data[1], 'icd102019syst_codes.txt', 'utf-8-sig')
pt_js = (ROOT/'territorial_cid_pt.js').read_text()
pt = json.loads(pt_js.split('const data=', 1)[1].split(';\nif(', 1)[0])
codes = sorted(pt)
assert len(codes) == 506
es = {}
for row in csv.DictReader(io.StringIO(data[2].decode('utf-8-sig'))):
    k = row['code']
    if k not in pt:
        continue
    assert k not in es and row['source'] == 'icdcode.info'
    es[k] = clean(row['description'])

# The 2008 reference is chosen to preserve historic A90/A91 and the meaning
# of the original Brazilian reference. A97 was not in that edition.
assert set(codes) - en08.keys() == {'A97'}
assert set(codes) - es.keys() == {'A97'}
assert en19['A97'] == 'Dengue'
es['A97'] = 'Dengue'  # same term in Spanish; see WHO 2019 and source note
out = {'en': {k: en19[k] if k == 'A97' else en08[k] for k in codes},
       'es': {k: es[k] for k in codes}}
assert all(set(d)==set(pt) and all(d.values()) for d in out.values())
js = '/* Category descriptions by language; sources and limitations: TERRITORIAL_LOCALES.md. */\n'
js += '(function(root){const data='+json.dumps(out,ensure_ascii=False,indent=2)+';\n'
js += 'if(typeof module==="object"&&module.exports)module.exports=data;else root.MortalidadeCidLocales=data;})(typeof globalThis!=="undefined"?globalThis:this);\n'
(ROOT/'territorial_cid_locales.js').write_text(js)
print('Generated', {lang: len(d) for lang,d in out.items()})
