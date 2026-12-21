# Etapa 09 — Internacionalização dos relatórios territoriais

> **Atualização candidata RD-04.02 (21/12/2026):** [nomenclatura PT/OPAS](NOMENCLATURA_PT_OPAS_OM_CR_014.md) candidata na branch experimental, sem implantação. O responsável confirmou finalidade acadêmica, gratuita e não comercial em 21/12/2026. As descrições de causa são exclusivamente em português, da edição OPAS 2019 publicada em 2026, com códigos/faixas sem descrição onde não há correspondência; os registros históricos de proveniência abaixo não são a fonte das novas descrições. A licença CC BY-NC-SA 3.0 IGO aplica-se ao conteúdo de descrições derivado, condicionada à finalidade não comercial, e não elimina a pendência sobre a composição histórica. O portal publicado e a edição histórica 2.5 não foram alterados.

> **Atualização da etapa 14:** os bloqueios de navegador descritos neste registro histórico foram superados; o teste real com Chromium e a verificação física de PDF nos três idiomas passaram. Ver [TERRITORIAL_METHODOLOGY.md](TERRITORIAL_METHODOLOGY.md), [REPRODUCIBILITY.md](REPRODUCIBILITY.md) e [DEVELOPMENT.md](DEVELOPMENT.md).

## Interface, impressão e exportação

Os relatórios territoriais estão disponíveis em português (PT-BR), inglês (EN) e espanhol (ES). Os controles, títulos, grupos etários, descrições de categorias, unidades, avisos, análises, cenários de sensibilidade, metodologia, auditoria, fontes e legendas são localizados. As bandeiras e URLs já implementadas mantêm ano, código de território e identificador de grupo. Nomes próprios das UFs permanecem em português; os nomes das macrorregiões e do Brasil são localizados. Siglas oficiais SIM, SINASC, IBGE, códigos CID/CIE/ICD-10, nomes de campos e de arquivos das fontes são mantidos para rastreabilidade.

`territorial_texts.js` contém 92 mensagens por idioma e usa os mesmos identificadores e parâmetros em cada um. `territorial_report.js` renderiza as mesmas estruturas e dados verificados da etapa 06, com formatação numérica Intl apropriada ao idioma da página. Não calcula novos indicadores. Não altera os agregados, taxas, ICs, contagens, unidades de medida, ordenação ou flags da etapa 08. A versão 2.5 nacional permanece independente e inalterada.

A impressão nativa gera as mesmas 28 seções por relatório, cada uma com o idioma selecionado no atributo HTML `lang`, títulos e notas localizados. A estrutura de página A4 anterior é preservada.

O CSV continua com BOM UTF-8, ponto e vírgula como delimitador e ponto decimal, usando os mesmos cabeçalhos estáveis em português e os mesmos códigos/IDs e valores numéricos. São localizados apenas `territorio_nome`, `grupo` e `descricao`, além da proveniência da descrição. Mantém-se `sha256_cid10_categorias_espelho` da referência brasileira na estrutura e acrescentam-se ao final:

- `idioma`: pt, en ou es.
- `sha256_fonte_descricao_cid10`: SHA-256 do arquivo usado para a descrição exibida; vazio na linha de total ou nos residuais operacionais.

`fonte_descricao_cid10` identifica a origem correspondente ao idioma. O arquivo PT mantém a nomenclatura anterior; os arquivos EN e ES recebem os sufixos `_en` e `_es` antes de `.csv`. Assim evita-se sobrescrever o arquivo de outro idioma e mantém-se a interoperabilidade dos dados.

Exemplo de seleção (branch de desenvolvimento): `?ano=2025&uf=35&grupo=neonatal`. A troca de idioma muda apenas a apresentação, não a seleção. A visão Brasil em `uf=0` continua usando a nova base territorial; URL sem UF preserva o legado.

## Descrições CID-10: fontes e versões

O conjunto de 506 categorias presentes em rankings é o mesmo nos três idiomas. São rótulos de apresentação associados **pelo código exato de três caracteres**, não transformação de códigos nem certificação clínica. Mantém-se a edição de referência brasileira de 2008 sempre que possível, inclusive categorias históricas A90 e A91. A97 foi introduzida em edição posterior; a classificação de 2019 confirma o título da categoria.

| Idioma | Fonte | Identificação da versão e SHA-256 |
| --- | --- | --- |
| PT | Duas cópias idênticas de CID-10-CATEGORIAS.CSV, DATASUS 2008, conforme etapa 08 | `173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9` |
| EN | [Metadados oficiais da OMS, ICD-10 2008, ZIP](https://icdcdn.who.int/icd10/meta/icd102008enMeta.zip), `categories.txt` | `26f8889eff9d33bf86c64ecf9b82df28f4292b11fc1c812334bc922529dc707b` |
| EN e A97 | [Metadados oficiais da OMS, ICD-10 2019, ZIP](https://icdcdn.who.int/icd10/meta/icd102019enMeta.zip), `icd102019syst_codes.txt` | `a9fa787fa79076e199e46ca645bbc076449853e93e62cd3b2050b96dc96bbc1d` |
| ES | [verasativa/CIE-10, CSV público, commit 8e22d45e](https://github.com/verasativa/CIE-10/blob/8e22d45e932badbc344f81e18e677a655ab3bc3a/cie-10.csv); origem declarada nas linhas: icdcode.info | `c3963d12c44706be2bc629c2beb401cd249a51db45cc24a4e22198f771824765` |

A página oficial de downloads da OMS está em <https://icdcdn.who.int/icd10/index.html>. Os dois arquivos oficiais EN foram baixados diretamente em 17/12/2026; o arquivo de 2008 foi lido em CP1252 (extended ASCII) e o de 2019 em UTF-8. Foram extraídas somente as entradas de nível 3; 505 categorias do conjunto já constavam de 2008 e A97 da edição de 2019. A97 usa o termo dengue também em português e espanhol, sem tradução literal automatizada.

Em espanhol, a tentativa de acessar o ZIP oficial do catálogo CIE-10 do [CEMECE/DGIS México, abril de 2024](https://www.dgis.salud.gob.mx/contenidos/intercambio/diagnostico_gobmx.html) resultou em HTTP 503; o PDF de referência em espanhol de 2018 da OPS também retornou HTTP 403. Por isso foi adotado um **catálogo secundário público**, com commit e hash registrados, não apresentado como edição oficial da OMS/OPS. Em 505 códigos houve correspondência direta; A97 foi complementada com o termo da OMS 2019. Foi feita comparação exploratória com o catálogo [proyais/openDataSalud](https://github.com/proyais/openDataSalud/tree/master/cie10), que apresenta diferenças em categorias históricas (por exemplo A90/A91 e A09). A segunda referência não foi usada para sobrescrever rótulos de 2008. Não se presume equivalência semântica perfeita entre versões nem revisão editorial humana de todos os rótulos. Recomenda-se confrontar a referência espanhola com uma edição oficial da OPS antes de publicação científica que exija nomenclatura oficial. Não foram utilizadas as adaptações clínicas CIE-10-ES ou ICD-10-CM como fonte de códigos.

SEM/INV permanecem rótulos operacionais traduzidos, não diagnósticos. Todos os códigos e valores continuam os mesmos da base brasileira; nenhuma contagem, código ou ranking foi alterado.

### Reprodução

Os arquivos-fonte são identificados pelos hashes anteriores; não é necessário baixar os arquivos em cada consulta ao site. O script `build_territorial_cid_locales.py` verifica o SHA-256 de cada entrada, filtra as categorias usadas e gera `territorial_cid_locales.js`, com 506 nomes EN e 506 nomes ES. O dicionário PT permanece `territorial_cid_pt.js`, gerado na etapa 08.

```sh
python mortalidade/build_territorial_cid_locales.py icd102008enMeta.zip icd102019enMeta.zip cie-10.csv
python mortalidade/build_locales.py
```

## Validação

```sh
node mortalidade/test_baseline.cjs
node mortalidade/test_territorial_reports.cjs
node mortalidade/test_territorial_selection.cjs
node mortalidade/test_territorial_locales.cjs
# Layout físico a verificar em navegador com Chromium e pdftotext:
node mortalidade/test_territorial_filter.cjs
```

| Verificação | Resultado |
| --- | ---: |
| Combinações de ano × território verificadas por SHA-256 | 528 |
| Perfis principais nos três idiomas | 41.184 |
| Perfis incluindo suplementares nos três idiomas | 44.352 |
| Linhas de ranking exibidas/exportadas nos três idiomas | 443.445 |
| Células CSV invariantes comparadas (EN e ES contra PT) | 17.560.692 |
| Categorias com rótulo nos três idiomas | 506 |
| Mensagens por idioma com paridade de chaves e parâmetros | 92 |
| Categorias sem descrição | 0 |

Para cada perfil e cada idioma foram confrontados os códigos, textos de categorias, ordem, contagens, percentuais, taxas e limites de IC apresentados na tabela HTML com os valores do agregado. Para cada linha CSV são comparadas as colunas invariantes entre idiomas, e são verificados a origem e o SHA-256 do rótulo. Os testes de seleção com DOM simulado e carregador real também verificam URLs, grupo/ano/UF preservados, CSV localizado, 28 seções de impressão com idioma correto, falhas e recuperação. A regressão nacional completa e o teste territorial PT passaram novamente.

O teste Playwright foi ampliado para navegação real pelas bandeiras, downloads EN/ES e inspeção física de PDFs nos três idiomas. A execução continua **bloqueada pela falta do executável Chromium** neste ambiente. A equivalência funcional e a estrutura de impressão foram verificadas; o layout visual, a paginação física e a revisão editorial/científica humana ainda não foram validados. A branch `master` não é modificada nesta etapa.
