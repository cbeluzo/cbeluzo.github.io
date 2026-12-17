# Etapa 02 — Extração territorial do SIM (2010–2025)

## Escopo e fonte

O módulo `territorial_sim.py` produz contagens por unidade da federação (UF) de residência, ano de ocorrência, faixa etária e categoria CID-10 da causa básica. A edição preliminar de 2025 é mantida como tal. Não calcula taxas, intervalos de confiança, gráficos nem modifica a interface nacional. O processamento foi executado em todos os 16 arquivos anuais, correspondentes exatamente aos SHA-256 documentados na versão 2.5.

Fontes oficiais:

- [Sistema de Informação sobre Mortalidade — Portal de Dados Abertos do SUS](https://dadosabertos.saude.gov.br/dataset/sim)
- [Dicionário de dados SIM — declaração de óbito (campo CODMUNRES)](https://svs.aids.gov.br/daent/cgiae/coesv/sistemas-informacao/sim/documentacao/dicionario-de-dados-SIM-tabela-DO.pdf)
- URLs anuais e hashes: `README.md`, `dados/{ano}.js` e `territorial_sim_audit.json`.

## Metodologia

O universo elegível replica a versão nacional: óbito não fetal (`TIPOBITO=2`), ano indicado nos quatro dígitos finais de `DTOBITO` e prefixo de `CODMUNRES` correspondente a uma das 27 UFs brasileiras. Não se utiliza o local de ocorrência. O procedimento não valida o código completo do município contra um cadastro municipal histórico; formatos distintos de seis ou sete dígitos com prefixo reconhecido são sinalizados, sem exclusão ou imputação. Prefixos ausentes, desconhecidos ou não correspondentes a uma UF brasileira são contabilizados separadamente e excluídos da população elegível, conforme a metodologia nacional.

Os 16 arquivos oficiais utilizados já contêm registros cujo prefixo de residência é reconhecido após os filtros de tipo e ano. A ausência de exclusões territoriais nesses insumos não prova inexistência de óbitos sem residência conhecida no universo de notificações nem ausência de erros na declaração.

As faixas quinquenais, a idade ignorada, as categorias CID-10 de três caracteres, as categorias residuais SEM e INV e a normalização de zeros iniciais nos campos numéricos seguem as regras do `audit_sim.py`. Não se eliminam registros com base no campo CONTADOR. Mantêm-se separadamente a distribuição principal (idade declarada), a alternativa calculada a partir das datas e os registros de idade ignorada recuperáveis; não se imputam idades na distribuição principal.

A classificação infantil e neonatal replica `neonatal_sinasc.py`, incluindo as categorias infantil, neonatal, precoce, tardia, pós-neonatal e infantil sem subperíodo. São agregados também os sexos declarados e os indicadores de qualidade pertinentes. As taxas e os denominadores territoriais serão tratados em etapas posteriores.

**Achado metodológico de 2014.** Na versão nacional original, o parser de datas da auditoria geral exige oito dígitos, enquanto o parser da auditoria neonatal aceita uma data de comprimento diferente desde que a conversão para data de calendário seja possível. A reprodução identificou **um registro infantil** com divergência na validação de DTNASC em 2014, sem diferença nas contagens, no ranking ou nos componentes infantis. A regra histórica neonatal foi preservada nesta etapa e o caso foi explicitamente contabilizado nos campos `legacy_child_birth_date_validity_diff` e `legacy_child_death_date_validity_diff`. Não foi feita correção silenciosa de datas; a harmonização será avaliada na etapa 05.

## Resultados e verificação

| Métrica | Resultado |
| --- | ---: |
| Anos processados | 16 |
| Combinações UF-ano | 432 |
| Óbitos elegíveis | 21.940.562 |
| Registros excluídos por prefixo de UF ausente, inválido ou exterior (após tipo e ano) | 0 |
| Idade ignorada | 46.234 |
| Óbitos infantis registrados | 564.658 |
| Óbitos neonatais registrados | 391.356 |
| Óbitos infantis com subperíodo ignorado | 70 |
| Perfis nacionais confrontados com a referência | 416 |

A soma das UFs reproduz o total nacional em cada ano, bem como os totais por perfil, as dez primeiras categorias e suas contagens, a distribuição por sexo, as causas mal definidas, a auditoria de idade e os totais alternativos por faixa etária disponíveis na referência. A aditividade neonatal, infantil e por idade é verificada para **cada UF e cada ano**, inclusive por categoria CID-10 nos componentes infantis. O ranking nacional é calculado a partir das contagens completas, e não pela soma de rankings estaduais.

O arquivo `territorial_sim_audit.json` registra os totais anuais por UF, as estatísticas de qualidade, os SHA-256 de cada insumo e de cada agregado produzido. Os arquivos completos de agregados intermediários permanecem em diretório de trabalho separado do site; não são publicados nesta etapa. São reprodutíveis com o código e fontes documentados. O carregamento e a publicação dos produtos finais serão tratados na etapa 06. O controle de regressão nacional continua íntegro.

## Reprodução

Requer Python 3.11 ou posterior, sem dependências externas para o ETL territorial. A partir da raiz do repositório:

1. Baixe os arquivos das URLs oficiais listadas em `README.md` em um diretório externo ou local não versionado, nomeando-os `SIM_2010.zip` a `SIM_2025.zip`. O script exige o mesmo SHA-256 do insumo nacional e falha explicitamente caso a edição tenha sido revisada.
2. Execute:

```sh
python -m unittest discover -s mortalidade -p 'test_territorial_sim.py' -v
for ano in $(seq 2010 2025); do
  python mortalidade/territorial_sim.py "$ano" \
    --input-dir insumos_sim --output-dir territorial_intermediarios
done
python mortalidade/verify_territorial_sim.py --output-dir territorial_intermediarios
node mortalidade/test_baseline.cjs
```

O verificador relê os agregados persistidos, reexecuta os testes de reconciliação e confere o manifesto e os hashes dos produtos. Não publique microdados ou arquivos temporários.

## Esquema intermediário

Cada `sim_uf_{ano}.json` contém `year`, `schema_version`, `sha256`, `source_audit` e `states`, indexado pelo código de UF. Cada UF contém contagens de causa por grupo em `groups` (incluindo `-1` para idade ignorada), `alt` e `recovered`, distribuição por sexo em `sex`, auditorias em `quality` e `totals`, componentes infantis em `children`, `child_sex`, `child_quality` e `subperiod_audit`. A ausência de uma categoria/grupo no arquivo esparso equivale à contagem zero. Não há registros individuais, taxas, denominadores ou rankings truncados.
