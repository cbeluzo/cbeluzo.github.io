# Etapa 05 — Integração territorial e validação científica

## Escopo

Integra os produtos agregados das etapas 02 (SIM), 03 (SINASC) e 04 (IBGE) para o período de 2010–2025. Cada arquivo de entrada é verificado pelo SHA-256 registrado no respectivo manifesto de auditoria; suas identidades internas e totais nacionais são revalidados antes da integração. Os dados de 2025 do SIM e SINASC são preliminares; os denominadores do IBGE pertencem à revisão de 2024, com data de referência em 1º de julho.

A unidade de análise é o território de residência: Brasil, cinco grandes regiões e 27 UFs. Os agregados regionais e nacional são obtidos pela soma das contagens estaduais completas antes de calcular indicadores ou rankings; os denominadores demográficos são reconciliados com as somas estaduais da fonte oficial. O módulo não altera a versão nacional 2.5 nem publica produtos na interface nesta etapa.

## Indicadores e denominadores

Adota-se um fator de escala de 1.000. A taxa observada é `r = 1000 × D / E`, em que D representa óbitos elegíveis do grupo e território, e E, a exposição de referência.

| Indicador | Numerador | Denominador |
| --- | --- | --- |
| Mortalidade geral bruta | Óbitos de todas as idades, inclusive idade ignorada | População total residente do ano |
| Mortalidade por faixa etária (0–4 a 85–89) | Óbitos cuja idade declarada pertence à faixa | População residente na mesma faixa, território e ano |
| Mortalidade infantil | Óbitos de menores de um ano | Nascidos vivos no território e no mesmo ano |
| Mortalidade neonatal | Óbitos de 0–27 dias completos | Nascidos vivos no território e no mesmo ano |
| Neonatal precoce | Óbitos de 0–6 dias completos | Nascidos vivos no território e no mesmo ano |
| Neonatal tardia | Óbitos de 7–27 dias completos | Nascidos vivos no território e no mesmo ano |
| Pós-neonatal | Óbitos de 28 dias a menos de um ano | Nascidos vivos no território e no mesmo ano |
| Mortalidade 90+ | Óbitos de 90 anos ou mais | População residente de 90+ |
| 90–94, 95–99 e 100+ | Óbitos de cada faixa | Indisponível na tabela IBGE utilizada |

A mortalidade infantil e seus componentes constituem razões de eventos no ano conforme o método direto, não uma probabilidade de coorte calculada por seguimento ou vinculação individual. Para a mortalidade geral e por idade, a população de meio de ano é uma aproximação da exposição.

**Revisão metodológica do grupo 0–4.** No novo produto territorial, inclusive no agregado Brasil, utiliza-se a população residente de 0–4 anos como denominador. O indicador anterior, que dividia os óbitos de 0–4 anos pelos nascidos vivos do ano, é preservado em `legacy_0_4_ratio_per_1000_births` unicamente para comparação e rastreabilidade: não é uma taxa específica por idade nem probabilidade de morte antes dos cinco anos. Esta é a única alteração intencional de denominador entre os 26 perfis da referência; a publicação nacional 2.5 permanece inalterada. Em 2025, o novo indicador nacional de 0–4 é 2,7712 por mil habitantes da faixa, enquanto a razão anterior era 14,2969 por mil nascidos vivos. Não são números comparáveis como se tivessem a mesma exposição.

A faixa 90+ é calculada separadamente a partir da soma dos três grupos mais idosos e do denominador agregado de 90+. Os três perfis originais mais idosos são mantidos com contagens e ranking, mas sem taxa ou IC. Nenhum denominador é imputado.

## Intervalos de confiança e precisão

Para o número de óbitos D, constrói-se o IC95% exato, bilateral, de Garwood para a média de Poisson. Com quantis da distribuição qui-quadrado, os limites de contagem são:

- inferior: `0,5 × χ²(2D; 0,025)`, ou zero quando D = 0;
- superior: `0,5 × χ²(2(D+1); 0,975)`.

Cada limite é dividido pelo denominador E e multiplicado por 1.000. O cálculo é aplicado ao total do perfil e às categorias do ranking. Uma contagem zero não é equivalente a denominador ausente: com exposição positiva, a taxa zero tem limite superior positivo. Sem exposição disponível, taxa e IC permanecem nulos. O intervalo é condicional à exposição considerada fixa e à hipótese de Poisson; não mede erro de cobertura, erro de certificação, sub-registro, incerteza da projeção populacional ou dependência entre eventos. As razões infantis também são tratadas condicionalmente aos nascidos vivos registrados.

Adota-se um **alerta exploratório de baixa contagem** quando 0 < D < 20, e um alerta distinto para D = 0. O limiar 20 é um critério conservador de sinalização, não um padrão brasileiro obrigatório, regra de supressão nem reprodução das novas regras de divulgação do NCHS. Os dados de estágio 05 são intermediários; a política de apresentação de células pequenas deve ser explicitada na implementação da interface. A largura relativa do IC, `(limite superior − inferior) / taxa`, é armazenada para taxa positiva; não é calculada quando a taxa é zero ou ausente. Não se interpreta o IC como margem de erro simétrica.

Referência estatística: Garwood, F. (1936). Fiducial Limits for the Poisson Distribution. *Biometrika*, 28(3/4), 437–442. [DOI: 10.1093/biomet/28.3-4.437](https://doi.org/10.1093/biomet/28.3-4.437). Para contexto sobre alertas de pequenas contagens, [NCHS, Implementation of New Data Presentation Standards for Rates and Counts for Mortality, seção 2 (critérios históricos) e seção 3 (novos critérios)](https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Dataset_Documentation/DVS/mortality/presentation-standards-mortality-2024.pdf).

## Causas, rankings e dados faltantes

A causa básica é agregada por categoria CID-10 de três caracteres. As dez categorias mais frequentes são ordenadas pela contagem decrescente e, em caso de empate, pelo código. Se houver menos de dez categorias positivas, não se inventam categorias ou contagens. SEM (causa ausente) e INV (formato inválido) permanecem explícitos como categorias residuais, não como causas substantivas; códigos R00–R99 são sinalizados como causas mal definidas. O critério estrutural não é uma classificação completa de todos os códigos pouco informativos (garbage codes), nem prova de correspondência com a versão mais recente do dicionário CID. As contagens completas ficam disponíveis no agregado intermediário, e a descrição das categorias será associada na etapa de publicação.

Por território e perfil, são registrados sexo ignorado, idade ignorada, população sem denominador específico, causas mal definidas, causas ausentes, formatos inválidos, inconsistências entre idades declaradas e calculadas por datas, além de subperíodos infantis ignorados. Os resultados originais não são imputados. A divergência entre validadores de DTNASC identificada em 2014 na etapa 02 permanece explicitamente auditada, sem efeito nas contagens dos componentes ou nas taxas.

### Cenários de sensibilidade (não são estimativas corrigidas)

1. **Idade ignorada:** para um grupo etário ou infantil, os limites extremos de contagem são `[D, D+U]`, onde U é o total de óbitos de idade ignorada do território. Nos subcomponentes neonatais e pós-neonatal, acrescentam-se os óbitos infantis com subperíodo ignorado. O indicador geral já inclui todas as idades, portanto não recebe essa realocação. A taxa correspondente utiliza o mesmo denominador fixo. Os extremos são específicos de cada grupo e não podem ser somados como se representassem simultaneamente todos os grupos.
2. **Idade por datas:** para as faixas quinquenais e 90+, informa-se o total alternativo quando a idade pode ser calculada por datas válidas, preservando a idade declarada quando a recuperação não é possível. Registra-se separadamente o número de idades ignoradas recuperáveis nessa faixa. A classificação infantil principal não é imputada por datas.
3. **Causa específica e idade ignorada:** para a categoria k com n óbitos, dos U óbitos passíveis de alocação u(k) têm a mesma causa. Limites extremos da participação: `100 × n/(D+U−u(k))` e `100 × (n+u(k))/(D+u(k))`. Sem denominador populacional ou de nascidos vivos, não há limites de taxa. Com exposição disponível, os limites da taxa específica são calculados com n e n+u(k).
4. **Causa mal definida, ausente ou inválida:** seja Q a soma de R00–R99, SEM e INV no perfil. Para uma categoria registrada que não pertença a esse conjunto, o cenário proporcional redistribui Q conforme a distribuição observada das demais categorias: `n* = n × D/(D−Q)`, quando D > Q. Também se calcula o extremo `[n, n+Q]` com exposição fixa. Trata-se de um cenário mecânico que pressupõe a mesma composição de causas, não de restituição de causas verdadeiras. Não são adicionados óbitos à distribuição principal; não se combinam os extremos de idade e causa nem se interpretam cenários como IC.

## Resultados e validação

| Métrica | Resultado |
| --- | ---: |
| Anos processados | 16 |
| Territórios por ano | 33 |
| Combinações território-ano | 528 |
| Perfis principais por território-ano | 26 |
| Perfis principais calculados | 13.728 |
| Perfis com taxa e IC95% | 12.144 |
| Perfis sem denominador específico | 1.584 |
| Perfis com taxa e contagem inferior a 20 óbitos | 16 |
| Perfis principais com zero óbitos | 0 |
| Indicadores gerais adicionais | 528 |
| Indicadores agregados 90+ adicionais | 528 |
| Perfis nacionais comparados com v2.5 | 416 |
| Óbitos elegíveis nacionais somados em 2010–2025 | 21.940.562 |
| Nascidos vivos nacionais somados em 2010–2025 | 44.509.941 |

Todas as somas estaduais por ano, faixa e causa foram conciliadas com os agregados regional e nacional. Foram verificados os denominadores, totais, rankings, sexo, aditividade dos componentes infantis, limites e taxas. As taxas e IC dos perfis nacionais permanecem equivalentes à referência, exceto a troca explicitamente documentada do denominador de 0–4 no novo conjunto. O verificador também valida a reprodução dos cenários de sensibilidade e a integridade dos arquivos persistidos.

Exemplo (dados preliminares de 2025, óbitos infantis por mil nascidos vivos):

| Território | Óbitos infantis | Nascidos vivos | Taxa | IC95% condicional |
| --- | ---: | ---: | ---: | ---: |
| Brasil | 29.904 | 2.456.688 | 12,17 | 12,03–12,31 |
| Sudeste | 10.515 | 923.942 | 11,38 | 11,16–11,60 |
| São Paulo | 5.197 | 478.216 | 10,87 | 10,57–11,17 |

As comparações são descritivas; a etapa não testa diferenças entre territórios, não infere causalidade, não padroniza por idade e não corrige diferenças de cobertura dos sistemas. Intervalos sobrepostos ou não sobrepostos não substituem um teste de contraste estatístico.

## Reprodução

Requer Python 3.11+, `openpyxl` e `scipy`. Primeiro reproduza os agregados SIM, SINASC e IBGE conforme as etapas 02–04, em `territorial_intermediarios`. Os arquivos completos de indicadores permanecem locais até a etapa 06.

```sh
pip install openpyxl scipy
python -m unittest discover -s mortalidade -p 'test_territorial_*.py' -v
for ano in $(seq 2010 2025); do
  python mortalidade/territorial_indicators.py "$ano" \
    --input-dir territorial_intermediarios --output-dir territorial_indicadores
done
python mortalidade/territorial_indicators.py --verify --output-dir territorial_indicadores
node mortalidade/test_baseline.cjs
```

O manifesto `territorial_indicators_audit.json` contém as versões de fonte, hashes dos produtos, métricas de validação e exemplos nacionais por ano. As rotinas dependem das três etapas de ETL anteriores; qualquer reversão de um extrator exige reavaliar os indicadores derivados. Como os limites de Poisson são numéricos, os hashes dos produtos são reproduzidos com a mesma versão de SciPy usada na execução validada (1.17.0); diferenças numéricas em outras versões não devem ser confundidas com mudanças nas bases.

## Referências das bases e indicadores

- [SIM — Ministério da Saúde](https://dadosabertos.saude.gov.br/dataset/sim).
- [SINASC — Ministério da Saúde](https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc).
- [IBGE — Projeções da População, revisão 2024](https://www.ibge.gov.br/estatisticas/sociais/populacao/9109-projecao-da-populacao.html).
- Ministério da Saúde. [Manual de vigilância do óbito infantil e fetal e do comitê de prevenção do óbito infantil e fetal](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-crianca/publicacoes/manual-de-vigilancia-do-obito-infantil-e-fetal-e-do-comite-de-prevencao-do-obito-infantil-e-fetal#page=17), conceitos e método direto.
- Ministério da Saúde. [Dados para Vigilância: perfis das bases de dados produzidas pela vigilância em saúde no Brasil](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/dados-para-vigilancia-perfis-das-bases-de-dados-produzidas-pela-vigilancia-em-saude-no-brasil#page=19), quadro 1.
