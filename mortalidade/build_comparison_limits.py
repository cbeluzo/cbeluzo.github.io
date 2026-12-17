"""Build exact Garwood 95% count limits for non-ranked cause cells and zero.
The original territorial shards and manifest are unchanged.
"""
from pathlib import Path
import base64
import gzip
import hashlib
import json
import sys
import numpy as np
from scipy.stats import chi2

ROOT=Path(__file__).resolve().parent
BASE=ROOT/'dados/territorial/v1'
OUT=ROOT/'dados/territorial/comparison_v1/poisson_counts.json'
manifest_bytes=(BASE/'manifest.json').read_bytes()
manifest=json.loads(manifest_bytes)
counts={0}
verified=0
for year,info in manifest['years'].items():
    for code,meta in info['files'].items():
        raw=gzip.decompress(base64.b64decode(json.loads((BASE/meta['path']).read_text())['data']))
        assert hashlib.sha256(raw).hexdigest()==meta['raw_sha256']
        p=json.loads(raw);assert str(p['year'])==year and p['code']==code
        t=p['territory']
        for g in [t['overall'],*t['profiles'],t['older90plus']]:
            if g['denominator'] is None:
                continue
            ranked={r['code'] for r in g['top']}
            for k,n in g['counts'].items():
                if k not in ranked:
                    assert type(n) is int and n>0
                    counts.add(n)
        verified+=1
assert verified==528
# Identical formula to territorial_indicators.py, stage 05.
ns=np.asarray(sorted(counts),dtype=np.int64)
lower=np.zeros(len(ns),dtype=float)
lower[1:]=chi2.ppf(.025,2*ns[1:])/2
upper=chi2.ppf(.975,2*(ns+1))/2
payload={'schema_version':1,'method':'Garwood two-sided 95% Poisson count limits',
         'territorial_manifest_sha256':hashlib.sha256(manifest_bytes).hexdigest(),
         'count_limits':[[int(n),float(lo),float(hi)] for n,lo,hi in zip(ns,lower,upper)]}
data=(json.dumps(payload,ensure_ascii=False,separators=(',',':'),allow_nan=False)+'\n').encode()
if '--verify' in sys.argv:
    assert OUT.read_bytes()==data,'Lookup differs from reproduced SciPy limits'
else:
    OUT.parent.mkdir(exist_ok=True,parents=True)
    OUT.write_bytes(data)
print(json.dumps({'shards':verified,'unique_counts':len(ns),'bytes':len(data),
                  'sha256':hashlib.sha256(data).hexdigest(),'manifest_sha256':payload['territorial_manifest_sha256']}))
