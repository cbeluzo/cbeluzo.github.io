"""Generate citation metadata exclusively from the verified experimental manifests."""
import argparse, hashlib, json, re
from pathlib import Path
from materialize_sex_candidate import PIN
ROOT=Path(__file__).parent
def generate(root,archive):
    if not re.fullmatch('[a-f0-9]{40}',archive):
        raise ValueError('An immutable archive commit is required')
    base=root/'v1'; plus=root/'60plus_r1'; candidate=root/'sex_candidate_r2'
    def read(path,expected):
        data=path.read_bytes()
        if hashlib.sha256(data).hexdigest()!=expected: raise ValueError(f'Hash mismatch: {path}')
        return json.loads(data)
    m=read(candidate/'manifest.json',PIN['manifest.json'])
    old=read(base/'manifest.json',m['frozen_base_manifest_sha256'])
    oldplus=read(plus/'manifest.json',m['frozen_plus_manifest_sha256'])
    rev=read(candidate/'revised_base/manifest.json',PIN['revised_base/manifest.json'])
    revplus=read(candidate/'revised_60plus/manifest.json',PIN['revised_60plus/manifest.json'])
    if set(m['years'])!=set(old['years']) or len(m['years'])!=16: raise ValueError('Year coverage')
    out={'version':'sexo-r2','dataVersion':m['version'],'status':m['status'],'archive':archive,'manifestHash':PIN['manifest.json'],
         'lookupHash':PIN['poisson_counts.json'],'aggregateLookupHash':PIN['aggregate_limits.json'],
         'standardPopulationHash':m['standard_population_sha256'],'years':{}}
    for y,entry in m['years'].items():
        b=(rev if y=='2025' else old)['years'][y];p=(revplus if y=='2025' else oldplus)['years'][y]
        if set(entry['files'])!=set(b['files']) or set(b['files'])!=set(p['files']) or len(b['files'])!=33: raise ValueError('Territory coverage')
        sources=b['source_hashes']
        if set(sources.values())!=set(entry['verified_sources'].values()):raise ValueError('Source hashes differ')
        out['years'][y]={'status':entry['data_status'],'revision':entry['edition'],'baseManifest':entry['base_manifest_sha256'],
          'plusManifest':entry['plus_manifest_sha256'],'sources':sources,
          'files':{c:[f['raw_sha256'],b['files'][c]['raw_sha256'],p['files'][c]['raw_sha256']] for c,f in entry['files'].items()}}
    return '/* Generated from pinned manifests. Archived aggregates only; do not edit. */\n(function(root,data){if(typeof module===\'object\'&&module.exports)module.exports=data;else root.MortalidadeSexCitation=data;})(typeof globalThis!==\'undefined\'?globalThis:this,'+json.dumps(out,ensure_ascii=False,separators=(',',':'),sort_keys=True)+');\n'
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--archive',required=True);p.add_argument('--check',action='store_true');args=p.parse_args()
    out=ROOT/'sex_citation_catalog.js';text=generate(ROOT/'dados/territorial',args.archive)
    if args.check:
        if out.read_text()!=text:raise ValueError('Citation catalog differs from manifests')
    else:out.write_text(text)
