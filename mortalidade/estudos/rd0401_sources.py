"""Acquire only the three public frozen pilot inputs. Abort on SHA mismatch.

Never commit, print or upload microdata. Only acquisition metadata goes to
the audit output. Use outside the checkout, e.g. a CI runner temp directory.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import argparse
import hashlib
import json
import urllib.request

def acquire(source, work):
    name=source['filename']
    dest=work/name
    temp=work/(name+'.part')
    item={'filename':name,'system':source['system'],'source':source['url'],
          'expected_sha256':source['sha256']}
    try:
        if dest.exists():
            with dest.open('rb') as f: actual=hashlib.file_digest(f,'sha256').hexdigest()
            item.update(actual_sha256=actual,bytes=dest.stat().st_size,origin='existing_file')
        else:
            h=hashlib.sha256(); size=0
            req=urllib.request.Request(source['url'],headers={'User-Agent':'Observatorio-Mortalidade-reproducibility/1.0'})
            with urllib.request.urlopen(req,timeout=90) as response, temp.open('wb') as f:
                while chunk:=response.read(1024*1024):
                    size+=len(chunk)
                    if size>2_000_000_000: raise ValueError('download size limit')
                    h.update(chunk);f.write(chunk)
            item.update(actual_sha256=h.hexdigest(),bytes=size,origin='official_url')
            if item['actual_sha256']==source['sha256']: temp.replace(dest)
        item['status']='verified' if item['actual_sha256']==source['sha256'] else 'hash_mismatch'
    except Exception as e:
        item.update(status='download_failed',error=f'{type(e).__name__}: {e}')
    finally:
        if temp.exists(): temp.unlink()
    return item

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--audit',type=Path,required=True);p.add_argument('--work',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True);a=p.parse_args()
    a.work.mkdir(parents=True,exist_ok=True);a.output.parent.mkdir(parents=True,exist_ok=True)
    data=json.loads(a.audit.read_text()); wanted={'SIM_2024.zip','SINASC_2024.zip','ibge_2024_quinquenal.xlsx'}
    src=[s for s in data['sources'] if s['filename'] in wanted]
    if len(src)!=3 or {s['filename'] for s in src}!=wanted: raise ValueError('source inventory mismatch')
    with ThreadPoolExecutor(max_workers=3) as pool: report=list(pool.map(lambda s:acquire(s,a.work),src))
    passed=all(s['status']=='verified' for s in report)
    status={'year':2024,'passed':passed,'sources':report}
    a.output.write_text(json.dumps(status,indent=2)+'\n')
    print(json.dumps(status,indent=2),flush=True)
    if not passed: raise SystemExit('STOP: one or more frozen inputs could not be authenticated')
if __name__=='__main__': main()
