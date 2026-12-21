#!/usr/bin/env python3
"""Read-only diagnostic; no catalogue or portal generation. Python 3.10+, Poppler.
Source: OPAS 2019 PT (2026), CC BY-NC-SA 3.0 IGO; see extract_opas_pt.py.
Compare the printed three-character list with the frozen historical candidate.
Counts are statistical observations, not clinical recoding. All source/data hashes
are checked before use; overlapping geographic/age profiles are never summed.
"""
import argparse
from collections import Counter, defaultdict
import base64
import gzip
import hashlib
import json
import re
from pathlib import Path
import subprocess
from extract_opas_pt import (PDF_SHA, CAT_SHA, CATEGORY, CHAPTER, HEADING, parse,
                             require_hash, CITATION, LICENSE, LICENSE_URL, NOTICE)

MANIFESTS = {
    'v1': 'd94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28',
    '60plus_r1': '828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213',
    'sex_candidate_r2': '7e2b758d07e258ca659dbc4ffdfacbae62e167711097569ec603296aed4b16b1',
}
RESIDUALS = {'SEM', 'INV'}
ROOT = Path(__file__).resolve().parents[1]


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def source_sets(pdf, abridged=False):
    require_hash(pdf, PDF_SHA)
    pages = subprocess.check_output(['pdftotext', '-layout', '-f', '37', '-l', '112',
                                     str(pdf), '-']).decode().split('\f')[:76]
    categories, chapter_titles, headings = parse(pages)
    chapters = {k: set() for k in chapter_titles}
    direct = defaultdict(set)
    chapter = block = None
    for page in pages:
        for line in page.splitlines():
            if m := CHAPTER.fullmatch(line):
                chapter, block = 'chapter:' + m[1], None
                continue
            if m := CATEGORY.fullmatch(line):
                code = m[1]
                assert chapter and block and block[0] <= code <= block[1], (chapter, block, code)
                chapters[chapter].add(code)
                direct[block].add(code)
                continue
            if m := HEADING.search(line):
                r = (m[1], m[2] or m[1])
                if r in headings:
                    block = r
    assert Counter(c for s in chapters.values() for c in s) == Counter(categories.keys())
    assert Counter(c for s in direct.values() for c in s) == Counter(categories.keys())
    # Parent headings have no categories directly beneath them, so use their
    # printed interval for inclusive queries only. N80-N99 has direct entries
    # N80-N98, and N99 is listed separately: never use N99 twice.
    inclusive = {r: direct[r] if r in direct else {c for c in categories if r[0] <= c <= r[1]}
                 for r in headings}
    assert len(direct) == 263 and len(inclusive) == 273
    for s in inclusive.values():
        assert sum(s <= v for v in chapters.values()) == 1
    # Cross-check the detailed tabular section of the SAME pinned volume.
    # The abridged 3-character list omits three explicit category headings.
    # Detailed pages also resolve the N80-N99 heading and show C00-C75.
    recovered = {'R47': (839, 'chapter:XVIII', ('R47','R49')),
                 'R65': (846, 'chapter:XVIII', ('R50','R69')),
                 'W88': (1033, 'chapter:XX', ('W85','W99'))}
    if not abridged:
        raw = subprocess.check_output(['pdftotext','-layout','-f','113','-l','1137',
                                       str(pdf),'-'],stderr=subprocess.DEVNULL).decode()
        detailed = raw.split('\f')
        cat_re = re.compile(r'^\s*([A-Z]\d{2})[†*‡]?\s+\S',re.M)
        detailed_codes = set(cat_re.findall(raw))
        assert detailed_codes-set(categories)==set(recovered)
        # Some condensed-list categories have collective headings (F10-F19)
        # or inconsistent detailed heading codes (L91, L94). Do not discard
        # their explicit condensed-list categories or silently fix the PDF.
        assert set(categories)-detailed_codes==set([f'F{i}' for i in range(10,20)]+['L91','L94'])
        for code,(page,chapter,block) in recovered.items():
            assert code in cat_re.findall(detailed[page-113]), (code,page)
            assert code not in categories
            categories[code] = None  # diagnostic membership only; no title distribution
            chapters[chapter].add(code)
            direct[block].add(code)
        # These headings are explicitly confirmed in the detailed tabular text.
        assert 'N80-N98' in detailed[657-113] and 'N80-N98' in detailed[684-113]
        assert 'C00-C75' in detailed[183-113] and 'C00-C75' in detailed[187-113]
        direct[('N80','N98')]=direct.pop(('N80','N99'))
        corrected_ranges=(set(headings)-{('N80','N99')})|{('N80','N98'),('C00','C75')}
        inclusive={r:direct[r] if r in direct else {c for c in categories if r[0]<=c<=r[1]}
                   for r in corrected_ranges}
        assert len(categories)==2053 and len(inclusive)==274 and len(direct)==263
        assert Counter(c for v in direct.values() for c in v)==Counter(categories.keys())
        assert Counter(c for v in chapters.values() for c in v)==Counter(categories.keys())
        # No occurrence anywhere in the detailed text of the nine remaining
        # historic codes, not merely a missing three-character heading.
        for code in ('A90','A91','B59','I84','U80','U81','U88','U89','U99'):
            assert not re.search(r'(?<![A-Z0-9])'+code+r'(?![0-9])',raw),code
        for v in inclusive.values(): assert sum(v<=s for s in chapters.values())==1
    return set(categories), chapters, inclusive, dict(direct)


def read_envelope(root, name, info):
    path = root / name / info['path']
    stored = path.read_bytes()
    if 'stored_sha256' in info:
        assert digest(stored) == info['stored_sha256'], path
    envelope = json.loads(stored)
    assert envelope['encoding'] == 'gzip+base64', path
    compressed = base64.b64decode(envelope['data'], validate=True)
    assert len(compressed) == info['gzip_bytes'], path
    raw = gzip.decompress(compressed)
    assert len(raw) == info['raw_bytes'] and digest(raw) == info['raw_sha256'], path
    return json.loads(raw)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--pdf', type=Path, required=True)
    p.add_argument('--data', type=Path, default=ROOT / 'dados/territorial')
    p.add_argument('--national-only', action='store_true')
    p.add_argument('--abridged', action='store_true', help='Reproduce initial three-character-list-only scenario')
    p.add_argument('--output', type=Path, required=True)
    a = p.parse_args()
    hist_path = ROOT / 'estudos/rd0402_catalog_series.json'
    require_hash(hist_path, CAT_SHA)
    h = json.loads(hist_path.read_bytes())
    hist_ch = {k: set(v) for k,v in h['chapter_members'].items()}
    hist = set.union(*hist_ch.values())
    hc = {k: set(v) for k,v in h['block_members'].items()}
    assert Counter(c for s in hist_ch.values() for c in s) == Counter(hist)
    assert Counter(c for k in h['terminal_blocks'] for c in hc[k]) == Counter(hist)
    src, sch, sb, direct = source_sets(a.pdf, a.abridged)
    absent, added = hist-src, src-hist
    assert len(hist)==2059 and len(src)==(2050 if a.abridged else 2053) and (len(absent),len(added))==((12,3) if a.abridged else (9,3))
    cmap = {g:[k for k,s in sb.items() if s==v] for g,v in hc.items()}
    chapter_deltas = {k:{'removed':sorted(v-sch[k]),'added':sorted(sch[k]-v)}
                      for k,v in hist_ch.items() if v!=sch[k]}
    # Compare only same displayed range (or exact membership regardless of ID).
    # Other ranges are not treated as semantic equivalents.
    same_range = {k:tuple(v) for k,v in h['block_display_range'].items() if tuple(v) in sb}
    changed_same_range = {k:{'source_range':list(r), 'removed':sorted(hc[k]-sb[r]),
                             'added':sorted(sb[r]-hc[k])}
                          for k,r in same_range.items() if hc[k]!=sb[r]}
    no_range = {k:{'historical_range':h['block_display_range'][k],
                   'exact_membership_source_ranges':[list(r) for r in cmap[k]],
                   'overlapping_direct_ranges':[{'range':list(r),'shared_codes':len(v&hc[k]),
                                                  'source_count':len(v),'historical_count':len(hc[k])}
                                                 for r,v in direct.items() if v&hc[k]]}
                for k in hc if k not in same_range}
    new_ranges = sorted(set(sb)-set(same_range.values()))
    manifests = {}
    for name,sha in MANIFESTS.items():
        path = a.data / name / 'manifest.json'
        require_hash(path,sha); manifests[name] = json.loads(path.read_bytes())
    annual = []
    geo_annual = []
    frozen_totals = {str(r['year']):r['brazil_national_totals'] for r in json.loads((ROOT / 'estudos/rd0402_series_annual_evidence.json').read_text())['years']}
    maxima = {}
    observed = set()
    checks = Counter()
    modes_totals = defaultdict(Counter)
    min_total_for_max = 100
    for year in map(str,range(2010,2026)):
        national_geo = {}
        uf_sums = defaultdict(Counter)
        files = {k:v['years'][year]['files'] for k,v in manifests.items()}
        assert len(files['v1'])==33 and files['v1'].keys()==files['60plus_r1'].keys()==files['sex_candidate_r2'].keys()
        for geo in (['0'] if a.national_only else sorted(files['v1'],key=int)):
            payloads = {k:read_envelope(a.data,k,v[geo]) for k,v in files.items()}
            checks['envelopes'] += 3
            base,plus,sex = [payloads[k] for k in MANIFESTS]
            assert str(base['code'])==str(plus['code'])==str(sex['territory'])==geo
            assert str(base['year'])==str(plus['year'])==str(sex['year'])==year
            assert plus['base_raw_sha256']==files['v1'][geo]['raw_sha256']
            # The 2025 sex edition has separate revised base and plus hashes.
            if year!='2025':
                assert sex['base_raw_sha256']==files['v1'][geo]['raw_sha256']
                assert sex['plus_raw_sha256']==files['60plus_r1'][geo]['raw_sha256']
            original = {x['id']:x for x in [base['territory']['overall'],*base['territory']['profiles'],
                                           base['territory']['older90plus'],plus['profile']]}
            assert set(sex['profiles'])-set(original)=={'-1','infantil_sem_subperiodo'} and original.keys()<=sex['profiles'].keys()
            for pid,b in original.items():
                s = sex['profiles'][pid]
                assert all(sum(s['counts'][k].values())==s['sex_counts'][k] for k in ('male','female','unknown'))
                revised = sum((Counter(s['counts'][k]) for k in ('male','female','unknown')),Counter())
                assert sum(b['counts'].values())==b['total']
                if year!='2025':
                    assert Counter(b['counts'])==revised
                modes = {'original':Counter(b['counts']),'revised_all':revised,
                         **{k:Counter(v) for k,v in s['counts'].items()}}
                for mode,counts in modes.items():
                    assert all(isinstance(n,int) and n>=0 for n in counts.values())
                    total=sum(counts.values())
                    observed.update(c for c,n in counts.items() if n)
                    old_res=sum(n for c,n in counts.items() if c not in hist and c not in RESIDUALS)
                    opas_res=sum(n for c,n in counts.items() if c not in src and c not in RESIDUALS)
                    absent_counts={c:counts[c] for c in sorted(absent) if counts[c]}
                    added_counts={c:counts[c] for c in sorted(added) if counts[c]}
                    lost=sum(absent_counts.values())
                    gained=sum(added_counts.values())
                    assert opas_res==old_res+lost-gained
                    residuals=sum(counts[c] for c in RESIDUALS)
                    def measure(group):return sum(counts[c] for c in group)
                    assert sum(map(measure,hist_ch.values()))+old_res+residuals==total
                    assert sum(map(measure,sch.values()))+opas_res+residuals==total
                    assert sum(measure(hc[k]) for k in h['terminal_blocks'])+old_res+residuals==total
                    assert sum(map(measure,direct.values()))+opas_res+residuals==total
                    checks['profile_mode_partitions']+=4
                    checks['profile_modes']+=1
                    if total>=min_total_for_max:
                        pct=100*lost/total
                        for key in (mode,mode+':all_ages') if pid=='all' else (mode,):
                            if key not in maxima or pct>maxima[key]['percent']:
                                maxima[key]={'year':int(year),'territory':geo,'profile':pid,'deaths':total,
                                             'missing_source':lost,'percent':pct,'codes':absent_counts}
                    if pid=='all':
                        coverage=Counter({'total':total,'historic_unmapped':old_res,'opas_unmapped':opas_res,
                                          'lost':lost,'gained':gained,'sem':counts['SEM'],'inv':counts['INV']})
                        coverage.update(absent_counts)
                        if geo=='0': national_geo[mode]=coverage
                        if int(geo)>=10: uf_sums[mode].update(coverage)
                        if mode in ('original','revised_all'):
                            geo_annual.append({'year':int(year),'territory':geo,'mode':mode,
                                               **dict(coverage)})
                    if geo=='0' and pid=='all':
                        if mode!='unknown':
                            assert total==frozen_totals[year]['all' if mode=='revised_all' else mode]
                            checks['national_reference_totals']+=1
                        row={'year':int(year),'mode':mode,'total':total,'historic_unmapped':old_res,
                             'opas_unmapped':opas_res,'lost':lost,'gained':gained,
                             'loss_percent':100*lost/total if total else 0,
                             'absent_code_counts':absent_counts,'added_code_counts':added_counts,
                             'sem':counts['SEM'],'inv':counts['INV'],
                             'observed_A97':counts['A97'],
                             'changed_chapters':{k:measure(sch[k])-measure(hist_ch[k]) for k in chapter_deltas},
                             'changed_same_range':{k:measure(sb[same_range[k]])-measure(hc[k])
                                                   for k in changed_same_range},
                             'historical_no_range_counts':{k:measure(hc[k]) for k in no_range},
                             'new_range_counts':{'-'.join(r):measure(sb[r]) for r in new_ranges}}
                        annual.append(row)
                        modes_totals[mode].update({'total':total,'lost':lost,'gained':gained,
                                                   'historic_unmapped':old_res,'opas_unmapped':opas_res})
                        modes_totals[mode].update({c:n for c,n in absent_counts.items()})
        if not a.national_only:
            for mode in national_geo:
                assert national_geo[mode]==uf_sums[mode], (year,mode,national_geo[mode],uf_sums[mode])
                checks['national_UF_reconciliations']+=1
    assert checks['envelopes']==16*(1 if a.national_only else 33)*3
    out={'scope':'national only' if a.national_only else 'all 33 territories',
         'source_scope':'abridged list only' if a.abridged else 'abridged list plus verified detailed tabular reconciliation',
         'citation':CITATION,'license':LICENSE,'license_url':LICENSE_URL,'adaptation_notice':NOTICE,
         'pdf_sha256':PDF_SHA,'historical_catalog_sha256':CAT_SHA,'manifest_sha256':MANIFESTS,
         'taxonomy':{'historical_categories':len(hist),'source_categories':len(src),
                     'absent_from_source':sorted(absent),'source_only':sorted(added),
                     'observed_absent_codes':sorted(observed&absent),
                     'observed_source_only':sorted(observed&added),
                     'historical_blocks':len(hc),'source_headings':len(sb),
                     'historical_terminal_blocks':len(h['terminal_blocks']),'source_direct_blocks':len(direct),
                     'exact_range_and_membership':sum(hc[k]==sb[r] for k,r in same_range.items()),
                     'exact_membership_regardless_of_range':sum(bool(v) for v in cmap.values()),
                     'chapter_deltas':chapter_deltas,'changed_same_range':changed_same_range,
                     'no_exact_range':no_range,'new_ranges':[list(r) for r in new_ranges],
                     'N80_N99_note':'direct N80-N98; N99 separately listed; never double counted.',
                     'detailed_recovered_pages':{} if a.abridged else {'R47':839,'R65':846,'W88':1033,'N80-N98':[657,684],'C00-C75':[183,187]},
                     'detailed_heading_discrepancies':[] if a.abridged else ['F10-F19 collective heading','L91 and L94 abridged codes retained; inconsistent detailed heading codes F91 and L95']},
         'checks':dict(checks),'national_totals':dict(modes_totals),'national_all_ages':annual,'territorial_all_ages':geo_annual,
         'max_observed_loss_percent_min_100_deaths':maxima,
         'note':'National all-ages totals only; modes overlap and must not be added. Original and revised 2025 distinct/preliminary. Residuals SEM/INV separate. Diagnostic, no recoding or published catalogue.'}
    a.output.parent.mkdir(parents=True,exist_ok=True)
    a.output.write_text(json.dumps(out,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
    print('DIAGNOSTIC_CHECKS='+json.dumps(out['checks'],sort_keys=True))
    print('DIAGNOSTIC_NATIONAL_TOTALS='+json.dumps(out['national_totals'],sort_keys=True))
    print('DIAGNOSTIC_MAXIMA='+json.dumps(maxima,sort_keys=True))
    print('DIAGNOSTIC_SHA256='+digest(a.output.read_bytes()))


if __name__=='__main__':
    main()
