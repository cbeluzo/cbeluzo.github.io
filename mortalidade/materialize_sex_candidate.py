"""Verify and materialize only the experimental aggregates, never overwrite public data."""
import argparse, json, hashlib, zipfile
from pathlib import Path
def sha(b): return hashlib.sha256(b).hexdigest()
PIN={'manifest.json':'7e2b758d07e258ca659dbc4ffdfacbae62e167711097569ec603296aed4b16b1',
'revised_base/manifest.json':'b4c6136f2dcdbf455862cd334108689aabc6e0e6c49ecd86b4faad844c2a06c8',
'revised_60plus/manifest.json':'688effe8d82cf32397d339f19e8291defa77ec37267558adc6ce48051bcbf625',
'poisson_counts.json':'3e97fb4cfc04561f3d17fc90aae7dfb757d7db01648e5115caab7621c286114c',
'aggregate_limits.json':'3c054842aeb01bedb906b1eb0bcd702520ab0be4de985b12074a44edf1c031ff'}
def materialize(source,dest):
    archive=zipfile.ZipFile(source) if source.is_file() else None
    read=archive.read if archive else lambda n:(source/n).read_bytes()
    pending=dict(PIN)
    for name in list(PIN)[:3]:
        data=read(name)
        if sha(data)!=PIN[name]: raise ValueError(name)
        manifest=json.loads(data)
        for year,entry in manifest['years'].items():
            for code,m in entry['files'].items():
                prefix='' if name=='manifest.json' else name.split('/')[0]+'/'
                pending[prefix+m['path']]=m['stored_sha256']
    if len(pending)!=599: raise ValueError(f'Wrong file count: {len(pending)}')
    for name,digest in pending.items():
        data=read(name)
        if sha(data)!=digest: raise ValueError(name)
        out=dest/name
        if not out.resolve().is_relative_to(dest.resolve()): raise ValueError(name)
        out.parent.mkdir(parents=True,exist_ok=True)
        out.write_bytes(data)
    print(f'Verified {len(pending)} files in {dest}')
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('--destination',type=Path,default=Path(__file__).parent/'dados/territorial/sex_candidate_r2')
    args=p.parse_args();materialize(args.source,args.destination)
