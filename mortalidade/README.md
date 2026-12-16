# Mortalidade no Brasil — 2020 a 2025

Relatório interativo estático em HTML, CSS e JavaScript. Selecione o ano no cabeçalho ou acesse `?ano=2020` a `?ano=2025`. Os arquivos anuais `dados/2020.js` a `dados/2025.js` contêm apenas indicadores agregados e rankings; não incluem microdados.

- 2020 a 2024: edição publicada no Portal de Dados Abertos do SUS, sem identificação de preliminar.
- 2025: edição preliminar.

## Reprodução

Em um diretório de trabalho separado do repositório, baixe e nomeie os arquivos:
- SIM_2020.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2020_csv.zip
- SIM_2021.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2021_csv.zip
- SIM_2022.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2022_csv.zip
- SIM_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2023_csv.zip
- SIM_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2024_csv.zip
- SIM_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2025_csv.zip
- SINASC_2020.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2020_csv.zip
- SINASC_2021.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2021_csv.zip
- SINASC_2022.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2022_csv.zip
- SINASC_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2023_csv.zip
- SINASC_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2024_csv.zip
- SINASC_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2025_csv.zip
- CID10CSV.zip: http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip
- ibge_2024_quinquenal.xlsx: https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx

Copie os três scripts para esse diretório. Use Python 3.11+ com openpyxl e scipy:

```sh
pip install openpyxl scipy
for ano in 2020 2021 2022 2023 2024 2025; do
  python audit_sim.py "$ano"
  python neonatal_sinasc.py "$ano"
  python build_data.py "$ano"
done
```

São produzidos JSONs intermediários de auditoria por ano e os arquivos JavaScript agregados em `mortalidade/dados/`. Os hashes SHA-256 dos insumos constam na interface; compare-os antes de atribuir eventuais diferenças a erros nos scripts. Não publique os microdados.

A distinção entre taxa por mil nascidos vivos e por mil habitantes, os grupos sem denominador específico a partir de 90 anos, o IC95% condicional de Poisson e os cenários de sensibilidade estão documentados no relatório. Os registros de causa ausente e estruturalmente inválida permanecem nos totais sob categorias residuais SEM e INV, não substantivas da CID-10.

Nos CSVs de 2020 e 2021, o contador está na última coluna, ao contrário dos anos 2022–2025. A auditoria exclui a coluna correta ao comparar registros. Nas edições SIM 2022 e 2023 foram suprimidos zeros iniciais em campos numéricos; o procedimento de normalização restaura zeros à esquerda em datas de sete dígitos e idades de 0–59 minutos com um ou dois dígitos, quando presentes, nas edições 2020–2023. O cabeçalho é normalizado para maiúsculas e as quantidades efetivamente tratadas são auditadas na página.

O ranking mantém categorias CID-10 de três caracteres. Em 2020–2022, a categoria B34 não deve ser interpretada como contagem exclusiva de COVID-19: as orientações do Ministério da Saúde para B34.2 e os marcadores U07.1/U07.2 encontram-se referenciadas no relatório. Os três capítulos selecionados de maior frequência em cada perfil incluem a possibilidade de doenças infecciosas e parasitárias (A/B).

## Idiomas / Languages / Idiomas

O relatório está disponível em português (padrão, `index.html`), inglês (`en/index.html`) e espanhol (`es/index.html`). Os links de idioma preservam os parâmetros `ano` e `grupo`. As três versões compartilham os mesmos arquivos anuais em `dados/`, sem duplicação ou alteração dos resultados numéricos.

As descrições das categorias CID-10, os textos analíticos e os títulos das referências nas versões em inglês e espanhol são traduções do relatório em português, não edições oficiais independentes da classificação. As fontes e os códigos permanecem os mesmos.

Para manter as traduções, atualize `translations.tsv` (interface e metodologia) e `locale_data.js` (descrições, grupos e análises) quando houver mudanças no relatório principal ou novas categorias. A partir da raiz do repositório, execute:

```sh
python mortalidade/build_locales.py
node mortalidade/test_locales.cjs
```

O teste verifica os seis anos e os 26 perfis de cada idioma, a equivalência dos campos numéricos, a navegação entre idiomas, a exportação CSV e a geração do conteúdo de impressão.
