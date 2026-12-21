# RD-04.01 — Piloto de estratificação por sexo, 2024

**Data:** 20/12/2026 (America/Sao_Paulo). **Estado:** piloto com dados reais concluído com sucesso; implementação integral e publicação não iniciadas/autorizadas. Consulta e estimadores existentes intactos. Base OM-ET-001 v1.11, 106 IDs. Estudo anterior: [viabilidade RD-04.01](ESTUDO_SEXO_RD_04_01.md).

## 1. Proveniência, execução e reprodução

Após autorização expressa do responsável, o piloto foi limitado a 2024, Brasil, cinco Grandes Regiões e 27 UFs (33 territórios). A branch isolada [feature/mortalidade-sex-pilot](https://github.com/cbeluzo/cbeluzo.github.io/tree/feature/mortalidade-sex-pilot) contém a aquisição e o ETL experimental, sem alterações na interface e nos dados vigentes. [Commit executado 8869fa3](https://github.com/cbeluzo/cbeluzo.github.io/commit/8869fa31b4818e78b96e465995226b2ff24386a6), [workflow de piloto 50700482051](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50700482051) e [Validate Portal 50700481908](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50700481908), concluídos com sucesso. Quatro testes unitários com registros sintéticos (exclusões, idade, sexo, nascimentos, exposições, zero/ausência de taxa e controle de hashes) também passaram localmente e em CI; não substituem a execução real.

Os três insumos foram obtidos dos endereços oficiais registrados na auditoria territorial e verificados **byte a byte por SHA-256**, sem substituir a edição da base congelada. Metadados completos: [aquisição](estudos/rd0401_pilot_2024_sources.json), SHA-256 df272ccc25ffe234a09d038506f146e7126effe0a6cccf7b618cc0ee5e5063e6.

| Insumo | Tamanho (bytes) | SHA-256 confirmado |
|---|---:|---|
| SIM 2024 | 95.388.395 | a68437fc88d7e3be42466aa14d8d766b9855c360f121afc1392ac9f1ff7a795d |
| SINASC 2024 | 92.289.354 | 27e55de6359e1b1914301dc1d752d78e9535a7a52cc0640931dd94876aca6027 |
| IBGE revisão 2024 (quinquenal) | 1.030.533 | 57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb |

A leitura preservou os filtros de elegibilidade, residência, idade, subperíodos e causa básica do ETL vigente. As contagens por sexo × idade × CID-10 foram obtidas dos registros reais, não rateadas a partir de marginais. O SIM e SINASC foram confrontados também com os processadores originais, preservando seus totais; o IBGE usou o extrator existente e verificações de positividade e soma. Os 33 envelopes v1 e 33 suplementos 60+ foram conferidos com seus manifestos congelados (SHA-256, identidade, tamanho). Nenhum microdado foi enviado para o repositório ou incluído no artefato; a etapa final removeu os insumos do diretório temporário do runner. As evidências agregadas foram preservadas em [auditoria JSON](estudos/rd0401_pilot_2024_audit.json), SHA-256 eb1e7883e2151e6dada901bbfe9f179d47282fd222f9c1581a566155a18b3ce6, extraída do [artefato 17395663278](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50700482051/artifacts/17395663278) (ZIP SHA-256 ce057c9a2d29b2af53d74d3f0db7e351af6fa0902c445ca16e6d31db904d988d).

Reprodução: checkout do commit 8869fa3; na pasta mortalidade, instalar Python 3.12, scipy==1.17.0 e openpyxl==3.1.5; executar o teste e a aquisição em diretório de trabalho fora do Git, conforme [workflow](https://github.com/cbeluzo/cbeluzo.github.io/blob/8869fa31b4818e78b96e465995226b2ff24386a6/.github/workflows/mortalidade-sex-pilot.yml). O script revalida hashes antes de iniciar o processamento. Se uma URL passar a servir outra edição, interromper e recuperar a edição original; nova edição requer decisão explícita e reconciliação. A execução real de 2024 demorou 46,81 s após aquisição/instalação, naquele runner; não é garantia de tempo em outros ambientes.

## 2. Resultado da validação

| Verificação efetivamente realizada | Resultado |
|---|---:|
| Territórios | 33 |
| Perfis (29 × 33) reconciliados à base vigente | 957 |
| Células positivas de causa reconciliadas à base vigente | 265.475 |
| Marginais de sexo nos perfis confrontadas | 2.871 |
| Verificações de marginais UF × idade/subperíodo com SIM original | 1.512 |
| Perfis de denominador verificados | 957 |
| Taxas e intervalos de confiança de perfis M/F verificados | 1.716 |
| Combinações sem exposição (sexo ignorado e 90–94/95–99/100+) corretamente indisponíveis | 1.155 |
| Perfis residuais de idade/subperíodo ignorados reconciliados por causa | 66 |
| Verificações de partições etárias e infantis por sexo | 495 |
| Reconciliações geográficas por sexo, perfil e vetor de causas | 558 |

Confirmação independente após download do artefato: verificados os hashes dos arquivos, 33 recortes, somas de óbitos e nascimentos por sexo, denominadores e contagens da causa-exemplo I21 para os perfis amostrados e seis agregados geográficos, e taxas/IC95% nos exemplos exportados. Todos os controles passaram. A integridade do total preservado não implica avaliar a qualidade da declaração de cada óbito.

## 3. Exemplos de resultados reais

### Brasil, 2024: domínios do campo SEXO

| Base | Masculino (1) | Feminino (2) | Ignorado (0) | Total | % ignorado |
|---|---:|---:|---:|---:|---:|
| SIM (óbitos elegíveis) | 834.007 | 692.840 | 522 | 1.527.369 | 0,0342 |
| SINASC (nascidos vivos elegíveis) | 1.222.785 | 1.166.174 | 366 | 2.389.325 | 0,0153 |

Não foram observados outros códigos de sexo nos registros elegíveis de 2024, conforme auditoria do domínio. Mantêm-se ignorados no total e na auditoria, sem taxa própria ou imputação. Confirmar o domínio em cada edição anterior ou posterior, não presumir que 2024 seja representativo de todos os anos.

| Perfil | Sexo | Óbitos | Exposição específica | Taxa por mil | IC95% Garwood |
|---|---|---:|---:|---:|---:|
| Todas as idades | M | 834.007 | 103.662.286 habitantes | 8,045 | 8,028–8,063 |
| Todas as idades | F | 692.840 | 108.921.464 habitantes | 6,361 | 6,346–6,376 |
| Infantil | M | 16.458 | 1.222.785 nascidos vivos | 13,459 | 13,255–13,667 |
| Infantil | F | 13.231 | 1.166.174 nascidos vivos | 11,346 | 11,153–11,541 |
| Neonatal | M | 10.972 | 1.222.785 nascidos vivos | 8,973 | 8,806–9,142 |
| Neonatal | F | 8.833 | 1.166.174 nascidos vivos | 7,574 | 7,417–7,734 |
| 60+ | M | 545.786 | 15.070.845 habitantes | 36,215 | 36,119–36,311 |
| 60+ | F | 543.019 | 19.098.772 habitantes | 28,432 | 28,357–28,508 |

Em SP 2024, exemplo 60+: 128.633 óbitos de homens, 133.163 de mulheres e 14 ignorados; taxas de 37,913 e 29,418 por mil, respectivamente. Isso evidencia por que contagens não substituem taxas com denominador específico. As taxas são brutas ou específicas do perfil, descritivas; não permitem atribuição causal nem implicam ajuste por idade dentro do perfil 60+. Os intervalos condicionais não incluem incerteza de cobertura ou da exposição. As taxas infantis têm denominador de nascidos vivos do mesmo sexo e ano por residência materna; não houve vinculação a uma coorte individual.

## 4. Impacto real no armazenamento (protótipo, não infra final)

Os 33 envelopes de teste, construídos em memória com mapas esparsos reais de causas por sexo, denominadores, metadados mínimos, domínios e residuais, totalizaram **1.249.453 bytes** (1,249 MB decimais), mediana 33.601 bytes, mínimo 9.397, máximo 122.489. O roundtrip gzip+base64 foi validado em cada recorte. Extrapolação meramente ilustrativa, 16 × 2024 = 19.991.248 bytes (~20 MB). O benchmark sintético anterior de 2024 havia estimado 1.243.665 bytes somente para mapas. Os formatos não são idênticos; a proximidade é indicativa, não uma validação de previsão do tamanho final. A arquitetura de carregamento sob demanda mostra-se promissora. Os envelopes experimentais não foram armazenados nem publicados; faltam todos os campos de qualidade e sensibilidade específicos, lookup de limites, manifesto final e demais indicadores/contratos de produto. A medida não é teste de latência no navegador, nem limite máximo de armazenamento.

## 5. Próximo escopo proposto, sujeito a autorização

Prosseguir com aquisição/reprocessamento dos demais anos da edição congelada (2010–2025). Começar com 2010, 2020–2023 e 2025 preliminar para verificar formatos e codificações históricos, depois os restantes. Fonte que não coincidir com seu SHA-256 deve interromper a etapa referente a essa edição. Registrar reconciliação integral por sexo × causa × perfil × território × ano e testar todos os denominadores, cenários de qualidade/sensibilidade de sexo e idade, padronização com pesos comuns, IC por causa, comparações e exportações. Só então propor a integração do filtro Sexo em PT/EN/ES, versionamento, testes de interface, relatório, links e revisão científica para homologação. A etapa presente não implementou ou auditou a padronização por sexo, intervalos por todas as causas, sensibilidade integral, desempenho da interface, nem outros anos. Não houve alteração na especificação permanente. RD-03.05 (Dados/Jupyter) e RD-06.05 (Flask versão 3) mantidas em backlog.

Nota de manutenção: o runner emitiu aviso de depreciação Node.js 20 para actions v4/v5; a execução foi bem-sucedida em Node.js 24, mas a revisão das versões de actions é manutenção futura, fora do escopo.
