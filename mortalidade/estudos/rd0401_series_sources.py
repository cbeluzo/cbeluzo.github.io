"""Fetch and authenticate only each year's public frozen sources."""
from pathlib import Path
import argparse
import json
from concurrent.futures import ThreadPoolExecutor
from rd0401_sources import acquire

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--year',type=int,choices=range(2010,2026),required=True)
    p.add_argument('--audit',type=Path,required=True);p.add_argument('--work',type=Path,required=True)
    p.add_argument('--output',type=Path,required=True);a=p.parse_args()
    a.work.mkdir(parents=True,exist_ok=True);a.output.parent.mkdir(parents=True,exist_ok=True)
    wanted={f'SIM_{a.year}.zip',f'SINASC_{a.year}.zip','ibge_2024_quinquenal.xlsx'}
    src=[s for s in json.loads(a.audit.read_text())['sources'] if s['filename'] in wanted]
    if len(src)!=3 or {s['filename'] for s in src}!=wanted:raise ValueError('source inventory mismatch')
    with ThreadPoolExecutor(max_workers=3) as pool: report=list(pool.map(lambda s:acquire(s,a.work),src))
    passed=all(s['status']=='verified' for s in report)
    status={'year':a.year,'passed':passed,'sources':report}
    a.output.write_text(json.dumps(status,indent=2)+'\n')
    print(json.dumps(status,indent=2),flush=True)
    if not passed:raise SystemExit('STOP: frozen input not authenticated')
if __name__=='__main__':main()
