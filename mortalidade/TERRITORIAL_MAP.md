# Mapa interativo de mortalidade por UF / Interactive mortality map / Mapa interactivo de mortalidad

Commit funcional 11 — expansão territorial do Observatório da Mortalidade.
O mapa é uma visualização dos indicadores já verificados na edição territorial
v1 (2010–2025), não uma nova estimativa. Depende da seleção territorial,
dos relatórios localizados e da comparação geográfica (etapas 07–10);
não altera os arquivos de dados ou as taxas previamente calculadas.

## Uso

Na edição territorial (Brasil, Grande Região ou UF), o botão **Mapa por UF**
abre a comparação geográfica, acrescentando temporariamente os 27 territórios
estaduais, sem duplicar códigos. Brasil e Grandes Regiões permanecem na
tabela, mas não participam da classificação coroplética. Fechar o mapa
restaura a seleção adicional anterior; fechar a comparação fecha o mapa.
Não há solicitações cartográficas nem carregamento das 27 UFs na visualização
nacional legada ou na comparação fechada.

Ano, grupo etário (inclusive componentes neonatais), causa CID-10, situação
da edição e unidade correspondem aos filtros vigentes. O mapa oferece taxa
observada (padrão) ou contagem de óbitos registrados, sem troca automática de
indicador. Selecionar uma UF no mapa ou na lista acessível abre o seu relatório
e mantém o ano, grupo, causa e mapa. Cada polígono tem descrição acessível
com contagem, denominador, taxa, IC95% e sinalização de contagens pequenas,
conforme disponibilidade. Mouse/toque, Tab, Enter/Space e lista de UFs
alternativa permitem navegar; o Distrito Federal tem um pequeno marcador
ampliado, distinto do limite geográfico real.

Os parâmetros `cmp=1&cmp_map=1` ativam o mapa. O modo contagem acrescenta
`cmp_metric=count`; os parâmetros anteriores (`ano`, `uf`, `grupo`,
`cmp_cid`, `cmp_uf`) continuam válidos. São mantidos ao alternar português,
inglês e espanhol. O CSV de comparação inclui todas as UFs quando o mapa
está aberto. No PDF, o mapa carregado ocupa uma página antes da tabela de
comparação; as páginas de perfis continuam separadas por grupo.

## Classificação e interpretação

A escala utiliza cinco intervalos de igual amplitude entre zero e o maior
valor positivo observado nas UFs verificadas. Com máximo M > 0, a classe j
(1 a 5) é ((j−1)M/5, jM/5], do tom mais claro ao mais escuro. Apenas
UFs verificadas e com valores positivos participam da escala; Brasil e
regiões não determinam os limites. Se nenhum valor positivo existir,
não são apresentadas classes positivas. Os valores exibidos na legenda
são arredondados; os limites internos são calculados sem arredondamento.
A escala é recalculada a cada recorte e indicador: cores iguais em
diferentes recortes não implicam valores iguais. A tabela e o CSV
contêm os valores exatos utilizados. Não há classificação por quantis,
inferência espacial, ponderação por área ou suavização de taxas.

A legenda distingue:

- branco: zero observado (não equivale à ausência de risco);
- hachura diagonal em bege: taxa sem denominador específico;
- hachura cinza: linha ou indicador não verificável;
- contorno destacado: UF cujo relatório está aberto.

O mapa de contagens representa o número absoluto, não risco ou intensidade
padronizada. Taxas observadas são por mil nascidos vivos nos grupos
definidos na análise infantil/neonatal e por mil habitantes nos demais
grupos com denominador etário disponível. Para 90–94, 95–99 e 100+ são
exibidas contagens; o mapa de taxa não inventa denominadores. A precisão,
o tratamento de ausências e os IC95% permanecem os do
[TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md) e da
[TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md).
2025 permanece preliminar. Taxas não padronizadas; as cores não são
testes de diferenças e não significam causalidade.

## Fonte cartográfica e processamento

IBGE, Malha Municipal Digital, edição 2024, produto Unidades da Federação,
27 feições, sistema geodésico de referência SIRGAS 2000 (EPSG:4674).
[Descrição oficial da edição 2024](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html?edicao=42093).
[Arquivo original BR_UF_2024.zip](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2024/Brasil/BR_UF_2024.zip),
obtido em 17/12/2026, SHA-256:

`be61a1e11bf86b265098b5a0b02eb836237421ad73354b1f0892fb6be4598866`

A malha é projetada com GDAL 3.10.3 para SIRGAS 2000 / Brazil Polyconic
(EPSG:5880). A fonte não apresentou uma cobertura estritamente coincidente
em teste preliminar com GEOS; o Mapshaper 0.8.23 ajusta vértices próximos,
limpa pequenos defeitos do mosaico e simplifica os arcos compartilhados com
Douglas–Peucker (intervalo de 5 km, preservando feições pequenas).
São conferidos os 27 códigos, a validade dos polígonos individuais,
a interseção de cada feição com a mesma UF original (>96% da área original),
a diferença relativa de área (<4%) e ausência de sobreposições entre
pares de UFs acima de 1 m² no produto projetado. Essas medidas são
verificações geométricas da representação, não estimativas de população
ou de área oficial. A conversão para caminhos SVG utiliza uma escala
uniforme e arredondamento a 0,01 unidade de visualização, eliminando
vértices consecutivos coincidentes.

O artefato estático `dados/territorial/map_v1/uf_paths.json` (39.228 bytes)
contém caminhos vetoriais, códigos e posições de rótulos. Seu SHA-256

`dc045f5b9aa1e644f9500a18fe80ba15dad3a05600794c6b9ccc99061fb68a58`

é conferido antes de renderizar. A fonte cartográfica é a mesma nas 16
edições, inclusive 2010 e 2025: não representa as mudanças anuais dos
limites, não é malha para cálculo de áreas ou geoprocessamento de precisão
e não substitui os dados oficiais. Ilhas e detalhes sub-pixel podem
ser simplificados. Não são usados serviços externos de mapas na página.

## Reprodução e validação

A partir do diretório mortalidade, com GDAL/OGR Python 3.10.3 e Node:

```sh
npm install --prefix /tmp/mortalidade-map mapshaper@0.8.23
/usr/bin/python3 build_territorial_map.py /caminho/BR_UF_2024.zip \
  --mapshaper /tmp/mortalidade-map/node_modules/.bin/mapshaper --verify
node test_territorial_map.cjs
node test_territorial_selection.cjs
node test_territorial_comparison.cjs
node test_territorial_reports.cjs
node test_territorial_locales.cjs
node test_baseline.cjs
CHROMIUM_PATH=/caminho/chromium node test_territorial_filter.cjs
```

O teste do mapa percorre os 432 arquivos estaduais (16 × 27),
12.096 perfis (432 × 28), classificando taxas e contagens em 896 recortes
(16 × 28 × 2). Verifica as 1.296 células sem denominador, casos sintéticos
de zero e falha, a identidade cartográfica e as três versões localizadas.
A integração testa carregamento sob demanda, acesso por teclado,
persistência de parâmetros, mudança de ano/causa/grupo, recuperação após
falha cartográfica ou dos dados, e retorno ao relatório nacional.
O teste Playwright verifica interface móvel e desktop, navegação entre
idiomas, exportação, impressão e paginação física com pdftotext.
