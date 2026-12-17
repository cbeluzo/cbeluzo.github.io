# Etapa 04 — Denominadores populacionais territoriais (IBGE)

## Fonte e escopo

O módulo `territorial_ibge.py` extrai denominadores populacionais por ano, território, grupo etário e sexo da tabela oficial **Projeções das Populações, Revisão 2024 — população por sexo e idade quinquenal, 2000–2070**, publicada pelo IBGE. O intervalo selecionado para o Observatório é 2010–2025. A referência temporal é 1º de julho de cada ano.

- [IBGE — Projeções da População, revisão 2024](https://www.ibge.gov.br/estatisticas/sociais/populacao/9109-projecao-da-populacao.html).
- [Tabela 2 — População por sexo e grupos quinquenais (XLSX)](https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx).
- [IBGE — Relatório metodológico, 3ª edição, revisão 2024](https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/Serie_Relatorios_Metotodologicos_v40_Projecoes_da_Populacao_Brasil_e_Unidades_da_Federacao_Revisao_2024_3a_Edicao.pdf), apresentação: data de referência.

O SHA-256 da planilha é `57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb`, exatamente o mesmo insumo utilizado em todos os anos da versão nacional 2.5. Não mistura revisões, resultados censitários brutos ou fontes de estimativas municipais diferentes. As quantidades populacionais não são registros individuais do SIM/SINASC nem denominadores observados de uma coorte.

## Método e limites

A leitura identifica as colunas pelo título e pelos anos, utiliza os códigos territoriais oficiais da própria tabela e extrai as três classificações por sexo: ambos, homens e mulheres. Para cada combinação, exige valor inteiro positivo e ausência de linhas duplicadas ou células faltantes. As categorias etárias disponíveis são 0–4, 5–9, ..., 85–89 e **90+**. A população total é obtida pela soma das 19 categorias mutuamente exclusivas.

Em cada ano, grupo etário e sexo, foram verificadas as seguintes identidades exatas (sem tolerância de arredondamento):

- soma dos grupos etários = população anual do território;
- homens + mulheres = ambos os sexos;
- soma das UFs de cada grande região = população regional publicada;
- soma das UFs = soma das regiões = população nacional publicada.

Também foram confrontados os denominadores das idades 5–89 e da categoria agregada de 90+ com os produtos nacionais 2.5 e verificadas as chaves UF-ano dos extratos SIM e SINASC. As discrepâncias devem interromper o processamento; não há redistribuição, ajuste proporcional, interpolação ou imputação de denominadores.

**Limitação das idades avançadas.** A fonte quinquenal só disponibiliza 90+. Não existe nesta tabela denominador separado para 90–94, 95–99 ou 100+. Essas três faixas e o grupo de idade ignorada permanecem explicitamente indisponíveis para cálculo de taxas específicas. Caso se analise a mortalidade de 90+, o numerador deve agregar todos os óbitos com 90 anos ou mais. Não se deve dividir o denominador de 90+ entre faixas ou usá-lo integralmente para uma faixa mais estreita.

**Decisão metodológica a revisar na etapa 05.** O relatório nacional 2.5 utiliza nascidos vivos do ano como denominador do grupo 0–4, além dos indicadores infantis propriamente ditos. Tal razão não equivale à taxa específica de mortalidade de 0–4 anos por população residente. A presente etapa extrai e preserva a população de 0–4 anos do IBGE, sem modificar silenciosamente o indicador da versão nacional. Para a análise territorial, recomenda-se reservar a taxa por mil nascidos vivos aos componentes da mortalidade infantil e empregar população residente de 0–4 anos para a taxa específica de mortalidade nesse grupo. Qualquer alteração da série nacional deve ser deliberada e versionada separadamente. Os denominadores totais e por sexo são armazenados, mas as taxas, padronização e IC95% serão calculados nas etapas seguintes.

## Resultados da execução

| Métrica | Resultado |
| --- | ---: |
| Anos | 16 |
| Territórios (Brasil, regiões e UFs) | 33 |
| Combinações território-ano | 528 |
| Combinações UF-ano | 432 |
| Grupos etários disponíveis | 19 |
| Células populacionais de ambos os sexos | 10.032 |
| Células populacionais incluindo homens e mulheres | 30.096 |
| Denominadores numéricos nacionais confrontados com a versão 2.5 | 288 |
| Diferenças de reconciliação por UF, região e sexo | 0 |
| População nacional de referência em 2025 | 213.421.037 |
| População nacional de 90+ em 2025 | 769.300 |

Os valores populacionais provêm de estimativas e projeções do IBGE, não de contagem perfeita de residentes em cada período. A reconciliação exata desses produtos não quantifica a incerteza demográfica da projeção, que deverá ser distinguida da incerteza de contagem dos óbitos.

O manifesto `territorial_ibge_audit.json` guarda o SHA-256 da fonte e dos agregados anuais, totais por UF e região, população de 90+ por UF, população nacional de 0–4 e os resultados de reconciliação. Os agregados completos permanecem em diretório de trabalho, até a implementação do armazenamento e carregamento sob demanda (etapa 06). Nenhuma alteração foi feita na interface ou nos indicadores nacionais publicados.

## Reprodução

Requer Python 3.11+ e `openpyxl`. Baixe a tabela oficial com o nome `ibge_2024_quinquenal.xlsx`, em uma pasta de trabalho não versionada. O extrator exige que a edição da fonte corresponda exatamente ao SHA-256 documentado.

```sh
pip install openpyxl
python -m unittest discover -s mortalidade -p 'test_territorial_ibge.py' -v
python mortalidade/territorial_ibge.py \
  --input insumos_ibge/ibge_2024_quinquenal.xlsx \
  --output-dir territorial_intermediarios
python mortalidade/territorial_ibge.py --verify \
  --output-dir territorial_intermediarios \
  --sim-audit mortalidade/territorial_sim_audit.json \
  --sinasc-audit mortalidade/territorial_sinasc_audit.json
node mortalidade/test_baseline.cjs
```

A verificação relê os agregados persistidos, repete as identidades de população e confronta os resultados com o manifesto. Os parâmetros de auditoria SIM/SINASC são opcionais; o ETL do IBGE permanece independente dos outros extratores.

## Esquema intermediário

Cada `ibge_uf_{ano}.json` identifica ano, data de referência, revisão da fonte, SHA-256 e versão de esquema; `geographies` é indexado pelo código geográfico oficial (0 Brasil; 1–5 grandes regiões; 11–53 conforme UF). A estrutura armazena metadados (código, sigla, nome, tipo), `population` por sexo (`both`, `male`, `female`) e grupo (`0`, `5`, ..., `85`, `90+`), e `total` por sexo. O campo `unavailable_age_groups` lista explicitamente `90`, `95`, `100` e `-1`: ausência de denominador não significa população zero.
