#!/usr/bin/env python3
"""Extract only matching navigation descriptions from OPAS Portuguese ICD-10.
Input: the exact licensed PDF (2019 edition, published 2026), the existing
506-code selector domain, and the unchanged RD-04.02 historical catalogue.
Output: a separately licensed description module; it NEVER recodes data.
Requires Python 3.10+ and Poppler pdftotext.
"""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

PDF_SHA = "119c21c82e8087e16267f9166d4cc654dee89e7f7e5d59035e235684aae7e54f"
CAT_SHA = "88402c2dece5fd1861dc6cd528548e16f4f530af7a5e116babb88f20354375bb"
SOURCE_URL = "https://dive.saude.sc.gov.br/phocadownload/06-sistemas-informacoes/sim/manuais-protocolos/CID%2010%20volume%201.pdf"
DOI = "https://doi.org/10.37774/9789275732137"
LICENSE = "CC BY-NC-SA 3.0 IGO"
LICENSE_URL = "https://creativecommons.org/licenses/by-nc-sa/3.0/igo/"
CITATION = ("Organização Pan-Americana da Saúde. Classificação Estatística Internacional de Doenças e "
            "Problemas Relacionados à Saúde. Décima Revisão. Edição 2019. Volume 1. "
            "Brasília, D.F.: OPAS; 2026. " + DOI)
NOTICE = ("Esta publicação é uma adaptação de uma obra original da Organização Pan-Americana da Saúde (OPAS). "
          "As opiniões expressas nesta adaptação são de responsabilidade exclusiva dos autores e não representam necessariamente a posição da OPAS.")
CATEGORY = re.compile(r"^([A-Z][0-9]{2})[†*‡]?\s+(.+?)\s*$")
HEADING = re.compile(r"\(([A-Z]\d{2})(?:[-–]([A-Z]\d{2}))?\)\s*$")
CHAPTER = re.compile(r"^Capítulo ([IVX]+)$")


def require_hash(path, expected):
    assert hashlib.sha256(path.read_bytes()).hexdigest() == expected, f"Unexpected SHA-256: {path}"


def unbreak(first, second):
    # In this exact PDF, reviewed line-end hyphens in the category list are
    # discretionary hyphens; in-line punctuation is preserved.
    return first[:-1] + second.strip() if first.endswith("-") else first + " " + second.strip()


def parse(pages):
    categories, chapters, blocks = {}, {}, {}
    for n, page in enumerate(pages, 37):
        lines = page.splitlines()
        for i, line in enumerate(lines):
            m = CATEGORY.fullmatch(line)
            if m:
                code, title = m.groups()
                j = i + 1
                while j < len(lines) and re.match(r"^ {5,}\S", lines[j]) and not lines[j].strip().isdigit():
                    title = unbreak(title, lines[j])
                    j += 1
                assert code not in categories
                categories[code] = title
                continue
            m = CHAPTER.fullmatch(line)
            if m:
                j = next(j for j in range(i + 1, len(lines)) if not lines[j].strip())
                title = " ".join(x.strip() for x in lines[i + 1:j])
                title = re.sub(r"\s*\((?:[A-Z]\d{2}(?:[-–][A-Z]\d{2})?|S, T)\)$", "", title)
                chapters["chapter:" + m[1]] = title
                continue
            m = HEADING.search(line)
            if not m:
                continue
            j = i
            while j > 0 and lines[j-1].strip() and not CHAPTER.fullmatch(lines[j-1]) and not CATEGORY.fullmatch(lines[j-1]) and not HEADING.search(lines[j-1]):
                j -= 1
            if j > 0 and CHAPTER.fullmatch(lines[j-1]):
                continue
            title = " ".join(x.strip() for x in lines[j:i+1])
            title = HEADING.sub("", title).strip()
            key = (m[1], m[2] or m[1])
            assert key not in blocks
            blocks[key] = title
    assert (len(categories), len(chapters), len(blocks)) == (2050, 22, 273)
    assert all(categories.values()) and all(chapters.values()) and all(blocks.values())
    return categories, chapters, blocks


def main():
    p = argparse.ArgumentParser(__doc__)
    p.add_argument("--pdf", type=Path, required=True)
    p.add_argument("--domain", type=Path, required=True, help="Existing territorial_cid_pt.js (506 selector codes)")
    p.add_argument("--catalog", type=Path, required=True)
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    require_hash(args.pdf, PDF_SHA)
    require_hash(args.catalog, CAT_SHA)
    raw = subprocess.run(["pdftotext", "-layout", "-f", "37", "-l", "112", str(args.pdf), "-"],
                         check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE).stdout.decode("utf-8")
    pages = raw.split("\f")[:76]
    categories, chapters, blocks = parse(pages)
    domain = sorted(set(re.findall(r'^  "([A-Z]\d{2})":', args.domain.read_text(), re.M)))
    assert len(domain) == 506
    selected = {code: categories.get(code, code) for code in domain}
    missing = [c for c in domain if c not in categories]
    assert missing == ["A90", "A91"]
    historical = json.loads(args.catalog.read_text())
    # A chapter heading describes the chapter's subject, not identity of
    # category membership across editions. Block titles require exact range
    # plus exact set equality before being reused.
    titles = dict(chapters)
    unmatched = {}
    for id, members in historical["block_members"].items():
        r = tuple(historical["block_display_range"][id])
        source_members = {c for c in categories if r[0] <= c <= r[1]}
        if r not in blocks:
            unmatched[id] = "no_exact_range"
        elif source_members != set(members):
            unmatched[id] = "different_membership"
        else:
            titles[id] = blocks[r]
    assert len(titles) == 284 and len(unmatched) == 14
    metadata = {
        "id": "OPAS_ICD10_2019_PT_2026",
        "language": "pt", "pdf_sha256": PDF_SHA, "reference": DOI, "pdf_url": SOURCE_URL,
        "license": LICENSE, "license_url": LICENSE_URL, "citation": CITATION, "adaptation_notice": NOTICE,
        "edition": "2019", "publication_year": 2026, "pdf_pages": [37, 112],
        "source_category_count": len(categories), "source_block_heading_count": len(blocks),
        "category_description_count": len(domain)-len(missing), "code_only_categories": missing,
        "chapter_description_count": len(chapters), "block_description_count": len(titles)-len(chapters),
        "code_only_groups": unmatched,
        "historical_catalog_sha256": CAT_SHA,
        "historical_categories_without_match": sorted(set(sum(historical["chapter_members"].values(), []))-set(categories)),
        "source_categories_outside_historical_catalog": sorted(set(categories)-set(sum(historical["chapter_members"].values(), [])))
    }
    def js(obj):
        return json.dumps(obj, ensure_ascii=False, indent=2, sort_keys=True)
    # The metadata and titles are non-enumerable properties so Object.keys
    # returns exactly the frozen selector domain, not auxiliary fields.
    output = ("/* OPAS 2019 Portuguese edition (published 2026), navigation description subset.\n"
              " * The extracted description content is CC BY-NC-SA 3.0 IGO. See metadata.\n"
              " * Not an official historical union or a clinical recoding. Generated by estudos/extract_opas_pt.py. */\n"
              "(function(root){'use strict';const data=" + js(selected) + ";\n"
              "const metadata=" + js(metadata) + ";\nconst groupTitles=" + js(titles) + ";\n"
              "Object.defineProperties(data,{metadata:{value:Object.freeze(metadata)},groupTitles:{value:Object.freeze(groupTitles)}});\n"
              "Object.freeze(data);\nif(typeof module==='object'&&module.exports)module.exports=data;else root.MortalidadeCidPT=data;\n"
              "})(typeof globalThis!=='undefined'?globalThis:this);\n")
    args.output.write_text(output, encoding="utf-8")
    print(f"{len(selected)} codes, {len(selected)-len(missing)} descriptions, {len(chapters)} chapters, {len(titles)-len(chapters)} exact-set blocks, {len(unmatched)} code-only groups")


if __name__ == "__main__":
    main()
