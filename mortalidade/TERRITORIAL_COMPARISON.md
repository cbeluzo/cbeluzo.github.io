# Comparação geográfica / Geographic comparison / Comparación geográfica

Commit funcional 10 — expansão territorial do Observatório da Mortalidade (2010–2025).
Não altera os dados, indicadores nem o relatório nacional legado. A seleção
explícita de um território da edição territorial abre o controle opcional
**Comparar territórios**, junto ao perfil selecionado.

## Operação e escopo

- UF: inclui automaticamente a própria UF, sua Grande Região e Brasil.
- Grande Região: inclui a própria região e Brasil.
- Brasil territorial: inclui o Brasil e as cinco Grandes Regiões.
- É possível acrescentar qualquer outra UF ou Grande Região, ou as 27 UFs
  simultaneamente. Os códigos são deduplicados; os agregados não são somados.
- A comparação utiliza o ano e perfil etário atualmente selecionados, inclusive
  os perfis neonatal, neonatal precoce, neonatal tardio e pós-neonatal.
- Pode-se analisar o total de óbitos ou uma categoria CID-10 dentre as 506
  categorias catalogadas nas traduções da etapa anterior, além dos códigos
  residuais SEM/INV. O numerador resulta das contagens completas de cada perfil,
  não apenas de seu ranking de dez causas.
- Os parâmetros `cmp=1`, `cmp_uf=33,12` e `cmp_cid=I21` integram-se a
  `ano`, `uf` e `grupo` e preservam o contexto nas versões PT, EN e ES.
  Quando a comparação é fechada, seus parâmetros são retirados da URL.

## Metodologia

Fontes e coortes são as mesmas da edição territorial v1 (SIM, SINASC e
Projeções da População do IBGE, revisão 2024). Ver
[TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md),
[TERRITORIAL_STORAGE.md](TERRITORIAL_STORAGE.md) e
[TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md). A edição 2025 permanece
preliminar; não são misturadas edições, períodos, unidades ou exposições
de diferentes naturezas. A seleção valida ano, versão, situação da edição,
data de referência populacional, hashes das fontes e disponibilidade e
unidade do denominador. Os valores de denominador variam legitimamente
entre territórios.

Para numerador observado N e denominador D do grupo, a taxa é
R = 1000 × N / D. Nos perfis infantil e neonatais definidos no documento
metodológico, D corresponde aos nascidos vivos. Nos demais grupos com
população disponível, D é a população de referência do grupo.
A diferença absoluta em relação ao Brasil é R_T − R_BR, na mesma unidade;
a razão é R_T / R_BR, adimensional, somente quando R_BR > 0.
Sem denominador específico (90–94, 95–99 e 100+), são exibidas contagens,
sem taxa, IC, diferença ou razão; não se aproxima a população a partir da
faixa agregada de 90+ (cujo denominador está disponível).
A proporção por causa usa o total observado de óbitos do perfil.

Os limites do IC95% exato condicional de Poisson (Garwood) são
0,5 × χ²(0,025; 2N) quando N > 0 (0 quando N = 0) e
0,5 × χ²(0,975; 2(N+1)); ambos são multiplicados por 1000/D.
Os totais e as categorias já ranqueadas conservam seus valores
pré-calculados. Para as demais categorias, a tabela
`dados/territorial/comparison_v1/poisson_counts.json` contém limites
não escalonados para os 4.717 numeradores distintos necessários, incluindo
zero, obtidos dos 528 arquivos territoriais verificados.
A geração usa a mesma função scipy.stats.chi2.ppf da etapa de indicadores.
O código verifica o SHA-256 do artefato antes de utilizá-lo:

- manifesto territorial: d94d4a2e65167f3b04cde98d2093003cd7109e7e2ece08e17ac4656d0d314a28
- limites de contagem: b33277acc5f545c48a442de892ba3a82b157d7947ece79c30babfd25d80126f5

A ausência de uma categoria na tabela esparsa completa, quando o
arquivo foi validado, significa **zero óbitos registrados**, não risco zero;
o limite superior permanece positivo quando há denominador. Se a fonte,
o arquivo ou os limites necessários não puderem ser verificados, a
linha é indisponível, sem preenchimento por zero e sem transferência
dos dados de outro território. A ausência de denominador não é uma
falha de verificação: é uma limitação metodológica identificada.
Contagens positivas inferiores a 20 e contagens zero são sinalizadas.
As categorias residuais SEM/INV são informação sobre qualidade, não
diagnósticos.

As taxas são observadas, não padronizadas por idade; diferenças e razões
são descritivas. Os territórios agregados são sobrepostos e não
independentes. Os IC95% não constituem margem de erro amostral das
estatísticas vitais nem teste formal entre territórios; não incorporam
sub-registro, classificação incorreta, atraso ou incerteza do denominador.
Não se apresentam conclusões causais nem significância estatística.

## Implementação e exportação

O comparador só solicita outros arquivos após abertura explícita (ou
URL de comparação); utiliza o carregador com verificação de identidade
e SHA-256. Há cache em memória para o ano ativo e carregamento de até
cinco arquivos concomitantes. Cancelamento e controle de geração evitam
que seleções anteriores substituam resultados atuais. Uma falha parcial
preserva as demais linhas verificadas e fornece botão de nova tentativa.
A tabela de limites é baixada somente quando necessária.

A exportação CSV é independente do relatório territorial: UTF-8 com BOM,
separador ponto e vírgula, nomes de campos estáveis, valores numéricos sem
arredondamento visual. Uma linha por território contém contexto, papel,
estado de verificação, valores, unidade, precisão, motivo de ausência do
denominador, data de referência, hashes de fontes e origem dos rótulos.
As linhas indisponíveis não recebem indicadores. O hash dos limites
é preenchido somente nas linhas em que eles foram efetivamente utilizados.
Ao imprimir o relatório com comparação carregada, a tabela aparece
antes da metodologia e dos 28 perfis, com cabeçalho repetível para tabelas
longas. A impressão não dispara novas solicitações.

## Reprodutibilidade e testes

```sh
python build_comparison_limits.py --verify
node test_territorial_comparison.cjs
node test_territorial_selection.cjs
node test_territorial_locales.cjs
node test_territorial_reports.cjs
node test_baseline.cjs
node test_territorial_filter.cjs
```

O último teste exige Chromium acessível pelo Playwright (ou variável
CHROMIUM_PATH). Inclui teste visual/mobile, navegação nos idiomas,
download e comportamento de impressão; os testes sem navegador
verificam os dados, DOM simulado, consistência, exportação e falhas.
