# Observatório da Mortalidade — Brasil, 2010 a 2025

**Edição territorial-v1 — publicada em 19/12/2026.** Relatório técnico-científico interativo de mortalidade por causas básicas CID-10, com dados agregados do SIM, SINASC e IBGE para Brasil, cinco Grandes Regiões e 27 UFs, 2010–2025, em português, inglês e espanhol. A edição 2025 é preliminar. Não é publicação oficial do Ministério da Saúde ou IBGE.

## Documentação da versão territorial

- [Busca CID-10 e capítulos — OM-CR-006](BUSCA_CID_OM_CR_006.md): RD-03.02 candidata à homologação nesta branch, sem alteração dos dados, indicadores ou página inicial.

- [Contexto e filtros integrados — OM-CR-005](FILTROS_OM_CR_005.md): RD-03.01 homologada e publicada em 20/12/2026; recorte editável no relatório territorial, sem novos controles na entrada; [59e3557](https://github.com/cbeluzo/cbeluzo.github.io/commit/59e355717beaa9a4bb8bd70202557488015c863a).

- [Glossário e ajuda contextual — OM-CR-004](GLOSSARIO_OM_CR_004.md): RD-02.03 publicada; 23 termos, três idiomas, busca local e retorno contextual.

- [Exploração guiada — OM-CR-003](EXPLORACAO_OM_CR_003.md): RD-02.02 publicada, três etapas, seis objetivos e contexto preservado. Sem novas opções na entrada ou alterações de dados.

- [Guia de primeiros passos — OM-CR-002](GUIA_OM_CR_002.md): RD-02.01 publicada, cinco etapas e retomada contextual; edição dos dados preservada.

- [Nova jornada (OM-CR-001)](JORNADA_OM_CR_001.md): entrada orientada, navegação contextual e diferenciação visual homologadas. A edição de dados territorial-v1 permanece inalterada.

- [Especificação técnica e rastreabilidade de requisitos](ESPECIFICACAO_TECNICA.md): revisão 1.5, com 101 identificadores permanentes, critérios de aceite, implementação, evidências e controle de mudanças.
- [Roadmap de evolução e usabilidade](ROADMAP.md): planejamento incremental, preservação das capacidades existentes, revisão e homologação por entrega; [diagnóstico da jornada](UX_DIAGNOSTICO.md) e [arquitetura de informação proposta](UX_ARQUITETURA.md).

- [Metodologia consolidada, indicadores, incerteza, auditoria e limites de interpretação](TERRITORIAL_METHODOLOGY.md).
- [Reprodução da base, extração independente, testes e operação](REPRODUCIBILITY.md).
- [Auditoria verificável da edição (JSON)](territorial_release_audit.json): 33 insumos identificados por SHA-256, dados nacionais anuais, 528 arquivos e 14.784 perfis.
- [Sobre o Observatório e perfil científico](TERRITORIAL_ABOUT.md): página editorial em português, inglês e espanhol, com fontes acadêmicas e navegação contextual.
- [Como citar o Observatório](TERRITORIAL_CITATION.md): ABNT, IEEE, APA 7, Vancouver, BibTeX, RIS e registro de reprodução contextual.
- [Plano e controle de commits](DEVELOPMENT.md): 16 etapas implementadas em commits isolados na branch de desenvolvimento; integradas em `master` após aprovação, com histórico preservado.

Na página inicial, escolha o objetivo ou o acesso direto ao relatório completo. Selecione ano e território no relatório. Exemplo: `?ano=2025&uf=35&grupo=neonatal` (São Paulo). `uf=0` abre o Brasil territorial; em modo relatório, sem `uf`, a versão nacional 2.5 continua preservada. O endereço de pasta sem parâmetros abre `inicio.html`; `index.html` explícito e links de consulta antigos mantêm o comportamento. Os perfis territorial-v1 incluem rankings, taxas apropriadas, IC95% condicionais, qualidade e sensibilidade; comparação geográfica, mapa, série e padronização por idade são módulos complementares. As taxas infantil/neonatal usam nascidos vivos; as taxas gerais e por faixa etária usam habitantes. A diferença de denominador de 0–4 em relação ao legado está documentada. Nenhum microdado é publicado.

Verifique os agregados sem baixar fontes ou alterar arquivos (raiz do repositório):

```sh
python mortalidade/audit_territorial_release.py --verify
```

Os documentos específicos de cada etapa preservam decisões e evidências históricas; em caso de divergência sobre a versão publicada, consultar a consolidação e a especificação técnica. A validação técnica está sujeita a revisão científica humana.

## Documentação histórica — versão nacional 2.5 e fontes anuais

O material abaixo preserva o procedimento de elaboração original, os links de aquisição e as ressalvas históricas; não é o roteiro da expansão territorial. Para reproduzir a edição territorial, seguir [REPRODUCIBILITY.md](REPRODUCIBILITY.md).

Relatório interativo estático em HTML, CSS e JavaScript. Selecione o ano no cabeçalho ou acesse `?ano=2010` a `?ano=2025`. Os arquivos anuais `dados/2010.js` a `dados/2025.js` contêm apenas indicadores agregados e rankings; não incluem microdados.

- 2010 a 2024: edição publicada no Portal de Dados Abertos do SUS, sem identificação de preliminar.
- 2025: edição preliminar.

### Reprodução do legado (não reproduz a base territorial)

Em um diretório de trabalho separado do repositório, baixe e nomeie os arquivos:
- SIM_2010.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2010_csv.zip
- SIM_2011.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2011_csv.zip
- SIM_2012.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2012_csv.zip
- SIM_2013.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2013_csv.zip
- SIM_2014.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2014_csv.zip
- SIM_2015.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2015_csv.zip
- SIM_2016.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2016_csv.zip
- SIM_2017.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2017_csv.zip
- SIM_2018.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2018_csv.zip
- SIM_2019.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2019_csv.zip
- SIM_2020.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2020_csv.zip
- SIM_2021.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2021_csv.zip
- SIM_2022.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2022_csv.zip
- SIM_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2023_csv.zip
- SIM_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2024_csv.zip
- SIM_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2025_csv.zip
- SINASC_2010.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2010_csv.zip
- SINASC_2011.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2011_csv.zip
- SINASC_2012.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2012_csv.zip
- SINASC_2013.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2013_csv.zip
- SINASC_2014.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2014_csv.zip
- SINASC_2015.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2015_csv.zip
- SINASC_2016.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2016_csv.zip
- SINASC_2017.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2017_csv.zip
- SINASC_2018.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2018_csv.zip
- SINASC_2019.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2019_csv.zip
- SINASC_2020.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2020_csv.zip
- SINASC_2021.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2021_csv.zip
- SINASC_2022.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2022_csv.zip
- SINASC_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2023_csv.zip
- SINASC_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2024_csv.zip
- SINASC_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2025_csv.zip
- CID10CSV.zip: http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip
- ibge_2024_quinquenal.xlsx: https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx

**Verificação de 2010–2014.** Os totais anuais calculados do SIM coincidem com a tabela de mortalidade geral de [Dados para Vigilância, p. 119](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/dados-para-vigilancia-perfis-das-bases-de-dados-produzidas-pela-vigilancia-em-saude-no-brasil#page=119). Os totais do SINASC coincidem com a figura 1 de [Saúde Brasil 2023, p. 46](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/doencas-cronicas-nao-transmissiveis-dcnt/saude-brasil-2023-analise-da-situacao-de-saude-com-enfoque-nas-criancas-brasileiras#page=46). Os CSVs SINASC 2010–2013 são separados por vírgulas, e os de 2014 em diante, por ponto e vírgula. O script reconhece o delimitador pelo cabeçalho e contabiliza linhas com número de campos incompatível; não houve linhas assim nos cinco anos acrescentados.

**Controle de integridade de 2015.** O arquivo oficial [SINASC_2015_csv.zip](https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2015_csv.zip) contém 3.017.668 registros elegíveis, em concordância com a [tabela 1 de Saúde Brasil 2020/2021, p. 21](https://bvsms.saude.gov.br/bvs/publicacoes/saude_brasil_2020_2021_situacao_saude.pdf#page=22). O arquivo alternativo DNBR2015_csv.zip, disponível no mesmo repositório de dados, possuía 2.786.524 linhas válidas e uma linha incompleta; não foi utilizado devido à discrepância de cobertura. SHA-256 do arquivo descartado: `ea73be3b9056a65e555d2b3f44ed3122919d1b5877540afcc6b17182dfb42245`. Não houve imputação de nascimentos.

Copie os três scripts para esse diretório. Use Python 3.11+ com openpyxl e scipy:

```sh
pip install openpyxl scipy
for ano in 2010 2011 2012 2013 2014 2015 2016 2017 2018 2019 2020 2021 2022 2023 2024 2025; do
  python audit_sim.py "$ano"
  python neonatal_sinasc.py "$ano"
  python build_data.py "$ano"
done
```

São produzidos JSONs intermediários de auditoria por ano e os arquivos JavaScript agregados em `mortalidade/dados/`. Os hashes SHA-256 dos insumos constam na interface; compare-os antes de atribuir eventuais diferenças a erros nos scripts. Não publique os microdados.

A distinção entre taxa por mil nascidos vivos e por mil habitantes, os grupos sem denominador específico a partir de 90 anos, o IC95% condicional de Poisson e os cenários de sensibilidade estão documentados no relatório. Os registros de causa ausente e estruturalmente inválida permanecem nos totais sob categorias residuais SEM e INV, não substantivas da CID-10.

Nos CSVs de 2018–2021, o contador está na última coluna, ao contrário dos anos 2010–2017 e 2022–2025. A auditoria encontra o campo pelo cabeçalho e exclui a coluna correta ao comparar registros. Nos arquivos de 2010–2017, o campo CONTADOR contém valores repetidos em larga escala e não pode ser usado como chave única de óbito; não se elimina nenhum registro por esse critério. Nas edições SIM 2022 e 2023 foram suprimidos zeros iniciais em campos numéricos; o procedimento de normalização restaura zeros à esquerda em datas de sete dígitos e idades de 0–59 minutos com um ou dois dígitos, quando presentes, nas edições 2020–2023. O cabeçalho é normalizado para maiúsculas e as quantidades efetivamente tratadas são auditadas na página.

O ranking mantém categorias CID-10 de três caracteres. Em 2020–2022, a categoria B34 não deve ser interpretada como contagem exclusiva de COVID-19: as orientações do Ministério da Saúde para B34.2 e os marcadores U07.1/U07.2 encontram-se referenciadas no relatório. Os três capítulos selecionados de maior frequência em cada perfil incluem a possibilidade de doenças infecciosas e parasitárias (A/B).

### Idiomas / Languages / Idiomas — legado

O relatório está disponível em português (padrão, `index.html`), inglês (`en/index.html`) e espanhol (`es/index.html`). As bandeiras no cabeçalho identificam os três idiomas. Os links de idioma preservam os parâmetros `ano` e `grupo`. As três versões compartilham os mesmos arquivos anuais em `dados/`, sem duplicação ou alteração dos resultados numéricos.

As descrições das categorias CID-10, os textos analíticos e os títulos das referências nas versões em inglês e espanhol são traduções do relatório em português, não edições oficiais independentes da classificação. As fontes e os códigos permanecem os mesmos.

Para manter as traduções, atualize `translations.tsv` (interface e metodologia) e `locale_data.js` (descrições, grupos e análises) quando houver mudanças no relatório principal ou novas categorias. A partir da raiz do repositório, execute:

```sh
python mortalidade/build_locales.py
node mortalidade/test_locales.cjs
```

O teste verifica os dezesseis anos e os 26 perfis de cada idioma, a equivalência dos campos numéricos, a navegação entre idiomas, a exportação CSV e a geração do conteúdo de impressão.

### Glossário e ajuda contextual — RD-02.03

[OM-CR-004](GLOSSARIO_OM_CR_004.md): 23 conceitos em PT/EN/ES, com fontes e âncoras, busca local por termos e sinônimos, cinco categorias, links contextuais em dez seções e no guia. Nenhum novo cartão na entrada, cálculo, dado, telemetria ou biblioteca. Retorno preserva os parâmetros suportados da consulta e a seção quando válida. Sem JavaScript: leitura e navegação estáticas; busca e conservação dinâmica de contexto requerem JS. Homologada e publicada em 19/12/2026; especificação OM-ET-001 v1.4, RF-065–067. [Glossário PT](glossario.html), [EN](en/glossario.html), [ES](es/glossario.html). Publicação funcional: [5931acf](https://github.com/cbeluzo/cbeluzo.github.io/commit/5931acf24ff4899247ada8544113e539563d8867).
