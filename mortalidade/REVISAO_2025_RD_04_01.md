# RD-04.01 — Revisão controlada de 2025 e candidato completo 2010–2025

**Data:** 20/12/2026. **Estado:** reprocessamento experimental aprovado nas verificações; implantação não iniciada. O responsável autorizou reprocessar a edição oficial de 2025 após o bloqueio registrado no [ETL anterior](ETL_SEXO_RD_04_01_2010_2025.md). O escopo não inclui substituição da edição publicada, homologação da interface, publicação da nova série ou mudança de requisito permanente.

## 1. Edição e validação

- [Commit experimental c43e7db](https://github.com/cbeluzo/cbeluzo.github.io/commit/c43e7db88fc71a6d284f323cebb28229f87b20d8), branch `feature/mortalidade-sex-revision-2025`, [workflow 50712316970](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50712316970), etapas revisão e consolidação aprovadas. Dez testes unitários e [Validate Portal 50712316916](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50712316916) aprovados.
- Os dois novos ZIPs foram autenticados pelos hashes previamente observados no diagnóstico de 2025 (revisão 0.50). A planilha IBGE permanece com o mesmo SHA-256; os critérios de residência, elegibilidade, idade, sexo, causa básica, denominador e cálculo dos indicadores não foram modificados. Estão mantidas a condição preliminar de 2025 e as demais ressalvas da edição publicada.
- [Evidência das fontes](estudos/rd0401_revision_2025_sources.json). Hashes novos: SIM `a9be79702f40c59dff4f0d3140645f5ed8cf07e07c81dfbfce3b80f71ff3d7c6`; SINASC `56e8f3c592cb72a2a5f6fcdbcf2f39f11b3f442b59f04886a64c7958edb94596`; IBGE `57f997f1ee003fb1138b1016805d0b5dc452f15073b875ef4e6ab0943023a1bb`. Os hashes anteriores continuam preservados no inventário publicado; nenhum deles foi substituído.
- A igualdade com o numerador da edição anterior não é uma condição científica da revisão autorizada; o caminho específico de 2025 conserva as verificações internas e de marginais independentes do SIM/SINASC e compara explicitamente as diferenças com os envelopes originais autenticados. É proibido usar esse modo nos demais anos ou sem a autorização de revisão; o modo normal continua exigindo a edição congelada.

## 2. Comparação das edições de 2025

| Brasil | Congelada | Revisada | Diferença |
|---|---:|---:|---:|
| Óbitos elegíveis | 1.534.588 | 1.537.397 | +2.809 (+0,1830%) |
| Nascidos vivos elegíveis | 2.456.688 | 2.458.390 | +1.702 (+0,0693%) |
| População residente | 213.421.037 | 213.421.037 | 0 |
| Óbitos infantis | 29.904 | 29.950 | +46 |
| Óbitos neonatais | 20.381 | 20.413 | +32 |
| Óbitos de 60+ | 1.107.721 | 1.109.780 | +2.059 |
| Óbitos de 90+ | 164.645 | 164.981 | +336 |
| Óbitos com causa pouco esclarecida (R, SEM, INV) | 69.172 | 65.622 | -3.550 |

| Taxa | Congelada | Revisada | Unidade |
|---|---:|---:|---|
| Mortalidade geral | 7,190425 | 7,203587 | por mil habitantes |
| Mortalidade infantil | 12,172486 | 12,182770 | por mil nascidos vivos |
| Mortalidade neonatal | 8,296129 | 8,303402 | por mil nascidos vivos |
| Mortalidade de 60+ | 31,317296 | 31,375507 | por mil habitantes de 60+ |
| Mortalidade de 90+ | 214,019238 | 214,455999 | por mil habitantes de 90+ |
| Mortalidade geral padronizada diretamente por idade | 6,680307 | 6,692591 | por mil habitantes, padrão BR 2022 |

A última linha é a conferência complementar de ambos os sexos, calculada a partir dos totais dos 19 estratos com exposição positiva e os mesmos pesos BR2022_IBGE2024_19, sem redistribuição de idade ignorada. Os IC gama Fay–Feuer por sexo e causa foram verificados no ETL candidato; a integração dos indicadores com o motor web ainda não foi realizada.

Foram comparados todos os 33 territórios, os 29 perfis de cada um e todos os códigos CID-10 em suas contagens esparsas, inclusive códigos que deixaram de ocorrer ou passaram a ocorrer. A diferença líquida nacional de óbitos não equivale ao número de registros individuais afetados: 876 categorias CID nacionais de todas as idades apresentaram diferenças, cuja soma absoluta é 21.611; por exemplo, R99 (-2.680), Y34 (-955), A41 (-634), E11 (+562) e W18 (+490). O resultado não permite inferir transições individuais ou causalidade (não houve pareamento de registros). A comparação das auditorias de origem mostra +2.809 linhas elegíveis SIM e +1.702 registros elegíveis SINASC, sem alteração líquida dos demais motivos de exclusão registrados. Há 51.871 células de perfil × território × CID com diferenças (perfis e territórios são sobrepostos; não representam registros distintos). As maiores diferenças absolutas de óbitos entre as UFs ocorreram em São Paulo (+739), Rio Grande do Sul (+722), Minas Gerais (+235), Bahia (+226) e Santa Catarina (+154).

[Comparação agregada dos 33 territórios e 957 perfis](estudos/rd0401_revision_2025_comparison.json) — as colunas são explicitadas no próprio JSON. O artefato completo contém diferenças assinadas de todas as causas, auditorias, listas de causas e envelopes. SHA-256 da comparação completa: `5daee3632046971f09e9f4ecdad44310da717f2dbc2c2c45ec2cda97ee2f0186`.

## 3. Série experimental consolidada, 2010–2025

| Indicador | Total validado |
|---|---:|
| Anos | 16 |
| Territórios por ano | 33 |
| Envelopes por sexo | 528 |
| Perfis reconciliados | 15.312 |
| Células positivas CID reconciliadas | 3.995.300 |
| Taxas específicas por sexo e perfil | 27.456 |
| Perfis × sexo sem exposição | 18.480 |
| Verificações de intervalo Garwood | 5.853.738 |
| Verificações de sensibilidade | 6.462.415 |
| Verificações de padronização por idade | 856.514 |
| Reconciliações geográficas sexo × causa | 8.928 |
| Óbitos elegíveis | 21.943.371 |
| Nascidos vivos elegíveis | 44.511.643 |
| Contagens distintas no lookup Garwood por sexo | 11.110 |
| Soma dos bytes dos 528 envelopes por sexo | 20.380.964 |

| Sexo registrado | Óbitos 2025 | Nascidos vivos 2025 | Óbitos 2010–2025 | Nascidos vivos 2010–2025 |
|---|---:|---:|---:|---:|
| Masculino | 837.977 | 1.258.024 | 12.235.446 | 22.789.491 |
| Feminino | 698.926 | 1.199.968 | 9.698.504 | 21.714.668 |
| Ignorado | 494 | 398 | 9.421 | 7.484 |

O sexo ignorado não possui exposição para cálculo de taxa específica; não há imputação. A mesma população-padrão para M e F é preservada. O volume informado refere-se aos envelopes adicionais por sexo, não ao tamanho final da aplicação, latência ou tamanho total de todos os artefatos.

## 4. Reprodutibilidade, integridade e portão de aprovação

[Resumo consolidado](estudos/rd0401_revision_2025_summary.json), SHA-256 `87387a8638b5764d14cdd080542542d37dfc814f1a717e232e69a7230e107be8`. [Artefato de candidato completo](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50712316970/artifacts/17400782536), ZIP 19.732.711 bytes, SHA-256 `e6c850a5ba8f8c4d784e6308b1a9058a593885fe345aacf3de62a7930add19df`, retido até 19/01/2027 às 23:12 de Brasília (20/01 UTC). [Artefato somente 2025](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50712316970/artifacts/17401690037).

O manifesto consolidado experimental (SHA-256 `7e2b758d07e258ca659dbc4ffdfacbae62e167711097569ec603296aed4b16b1`) distingue a edição congelada (2010–2024) da edição preliminar revisada (2025), com hashes por ano. Inclui 33 envelopes de base revisada, 33 suplementos 60+ revisados, 528 envelopes sexo e os lookups agregados. A inspeção independente do ZIP verificou os 594 envelopes (528 + 66), SHA-256 armazenado/descompactado e identidade binária dos 495 de 2010–2024 em relação ao artefato já aprovado. Os manifestos exclusivos de 2025 são candidatos vinculados, não substitutos do manifesto público; o motor web ainda não carrega esse contrato.

Nenhum microdado, arquivo de origem ou conteúdo analítico da versão publicada foi alterado ou publicado. Os insumos temporários foram excluídos dos runners. As referências originais continuam funcionais, inclusive a versão nacional legada. A verificação da diferença entre edições é agregada; não houve pareamento de indivíduos. Os dados de 2025 permanecem preliminares.

**Próxima decisão:** homologar o resultado científico experimental e autorizar uma solicitação de mudança para a integração simultânea da edição 2025 versionada e do filtro por sexo no portal. A proposta deve incorporar carregamento sob demanda, comparação/mapa/série, 60+, padronização, contexto/URL, PT/EN/ES, exportações, regressão da visão geral e legado, avaliação de desempenho e células pequenas. A edição anterior precisa permanecer recuperável. Testar funcionalmente antes de autorizar publicação. OM-ET-001 v1.11 (106 IDs) permanece inalterada; RD-03.05 (Dados/notebooks) e RD-06.05 (Flask V3) permanecem em backlog.
