# RD-04.02 — Auditoria integral dos agrupamentos CID-10 (2010–2025)

**Data:** 21/12/2026. **Estado:** validação analítica experimental concluída; referência taxonômica histórica consolidada e congelada para revisão do responsável. Não é homologação normativa, autorização de interface nem publicação. A produção permanece na OM-ET-001 v1.12 (107 IDs) e ROADMAP 0.55. Branch: `study/mortalidade-rd0402`.

## 1. Insumos e proveniência

A expansão autorizada do [piloto 2024](PILOTO_AGRUPAMENTOS_RD_04_02_2024.md) cobre 16 anos × 33 territórios (Brasil, cinco grandes regiões e 27 UFs), quatro modos (original, sexo-r2 Todos, masculino, feminino), 29 perfis, incluindo 60+, 90+ e infância. Utiliza os manifestos e envelopes congelados da edição publicada, incluindo os dois suplementos de 2025 revisado e a população-padrão BR2022_IBGE2024_19. A integridade dos 1.650 envelopes é comprovada por SHA-256 do conteúdo bruto e dos envelopes quando declarados no manifesto. Em 2010–2024 a identidade entre a edição original e sexo-r2 Todos é exata por categoria e perfil. Em 2025 não se exige igualdade entre edições: o original permanece 1.534.588 óbitos e sexo-r2 Todos, 1.537.397 (diferença 2.809); ambos preliminares. A série total, por edição, contém respectivamente 21.940.562 e 21.943.371 óbitos. O sexo ignorado permanece em Todos, sem redistribuição a M/F.

## 2. Consolidação taxonômica

Referência experimental `rd0402-historical-union-series-r3`, SHA-256 `88402c2dece5fd1861dc6cd528548e16f4f530af7a5e116babb88f20354375bb`. [Catálogo congelado](estudos/rd0402_catalog_series.json) contém 2.059 categorias históricas e oficiais combinadas, 22 capítulos, 276 conjuntos de blocos, sendo 265 terminais e 11 não terminais. Não equivale a uma edição clínica integral da CID-10. O catálogo registra conjuntos explícitos, não pressupõe que todos os códigos intermediários de um intervalo existam e preserva a referência histórica brasileira. Um subconjunto suplementar U07/U08/U09 do capítulo XXII é identificado explicitamente como tal, não como reprodução de um bloco oficial completo.

| Fonte | Categorias de três caracteres extraídas | SHA-256 do ZIP |
|---|---:|---|
| [OMS 2008](https://icdcdn.who.int/icd10/meta/icd102008enMeta.zip) | 2.044 | `26f8889eff9d33bf86c64ecf9b82df28f4292b11fc1c812334bc922529dc707b` |
| [OMS 2019](https://icdcdn.who.int/icd10/meta/icd102019enMeta.zip) | 2.050 | `a9fa787fa79076e199e46ca645bbc076449853e93e62cd3b2050b96dc96bbc1d` |

Os dois arquivos oficiais recuperados coincidiram com os hashes fixados. A extração identificou capítulo na posição 3 e início de bloco na posição 4 (índices a partir de zero); as duas primeiras execuções tinham falhado na leitura desse esquema, apesar de validar os hashes e as contagens. A terceira execução leu ambas as fontes e repetiu todas as verificações. Não surgiram conflitos de capítulo entre códigos comuns à referência histórica e aos arquivos OMS recuperados. O código histórico U99, ausente dos dois ZIPs, foi conservado explicitamente por compatibilidade, mas não aparece nos dados auditados. Isso não caracteriza validação clínica do código.

À referência do piloto (2.046 categorias, com A97), acrescentaram-se 13 categorias: B98, C86, G14, K64, R65, T76, U07, U08, U09, U82, U83, U84, U85. Na série observada, somente C86, G14, K64 e R65 apareceram dentre essas adições, todas em 2025. A [lista tabular OMS](https://icd.who.int/browse10/2019/en) confirma esses códigos e a hierarquia. Os IDs históricos G10–G13 e K55–K63 preservam identidade e passam a expressar os conjuntos G10–G14 e K55–K64; a apresentação deve usar o intervalo efetivo documentado, não o ID técnico. Outros intervalos estendidos são igualmente documentados em `block_display_range`. A referência não impõe recodificação retrospectiva; categorias de três caracteres não permitem distinguir subcategorias, nem inferir COVID-19 a partir de B34.

Dos 1.601 códigos distintos observados (incluindo INV), três categorias aparentes não mapeadas permanecem: D96, J48, K39, cada uma com um óbito nacional de 2024. INV agrega mais três registros em 2024; SEM é zero nas contagens nacionais. Nenhum desses registros é descartado, redistribuído ou interpretado clinicamente. Capítulo XVIII (R) permanece um capítulo próprio. Capítulos + residuais e blocos terminais + residuais reproduzem o total. Os blocos completos somente se sobrepõem por relação ancestral; nunca somar pai e filho para obter um total. União futura exige deduplicação.

## 3. Evidências numéricas

| Teste | Quantidade |
|---|---:|
| Envelopes com integridade conferida | 1.650 |
| Reconciliações por categoria completa, perfil e edição | 15.312 |
| Identidades etárias/infantis por sexo | 7.920 |
| Reconciliações territoriais de perfis e denominadores | 11.136 |
| Reconciliações territoriais por agrupamento | 3.363.072 |
| Confrontos diretos de conjuntos em Brasil/SP | 829.632 |
| Combinações de ano, território, perfil e modo | 61.248 |
| Taxas e IC95% Garwood com exposição | 16.583.424 |
| Células sem exposição específica | 1.913.472 |
| Contagem zero com exposição e IC superior positivo | 10.679.238 |
| Proporções | 18.496.896 |
| Taxas padronizadas e IC95% Fay–Feuer | 637.824 |
| Confrontos da fórmula direta de padronização | 637.824 |

Todas as asserções passaram. O numerador é sempre a soma da contagem completa no conjunto explicitado, não a soma de categorias do ranking. Taxas mantêm a exposição pertinente e escala por mil habitantes ou nascidos vivos. Garwood é recalculado sobre a contagem agregada, não somado; a validação comparou quantis qui-quadrado e gama equivalentes. A padronização usa os 19 estratos disjuntos, os pesos fixos e variância por contagem; conferência direta de cada estimativa e inversão gama do intervalo Fay–Feuer. Os limites superiores das células de contagem zero com exposição positiva permanecem positivos. Denominadores inexistentes mantêm taxa indisponível, não zero. A sensibilidade à idade ignorada é preservada. Esses procedimentos não certificam cobertura, validade dos códigos como causa básica, nem erros dos microdados.

## 4. Armazenamento e arquitetura candidata

Medição efetiva da série inteira de vetores de contagens (2.112 partições de modo/território/ano): 41.565.807 bytes JSON, 9.577.268 bytes gzip (~9,58 MB); catálogo gzip adicional 11.145 bytes. Tempo cumulativo de auditoria computacional no runner: 73,271 s, excluindo aquisição. Não é tamanho da página, benchmark de navegador, estimativa de tráfego final nem medida de desempenho em produção.

Propor agregação por conjuntos sobre os envelopes existentes, sob demanda, com cache por edição, ano, território, perfil, sexo e hash de catálogo. Avaliar em protótipo se valores/IC devem ser computados por módulo com rotina numérica verificada ou lookup/suplemento derivado. Não acrescentar a priori 9,58 MB à carga do site. Não alterar estimadores, denominadores, dados congelados ou legado 2.5. Toda citação/URL/CSV/PDF deve identificar edição, hash de catálogo, ID de agrupamento e proveniência, bem como os avisos científicos.

## 5. Reprodução e preservação

- [Script](estudos/rd0402_series.py) e [workflow](../.github/workflows/rd0402-series-study.yml).
- [Commit auditado](https://github.com/cbeluzo/cbeluzo.github.io/commit/d3cb202f62e0f47f9eed82023e3405c0cbc7b82b).
- [GitHub Actions — auditoria integral aprovada](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50841735282), [Validate Portal aprovado](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50841735261).
- [Resumo integral JSON](estudos/rd0402_series_summary.json), [catálogo](estudos/rd0402_catalog_series.json), [evidência anual compactada editorialmente](estudos/rd0402_series_annual_evidence.json). O último preserva as métricas anuais, a união observada de códigos, as diferenças de 2025, exemplos selecionados e os hashes dos arquivos anuais completos. Os 18 arquivos integrais estão na [execução, seção Artifacts](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50841735282#artifacts) (ZIP SHA-256 `438c0f046981625b57a51c8cb2e0cd993d3eac645245752386e4dfbfc3237be3`, retenção de 30 dias). O catálogo e resumo foram recuperados do ZIP, conferidos e preservados no Git.
- Para reproduzir: no checkout do commit auditado, instalar Python 3.12, NumPy 2.3.5, SciPy 1.17.0; baixar os dois ZIPs nas URLs da seção 2 para um diretório de insumos. Executar `python -u mortalidade/estudos/rd0402_series.py . DIRETORIO_INSUMOS DIRETORIO_RESULTADOS`. São esperados os hashes dos manifestos, população-padrão e catálogo. A rotina registra indisponibilidade de fonte, mas essa condição não é suficiente para homologar o catálogo r3; a execução aprovada registrou ambas as fontes como verificadas. A reprodução não requer microdados.

## 6. Próximo portão

Parecer analítico favorável à implementação candidata de níveis categoria/capítulo/bloco, com categoria como padrão e ranking de dez categorias preservado. O responsável deve aprovar a referência histórica híbrida e o escopo antes de iniciar a interface. Proposta: relatório com ranking opcional de capítulos, seleção de capítulo/bloco em comparação/mapa, série e padronização, PT/EN/ES, compatibilidade com sexo, 60+, infância e edições 2025; testes de busca, unidades e zeros, navegação e acessibilidade, links compartilhados, citações, CSV/PDF e relatórios personalizados. Antes de publicação, revisar títulos PT/EN/ES e condição de redistribuição do catálogo/labels, comportamento de cache/lookup e critérios de compatibilidade de consultas; o catálogo atual contém IDs e conjuntos de códigos, não reproduz descrições integrais das fontes. A validação aqui é dos agregados e conjuntos — não houve teste de nova interface, auditoria de microdados ou homologação clínica.

A OM-ET-001 permanece v1.12 (107 IDs); não se atribui requisito definitivo enquanto não aprovado. RD-03.05 (Dados/notebooks) e RD-06.05 (V3/Flask municipal) seguem em backlog. Não integrar à master nem publicar sem homologação e autorização expressa.
