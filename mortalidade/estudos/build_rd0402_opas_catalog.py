#!/usr/bin/env python3
"""Generate an OPAS-only experimental catalogue and JS projections.
The sole membership and title source is the pinned OPAS PDF, CC BY-NC-SA
3.0 IGO. The old selector supplies its 506 keys only, never group membership.
The diagnostic evidence verifies the result but is not a generation input.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from collections import Counter
from extract_opas_pt import (PDF_SHA, SOURCE_URL, DOI, LICENSE, LICENSE_URL,
                             CITATION, NOTICE, parse, require_hash)
from rd0402_opas_diagnostic import source_sets

VERSION = 'rd0402-opas-2019-pt-reconciled-r1'
DOMAIN_SHA = 'b6e0008d1aad28ed7e7042a293471f0643bfc4ba6d9456a40146fa6ca2a5c745'


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def json_text(obj, pretty=False):
    return json.dumps(obj, ensure_ascii=False, sort_keys=True,
                      **({'indent': 2} if pretty else {'separators': (',', ':')}))


def block_id(r):
    return 'block:' + '-'.join(r)


def build(pdf, domain_file, out):
    require_hash(pdf, PDF_SHA)
    universe, chapters, blocks, direct = source_sets(pdf, abridged=False)
    pages = subprocess.check_output(['pdftotext', '-layout', '-f', '37', '-l', '112',
                                     str(pdf), '-']).decode().split('\f')[:76]
    descriptions, chapter_titles, block_titles = parse(pages)
    assert len(universe) == 2053 and len(chapters) == 22 and len(blocks) == 274 and len(direct) == 263
    assert Counter(c for v in chapters.values() for c in v) == Counter(universe)
    assert Counter(c for v in direct.values() for c in v) == Counter(universe)
    assert all(sum(v <= ch for ch in chapters.values()) == 1 for v in blocks.values())
    assert set(universe) - set(descriptions) == {'R47','R65','W88'}
    assert not {'A90','A91','B59','I84','U80','U81','U88','U89','U99'} & universe
    assert ('C00','C75') in blocks and ('C00','C75') not in direct
    assert ('N80','N98') in direct and ('N99','N99') in direct and ('N80','N99') not in blocks
    # Retain only the original selector's keys, and no historically derived titles.
    domain = sorted(set(re.findall(r'^  "([A-Z]\d{2})":', domain_file.read_text(), re.M)))
    assert len(domain) == 506 and sha('\n'.join(domain).encode()) == DOMAIN_SHA
    selected = {code: descriptions.get(code, code) for code in domain}
    # The two reconciled ranges have no identical abridged heading. Use the
    # verified range alone rather than assigning a title to a different range.
    # The three recovered categories likewise may appear as code only.
    titles = dict(chapter_titles)
    titles.update({block_id(r): block_titles[r] for r in blocks if r in block_titles})
    missing = sorted(block_id(r) for r in blocks if r not in block_titles)
    assert missing == ['block:C00-C75','block:N80-N98']
    source = {'id':'OPAS_ICD10_2019_PT_2026', 'language':'pt', 'pdf_sha256':PDF_SHA,
              'reference':DOI, 'pdf_url':SOURCE_URL, 'license':LICENSE, 'license_url':LICENSE_URL,
              'citation':CITATION, 'adaptation_notice':NOTICE, 'edition':'2019', 'publication_year':2026,
              'pdf_pages':[[37,112],[113,1137]], 'source_category_count':len(universe),
              'source_block_heading_count':len(blocks), 'reconciled':True,
              'recovered_categories':['R47','R65','W88'],
              'category_description_count':sum(code!=title for code,title in selected.items()),
              'code_only_categories':[code for code,title in selected.items() if code==title],
              'chapter_description_count':len(chapter_titles), 'block_description_count':len(titles)-len(chapter_titles),
              'code_only_groups':{k:'reconciled_range_only' for k in missing}}
    catalogue = {'version':VERSION, 'source':source,
                 'chapter_members':{k:sorted(v) for k,v in chapters.items()},
                 'block_members':{block_id(r):sorted(v) for r,v in blocks.items()},
                 'terminal_blocks':sorted(block_id(r) for r in direct),
                 'block_display_range':{block_id(r):list(r) for r in blocks}}
    out.mkdir(parents=True, exist_ok=True)
    raw=(json_text(catalogue)+'\n').encode('utf-8')
    digest=sha(raw)
    (out/'rd0402_catalog_opas_reconciled.json').write_bytes(raw)
    projection={**catalogue,'sha256':digest}
    header='/* OPAS 2019 PT (2026): content CC BY-NC-SA 3.0 IGO; attribution and adaptation notice in source. Generated; do not edit. */\n'
    js=header+'(function(root){const data='+json_text(projection)+';if(typeof module===\'object\'&&module.exports)module.exports=data;else root.MortalidadeCIDGroupsCatalog=data;})(typeof globalThis!==\'undefined\'?globalThis:this);\n'
    (out/'cid_groups_catalog.js').write_text(js,encoding='utf-8')
    meta={**source,'grouping_catalog_sha256':digest,'grouping_catalog_version':VERSION}
    js=(header+"(function(root){'use strict';const data="+json_text(selected,True)+";\nconst metadata="+json_text(meta,True)+";\nconst groupTitles="+json_text(titles,True)+";\n"
        "Object.defineProperties(data,{metadata:{value:Object.freeze(metadata)},groupTitles:{value:Object.freeze(groupTitles)}});\n"
        "Object.freeze(data);\nif(typeof module==='object'&&module.exports)module.exports=data;else root.MortalidadeCidPT=data;\n"
        "})(typeof globalThis!=='undefined'?globalThis:this);\n")
    (out/'territorial_cid_pt.js').write_text(js,encoding='utf-8')
    print(f'{VERSION} sha256={digest}; 2053 categories; 22 chapters; 274 blocks; 263 direct; {len(selected)} selector codes')
    return catalogue


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--pdf',type=Path,required=True)
    p.add_argument('--domain',type=Path,required=True)
    p.add_argument('--output-dir',type=Path,required=True)
    a=p.parse_args()
    build(a.pdf,a.domain,a.output_dir)


if __name__=='__main__':
    main()
