# Desenvolvimento territorial — Observatório da Mortalidade

## Referência e fluxo de trabalho

- Versão nacional de referência: 2.5 (2010–2025).
- Commit de restauração: [b734c3f1acc38a5261fd01f3947ab73308bd169f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b734c3f1acc38a5261fd01f3947ab73308bd169f).
- Branch de desenvolvimento: `feature/mortalidade-territorial`.
- Branch de produção: `master`, preservada até a aprovação da integração.
- Cada funcionalidade deve constituir um commit individual e passar pelos testes pertinentes. Dependências entre funcionalidades devem ser explicitadas.
- Após cada entrega, apresentar o SHA, arquivos alterados, evidências dos testes, resultados metodológicos ou limitações e solicitação de aprovação.
- Em caso de rejeição, reverter o commit com `git revert <sha>`. Se houver commits dependentes, reavaliar ou reverter também esses commits na ordem inversa, sem reescrever o histórico.

A integração deve preservar os commits por funcionalidade; evitar squash ou force-push. Não publicar microdados, chaves ou arquivos intermediários contendo registros individuais.

## Teste de regressão obrigatório

Da raiz do repositório, com Node.js instalado:

```sh
node mortalidade/test_baseline.cjs
```

O manifesto `baseline-v2.5.json` contém os SHA-256 originais dos dezesseis arquivos anuais nacionais, recuperados do commit de referência. O teste impede alterações silenciosas nesses arquivos e executa as duas suítes existentes:

- `test_multiyear.cjs`: 416 perfis nacionais, totais anuais, denominadores, taxas, completude dos componentes infantis, exportação, impressão, fontes e ressalvas metodológicas.
- `test_locales.cjs`: 16 anos × 26 perfis × 3 idiomas (1.248 combinações), equivalência de resultados, tradução e navegação, exportação e impressão.

As novas funcionalidades territoriais deverão acrescentar suas próprias verificações sem eliminar a cobertura nacional. Uma correção científica intencional dos dados nacionais exige um commit separado, com justificativa, comparação antes/depois e atualização documentada da referência. Uma diferença de SHA-256 demonstra alteração de bytes; não demonstra, por si só, erro científico.

Este controle verifica a preservação dos produtos nacionais já publicados. A reexecução integral do ETL a partir dos microdados e a validação territorial são etapas posteriores; não estão incluídas neste teste.

## Plano de implementação

| Etapa | Commit planejado | Critério de aceite |
| --- | --- | --- |
| 01 | `chore: establish territorial baseline` | Branch isolada, referência nacional imutável e regressão aprovada. |
| 02 | `feat: aggregate SIM by residence UF` | Óbitos por residência, idade e CID-10; reconciliação dos totais e registros de UF ausente/inválida. |
| 03 | `feat: aggregate SINASC by residence UF` | Nascidos vivos por UF de residência materna; conferência dos totais anuais. |
| 04 | `feat: integrate IBGE state populations` | Denominadores compatíveis com ano, território e grupos etários; ausência explícita quando não houver denominador adequado. |
| 05 | `feat: validate territorial indicators` | Taxas, IC95%, reconciliação, auditoria de dados faltantes e inconsistentes, sensibilidade e limites de cobertura. |
| 06 | `refactor: implement territorial data loading` | Agregados particionados, carregamento sob demanda e falhas tratadas sem substituir silenciosamente o território. |
| 07 | `feat: add geographic filters` | Brasil, cinco grandes regiões e 27 UFs; seleção persistente na URL. |
| 08 | `feat: generate territorial reports` | Rankings, indicadores, análises, CSV e PDF coerentes com a seleção. |
| 09 | `feat: internationalize territorial reports` | PT, EN e ES com números equivalentes e filtros preservados. |
| 10 | `feat: add geographic comparisons` | Comparações com a região, Brasil e outras UFs; denominadores e unidades comparáveis. |
| 11 | `feat: add interactive mortality map` | Mapa por UF com legenda, unidade, fonte e dados ausentes explicitados. |
| 12 | `feat: add historical trends` | Séries por território, indicador e causa, com distinção das edições preliminares. |
| 13 | `feat: add age-standardized mortality rates` | População-padrão, método, grupos e limitações documentados. |
| 14 | `docs: consolidate territorial methodology` | Documentação da reprodução, fontes, auditorias, limitações e critérios de comparação. |

## Princípios científicos

Utilizar residência, e não ocorrência, para os numeradores e a residência materna para SINASC. Somar numeradores e denominadores para construir regiões; nunca calcular a média simples de taxas estaduais. Explicitar UF e idade desconhecidas, causas ausentes ou inválidas e denominadores indisponíveis. Manter a distinção entre taxas por mil nascidos vivos e por mil habitantes. Não imputar registros sem metodologia aprovada. Tratar intervalos estatísticos como condicionais ao modelo, não como correção de sub-registro ou de cobertura. Identificar a edição de 2025 como preliminar e não interpretar taxas de células pequenas sem sinalização de instabilidade.
