# RD-04.02 — Diagnóstico de adoção exclusiva da edição OPAS

**Data:** 21/12/2026. **Revisão 0.63 (estudo, não homologado).** O responsável autorizou a avaliação comparativa. Não autoriza substituição da taxonomia, alteração de estimadores, integração à master, implantação no GitHub Pages nem supressão de registros. A implementação 0.61 foi [validada no CI científico e de navegador](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50875071704), incluindo correção de dependência das páginas de citação; permanece experimental.

> **Correção da conclusão preliminar:** a lista abreviada de três caracteres omite R47, R65 e W88, mas esses códigos estão explicitamente presentes na lista tabular detalhada do mesmo volume. A reconciliação abaixo (§5) é a referência recomendada; os resultados das seções iniciais registram exclusivamente o cenário abreviado congelado, não o conteúdo integral da edição.

## 1. Fonte, método e rastreabilidade — cenário abreviado

A edição portuguesa da CID-10 (OPAS, edição 2019, publicada em 2026; DOI [10.37774/9789275732137](https://doi.org/10.37774/9789275732137)) foi recuperada novamente pelo [espelho oficial de SC](https://dive.saude.sc.gov.br/phocadownload/06-sistemas-informacoes/sim/manuais-protocolos/CID%2010%20volume%201.pdf); SHA-256 idêntico ao já documentado. Licença CC BY-NC-SA 3.0 IGO, com atribuição e aviso de adaptação no resultado (ver [nomenclatura](NOMENCLATURA_PT_OPAS_OM_CR_014.md)). O script reutiliza o extrator congelado e verifica a sequência de categorias e cabeçalhos de bloco/capítulo nas páginas físicas 37–112. O estudo não distribui o PDF ou um novo catálogo integral. Os resultados derivados da fonte são identificados com a licença e aviso da publicação; isso não determina a licença dos dados, programas ou da união histórica.

Extraiu-se o conjunto de categorias, a pertinência a capítulos e os conjuntos de cabeçalhos. Blocos terminais foram definidos por códigos diretamente enumerados após cada cabeçalho, não apenas por contenção de intervalos. Em particular, N80–N99 aparece como cabeçalho mas contém diretamente apenas N80–N98, e N99 tem cabeçalho próprio. Uma classificação ingênua por intervalos contaria N99 duas vezes (ou perderia N80–N98 ao selecionar apenas folhas). O estudo preserva N99 separadamente e não atribui a anomalia a uma correção oficial. Dez cabeçalhos sem códigos diretamente enumerados são consultas inclusivas, excluídas da partição de blocos. As partições dos 22 capítulos e dos 263 grupos diretos reconciliam os 2.050 códigos uma única vez.

O script [rd0402_opas_diagnostic.py](estudos/rd0402_opas_diagnostic.py) verifica os três manifestos congelados (v1, 60plus_r1, sex_candidate_r2), tamanhos e SHA-256 dos envelopes, identidade dos recortes, reconciliação entre sexos e entre edições de 2010–2024, e totais nacionais com a auditoria anual anterior. 2025 original e 2025 revisado são tratados como edições distintas e preliminares. A idade ignorada e o subperíodo infantil ignorado já estão no total geral, mas seus perfis auxiliares não são recortes públicos adicionais. 29 perfis por território, cinco modos avaliados (original, sexo-r2 todos, masculino, feminino, ignorado), com quatro verificações de partição por combinação. Modos, territórios e perfis sobrepostos não são somados. O script não calcula novas taxas padronizadas nem homologa critérios clínicos; o numerador de cobertura é o número de óbitos com códigos da união histórica ausentes na fonte OPAS, sem recodificar.

Reprodução local (Python 3.10+, Poppler, na pasta mortalidade):
```bash
python estudos/rd0402_opas_diagnostic.py --pdf /caminho/OPAS.pdf --data dados/territorial --national-only --abridged --output /tmp/opas-national.json
# retirar --national-only para os 33 territórios; exige todos os envelopes.
```

## 2. Comparação estrutural — somente lista abreviada

| Critério | Histórico r3 | OPAS |
| --- | ---: | ---: |
| Categorias | 2.059 | 2.050 |
| Capítulos | 22 | 22 |
| Cabeçalhos/conjuntos de bloco | 276 | 273 |
| Partição de blocos | 265 | 263 |
| Interseção de categorias | 2.047 | 2.047 |

12 códigos históricos ausentes da lista abreviada OPAS: A90, A91, B59, I84, R47, R65, U80, U81, U88, U89, U99 e W88. U10, U11 e U12 da OPAS não estão na união histórica; não foram observados nos recortes nacionais. Cinco capítulos têm composição diferente. 262 blocos têm igualdade de faixa e de composição; 263 têm igualdade de composição independentemente da faixa, incluindo N80–N98 (cabeçalho OPAS N80–N99, pertinência diretamente enumerada). Sete conjuntos históricos têm faixa idêntica mas composição diferente; sete não possuem faixa idêntica. A agregação histórica C00–C75 não é um cabeçalho OPAS correspondente: C00–C97 é mais amplo; preservar consultas antigas requer definição versionada, não redirecionamento silencioso. Os grupos históricos U04, U07–U09, U80–U89 e U99 também não devem ser reinterpretados automaticamente como os dois blocos OPAS U00–U49 e U82–U85. A evidência JSON registra as diferenças de intervalos, pertinências e contagens agregadas; não fornece uma tabela integral de classificação.

## 3. Resultado nacional, ambas as edições — somente lista abreviada

| Modo, 2010–2025, todas as idades | Óbitos | Códigos históricos ausentes OPAS | % do total | Residual de catálogo histórico | Residual de catálogo OPAS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 21.940.562 | 17.903 | 0,081598% | 3 | 17.906 |
| Sexo-r2 todos | 21.943.371 | 17.905 | 0,081596% | 3 | 17.908 |
| Sexo-r2 feminino | 9.698.504 | 8.477 | 0,087405% | 2 | 8.479 |
| Sexo-r2 masculino | 12.235.446 | 9.425 | 0,077030% | 1 | 9.426 |
| Sexo-r2 ignorado | 9.421 | 3 | 0,031844% | 0 | 3 |

SEM e INV são residuais operacionais separados e não se confundem com o residual de catálogo. Nenhum código exclusivo da OPAS apresentou óbito nesses recortes. Sete dos 12 códigos históricos ausentes tiveram ocorrência observada: A90 (10.314), A91 (6.079), B59 (916), I84 (501), R47 (17), R65 (67), W88 (9), na edição original. Os outros cinco não foram observados nessa série nacional. A90/A91 representam 91,57% dos óbitos com código histórico ausente da OPAS.

Em 2024, a edição original tem 6.834 óbitos com código histórico ausente (0,4474% de 1.527.369). Desses, 6.701 são A90/A91. O grupo histórico A90–A99 contém 7.126 óbitos, enquanto o grupo OPAS A92–A99 contém 425. A adoção estrita altera expressivamente o agrupamento sem alterar o número registrado de óbitos. Em 2024 há 1 registro A97 e 6.701 A90/A91; em 2025 original, 2.024 A97 e nenhum A90/A91. Essa mudança de distribuição exige investigação das instruções de codificação e da comparabilidade; não prova equivalência diagnóstica, mudança epidemiológica nem justifica recodificação automática. 2025 permanece preliminar.

O diagnóstico nacional foi executado com 48 envelopes verificados, 2.320 combinações de recorte/modo, 9.280 partições e 64 verificações de totais da auditoria anterior. Entre perfis nacionais com pelo menos 100 óbitos, o maior efeito na edição original é de 1,7997% (62/3.445, 5–9 anos, 2024); no feminino, 2,0130% (31/1.540, mesma faixa/ano). Esse limiar é apenas opção descritiva para evitar destacar proporções instáveis; não é exclusão de dados. [Evidência nacional](estudos/rd0402_opas_diagnostic_national.json), SHA-256 `819d8c10c1d5d52fff233aa6cee7a3a49ae66e8b4640ee07830af87b74115fb4`. Auditoria integral do cenário abreviado executada no [workflow dedicado](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50877981973), com etapa de auditoria concluída com sucesso; a aprovação desse estudo ainda não representa homologação clínica, científica ou jurídica do catálogo.

## 4. Recomendação para decisão (aplicar à versão reconciliada da seção 5)

1. Adotar, em uma nova edição de agrupamentos, a referência OPAS com atribuição e licença explícitas, restrita à finalidade acadêmica, gratuita e não comercial confirmada. Manter os códigos originais de todos os registros SIM e as consultas atuais de categoria, inclusive códigos históricos sem descrição oficial. Não converter A90/A91 em A97 nem eliminar os códigos registrados.
2. No catálogo OPAS estrito, apresentar um estrato operacional explícito de códigos registrados fora da edição OPAS (distinto de SEM/INV e sem atribuição diagnóstica). Manter contagens, denominadores e total do universo, com numeradores de grupos OPAS calculados apenas pelos seus conjuntos documentados. Mostrar aviso de quebra de comparabilidade, série histórica por código e exportação de residuais detalhada por código.
3. Investigar orientações brasileiras aplicáveis à transição A90/A91/A97 e, se defensável e autorizado, propor um indicador epidemiológico separado com definição, rastreabilidade, limites e testes. Não afirmar equivalência ou adotar novos agrupamentos silenciosamente.
4. Para consultas históricas que usam IDs de blocos, não redirecionar para outro conjunto sem explicitar a versão. O catálogo híbrido continua com pendência de direitos, inclusive nos antecedentes públicos; a estratégia OPAS isolada não resolve retrospectivamente a exposição. Avaliar institucionalmente os artefatos anteriores, a licença específica e eventuais medidas, sem editar histórico ou remover branches sem autorização.
5. Após aprovação do escopo, implementar somente na branch experimental. Realizar regressão dos estimadores, proporções, rankings, 60+, sexo, séries, exportações e links/citações, comparar divergências por território/ano/perfil e solicitar homologação expressa antes da integração. OM-ET-001 v1.12 permanece vigente.

## 5. Reconciliação com a lista tabular detalhada — conclusão atual (0.63)

Antes de homologar a referência proposta, inspecionou-se a lista tabular de inclusões/subcategorias (páginas físicas 113–1137) do **mesmo PDF com SHA-256 verificado**. A busca de cabeçalhos de categoria identificou três códigos adicionais relativamente à lista abreviada, confirmados nas respectivas páginas físicas: R47 (839, impressa 831, bloco R47–R49), R65 (846, impressa 838, bloco R50–R69) e W88 (1033, impressa 1025, bloco W85–W99). A ausência desses códigos na lista abreviada não significa que estejam excluídos da edição. Também se confirmou o intervalo N80–N98 nas páginas físicas 657 e 684, e o agrupamento abrangente C00–C75 nas páginas físicas 183 e 187, omitido como cabeçalho na lista abreviada. Tais conjuntos são recuperados da mesma fonte licenciada, sem incorporar a estrutura da união híbrida. C00–C75 é consulta inclusiva, não grupo adicional da partição.

A verificação textual dos nove códigos históricos restantes não encontrou ocorrência na lista tabular detalhada. A leitura por cabeçalhos também constatou F10–F19 sob cabeçalho coletivo e divergências nos cabeçalhos detalhados de L91 e L94 (impressos F91 e L95, respectivamente, embora as subcategorias sejam L91.x/L94.x e a lista abreviada apresente L91/L94). Mantiveram-se os códigos explícitos da lista abreviada; nenhuma correção editorial oficial foi presumida. O diagnóstico é uma reconciliação direcionada de divergências, não uma revisão clínica ou validação de cada inclusão e subcategoria.

| Métrica | Lista abreviada inicial | Cenário reconciliado |
| --- | ---: | ---: |
| Categorias | 2.050 | 2.053 |
| Cabeçalhos/conjuntos de bloco | 273 | 274 |
| Grupos diretos sem sobreposição | 263 | 263 |
| Conjuntos históricos com mesma faixa e composição | 262 | 269 |
| Capítulos de composição distinta | 5 | 3 |
| Códigos históricos sem correspondência na fonte | 12 | 9 |
| Códigos históricos ausentes com óbitos observados | 7 | 4 |
| Óbitos nacionais afetados 2010–2025 (original) | 17.903 | **17.810** |

Dos nove códigos ausentes (A90, A91, B59, I84, U80, U81, U88, U89 e U99), quatro foram observados: A90 10.314, A91 6.079, B59 916 e I84 501. Assim, o impacto líquido de cobertura do cenário reconciliado é 17.810/21.940.562 = **0,081174%** na edição original (residual total de catálogo 17.813, incluindo 3 anteriormente não mapeados). Na edição sexo-r2 todos, 17.810/21.943.371 = 0,081163%; feminino 8.439/9.698.504 (0,087013%); masculino 9.368/12.235.446 (0,076564%); ignorado 3/9.421 (0,031844%). Não se deve somar as duas edições. O cenário abreviado superestimava a ausência de códigos em 93 óbitos na edição original e 95 na revisada; 2024 é inalterado (6.834, 0,4474%); em 2025, os códigos recuperados R47/R65 explicam todo o impacto anteriormente indicado. A90/A91 respondem por 92,04% do efeito reconciliado. A mudança registrada A90/A91 versus A97 permanece relevante e requer investigação antes de criar indicador transversal.

Executada novamente a auditoria nacional: 48 envelopes, 2.320 combinações de perfil/modo, 9.280 partições e 64 verificações de totais nacionais. [Evidência reconciliada](estudos/rd0402_opas_diagnostic_reconciled_national.json), SHA-256 `5c74efbedbc20e3a3c0d1eb48632f13cdfb69ccff626664ce367b4344162fd0c`. Reproduzir com o mesmo script **sem** `--abridged`; o cenário original exato permanece congelado no [commit anterior](https://github.com/cbeluzo/cbeluzo.github.io/commit/ffc1c9353ee6ef808fb0e9a5af8041228d885f65). Workflow integral atualizado para recomputar a versão reconciliada e confirmar igualdade nacional. Nenhuma mudança na implementação da interface, nos catálogos em uso ou nos dados. A proposta continua sujeita a homologação e revisão de licenciamento.

**Decisão recomendada:** OPAS reconciliada como base de uma nova versão experimental, com códigos registrados não contemplados apresentados separadamente sem recodificação, avaliação específica de dengue, e histórico de consultas identificadas por versão. A condição de reutilização não comercial e a avaliação dos artefatos híbridos pré-existentes permanecem aplicáveis.

**Verificação em 27/12/2026:** a auditoria integral reconciliada [50878665786](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665786) concluiu com sucesso no commit [16eef35](https://github.com/cbeluzo/cbeluzo.github.io/commit/16eef35fe558c986c92c3c9bf245492cce2a1d14): 1.584 envelopes, 76.560 combinações de perfil/modo, 306.240 partições, 80 reconciliações Brasil–UFs, 64 verificações de totais e igualdade com a evidência nacional. SHA-256 da evidência integral: `8207492ec6c7ab5e271d2e2efce9cf6402074d557bd2843a8600a5066ef452f3`. Também passaram [CI científica e navegador](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665791) e [Validate Portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665910). A aprovação dos testes não constitui homologação da nova taxonomia, que ainda não foi implementada.

[Ponto de retomada para próximo chat](RETOMADA.md).
