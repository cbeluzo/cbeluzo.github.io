# Reprodução, testes e operação — territorial-v1 (2010–2025)

Este guia é a sequência consolidada das etapas técnicas 01–14 do plano. As etapas editoriais 15 (Sobre) e 16 (Como citar) foram implementadas e requerem revisão autoral antes da publicação. A metodologia, as ressalvas e a citação sugerida estão em [TERRITORIAL_METHODOLOGY.md](TERRITORIAL_METHODOLOGY.md). Para identificar precisamente uma consulta científica, registre o SHA do código, o SHA-256 do payload, as fontes, `ano`, `uf`, `grupo` e parâmetros adicionais, a unidade, o padrão etário quando aplicável e a data de acesso.

## 1. Validação sem microdados (recomendada para revisão da entrega)

Com o repositório no commit que deseja verificar, a partir de sua raiz:

```sh
cd mortalidade
python audit_territorial_release.py --verify
```

Python 3.11+ e biblioteca padrão são suficientes para esta auditoria. Ela verifica todos os 528 envelopes, seus hashes de referência, identidades e reconciliações com os quatro manifestos de etapas 02–05; também verifica os 16 produtos nacionais, o manifesto territorial, os limites Garwood, a malha e os pesos-padrão congelados. A saída deve ser igual ao resumo de [territorial_release_audit.json](territorial_release_audit.json). Sem `--verify`, reescreve o relatório de auditoria; essa opção é reservada à manutenção sob versionamento. Não usar para encobrir divergências.

O arquivo JSON de auditoria contém `sources`, inventário de nomes, URLs e SHA-256 exatos dos 16 ZIP SIM, 16 ZIP SINASC e planilha IBGE; `annual_national`, totais anuais e indicadores de qualidade; `summary`, contagens reconciliadas. As demais fontes de dicionários e malha são registradas nos documentos específicos, não fazem parte dos 33 insumos demográficos. Os JSONs de origem, congelados por funcionalidade, são:

- `territorial_sim_audit.json`, `territorial_sinasc_audit.json`, `territorial_ibge_audit.json`, `territorial_indicators_audit.json`;
- `baseline-v2.5.json`: SHA-256 dos 16 arquivos nacionais do commit de referência `b734c3f1acc38a5261fd01f3947ab73308bd169f`;
- `dados/territorial/v1/manifest.json`: metadados, catálogo, caminhos e hash da carga descompactada de cada ano-território.

A auditoria verifica consistência e integridade dos produtos, não substitui a inspeção nem reexecução dos microdados. Além dela, execute a suíte de aceitação descrita na seção 5.

### Exemplo independente de obtenção de um perfil

Dentro de `mortalidade/`, Python 3.11+, sem website ou dependências externas:

```python
import base64, gzip, hashlib, json
from pathlib import Path

base = Path("dados/territorial/v1")
manifest = json.loads((base / "manifest.json").read_bytes())
ref = manifest["years"]["2025"]["files"]["35"]  # São Paulo
envelope = json.loads((base / ref["path"]).read_bytes())
assert envelope["encoding"] == "gzip+base64"
raw = gzip.decompress(base64.b64decode(envelope["data"], validate=True))
assert hashlib.sha256(raw).hexdigest() == ref["raw_sha256"]
p = json.loads(raw)
assert p["year"] == 2025 and p["code"] == "35"
profile = next(g for g in p["territory"]["profiles"] if g["id"] == "infantil")
print(profile["total"], profile["denominator"], profile["rate"], profile["ci95"])
# 5197 478216 10.8674741121167 [limite inferior, limite superior]
```

`counts` contém as contagens esparsas completas, `top` apenas o ranking. Em uma carga íntegra, categoria ausente de `counts` representa zero registrado; arquivo ausente ou falho é indisponível. Não somar perfis infantis a grupos quinquenais, nem Brasil/região às UFs. O código 35 identifica São Paulo; a chave 0 identifica Brasil territorial. Códigos 1–5: Norte, Nordeste, Sudeste, Sul, Centro-Oeste. Consulte o catálogo do manifesto para todos os demais.

## 2. Reproduzir a base territorial a partir das fontes originais

Requisitos: Python 3.11+; SciPy 1.17.0 para os quantis usados na edição; openpyxl para XLSX. Ambiente de validação final: Python 3.12.16, SciPy 1.17.0, NumPy 2.3.5 e openpyxl 3.1.5. As versões aqui indicadas são as observadas no ambiente dos testes finais, não uma declaração de ambiente idêntico ao de todos os ETLs históricos. A versão de Python/zlib pode alterar o envelope gzip, mesmo com carga descompactada igual.

Use um diretório de trabalho **fora do repositório** (espaço de disco adequado a todos os ZIPs e agregados intermediários). Baixe os arquivos conforme as URLs e nomes no inventário `sources` de `territorial_release_audit.json` (ou lista no README). Não descompactar/copiar registros individuais para GitHub. Preserve uma cópia de cada versão e verifique seu SHA-256. Se a URL retornar uma revisão diferente, pare: não há garantia de disponibilidade permanente da edição histórica na fonte. Não desative as verificações.

Da raiz do repositório, substitua o valor de WORK por um caminho real externo. Coloque os 33 arquivos na subpasta `insumos` com os nomes do inventário.

```sh
set -eu
ROOT="$(pwd)/mortalidade"
WORK="/caminho/externo/mortalidade-reproducao"
mkdir -p "$WORK/insumos" "$WORK/intermediarios" "$WORK/indicadores"
python -m venv "$WORK/venv"
. "$WORK/venv/bin/activate"
python -m pip install scipy==1.17.0 numpy==2.3.5 openpyxl==3.1.5

# Antes de qualquer ETL: conferir todos os 33 insumos; não baixa nem altera.
python "$ROOT/audit_territorial_release.py" --verify --input-dir "$WORK/insumos"

# SIM e SINASC: filtros, partições, contagens de qualidade e conferência nacional.
for ano in $(seq 2010 2025); do
  python "$ROOT/territorial_sim.py" "$ano" \
    --input-dir "$WORK/insumos" --output-dir "$WORK/intermediarios"
  python "$ROOT/territorial_sinasc.py" "$ano" \
    --input-dir "$WORK/insumos" --output-dir "$WORK/intermediarios"
done
python "$ROOT/verify_territorial_sim.py" --output-dir "$WORK/intermediarios"
python "$ROOT/territorial_sinasc.py" --verify \
  --output-dir "$WORK/intermediarios" --sim-audit "$ROOT/territorial_sim_audit.json"

# IBGE: denominadores em 1º de julho e partições geográficas/etárias.
python "$ROOT/territorial_ibge.py" \
  --input "$WORK/insumos/ibge_2024_quinquenal.xlsx" --output-dir "$WORK/intermediarios"
python "$ROOT/territorial_ibge.py" --verify \
  --output-dir "$WORK/intermediarios" --sim-audit "$ROOT/territorial_sim_audit.json" \
  --sinasc-audit "$ROOT/territorial_sinasc_audit.json"

# Indicadores; a integração usa as referências SHA-256 registradas no repositório.
for ano in $(seq 2010 2025); do
  python "$ROOT/territorial_indicators.py" "$ano" \
    --input-dir "$WORK/intermediarios" --output-dir "$WORK/indicadores" --manifest-dir "$ROOT"
done
python "$ROOT/territorial_indicators.py" --verify --output-dir "$WORK/indicadores"

# Conferir contra os envelopes versionados, sem reescrevê-los.
python "$ROOT/build_territorial_store.py" --input-dir "$WORK/indicadores" --verify
# Opcional: construir uma cópia dos envelopes em diretório externo.
python "$ROOT/build_territorial_store.py" --input-dir "$WORK/indicadores" \
  --output-dir "$WORK/territorial-rebuild"
```

A verificação do empacotador compara os envelopes e o manifesto; a versão de gzip pode produzir bytes compactados diferentes. Se ocorrer divergência, diagnosticar individualmente: identidade dos insumos, versão do SciPy, valor numérico e conteúdo descompactado. Não substituir a edição sem decisão explícita e revisão científica. As referências e os comandos específicos por fase estão em [TERRITORIAL_SIM.md](TERRITORIAL_SIM.md), [TERRITORIAL_SINASC.md](TERRITORIAL_SINASC.md), [TERRITORIAL_IBGE.md](TERRITORIAL_IBGE.md), [TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md) e [TERRITORIAL_STORAGE.md](TERRITORIAL_STORAGE.md).

## 3. Artefatos complementares e idiomas

Execute na pasta `mortalidade/`, em uma cópia de trabalho descartável se for regenerar arquivos. Não é necessário baixar os dicionários ou malha para **usar** a edição publicada. A verificação dos artefatos congelados sem esses insumos já é coberta pela auditoria e pelos testes.

```sh
# Limites Poisson para causas fora do ranking e padrão populacional:
python build_comparison_limits.py --verify
python build_standard_population.py --verify

# Para regenerar os dicionários, somente com os arquivos de origem/hashes documentados:
python build_territorial_cid_pt.py /caminho/CID-10-CATEGORIAS.CSV
python build_territorial_cid_locales.py /caminho/icd102008enMeta.zip \
  /caminho/icd102019enMeta.zip /caminho/cie-10.csv

# Reconstruir EN e ES da página canônica PT e translations.tsv:
python build_locales.py

# Malha (requer GDAL/OGR e Mapshaper específicos; etapa 11):
npm install --prefix "$WORK/cartografia" mapshaper@0.8.23
python build_territorial_map.py /caminho/BR_UF_2024.zip \
  --mapshaper "$WORK/cartografia/node_modules/.bin/mapshaper" --verify
```

Fonte oficial de geometria, reprojeção, tolerâncias e limitações: [TERRITORIAL_MAP.md](TERRITORIAL_MAP.md). Geradores de CID não possuem opção `--verify`: confrontar as saídas e hashes no Git depois de regenerar em cópia; não substituir automaticamente. Fontes/hashes e traduções: [TERRITORIAL_REPORTS.md](TERRITORIAL_REPORTS.md) e [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md). O PT oficial não foi recuperável na etapa 08; o ES usa catálogo secundário. A reprodução dos dicionários e geometria a partir das fontes originais não foi repetida no fechamento do commit 14.

## 4. Uso, exportação e execução local

Sirva por HTTP local (origem confiável localhost) a partir da **raiz** do repositório:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8000/mortalidade/?ano=2025&uf=35&grupo=infantil`. Em produção, HTTPS: `https://cbeluzo.github.io/mortalidade/`. Desde OM-CR-001 a raiz sem parâmetros abre a introdução; para reprodução use parâmetros de consulta ou index.html explícito. Navegador moderno com Fetch, DecompressionStream (gzip) e WebCrypto SHA-256; não há back-end nem download de microdados pelo cliente. Um carregamento falho não se converte em zero nem em valor de outra geografia.

Parâmetros reproduzem a seleção:

| Consulta | Parâmetros além de ano, uf e grupo |
|---|---|
| Brasil territorial | `uf=0`; em modo relatório, sem uf = legado nacional 2.5 |
| Comparação com UFs adicionais, causa I21 | `cmp=1&cmp_uf=33,12&cmp_cid=I21` |
| Mapa com a comparação | `cmp=1&cmp_map=1`; `cmp_metric=count` para contagem |
| Série histórica de causa I21 | `serie=1&serie_cid=I21`; `serie_ind=count` ou `share`, taxa padrão |
| Padronização etária, série, causa I21 | `pad=1&pad_cid=I21&pad_view=series&pad_scope=all` |

As bandeiras mantêm parâmetros; páginas `en/` e `es/` usam os mesmos dados. Os relatórios em CSV (UTF-8 BOM, ponto e vírgula, decimal ponto) preservam códigos, precisão, unidades, denominadores, hashes e ausência de dados. Há exportações separadas de perfil, comparação, série, padronização, pesos-padrão e estratos. Campos humanos são localizados, nomes de colunas e valores numéricos permanecem estáveis. Não somar linhas `total` às linhas `ranking`; não combinar perfis sobrepostos nem linhas de diferentes idiomas.

PDF: imprimir/salvar como PDF pelo navegador. Há 28 páginas de perfil, além da capa/resumo e metodologia e apêndices habilitados; apêndices extensos podem ocupar mais de uma página. A impressão não carrega novos arquivos. Aguarde concluir as consultas antes da impressão e confira que as fontes/tabelas estejam presentes. Os documentos de interface são [TERRITORIAL_FILTER.md](TERRITORIAL_FILTER.md), [TERRITORIAL_REPORTS.md](TERRITORIAL_REPORTS.md), [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md), [TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md), [TERRITORIAL_TRENDS.md](TERRITORIAL_TRENDS.md), [TERRITORIAL_STANDARDIZED.md](TERRITORIAL_STANDARDIZED.md).

## 5. Suíte de aceitação da versão candidata

Python 3.11+; NumPy/SciPy/openpyxl conforme seção 2; Node.js moderno (validação: v24.24.0; APIs Fetch/Web Crypto/DecompressionStream). Playwright 1.62.1, Chromium 143.0.7499.0 para teste real de navegação e Poppler `pdftotext` para verificar paginação física. Dependências instaladas fora da publicação, não versionar node_modules. Por exemplo, numa pasta externa:

```sh
npm install --prefix "$WORK/browser" playwright@1.62.1
"$WORK/browser/node_modules/.bin/playwright" install chromium
export NODE_PATH="$WORK/browser/node_modules"
# Opcional: use um Chromium já disponível, indicando o executável em CHROMIUM_PATH.
# Para a validação física de paginação, instale pdftotext no sistema.
command -v pdftotext
```

Na raiz do repositório, rode a suíte consolidada (interrompe no primeiro erro):

```sh
cd mortalidade
set -e
python -m unittest discover -s . -p 'test_territorial_*.py' -v
python audit_territorial_release.py --verify
python build_comparison_limits.py --verify
python build_standard_population.py --verify
python build_about.py --verify
python build_citation.py --verify
for test in test_baseline.cjs test_territorial_loader.cjs \
  test_territorial_reports.cjs test_territorial_locales.cjs \
  test_territorial_selection.cjs test_territorial_comparison.cjs \
  test_territorial_map.cjs test_territorial_trends.cjs \
  test_territorial_standardized.cjs; do
  node "$test"
done
# Requer Chromium do Playwright ou um override CHROMIUM_PATH válido:
node test_territorial_filter.cjs
node test_about.cjs
node test_citation.cjs
```

Sem `pdftotext`, o teste do navegador gera PDF mas omite a verificação física de texto/páginas; isso não satisfaz a aceitação completa. Sem Chromium, o teste não comprova layout. Para conservar PDFs gerados pelo teste, aponte `DEBUG_PDF_DIR` para um diretório externo existente. Para rodar a referência independente SciPy com outro executável Python, defina `SCIPY_PYTHON`. Não habilitar `ALLOW_PARTIAL=1` para a aceitação final.

| Teste | Cobertura / evidência de aceite |
|---|---|
| Unitários Python | 20 casos de extração, normalização, estratos, inconsistências, auditoria, denominador e IC |
| Auditoria agregada | 528 arquivos; 14.784 perfis; 2.688 reconciliações; SHA-256 das fontes/artefatos |
| Legado nacional | 16 arquivos imutáveis, 416 perfis, 1.248 combinações ano/perfil/idioma |
| HTTP loader | 528 arquivos, integridade, identidade, cache, cancelamento, recuperação e rejeição de falhas |
| Relatórios e idiomas | 14.784 perfis; 147.815 linhas de ranking; 44.352 perfis e 443.445 linhas de ranking nos três idiomas; 17.560.692 células CSV invariantes comparadas |
| Comparação e mapa | 4.717 numeradores distintos verificados, 432 UFs-ano, 12.096 perfis de mapa, recortes, legenda, falhas e unidade |
| Série temporal | 16 anos, 1.848 séries, 5.544 recortes de métricas, lacunas, edição preliminar, integração |
| Padronização | 268.752 combinações de território-ano-causa (509 por arquivo); diferença relativa máxima JavaScript vs SciPy de 5,33 × 10⁻¹² |
| Como citar | 1.584 referências territoriais nos três idiomas; 416 perfis nacionais; quatro modelos; BibTeX, RIS, JSON; navegação contextual e hashes |
| Página Sobre | 3 páginas estáticas; fontes acadêmicas; navegação com ou sem JavaScript; preservação de filtros e idioma; desktop e móvel |
| Navegador real | 33 territórios, três idiomas, desktop/móvel, URL/reload, CSV, PDF físico de 28 perfis, mapa, série, padronização, falhas e regressão nacional |

O controle cobre os arquivos congelados, não uma garantia de correção de todas as entradas futuras. A revisão editorial/científica humana, validação externa contra outras estatísticas oficiais, cobertura/sub-registro e licenças específicas continuam sendo critérios distintos de publicação.

## 6. Integração e manutenção

Branch de trabalho `feature/mortalidade-territorial`; produção `master` preservada. A integração deve ocorrer somente após aprovação expressa do responsável e preservando os 16 commits planejados (merge/fast-forward sem squash; não force-push). O commit 14 encerra o escopo técnico original; o commit 15 acrescenta a página Sobre; o commit 16 acrescenta a página Como citar; integração e verificação da página publicada são atos posteriores.

Antes de atualizar anos/revisões, obter os arquivos novos, preservar a edição anterior, documentar status e hashes, comparar totais e diferenças por UF/causa/idade, recalcular e revisar os indicadores e artefatos dependentes, executar as suítes de regressão e abrir revisão de nova versão. Divergências esperadas por revisão não justificam sobrescrever hashes sem trilha de alteração. Atualizar referências, mensagens, regras de atualização, `audit_territorial_release.py` e a edição do manifesto de forma explícita. Não usar o relatório como substituto de avaliação oficial de cobertura. Se uma funcionalidade for rejeitada, revertê-la por commit e, se houver dependências, reavaliar os posteriores em ordem inversa, conforme [DEVELOPMENT.md](DEVELOPMENT.md).

## Suplemento 60+ (OM-CR-008; homologado)

A base v1 congelada e a edição nacional 2.5 permanecem intactas. O suplemento e o lookup adicional estão no commit `a27d2ed7c8649e3827fc8def86d43b00ebd1fd6c`. Para verificar a derivação sobre o checkout integral:

```bash
cd mortalidade
python -m pip install scipy==1.17.0 openpyxl==3.1.5
python -m unittest -v test_territorial_60plus
python build_60plus_store.py --verify
node test_60plus_integration.cjs
```

O gerador exige o manifesto v1 e o lookup original com SHA-256 fixo e verifica 33 territórios × 16 anos. Reproduz cada envelope, compara a versão armazenada byte a byte (`--verify`) e reconcilia Brasil e regiões com as UFs. O contrato de armazenamento inclui 528 envelopes, 924 limites Garwood adicionais e manifesto imutável; a verificação não altera os dados. A interface fixa o SHA-256 do manifesto complementar e do lookup, verifica a vinculação ao payload v1 e não usa outro grupo se a seleção explícita 60+ falhar. Perfis v1 continuam consultáveis com aviso quando o suplemento está indisponível. A padronização permanece no conjunto de 19 estratos e as exportações exclusivamente v1 mantêm o contrato anterior.

Para homologação funcional em navegador, instale Playwright e Chromium e execute `node test_60plus_browser.cjs`. Abrange filtro 60+, comparação, mapa, série, CSV, templates de impressão e geração de PDF via Chromium, citação, locales, legado, indisponibilidade e regressão de padronização.

Para a correção de cache pós-publicação, os URLs dos scripts mutáveis da edição OM-CR-008 usam `?v=20261220-60plus-r1`; este parâmetro de recurso não altera estimadores, dados, hashes ou o contrato de citação. A edição congelada dos dados permanece imutável.
