"""Build independently loadable, losslessly compressed year/territory JSON shards."""
from __future__ import annotations

import argparse
import base64
import gzip
import hashlib
import json
from pathlib import Path

HERE = Path(__file__).parent
YEARS = tuple(range(2010,2026))
GEOS = ('0','1','2','3','4','5','11','12','13','14','15','16','17','21','22','23','24','25','26','27','28','29','31','32','33','35','41','42','43','50','51','52','53')
VERSION = 'territorial-v1'
ENCODING = 'gzip+base64'


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def canonical(obj):
    return (json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)+'\n').encode('utf-8')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def check(actual,expected,message):
    if actual!=expected:
        raise ValueError(message)


def write(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    temp=path.with_suffix('.tmp')
    temp.write_bytes(data)
    temp.replace(path)


def make_payload(data,code):
    return {'schema_version':1,'year':data['year'],'code':code,'data_status':data['data_status'],
            'population_reference_date':data['population_reference_date'],
            'source_hashes':data['source_hashes'],
            'territory':data['territories'][code]}


def encode(payload):
    raw=canonical(payload)
    compressed=gzip.compress(raw,compresslevel=9,mtime=0)
    envelope={'encoding':ENCODING,'data':base64.b64encode(compressed).decode('ascii')}
    return canonical(envelope),{'raw_sha256':sha(raw),'raw_bytes':len(raw),'gzip_bytes':len(compressed)}


def decode(envelope,meta):
    check(envelope['encoding'],ENCODING,'Unknown data encoding')
    compressed=base64.b64decode(envelope['data'],validate=True)
    check(len(compressed),meta['gzip_bytes'],'Compressed length mismatch')
    raw=gzip.decompress(compressed)
    check(len(raw),meta['raw_bytes'],'Uncompressed length mismatch')
    check(sha(raw),meta['raw_sha256'],'Uncompressed SHA-256 mismatch')
    return json.loads(raw)


def build(input_dir,output_dir,audit_path,verify=False):
    audit=read(audit_path)
    refs={x['year']:x for x in audit['annual']}
    check(set(refs),set(YEARS),'Missing audited years')
    manifest={'schema_version':1,'version':VERSION,'encoding':ENCODING,
              'indicator_reference_commit':'68ba7ef9ae54d678f65ee3d0628f977edc087317',
              'indicator_method':audit['method'],'territories':{},'years':{}}
    totals={'shards':0,'raw_bytes':0,'gzip_bytes':0,'stored_bytes':0,'profiles':0}
    for year in YEARS:
        src=input_dir/f'indicators_territorial_{year}.json'
        raw=src.read_bytes()
        check(sha(raw),refs[year]['aggregate_sha256'],f'{year} indicator source hash mismatch')
        data=json.loads(raw)
        check(data['year'],year,'Source year mismatch')
        check(set(data['territories']),set(GEOS),f'{year} territory coverage mismatch')
        entry={'data_status':data['data_status'],'population_reference_date':data['population_reference_date'],
               'source_hashes':data['source_hashes'],'source_audit':data['source_audit'],'files':{}}
        for code in GEOS:
            territory=data['territories'][code]
            info=territory['metadata']
            if code in manifest['territories']:
                check(info,manifest['territories'][code],f'{year}/{code} metadata mismatch')
            else:
                manifest['territories'][code]=info
            payload=make_payload(data,code)
            packed,meta=encode(payload)
            relative=f'{year}/{code}.json'; dest=output_dir/relative
            meta.update({'path':relative,'stored_bytes':len(packed)})
            if verify:
                check(dest.read_bytes(),packed,f'{relative} packed artifact mismatch')
            else:
                write(dest,packed)
            check(decode(json.loads(dest.read_bytes()),meta),payload,f'{relative} roundtrip mismatch')
            entry['files'][code]=meta
            totals['shards']+=1
            for key in ('raw_bytes','gzip_bytes','stored_bytes'):
                totals[key]+=meta[key]
            totals['profiles']+=len(territory['profiles'])
        manifest['years'][str(year)]=entry
        print(f'{year}: {len(GEOS)} shards, exact roundtrip verified',flush=True)
    manifest['summary']=totals
    dest=output_dir/'manifest.json'
    if verify:
        check(read(dest),manifest,'Manifest mismatch')
    else:
        write(dest,canonical(manifest))
    check(sorted(p.relative_to(output_dir).as_posix() for p in output_dir.rglob('*.json')),
          sorted(['manifest.json']+[manifest['years'][str(y)]['files'][g]['path'] for y in YEARS for g in GEOS]),
          'Unexpected or missing storage artifacts')
    print(json.dumps(totals),flush=True)
    return manifest


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--input-dir',type=Path,required=True)
    p.add_argument('--output-dir',type=Path,default=HERE/'dados'/'territorial'/'v1')
    p.add_argument('--audit',type=Path,default=HERE/'territorial_indicators_audit.json')
    p.add_argument('--verify',action='store_true')
    args=p.parse_args()
    build(args.input_dir,args.output_dir,args.audit,args.verify)


if __name__=='__main__':
    main()
