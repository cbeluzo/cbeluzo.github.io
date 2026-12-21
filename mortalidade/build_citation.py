"""Generate localized citation pages and a compact catalogue of frozen data identifiers."""
from global_navigation import render_header, LOCAL_LABEL
import argparse
import json
import re
import hashlib
from pathlib import Path
from html import escape
from build_about import ROOT, BASE, LANG, LANG_LABEL, PATHS as ABOUT, link

PATHS = {"pt":"citar.html","en":"en/cite.html","es":"es/citar.html"}
ARCHIVE = "9f005fae4d9325389a1f39eaa1a60cf81a66f18a"
REPO = "https://github.com/cbeluzo/cbeluzo.github.io/blob/" + ARCHIVE + "/mortalidade/"
SOURCES = [
    ("ABNT NBR 6023:2025", "https://www.ufrb.edu.br/bibliotecacecult/noticias/437-referencias-sem-misterio-como-organizar-as-fontes-do-seu-trabalho-pelas-normas-da-abnt"),
    ("IEEE Reference Guide — Websites", "https://journals.ieeeauthorcenter.ieee.org/wp-content/uploads/sites/7/IEEE_Reference_Guide.pdf"),
    ("APA Style — Webpage on a website references (7th ed.)", "https://apastyle.apa.org/style-grammar-guidelines/references/examples/webpage-website-references"),
    ("NLM Citing Medicine — Chapter 25: Web Sites", "https://www.ncbi.nlm.nih.gov/books/NBK7274/"),
]
COPY = {
"pt": {
 "nav":"Navegação do Observatório","languages":"Idioma da página","report":"Relatório","about":"Sobre","cite":"Como citar",
 "title":"Como citar o Observatório da Mortalidade","intro":"Gere uma referência bibliográfica para a edição do Observatório ou para o recorte selecionado no relatório.",
 "config":"O que você deseja citar?","scope":"Escopo da referência","edition":"Edição do Observatório","selection":"Recorte selecionado","access":"Data de acesso","editionLabel":"Edição consultada","context":"Consulta identificada","none":"Nenhum recorte completo foi recebido. Selecione ano, território e grupo no relatório e retorne por Como citar.","invalid":"A consulta contém parâmetros inválidos ou incompletos. Volte ao relatório e confirme a seleção; nenhuma referência de recorte foi criada.","change":"Alterar a consulta no relatório",
 "refs":"Referências bibliográficas","copy":"Copiar","copied":"Referência copiada.","copyFail":"Não foi possível copiar automaticamente. Selecione o texto da referência e copie manualmente.","intext":"No texto","numeric":"Numeração exemplificativa: ajuste à ordem das referências do seu trabalho.",
 "exports":"Exportar referência","bib":"Baixar BibTeX (.bib)","ris":"Baixar RIS (.ris)","json":"Baixar registro de reprodução (.json)","exportNote":"Os arquivos BibTeX e RIS contêm metadados bibliográficos para importação em gerenciadores de referências. Confira a formatação no estilo exigido pelo periódico após a importação.",
 "repro":"Identificação para reprodução","dataHash":"SHA-256 do arquivo anual (nacional) ou do conteúdo descompactado do território selecionado","allManifest":"Manifesto da base territorial congelada","baseline":"Manifesto da versão nacional 2.5","archive":"Revisão arquivada dos dados e metodologia","method":"Metodologia da edição","audit":"Auditoria da edição","url":"URL da referência","dateInvalid":"Informe uma data de acesso válida.","notApplicable":"Não se aplica à referência da edição completa.","sourceNote":"O ano de referência bibliográfica (2026) identifica a edição do recurso; não corresponde ao ano dos óbitos. A edição de 2025 dos dados é preliminar.",
 "reproNote":"Em trabalhos científicos, conserve o CSV ou PDF consultado, o endereço parametrizado, a data de acesso, as unidades, a edição, os hashes dos agregados e o SHA do código publicado. O manifesto arquivado identifica todos os recortes usados por comparações e séries. O hash exibido é metadado da edição congelada, não verificação de um arquivo carregado nesta página. Cite também as fontes primárias SIM, SINASC e IBGE conforme os indicadores utilizados.",
 "style":"Normas e orientações","styleNote":"Modelos para recurso web dinâmico; ABNT conforme NBR 6023:2025, IEEE conforme Reference Guide, APA 7 e Vancouver conforme NLM. IEEE e Vancouver mantêm convenções textuais em inglês; ABNT em português. Ajuste a tipografia, a numeração e eventuais requisitos complementares de sua instituição ou revista. O Observatório não possui DOI informado.","back":"Voltar ao relatório","noscript":"Ative JavaScript para gerar referências, alterar a data de acesso e exportar os metadados. Consulte a metodologia e os manifestos arquivados abaixo.","foot":"Carlos Eduardo Beluzo · Observatório da Mortalidade"
},
"en": {
 "nav":"Observatory navigation","languages":"Page language","report":"Report","about":"About","cite":"How to cite",
 "title":"How to cite the Mortality Observatory","intro":"Generate a bibliographic reference for the Observatory edition or for the selection in the report.",
 "config":"What would you like to cite?","scope":"Reference scope","edition":"Observatory edition","selection":"Selected report","access":"Retrieval date","editionLabel":"Edition consulted","context":"Identified selection","none":"No complete selection was received. Choose year, territory and age group in the report and return via How to cite.","invalid":"The query contains invalid or incomplete parameters. Return to the report and confirm the selection; no selection-specific reference was created.","change":"Change selection in the report",
 "refs":"Bibliographic references","copy":"Copy","copied":"Reference copied.","copyFail":"Automatic copying failed. Select and copy the reference text manually.","intext":"In-text citation","numeric":"Example numbering: adjust to the order of references in your work.",
 "exports":"Export reference","bib":"Download BibTeX (.bib)","ris":"Download RIS (.ris)","json":"Download reproducibility record (.json)","exportNote":"BibTeX and RIS contain bibliographic metadata for reference managers. Check the journal’s required formatting after import.",
 "repro":"Reproducibility identifiers","dataHash":"SHA-256 of the annual file (national) or the selected territory’s uncompressed payload","allManifest":"Frozen territorial data manifest","baseline":"National version 2.5 manifest","archive":"Archived data and methodology revision","method":"Edition methodology","audit":"Edition audit","url":"Reference URL","dateInvalid":"Enter a valid retrieval date.","notApplicable":"Not applicable to an edition-level reference.","sourceNote":"The bibliographic year (2026) identifies the resource edition; it is not the year of death. The 2025 data edition is preliminary.",
 "reproNote":"For scientific work, retain the CSV or PDF consulted, the parameterized URL, retrieval date, units, edition, aggregate hashes and published code SHA. The archived manifest identifies all selections used by comparisons and time series. The displayed hash is frozen-edition metadata, not verification of a data file loaded on this page. Also cite the primary SIM, SINASC and IBGE sources relevant to the indicators used.",
 "style":"Standards and guidance","styleNote":"Templates for a dynamic web resource: ABNT NBR 6023:2025, IEEE Reference Guide, APA 7 and Vancouver per NLM. IEEE and Vancouver retain English conventions; ABNT uses Portuguese. Adapt typography, numbering and any institutional or journal requirements. No DOI has been assigned in the Observatory metadata.","back":"Return to report","noscript":"Enable JavaScript to generate references, change the retrieval date and export metadata. See the archived methodology and manifests below.","foot":"Carlos Eduardo Beluzo · Mortality Observatory"
},
"es": {
 "nav":"Navegación del Observatorio","languages":"Idioma de la página","report":"Informe","about":"Acerca de","cite":"Cómo citar",
 "title":"Cómo citar el Observatorio de la Mortalidad","intro":"Genere una referencia bibliográfica para la edición del Observatorio o para la selección del informe.",
 "config":"¿Qué desea citar?","scope":"Alcance de la referencia","edition":"Edición del Observatorio","selection":"Informe seleccionado","access":"Fecha de consulta","editionLabel":"Edición consultada","context":"Consulta identificada","none":"No se recibió una selección completa. Elija año, territorio y grupo de edad en el informe y vuelva mediante Cómo citar.","invalid":"La consulta contiene parámetros inválidos o incompletos. Vuelva al informe y confirme la selección; no se creó una referencia específica.","change":"Modificar la consulta en el informe",
 "refs":"Referencias bibliográficas","copy":"Copiar","copied":"Referencia copiada.","copyFail":"No se pudo copiar automáticamente. Seleccione el texto y cópielo manualmente.","intext":"Cita en el texto","numeric":"Numeración de ejemplo: ajuste al orden de las referencias de su trabajo.",
 "exports":"Exportar referencia","bib":"Descargar BibTeX (.bib)","ris":"Descargar RIS (.ris)","json":"Descargar registro de reproducción (.json)","exportNote":"BibTeX y RIS contienen metadatos bibliográficos para gestores de referencias. Revise el formato exigido por la revista después de importar.",
 "repro":"Identificación para reproducción","dataHash":"SHA-256 del archivo anual (nacional) o de la carga descomprimida del territorio seleccionado","allManifest":"Manifiesto de la base territorial congelada","baseline":"Manifiesto de la versión nacional 2.5","archive":"Revisión archivada de datos y metodología","method":"Metodología de la edición","audit":"Auditoría de la edición","url":"URL de la referencia","dateInvalid":"Introduzca una fecha de consulta válida.","notApplicable":"No se aplica a la referencia de la edición completa.","sourceNote":"El año bibliográfico (2026) identifica la edición del recurso; no es el año de defunción. La edición de datos de 2025 es preliminar.",
 "reproNote":"En trabajos científicos, conserve el CSV o PDF consultado, la URL parametrizada, la fecha de consulta, las unidades, la edición, los hashes de los agregados y el SHA del código publicado. El manifiesto archivado identifica todos los recortes utilizados en comparaciones y series. El hash mostrado es un metadato de la edición congelada, no una verificación de un archivo cargado en esta página. Cite también las fuentes primarias SIM, SINASC e IBGE según los indicadores utilizados.",
 "style":"Normas y orientaciones","styleNote":"Modelos para un recurso web dinámico: ABNT NBR 6023:2025, IEEE Reference Guide, APA 7 y Vancouver según NLM. IEEE y Vancouver conservan las convenciones en inglés; ABNT usa portugués. Adapte la tipografía, numeración y requisitos adicionales de la institución o revista. El Observatorio no tiene DOI informado.","back":"Volver al informe","noscript":"Active JavaScript para generar referencias, cambiar la fecha de consulta y exportar metadatos. Consulte la metodología y los manifiestos archivados.","foot":"Carlos Eduardo Beluzo · Observatorio de la Mortalidad"
}
}

SUPPLEMENT_ARCHIVE = "a27d2ed7c8649e3827fc8def86d43b00ebd1fd6c"

def metadata():
    manifest_path = ROOT/"dados/territorial/v1/manifest.json"
    baseline_path = ROOT/"baseline-v2.5.json"
    m = json.loads(manifest_path.read_text()); b = json.loads(baseline_path.read_text())
    assert m["version"]=="territorial-v1" and b["version"]=="2.5"
    raw=json.loads((ROOT/"dados/2025.js").read_text().split("MORTALIDADE_DATA[2025]=")[1].rstrip(";\n"))
    groups=[p["id"] for p in raw["profiles"]]
    codes=re.findall(r'^\s*"([A-Z][0-9]{2})":', (ROOT/"territorial_cid_pt.js").read_text(), re.M)
    supplement_path=ROOT/"dados/territorial/60plus_r1/manifest.json"
    supplement=json.loads(supplement_path.read_text())
    assert supplement["version"]=="territorial-v1+60plus-r1"
    assert supplement["base_manifest_sha256"]==hashlib.sha256(manifest_path.read_bytes()).hexdigest()
    supplement_meta={"version":supplement["version"],"archive":SUPPLEMENT_ARCHIVE,
          "manifestHash":hashlib.sha256(supplement_path.read_bytes()).hexdigest(),
          "lookupHash":supplement["count_limits"]["sha256"],
          "territorial":{y:{c:f["raw_sha256"] for c,f in meta["files"].items()} for y,meta in supplement["years"].items()}}
    return {"supplement":supplement_meta,"author":"Carlos Eduardo Beluzo","editionYear":2026,"archive":ARCHIVE,"baselineCommit":b["source_commit"],
            "versions":{"territorial":m["version"],"national":b["version"]},"territories":m["territories"],"groups":groups,"causes":sorted(set(codes)|{"SEM","INV","total"}),
            "national":{str(y):b["annual_files"][f"dados/{y}.js"] for y in range(2010,2026)},
            "territorial":{y:{c:f["raw_sha256"] for c,f in meta["files"].items()} for y,meta in m["years"].items()},
            "manifestHash":hashlib.sha256(manifest_path.read_bytes()).hexdigest(),"baselineHash":hashlib.sha256(baseline_path.read_bytes()).hexdigest()}

def render(lang):
    c=COPY[lang];prefix="" if lang=="pt" else "../"
    own=Path(PATHS[lang]).name; about=Path(ABOUT[lang]).name
    alternates="\n".join(f'<link rel="alternate" hreflang="{LANG[l]}" href="{BASE}{PATHS[l]}">' for l in PATHS)
    t=lambda key:escape(c[key])
    cards="".join(f'<article class="panel citation-card"><div class="citation-card-header"><h3>{style}</h3><button type="button" class="btn" data-copy="{key}">{t("copy")}</button></div><p class="reference" id="ref-{key}"></p><p class="muted citation-intext">{t("intext")}: <span id="intext-{key}"></span></p></article>' for key,style in [("abnt","ABNT · NBR 6023:2025"),("ieee","IEEE"),("apa","APA · 7"),("vancouver","Vancouver · NLM")])
    guidance="".join(f'<li>{link(url,label)}</li>' for label,url in SOURCES)
    return f'''<!doctype html>
<html lang="{LANG[lang]}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{t("intro")}"><title>{t("title")}</title>
<link rel="canonical" href="{BASE}{PATHS[lang]}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{BASE}{PATHS["pt"]}">
<link rel="stylesheet" href="{prefix}project.css">
<link rel="stylesheet" href="{prefix}global_navigation.css?v=20261221-sexo-r2-sidebar"></head><body class="editorial citation-page">
{render_header(lang, "cite")}
<main><header class="editorial-hero"><div class="shell"><h1>{t("title")}</h1><p>{t("intro")}</p></div></header>
<div class="shell editorial-content">
<noscript><p class="note">{t("noscript")}</p></noscript>
<div id="citationApp" hidden>
<section class="section" aria-labelledby="config-title"><h2 id="config-title">{t("config")}</h2>
<div class="panel"><div class="citation-controls">
<label for="citeScope">{t("scope")}<select id="citeScope"><option value="edition">{t("edition")}</option><option value="selection">{t("selection")}</option></select></label>
<label for="citeDate">{t("access")}<input type="date" id="citeDate" required min="1900-01-01" max="9999-12-31"></label>
</div><dl class="citation-info"><dt>{t("editionLabel")}</dt><dd id="citeEdition"></dd><dt>{t("context")}</dt><dd id="citeContext"></dd></dl>
<p id="citeWarning" class="note" hidden></p><p>{t("sourceNote")}</p>{link("index.html",c["change"],True,"btn")}
</div></section>
<section class="section" aria-labelledby="refs-title" id="citationResults"><h2 id="refs-title">{t("refs")}</h2>
<div class="citation-grid">{cards}</div><p class="muted">{t("numeric")}</p>
<p role="status" id="citeFeedback" aria-live="polite"></p>
<div class="panel"><h3>{t("exports")}</h3><div class="actions"><button type="button" class="btn primary" data-export="bib">{t("bib")}</button><button type="button" class="btn" data-export="ris">{t("ris")}</button><button type="button" class="btn" data-export="json">{t("json")}</button></div><p class="muted">{t("exportNote")}</p></div>
<article class="panel citation-provenance"><h3>{t("repro")}</h3><dl class="citation-info">
<dt>{t("url")}</dt><dd><a id="citeUrl"></a></dd><dt>{t("dataHash")}</dt><dd id="citeHash"></dd>
</dl><p>{t("reproNote")}</p></article>
</section></div>
<section class="section" aria-labelledby="guide-title"><h2 id="guide-title">{t("style")}</h2><div class="panel"><p>{t("styleNote")}</p>
<ul class="citation-sources">{guidance}</ul>
<h3>{t("repro")}</h3><ul class="citation-sources">
<li>{link(REPO+"dados/territorial/v1/manifest.json",c["allManifest"])}</li><li>{link("https://github.com/cbeluzo/cbeluzo.github.io/blob/"+SUPPLEMENT_ARCHIVE+"/mortalidade/dados/territorial/60plus_r1/manifest.json","60+ · "+c["allManifest"])}</li><li>{link(REPO+"baseline-v2.5.json",c["baseline"])}</li><li>{link("https://github.com/cbeluzo/cbeluzo.github.io/tree/"+ARCHIVE+"/mortalidade",c["archive"])}</li><li>{link(REPO+"TERRITORIAL_METHODOLOGY.md",c["method"])}</li><li>{link(REPO+"territorial_release_audit.json",c["audit"])}</li>
</ul><div class="actions">{link("index.html",c["back"],True,"btn primary")}</div></div></section>
</div></main>
<footer class="footer"><div class="shell"><span>{t("foot")}</span>{link("index.html",c["back"],True)}</div></footer>
<script type="application/json" id="citationMessages">{json.dumps(c,ensure_ascii=False)}</script>
<script src="{prefix}project_navigation.js?v=20261221-sexo-r2-sidebar"></script>
<script src="{prefix}citation_metadata.js?v=20261220-60plus-r1"></script>
<script src="{prefix}sex_citation_catalog.js?v=20261221-sex-r2"></script>
<script src="{prefix}citation.js?v=20261220-60plus-r1"></script>
</body></html>
'''

def main():
    p=argparse.ArgumentParser();p.add_argument("--verify",action="store_true");args=p.parse_args()
    files={file:render(lang) for lang,file in PATHS.items()}
    files["citation_metadata.js"]="/* Generated from frozen manifests; no individual records. */\n(function(root){const data="+json.dumps(metadata(),ensure_ascii=False,separators=(",",":"))+";if(typeof module==='object'&&module.exports)module.exports=data;else root.MortalidadeCitationMetadata=data;})(typeof globalThis!=='undefined'?globalThis:this);\n"
    for file,content in files.items():
        path=ROOT/file;raw=content.encode()
        if args.verify:
            if path.read_bytes()!=raw:raise ValueError(f"Generated file differs: {file}")
        else:path.write_bytes(raw)
        print(file,len(raw))
if __name__=="__main__":main()
