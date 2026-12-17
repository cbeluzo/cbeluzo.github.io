# Mortalidade padronizada por idade / Age-standardized mortality / Mortalidad estandarizada por edad

Commit funcional 13 — expansão territorial do Observatório da Mortalidade.
O módulo é complementar aos indicadores brutos das etapas anteriores.
Não substitui nem altera as taxas específicas por idade, as taxas por
nascidos vivos, o mapa coroplético de taxas brutas ou os arquivos anuais.
A escolha metodológica é um padrão nacional fixo, não um padrão mundial.

## População-padrão e universo

Brasil, população residente projetada em **1º de julho de 2022**,
ambos os sexos, Projeções da População do IBGE, revisão 2024, tabela 2
(população por sexo e grupos quinquenais). Total: **210.862.983 habitantes**.
Essa é a projeção retrospectiva da revisão 2024, não a contagem enumerada
no Censo 2022. A referência de 2022 permite comparar territórios e anos
da série sob estrutura etária brasileira fixa; não autoriza comparar
diretamente os resultados com taxas referidas a um padrão diferente
(por exemplo, população-padrão mundial ou europeia).

Há 19 estratos mutuamente exclusivos e exaustivos da população:
0–4, 5–9, ..., 85–89 e 90 anos ou mais. O último agrega 90–94, 95–99
e 100+ porque os denominadores separados não estão disponíveis no
produto utilizado. Não se interpolam subgrupos de 90+ nem se assumem
pesos nulos nos estratos faltantes. Usa-se o grupo populacional de
0–4 anos, não os componentes infantis por nascidos vivos (que
se sobrepõem a ele). A padronização é de todas as idades, ambos os
sexos, por mil habitantes — independentemente do perfil etário aberto
no relatório. Não se padronizam as taxas infantis/neonatais por esta
metodologia. O índice padronizado não é uma probabilidade observada
de morrer.

As frequências da população-padrão são congeladas no artefato
`standard_population.js`, reproduzido por `build_standard_population.py`
a partir de um payload previamente verificado da edição territorial v1:
Brasil de 2022. A soma é conferida e cada peso é a frequência do estrato
dividida pelo total. Nenhum arredondamento de pesos é aplicado ao cálculo.
A página exibe a tabela dos pesos e disponibiliza exportação dos exatos
numeradores dos pesos e suas frações.

- Identificador: `BR2022_IBGE2024_19`
- Fonte IBGE ([tabela 2 XLSX](https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx)):
  SHA-256 `57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb`
- Payload territorial Brasil 2022 descomprimido:
  SHA-256 `f6433f9d297096670f42df7e8dbc6e12ad86a21b2b47106ec69b65c22ca4bbc3`
- Artefato gerado de pesos:
  SHA-256 `06045a045d7ef9b8b8131e18f5745fb7edeb4e65f64a34580884973ad38b379a`

## Método direto

Para território k, ano t e causa c (ou o total de causas), sejam:

- S_i: população-padrão do estrato i, S = soma(S_i), w_i = S_i/S;
- N_i: população de referência desse estrato de k no dia 1º de julho de t;
- D_i: óbitos SIM observados, com idade válida no estrato i, residentes
  no território k e registrados na causa c no ano t;
- U: óbitos registrados na causa c sem idade classificável, no mesmo
  recorte; D = soma(D_i) e N = soma(N_i).

A taxa bruta de todas as idades (incluindo idade ignorada) é
B = 1.000 (D + U)/N. A taxa bruta restrita a óbitos com idade conhecida
é B_conhecida = 1.000 D/N. A taxa padronizada direta (por mil habitantes) é:

```text
a_i = 1000 × w_i / N_i
R   = soma_i(a_i × D_i)
V   = soma_i(a_i² × D_i)
a_m = máximo_i(a_i)
```

R é a soma ponderada das taxas específicas etárias. Para um território cuja
estrutura etária coincida com a padrão, R = B_conhecida (não necessariamente
B, se U > 0). São usados numeradores e denominadores do mesmo ano e território:
não se utiliza a população-padrão como denominador dos óbitos em estudo.
Na edição de 2022, Brasil, todas as causas:

| Indicador | Valor |
|---|---:|
| Óbitos com idade conhecida | 1.541.929 |
| Óbitos com idade ignorada | 2.337 |
| População | 210.862.983 |
| Taxa bruta incluindo idade ignorada por mil | 7,323551901 |
| Taxa bruta com idade conhecida por mil | 7,312468875 |
| Taxa padronizada por mil | 7,312468875 |
| IC95% padronizado | 7,300931397 – 7,324020082 |

Os totais regionais/nacionais são calculados com as contagens e
denominadores agregados por estrato nos respectivos arquivos, nunca
pela média aritmética de taxas estaduais. As comparações são descritivas:
diferença R_k − R_BR e razão R_k/R_BR, esta última apenas se R_BR > 0.
Brasil, regiões e suas UFs são agregados sobrepostos, não amostras
independentes.

## Incerteza: IC95% gama de Fay–Feuer (1997)

O método considera as contagens etárias independentes com distribuição
Poisson e os denominadores e pesos fixos. V é a variância condicional
estimada do índice padronizado. Se G(q; shape, scale) for o quantil da
distribuição gama parametrizada por forma e escala:

```text
LI = G(0.025; R²/V, V/R)    se R > 0; caso contrário LI = 0
R* = R + a_m
V* = V + a_m²
LS = G(0.975; R*²/V*, V*/R*)
```

Para D=0 (logo R=V=0), o limite superior é positivo,
a_m × (−ln(0,025)). O método é aproximado, não um intervalo de confiança
exato da taxa ponderada em geral. Em caso de estrutura observada
proporcional à padrão, reduz-se aos limites Poisson de Garwood para
os óbitos com idade conhecida. O código realiza a inversão numérica
da função gama regularizada por bisseção (log-gama via Lanczos, série
e fração continuada), com verificação independente contra
`scipy.stats.gamma.ppf`. Não se trata de um erro amostral das estatísticas
vitais ou teste de diferenças entre taxas. Os intervalos não incorporam
erro de registro, classificação incorreta, sub-registro, atraso de
notificação, incerteza do denominador ou escolha da população-padrão.
As contagens de 1–19 com idade conhecida e os zeros são sinalizados.

## Idade ignorada, dados incorretos e sensibilidade

Os óbitos sem idade válida são excluídos do numerador da taxa
padronizada, não do total bruto. Usa-se a auditoria por causa do
SIM territorial v1 para reconciliar D + U com o total de óbitos da
causa. Se o arquivo não puder ser verificado, se houver incoerência
nos totais, pesos, unidades ou ausência de qualquer dos 19
denominadores válidos, a observação padronizada é indisponível;
não se elimina o estrato, não se renormalizam os pesos, nem se
substituem dados. Na tabela esparsa completa de arquivo verificado,
uma categoria ausente corresponde a zero óbitos registrados, não
à garantia de risco zero ou de uso operacional da categoria no ano.
SEM/INV são categorias residuais de informação, não diagnósticos.

Além da estimativa observada, dois **cenários extremos de idade
ignorada** são apresentados para U > 0:

```text
R_min_alocação = R + U × mínimo_i(a_i)
R_max_alocação = R + U × máximo_i(a_i)
```

São os extremos condicionais se todos os U óbitos já registrados,
mas não classificados por idade, fossem atribuídos ao estrato de
menor/maior contribuição por óbito. São limites algébricos deste
exercício de sensibilidade, não IC95%, não imputações, não estimativas
corrigidas e não limites para a verdadeira mortalidade incluindo
sub-registro. Com U=0, ambos igualam R (a tabela exibe um traço, e o
CSV mantém os valores). Outras auditorias e cenários documentados
na [metodologia de indicadores](TERRITORIAL_INDICATORS.md) permanecem
inalterados. Os dados preliminares de 2025 são sujeitos a revisão;
mudanças na cobertura e na codificação podem afetar a comparação
temporal mesmo após padronização etária.

## Interface, exportação e reprodutibilidade

A seção **Consultar taxas padronizadas** usa o ano e território
ativos. A causa tem seletor independente do perfil etário, do mapa,
da comparação bruta e das séries brutas. O modo de comparação
inclui território, região e Brasil por padrão (Brasil inclui as
cinco regiões); opcionalmente as 27 UFs com referências.
O modo série histórica contém o mesmo indicador padronizado e causa
para o território ativo, 2010–2025, com IC95% Fay–Feuer, ausência de
interpolação de anos faltantes e 2025 preliminar distinguido.
É possível abrir o relatório da UF ou ano em uma linha/ponto.
As taxas brutas, contagens com e sem idade conhecida, IC95% e cenários
de sensibilidade são mostrados ao lado da taxa padronizada.

Parâmetros: `pad=1`, `pad_cid=I21`, `pad_view=series`,
`pad_scope=all`. Taxas padronizadas não são misturadas às taxas do
mapa ou séries brutas. O módulo é independente e sob demanda; só
carrega os arquivos territoriais adicionais ao abrir a seção
(ou URL equivalente), com cache do recorte ativo, até cinco
solicitações concorrentes e cancelamento de resultados obsoletos.

São oferecidos três CSVs UTF-8 BOM com separador ponto e vírgula:
taxas (contexto, contagem, exposição, taxa bruta, taxa padronizada,
IC, variância, sensibilidade, razão/diferença e hashes);
estratos (19 linhas por observação, com peso, contagem, denominador,
taxa específica, contribuição e rastreabilidade); pesos (19 linhas,
população padrão e frações). Linhas não verificadas não recebem
observações ou hashes anuais estimados. No PDF, a seção de
padronização é incluída antes da metodologia, podendo ocupar
mais de uma página em comparações extensas; preservam-se as 28
páginas de perfis etários. Nenhuma nova solicitação é disparada
pela impressão.

### Testes

```sh
python build_standard_population.py --verify
# Requer NumPy e SciPy no Python indicado (SCIPY_PYTHON opcional).
node test_territorial_standardized.cjs
node test_territorial_selection.cjs
node test_territorial_trends.cjs
node test_territorial_comparison.cjs
node test_territorial_map.cjs
node test_territorial_reports.cjs
node test_territorial_locales.cjs
node test_baseline.cjs
CHROMIUM_PATH=/caminho/chromium node test_territorial_filter.cjs
```

A implementação independente vetorizada em Python/SciPy percorre os
528 arquivos verificados e calcula 268.752 observações (total, 506
categorias CID-10 e 2 residuais por arquivo), checando contagens,
denominadores, taxas, variâncias, limites gama e cenários. Inclui
41.017 zeros com idade conhecida, 117.481 contagens positivas pequenas
e 19.219 observações com idade ignorada. A maior discrepância relativa
observada entre os resultados JavaScript e SciPy 1.17.0 foi
5,33 × 10⁻¹². Testa-se adicionalmente a identidade do padrão, denominador
faltante, reconciliação, exportações, estados inválidos, seleção,
traduções e navegação real.

## Referências

- IBGE. *Projeções da População: revisão 2024*. 
  [Página do produto e metadados](https://www.ibge.gov.br/estatisticas/sociais/populacao/9109-projecao-da-populacao.html);
  [Anuário Estatístico, tabela 2.1.3.2](https://anuario.ibge.gov.br/images/aeb/2024/s2/2_pdf/s2t1302.pdf).
- Ministério da Saúde. [Sistema de Informações sobre Mortalidade (SIM)](https://dadosabertos.saude.gov.br/dataset/sim).
- Fay MP, Feuer EJ. Confidence intervals for directly standardized rates:
  a method based on the gamma distribution. *Statistics in Medicine*.
  1997;16:791–801.
  [Artigo disponibilizado pelo CDC WONDER](https://wonder.cdc.gov/controller/pdf/FayFeuerConfidenceIntervals.pdf).
- CDC/NCHS. *Implementation of New Data Presentation Standards for Rates
  and Counts for Mortality*, 2024.
  [Documento técnico, método Fay–Feuer](https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Dataset_Documentation/DVS/mortality/presentation-standards-mortality-2024.pdf).
