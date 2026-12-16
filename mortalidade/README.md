# Mortalidade no Brasil — 2023 a 2025

Relatório interativo estático em HTML, CSS e JavaScript. Selecione o ano no cabeçalho ou acesse `?ano=2023`, `?ano=2024` ou `?ano=2025`. Os arquivos `dados/2023.js`, `dados/2024.js` e `dados/2025.js` contêm apenas indicadores agregados e rankings; não incluem microdados.

- 2023 e 2024: edição publicada no Portal de Dados Abertos do SUS, sem identificação de preliminar.
- 2025: edição preliminar.

## Reprodução

Em um diretório de trabalho separado do repositório, baixe e nomeie os arquivos:
- SIM_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2023_csv.zip
- SIM_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2024_csv.zip
- SIM_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SIM/csv/Mortalidade_Geral_2025_csv.zip
- SINASC_2023.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2023_csv.zip
- SINASC_2024.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2024_csv.zip
- SINASC_2025.zip: https://s3.sa-east-1.amazonaws.com/ckan.saude.gov.br/SINASC/csv/SINASC_2025_csv.zip
- CID10CSV.zip: http://www2.datasus.gov.br/cid10/V2008/downloads/CID10CSV.zip
- ibge_2024_quinquenal.xlsx: https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx

Copie os três scripts para esse diretório. Use Python 3.11+ com openpyxl e scipy:

```sh
pip install openpyxl scipy
python audit_sim.py 2023
python neonatal_sinasc.py 2023
python build_data.py 2023
python audit_sim.py 2024
python neonatal_sinasc.py 2024
python build_data.py 2024
python audit_sim.py 2025
python neonatal_sinasc.py 2025
python build_data.py 2025
```

São produzidos JSONs intermediários de auditoria por ano e os arquivos JavaScript agregados em `mortalidade/dados/`. Os hashes SHA-256 dos insumos constam na interface; compare-os antes de atribuir eventuais diferenças a erros nos scripts. Não publique os microdados.

A distinção entre taxa por mil nascidos vivos e por mil habitantes, os grupos sem denominador específico a partir de 90 anos, o IC95% condicional de Poisson e os cenários de sensibilidade estão documentados no relatório. Os registros de causa ausente e estruturalmente inválida permanecem nos totais sob categorias residuais SEM e INV, não substantivas da CID-10.

Na edição SIM 2023, os nomes dos campos aparecem em minúsculas e zeros iniciais foram suprimidos em alguns campos numéricos. O código normaliza o cabeçalho e restaura zeros à esquerda em datas de sete dígitos e idades de 0–59 minutos com um ou dois dígitos antes de aplicar as mesmas regras. As quantidades são auditadas na página.
