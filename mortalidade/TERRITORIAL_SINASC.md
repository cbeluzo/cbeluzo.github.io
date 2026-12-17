# Etapa 03 — Extração territorial do SINASC (2010–2025)

## Escopo e fontes

O módulo `territorial_sinasc.py` agrega nascidos vivos por ano de nascimento e UF de residência materna. Esses totais serão os denominadores da mortalidade infantil, neonatal precoce, neonatal tardia, neonatal total e pós-neonatal por mil nascidos vivos. Não calcula taxas ou intervalos de confiança nesta etapa, nem modifica a interface nacional.

- [Sistema de Informações sobre Nascidos Vivos — Portal de Dados Abertos do SUS](https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc).
- [Dicionário de dados SINASC](https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc/resource/2b5225fd-520d-4e5b-92e8-d7c801d16090).
- [Ministério da Saúde — Estimação do sub-registro de nascidos vivos](https://svs.aids.gov.br/download/SINASC/Estimacao_sub-registro_nascvivos.pdf), quadro 1, definição de CODMUNRES.
- URLs anuais e SHA-256: `README.md`, `dados/{ano}.js` e `territorial_sinasc_audit.json`.

Os 16 ZIPs oficiais coincidiram exatamente com os SHA-256 dos insumos nacionais da versão 2.5. A edição de 2025 é preliminar; 2010–2024 são edições publicadas sem o rótulo de preliminar. O arquivo de 2015 utilizado é `SINASC_2015_csv.zip`, com 3.017.668 registros elegíveis. A versão alternativa incompleta já descartada no relatório nacional não foi utilizada.

## Metodologia

O universo elegível replica `neonatal_sinasc.py`: linhas com o número de campos esperado, quatro dígitos finais de DTNASC iguais ao ano selecionado e prefixo de CODMUNRES pertencente a uma das 27 UFs brasileiras. O campo CODMUNNASC (município de ocorrência) não é utilizado. Ou seja, partos fora da UF de residência materna são atribuídos à UF de residência.

O leitor reconhece automaticamente os delimitadores do CSV a partir do cabeçalho: vírgula em 2010–2013 e ponto e vírgula em 2014–2025. Utiliza o mesmo parsing CSV e a mesma codificação Latin-1 da versão nacional. Não associa registros individuais do SIM e SINASC; o indicador de mortalidade infantil é uma razão de eventos observados no ano de referência, não uma estimativa de risco de coorte obtida por vinculação individual.

A auditoria registra linhas estruturalmente incompletas, datas com ano incompatível ou ausente, códigos sem prefixo de UF reconhecida, datas inválidas, normalização de zeros iniciais (edições 2020–2023), formatos incomuns de residência e a eventual divergência entre a validação histórica de DTNASC e o critério estrito de oito dígitos. O código preserva o tratamento de normalização de datas e o filtro de residência do ETL nacional, sem alterar o denominador por imputação de data, exclusão adicional ou substituição de UF. Não valida a existência do município contra um cadastro histórico e não investiga registros duplicados ou corrige sub-registro.

Nenhum dos 16 arquivos utilizados apresentou divergências nos critérios de elegibilidade, linhas incompletas, datas inválidas ou residência sem prefixo reconhecido. Isso se refere exclusivamente aos arquivos distribuídos e aos testes realizados: não demonstra cobertura populacional completa, ausência de erro da declaração, inexistência de duplicidade ou qualidade perfeita dos dados.

## Resultados da execução

| Métrica | Resultado |
| --- | ---: |
| Anos processados | 16 |
| Combinações UF-ano | 432 |
| Nascidos vivos elegíveis | 44.509.941 |
| Linhas com número de campos incompatível | 0 |
| Registros com ano incompatível | 0 |
| Registros excluídos por prefixo de UF ausente, inválido ou exterior | 0 |
| Registros elegíveis com data inválida segundo a regra nacional | 0 |
| Divergências entre validação de data histórica e estrita | 0 |
| Combinações UF-ano com denominador positivo | 432 |
| Anos reconciliados com o total nacional | 16 |

O manifesto `territorial_sinasc_audit.json` contém a soma por UF em cada ano, a auditoria de elegibilidade, os hashes dos insumos e dos agregados produzidos. O verificador relê os arquivos persistidos, repete a reconciliação e confere o manifesto. O teste opcional de integração verifica que SIM e SINASC possuem os mesmos anos e UFs, e que os denominadores de nascidos vivos são positivos. A soma das UFs reproduz o total nacional em cada ano, sem imputação.

As distribuições por idade e causa do SIM continuam independentes dos denominadores; as taxas e avaliações de sensibilidade ficam para a etapa 05. As regiões serão obtidas futuramente pela soma dos totais estaduais, não pela média das taxas. Os arquivos intermediários são mantidos fora do site até a etapa 06, evitando publicação de microdados ou de produtos provisórios.

## Reprodução

Requer Python 3.11 ou posterior, sem dependências externas para este ETL. Baixe os arquivos oficiais listados em `README.md`, com nomes `SINASC_2010.zip` a `SINASC_2025.zip` em uma pasta de trabalho não versionada. O código recusa arquivos que não correspondam aos hashes nacionais.

Da raiz do repositório:

```sh
python -m unittest discover -s mortalidade -p 'test_territorial_sinasc.py' -v
for ano in $(seq 2010 2025); do
  python mortalidade/territorial_sinasc.py "$ano" \
    --input-dir insumos_sinasc --output-dir territorial_intermediarios
done
python mortalidade/territorial_sinasc.py --verify \
  --output-dir territorial_intermediarios \
  --sim-audit mortalidade/territorial_sim_audit.json
node mortalidade/test_baseline.cjs
```

O parâmetro `--sim-audit` é opcional; a auditoria do SINASC pode ser executada independentemente da extração territorial do SIM.

## Esquema intermediário

`sinasc_uf_{ano}.json` contém o ano, versão do esquema, delimitador, SHA-256 da fonte, auditoria de elegibilidade e `states` com as 27 UFs. `states[codigo_uf].eligible` contém o total de nascidos vivos elegíveis (contagem zero quando ausente em um objeto esparso). Os demais campos de cada UF são contagens de qualidade. `sinasc_uf_audit_{ano}.json` contém o resumo auditado. Não são armazenados registros ou identificadores individuais.
