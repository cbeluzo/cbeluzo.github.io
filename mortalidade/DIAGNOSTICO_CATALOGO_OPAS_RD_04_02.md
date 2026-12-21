# RD-04.02 — Diagnóstico de adoção exclusiva da edição OPAS

**Data:** 21/12/2026. **Revisão 0.62 (estudo, não homologado).** O responsável autorizou a avaliação comparativa. Não autoriza substituição da taxonomia, alteração de estimadores, integração à master, implantação no GitHub Pages nem supressão de registros. A implementação 0.61 foi [validada no CI científico e de navegador](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50875071704), incluindo correção de dependência das páginas de citação; permanece experimental.

## Fonte, método e rastreabilidade

A edição portuguesa da CID-10 (OPAS, edição 2019, publicada em 2026; DOI [10.37774/9789275732137](https://doi.org/10.37774/9789275732137)) foi recuperada novamente pelo [espelho oficial de SC](https://dive.saude.sc.gov.br/phocadownload/06-sistemas-informacoes/sim/manuais-protocolos/CID%2010%20volume%201.pdf); SHA-256 idêntico ao já documentado. Licença CC BY-NC-SA 3.0 IGO, com atribuição e aviso de adaptação no resultado (ver [nomenclatura](NOMENCLATURA_PT_OPAS_OM_CR_014.md)). O script reutiliza o extrator congelado e verifica a sequência de categorias e cabeçalhos de bloco/capítulo nas páginas físicas 37–112. O estudo não distribui o PDF ou um novo catálogo integral. Os resultados derivados da fonte são identificados com a licença e aviso da publicação; isso não determina a licença dos dados, programas ou da união histórica.

Extraiu-se o conjunto de categorias, a pertinência a capítulos e os conjuntos de cabeçalhos. Blocos terminais foram definidos por códigos diretamente enumerados após cada cabeçalho, não apenas por contenção de intervalos. Em particular, N80–N99 aparece como cabeçalho mas contém diretamente apenas N80–N98, e N99 tem cabeçalho próprio. Uma classificação ingênua por intervalos contaria N99 duas vezes (ou perderia N80–N98 ao selecionar apenas folhas). O estudo preserva N99 separadamente e não atribui a anomalia a uma correção oficial. Dez cabeçalhos sem códigos diretamente enumerados são consultas inclusivas, excluídas da partição de blocos. As partições dos 22 capítulos e dos 263 grupos diretos reconciliam os 2.050 códigos uma única vez.

O script [rd0402_opas_diagnostic.py](estudos/rd0402_opas_diagnostic.py) verifica os três manifestos congelados (v1, 60plus_r1, sex_candidate_r2), tamanhos e SHA-256 dos envelopes, identidade dos recortes, reconciliação entre sexos e entre edições de 2010–2024, e totais nacionais com a auditoria anual anterior. 2025 original e 2025 revisado são tratados como edições distintas e preliminares. A idade ignorada e o subperíodo infantil ignorado já estão no total geral, mas seus perfis auxiliares não são recortes públicos adicionais. 29 perfis por território, cinco modos avaliados (original, sexo-r2 todos, masculino, feminino, ignorado), com quatro verificações de partição por combinação. Modos, territórios e perfis sobrepostos não são somados. O script não calcula novas taxas padronizadas nem homologa critérios clínicos; o numerador de cobertura é o número de óbitos com códigos da união histórica ausentes na fonte OPAS, sem recodificar.

Reprodução local (Python 3.10+, Poppler, na pasta mortalidade):
```bash
python estudos/rd0402_opas_diagnostic.py --pdf /caminho/OPAS.pdf --data dados/territorial --national-only --output /tmp/opas-national.json
# retirar --national-only para os 33 territórios; exige todos os envelopes.
```

## Comparação estrutural

| Critério | Histórico r3 | OPAS |
| --- | ---: | ---: |
| Categorias | 2.059 | 2.050 |
| Capítulos | 22 | 22 |
| Cabeçalhos/conjuntos de bloco | 276 | 273 |
| Partição de blocos | 265 | 263 |
| Interseção de categorias | 2.047 | 2.047 |

12 códigos históricos ausentes da lista OPAS: A90, A91, B59, I84, R47, R65, U80, U81, U88, U89, U99 e W88. U10, U11 e U12 da OPAS não estão na união histórica; não foram observados nos recortes nacionais. Cinco capítulos têm composição diferente. 262 blocos têm igualdade de faixa e de composição; 263 têm igualdade de composição independentemente da faixa, incluindo N80–N98 (cabeçalho OPAS N80–N99, pertinência diretamente enumerada). Sete conjuntos históricos têm faixa idêntica mas composição diferente; sete não possuem faixa idêntica. A agregação histórica C00–C75 não é um cabeçalho OPAS correspondente: C00–C97 é mais amplo; preservar consultas antigas requer definição versionada, não redirecionamento silencioso. Os grupos históricos U04, U07–U09, U80–U89 e U99 também não devem ser reinterpretados automaticamente como os dois blocos OPAS U00–U49 e U82–U85. A evidência JSON registra as diferenças de intervalos, pertinências e contagens agregadas; não fornece uma tabela integral de classificação.

## Resultado nacional, ambas as edições

| Modo, 2010–2025, todas as idades | Óbitos | Códigos históricos ausentes OPAS | % do total | Residual de catálogo histórico | Residual de catálogo OPAS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original | 21.940.562 | 17.903 | 0,081598% | 3 | 17.906 |
| Sexo-r2 todos | 21.943.371 | 17.905 | 0,081596% | 3 | 17.908 |
| Sexo-r2 feminino | 9.698.504 | 8.477 | 0,087405% | 2 | 8.479 |
| Sexo-r2 masculino | 12.235.446 | 9.425 | 0,077030% | 1 | 9.426 |
| Sexo-r2 ignorado | 9.421 | 3 | 0,031844% | 0 | 3 |

SEM e INV são residuais operacionais separados e não se confundem com o residual de catálogo. Nenhum código exclusivo da OPAS apresentou óbito nesses recortes. Sete dos 12 códigos históricos ausentes tiveram ocorrência observada: A90 (10.314), A91 (6.079), B59 (916), I84 (501), R47 (17), R65 (67), W88 (9), na edição original. Os outros cinco não foram observados nessa série nacional. A90/A91 representam 91,57% dos óbitos com código histórico ausente da OPAS.

Em 2024, a edição original tem 6.834 óbitos com código histórico ausente (0,4474% de 1.527.369). Desses, 6.701 são A90/A91. O grupo histórico A90–A99 contém 7.126 óbitos, enquanto o grupo OPAS A92–A99 contém 425. A adoção estrita altera expressivamente o agrupamento sem alterar o número registrado de óbitos. Em 2024 há 1 registro A97 e 6.701 A90/A91; em 2025 original, 2.024 A97 e nenhum A90/A91. Essa mudança de distribuição exige investigação das instruções de codificação e da comparabilidade; não prova equivalência diagnóstica, mudança epidemiológica nem justifica recodificação automática. 2025 permanece preliminar.

O diagnóstico nacional foi executado com 48 envelopes verificados, 2.320 combinações de recorte/modo, 9.280 partições e 64 verificações de totais da auditoria anterior. Entre perfis nacionais com pelo menos 100 óbitos, o maior efeito na edição original é de 1,7997% (62/3.445, 5–9 anos, 2024); no feminino, 2,0130% (31/1.540, mesma faixa/ano). Esse limiar é apenas opção descritiva para evitar destacar proporções instáveis; não é exclusão de dados. [Evidência nacional](estudos/rd0402_opas_diagnostic_national.json), SHA-256 `819d8c10c1d5d52fff233aa6cee7a3a49ae66e8b4640ee07830af87b74115fb4`. Auditoria integral com 33 territórios prevista no workflow dedicado; a aprovação desse estudo ainda não representa homologação clínica, científica ou jurídica do catálogo.

## Recomendação para decisão

1. Adotar, em uma nova edição de agrupamentos, a referência OPAS com atribuição e licença explícitas, restrita à finalidade acadêmica, gratuita e não comercial confirmada. Manter os códigos originais de todos os registros SIM e as consultas atuais de categoria, inclusive códigos históricos sem descrição oficial. Não converter A90/A91 em A97 nem eliminar os sete códigos observados.
2. No catálogo OPAS estrito, apresentar um estrato operacional explícito de códigos registrados fora da edição OPAS (distinto de SEM/INV e sem atribuição diagnóstica). Manter contagens, denominadores e total do universo, com numeradores de grupos OPAS calculados apenas pelos seus conjuntos documentados. Mostrar aviso de quebra de comparabilidade, série histórica por código e exportação de residuais detalhada por código.
3. Investigar orientações brasileiras aplicáveis à transição A90/A91/A97 e, se defensável e autorizado, propor um indicador epidemiológico separado com definição, rastreabilidade, limites e testes. Não afirmar equivalência ou adotar novos agrupamentos silenciosamente.
4. Para consultas históricas que usam IDs de blocos, não redirecionar para outro conjunto sem explicitar a versão. O catálogo híbrido continua com pendência de direitos, inclusive nos antecedentes públicos; a estratégia OPAS isolada não resolve retrospectivamente a exposição. Avaliar institucionalmente os artefatos anteriores, a licença específica e eventuais medidas, sem editar histórico ou remover branches sem autorização.
5. Após aprovação do escopo, implementar somente na branch experimental. Realizar regressão dos estimadores, proporções, rankings, 60+, sexo, séries, exportações e links/citações, comparar divergências por território/ano/perfil e solicitar homologação expressa antes da integração. OM-ET-001 v1.12 permanece vigente.
