"""Generate PT category names used by territorial-v1 rankings from the verified mirrored CSV.
Usage: python mortalidade/build_territorial_cid_pt.py CID-10-CATEGORIAS.CSV
The original archive was unavailable during stage 08. Two public repository copies
of the extracted category table have identical bytes; see TERRITORIAL_REPORTS.md.
"""
import base64
import csv
import gzip
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HASH = '173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9'
csv_bytes = Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(csv_bytes).hexdigest() == HASH, 'Unexpected category table'
rows = list(csv.DictReader(csv_bytes.decode('latin-1').splitlines(), delimiter=';'))
dictionary = {row['CAT']: row['DESCRICAO'] for row in rows}
assert len(dictionary) == len(rows) == 2045
assert all(re.fullmatch(r'[A-Z][0-9]{2}', k) and v for k, v in dictionary.items())
dictionary['A97'] = 'Dengue'  # WHO ICD-10 2019 https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97
dictionary.update(SEM='Causa básica ausente (residual)', INV='Formato de causa inválido (residual)')
files = list((ROOT / 'dados/territorial/v1').glob('*/*.json'))
assert len(files) == 528
codes = set()
for f in files:
    payload = json.loads(gzip.decompress(base64.b64decode(json.loads(f.read_text())['data'])))
    t = payload['territory']
    codes.update(r['code'] for p in [t['overall'], *t['profiles'], t['older90plus']] for r in p['top'])
assert len(codes) == 506
assert not codes - dictionary.keys(), codes - dictionary.keys()
out = {code: dictionary[code] for code in sorted(codes)}
# Script usable both on GitHub Pages and in Node tests. Keep dictionary separate for stage 09.
js = '/* Territorial CID-10 category descriptions · source and reproduction: TERRITORIAL_REPORTS.md. */\n'
js += '(function(root){const data='+json.dumps(out,ensure_ascii=False,sort_keys=True,indent=2)+';\n'
js += 'if(typeof module==="object"&&module.exports)module.exports=data;else root.MortalidadeCidPT=data;})(typeof globalThis!=="undefined"?globalThis:this);\n'
(ROOT / 'territorial_cid_pt.js').write_text(js)
print(f'Generated {len(out)} ranked category descriptions')
