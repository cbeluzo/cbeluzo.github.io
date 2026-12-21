# Desenvolvimento territorial — Observatório da Mortalidade

## Referência e fluxo de trabalho

A linha de base funcional foi publicada em 19/12/2026 no commit [4ed6a18](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4). A [Especificação técnica OM-ET-001](ESPECIFICACAO_TECNICA.md) estabelece os identificadores permanentes e a matriz de rastreabilidade. Toda alteração futura deverá indicar os IDs afetados, registrar critérios de aceite e evidências, atualizar a especificação e manter o commit de cada funcionalidade isolado. Alterações documentais não constituem uma nova etapa funcional. Novas funcionalidades devem ser homologadas antes da integração em produção.

- Versão nacional de referência: 2.5 (2010–2025).
- Commit de restauração: [b734c3f1acc38a5261fd01f3947ab73308bd169f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b734c3f1acc38a5261fd01f3947ab73308bd169f).
- Branch de desenvolvimento: `feature/mortalidade-territorial`.
- Branch de produção: `master`, integração original aprovada em 19/12/2026, preservando os commits.
- Cada funcionalidade deve constituir um commit individual e passar pelos testes pertinentes. Dependências entre funcionalidades devem ser explicitadas.
- Após cada entrega, apresentar o SHA, arquivos alterados, evidências dos testes, resultados metodológicos ou limitações e solicitação de aprovação.
- Em caso de rejeição, reverter o commit com `git revert <sha>`. Se houver commits dependentes, reavaliar ou reverter também esses commits na ordem inversa, sem reescrever o histórico.

O plano original de 14 etapas foi ampliado em 18/12/2026, a pedido do responsável, com duas funcionalidades editoriais antes da integração. As etapas 15–16 foram integradas após aprovação; a revisão científica e editorial humana permanece recomendada.

A integração deve preservar os commits por funcionalidade; evitar squash ou force-push. Não publicar microdados, chaves ou arquivos intermediários contendo registros individuais.

## Teste de regressão obrigatório

Da raiz do repositório, com Node.js instalado:

```sh
node mortalidade/test_baseline.cjs
```

O manifesto `baseline-v2.5.json` contém os SHA-256 originais dos dezesseis arquivos anuais nacionais, recuperados do commit de referência. O teste impede alterações silenciosas nesses arquivos e executa as duas suítes existentes:

- `test_multiyear.cjs`: 416 perfis nacionais, totais anuais, denominadores, taxas, completude dos componentes infantis, exportação, impressão, fontes e ressalvas metodológicas.
- `test_locales.cjs`: 16 anos × 26 perfis × 3 idiomas (1.248 combinações), equivalência de resultados, tradução e navegação, exportação e impressão.

As novas funcionalidades territoriais acrescentaram suas próprias verificações sem eliminar a cobertura nacional; veja a suíte de aceitação consolidada em [REPRODUCIBILITY.md](REPRODUCIBILITY.md). Uma correção científica intencional dos dados nacionais exige um commit separado, com justificativa, comparação antes/depois e atualização documentada da referência. Uma diferença de SHA-256 demonstra alteração de bytes; não demonstra, por si só, erro científico.

Este controle verifica a preservação dos produtos nacionais já publicados. A reexecução integral do ETL a partir dos microdados e a validação territorial não estão incluídas neste teste. A validação territorial é executada separadamente; a extração integral foi executada nas etapas 02–05, não repetida no fechamento da etapa 14.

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
| 15 | `feat: add about page` | Página Sobre o Observatório, perfil do responsável, trajetória de pesquisa, motivação e propósito científico; fontes públicas verificáveis e texto PT/EN/ES; menu nas duas edições. |
| 16 | `feat: add citation page` | Página Como citar, referência da edição e do relatório consultado em ABNT (NBR 6023), IEEE, APA 7 e Vancouver; BibTeX/RIS e cópia de referência; PT/EN/ES, parâmetros de consulta, versões e data de acesso. |

## Princípios científicos

Utilizar residência, e não ocorrência, para os numeradores e a residência materna para SINASC. Somar numeradores e denominadores para construir regiões; nunca calcular a média simples de taxas estaduais. Explicitar UF e idade desconhecidas, causas ausentes ou inválidas e denominadores indisponíveis. Manter a distinção entre taxas por mil nascidos vivos e por mil habitantes. Não imputar registros sem metodologia aprovada. Tratar intervalos estatísticos como condicionais ao modelo, não como correção de sub-registro ou de cobertura. Identificar a edição de 2025 como preliminar e não interpretar taxas de células pequenas sem sinalização de instabilidade.


## Registro de entrega e aceite (17/12/2026)

Os treze commits funcionais precedentes foram verificados na cadeia Git, cada qual com um único predecessor. O commit 14 consolida os documentos, adiciona a auditoria determinística e links à metodologia no relatório territorial. Não muda os indicadores, a base congelada nem os arquivos nacionais. O SHA do commit 14 está registrado na tabela.

| Etapa | Commit efetivo | Evidência |
| --- | --- | --- |
| 01 | [`da06344`](https://github.com/cbeluzo/cbeluzo.github.io/commit/da0634461e01fcb171043434d8209ed281e41125) | [baseline-v2.5.json](baseline-v2.5.json) |
| 02 | [`a8d9b2c`](https://github.com/cbeluzo/cbeluzo.github.io/commit/a8d9b2ce64ff3ed87cbc365dac3c1ac22cda9381) | [TERRITORIAL_SIM.md](TERRITORIAL_SIM.md) |
| 03 | [`148c999`](https://github.com/cbeluzo/cbeluzo.github.io/commit/148c9991d5bf1442c2adb12e2f2e981c35d1a5c6) | [TERRITORIAL_SINASC.md](TERRITORIAL_SINASC.md) |
| 04 | [`155e1d6`](https://github.com/cbeluzo/cbeluzo.github.io/commit/155e1d6fb3708d4ee99b52bad5ebb587bfcaedb1) | [TERRITORIAL_IBGE.md](TERRITORIAL_IBGE.md) |
| 05 | [`68ba7ef`](https://github.com/cbeluzo/cbeluzo.github.io/commit/68ba7ef9ae54d678f65ee3d0628f977edc087317) | [TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md) |
| 06 | [`ac9e593`](https://github.com/cbeluzo/cbeluzo.github.io/commit/ac9e593427dfbd22846d67793b8b5acd363de638) | [TERRITORIAL_STORAGE.md](TERRITORIAL_STORAGE.md) |
| 07 | [`e6985cd`](https://github.com/cbeluzo/cbeluzo.github.io/commit/e6985cd6d590091f6866a81e072e915920d101ed) | [TERRITORIAL_FILTER.md](TERRITORIAL_FILTER.md) |
| 08 | [`879b638`](https://github.com/cbeluzo/cbeluzo.github.io/commit/879b63852c393a91c4a76a39eff037266e26ba5a) | [TERRITORIAL_REPORTS.md](TERRITORIAL_REPORTS.md) |
| 09 | [`5f0d8d4`](https://github.com/cbeluzo/cbeluzo.github.io/commit/5f0d8d4bb4ef0f188b03a1231ffa16ed84efd9df) | [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md) |
| 10 | [`83d598e`](https://github.com/cbeluzo/cbeluzo.github.io/commit/83d598ef4680eae9d8c72b2b728072b93e33296b) | [TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md) |
| 11 | [`777d561`](https://github.com/cbeluzo/cbeluzo.github.io/commit/777d56138ca7dce605d00aee52ca10b8e1063ea6) | [TERRITORIAL_MAP.md](TERRITORIAL_MAP.md) |
| 12 | [`d391aea`](https://github.com/cbeluzo/cbeluzo.github.io/commit/d391aeaac7ab5a36106158566a6c32f37e5c0104) | [TERRITORIAL_TRENDS.md](TERRITORIAL_TRENDS.md) |
| 13 | [`12ca6cf`](https://github.com/cbeluzo/cbeluzo.github.io/commit/12ca6cf88151066b9347195e8ee1df6b77f47614) | [TERRITORIAL_STANDARDIZED.md](TERRITORIAL_STANDARDIZED.md) |
| 14 | [`9f005fa`](https://github.com/cbeluzo/cbeluzo.github.io/commit/9f005fae4d9325389a1f39eaa1a60cf81a66f18a) | [Metodologia](TERRITORIAL_METHODOLOGY.md), [reprodução](REPRODUCIBILITY.md), [auditoria](territorial_release_audit.json) |
| 15 | [`6cd77c2`](https://github.com/cbeluzo/cbeluzo.github.io/commit/6cd77c2f470df03ef62a370a5c285294d7deed33) | [TERRITORIAL_ABOUT.md](TERRITORIAL_ABOUT.md) |
| 16 | [`4ed6a18`](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) | [TERRITORIAL_CITATION.md](TERRITORIAL_CITATION.md) |

**Aceite técnico da etapa 14:** 20 testes unitários Python, auditoria dos 528 agregados, revalidação dos limites Poisson e da população-padrão; regressão nacional, integração HTTP/loader, relatórios, tradução, seleção, comparação, mapa, série, padronização e teste Playwright/Chromium real nos três idiomas. Os PDFs foram renderizados com Poppler disponível para as verificações físicas de paginação: 28 páginas de perfil; relatórios de exemplo sem apêndice com 30 páginas e com apêndice de padronização histórica com 31 páginas. A checagem independente SciPy de 268.752 observações foi aprovada. As evidências correspondem aos dados agregados da versão congelada; a extração integral dos arquivos originais não foi repetida nesta etapa.

**Etapa 15 (19/12/2026):** página Sobre e perfil científico, em PT/EN/ES; fontes acadêmicas, gerador determinístico e navegação contextual. Evidência: [TERRITORIAL_ABOUT.md](TERRITORIAL_ABOUT.md). O commit é identificável por `git log --oneline --grep="add localized about"`. O texto de motivação em primeira pessoa permanece sujeito a aceite editorial. Nenhum dado ou indicador foi alterado.

**Etapa 16 (19/12/2026):** página Como citar nos três idiomas, quatro modelos bibliográficos, edição e recorte parametrizado, data de acesso, BibTeX/RIS e registro JSON de reprodução. Evidência: [TERRITORIAL_CITATION.md](TERRITORIAL_CITATION.md). O commit é identificável por `git log --oneline --grep="add localized citation"`. A revisão autoral e bibliográfica permanece recomendada; a integração e o deploy originais foram concluídos em 19/12/2026.

**Checklist da linha de base publicada (19/12/2026):**

- [x] Verificar todos os dados agregados e a integridade dos 16 arquivos nacionais.
- [x] Documentar fontes fixadas, denominadores, estimadores, IC e sensibilidade sem imputação silenciosa.
- [x] Reexecutar testes de regressão e navegação real nos três idiomas, com PDF físico.
- [x] Consolidar instruções de reprodução, auditoria e limitações.
- [x] Etapa 15 — implementação e teste da página Sobre o Observatório e perfil científico.
- [ ] Revisão factual e editorial da etapa 15 pelo responsável (especialmente biografia e motivação em primeira pessoa).
- [x] Etapa 16 — implementação e teste da página Como citar, com modelos fundamentados e metadados verificáveis.
- [ ] Revisão bibliográfica dos modelos pelo responsável e adaptação às normas específicas de publicação.
- [ ] Revisão científica e editorial humana pelo responsável; em especial nomenclatura CID secundária ES e proveniência dos espelhos PT.
- [x] Aprovação expressa para integração em `master`, preservando commits.
- [x] Após integração, GitHub Pages e Validate Portal concluídos com sucesso; verificados no endereço público os três idiomas, seleção de UF, módulos e navegação editorial. Controles de exportação/PDF presentes; downloads e PDF físico testados localmente. Evidências: seção 8 (T19) da especificação.

Não se confunde aceite técnico com aprovação científica, implantação pública ou atribuição de licença. Em caso de revisão, preservar a edição v1 e gerar uma nova edição/versionamento quando houver novos insumos ou alterações de metodologia.

## Evolução de jornada — RD-01.04 (19/12/2026)

A [OM-CR-001](JORNADA_OM_CR_001.md) foi homologada após apresentação de prévia privada e verificação manual em navegador. Commits: [3c0776a](https://github.com/cbeluzo/cbeluzo.github.io/commit/3c0776a33627e6cb77d5f80e7b1846f94f81868b) (entrada) e [534ae21](https://github.com/cbeluzo/cbeluzo.github.io/commit/534ae2183ee3d513131acc3626e1b4f9253367a6) (navegação/cores). O responsável autorizou a integração preservando ambos. A especificação 1.1 registra 90 IDs; não há mudança de base científica. A suíte automatizada de navegador e PDF físico desta revisão ficou pendente por ausência de Chromium local; não confundir com a verificação manual realizada nem com os testes históricos. Próxima entrega RD-02.01 aguarda revisão de escopo.

## Homologação RD-02.01 — 19/12/2026

OM-CR-002: [c0102dd](https://github.com/cbeluzo/cbeluzo.github.io/commit/c0102ddbb34265af68ed8f061b153c455c137069), branch `feature/mortalidade-guia`, contém a implementação funcional do guia voluntário e contextual. O responsável homologou a prévia e autorizou integração fast-forward; OM-ET-001 v1.2 registra RF-060/061, total 92 IDs. As regressões foram repetidas com sucesso, sem alteração de dados ou metodologia. Evidências e limitação do teste automatizado de navegador em [GUIA_OM_CR_002.md](GUIA_OM_CR_002.md). A confirmação da implantação será registrada separadamente. RD-02.02 permanece em proposta e depende de aprovação de escopo.

**Confirmação de publicação, 19/12/2026:** [906d47a](https://github.com/cbeluzo/cbeluzo.github.io/commit/906d47a2da97fc074eaa9142c99890dbffbaa0d4); [GitHub Pages 50553333209](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553333209) e [Validate Portal 50553334363](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553334363) e [50553330553](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553330553), sucesso. Acesso público confirmado, exemplo neonatal SP 2024 e retorno contextual observados. Revisão ROADMAP 0.9 registra RD-02.01 publicada; RD-02.02 ainda não autorizada.

## Candidata RD-02.02 — 19/12/2026

OM-CR-003: branch `feature/mortalidade-exploracao`, a partir de `27c64cec67cd4b6f550e41599772914702fd33ce`. Assistente voluntário, sem motor analítico próprio; critérios, IDs reservados OM-RF-062–064 e evidências em [EXPLORACAO_OM_CR_003.md](EXPLORACAO_OM_CR_003.md). Teste contratado: `python build_guided_exploration.py --verify` e `node test_guided_exploration.cjs`, além das regressões da jornada, base nacional, território e auditoria. Suite browser preparada, executável ausente; verificação manual desktop realizada. Homologação e integração ainda pendentes; sem modificação da linha de base, de métodos ou dados. RD-02.03 não autorizada.

## Homologação RD-02.02 — 19/12/2026

OM-CR-003: [4890d62](https://github.com/cbeluzo/cbeluzo.github.io/commit/4890d6257fb56bd8f743cd18c23b97a58fdd5f37). O responsável homologou a prévia e autorizou integração fast-forward. OM-ET-001 v1.3 incorpora OM-RF-062–064, totalizando 95 IDs. Regressões repetidas com sucesso: 59.664 combinações e auditoria da base intacta; testes automatizados de resolução de navegador pendentes conforme CR. O registro de implantação será completado após confirmação. RD-02.03 em proposta, sem autorização de implementação.

**Confirmação de publicação RD-02.02, 19/12/2026:** [55d6856](https://github.com/cbeluzo/cbeluzo.github.io/commit/55d6856d3698274831623eacd78ad3f3017ea7bc); [GitHub Pages 50555591076](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555591076) e [Validate Portal 50555592452](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555592452) e [50555589214](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555589214), sucesso. Assistente e relatório neonatal SP 2024 conferidos no site público; contexto preservado. Roadmap 0.12 registra a publicação, RD-02.03 ainda em proposta.

## Candidata RD-02.03 — 19/12/2026

OM-CR-004, branch `feature/mortalidade-glossario`, a partir de `83fb2436f61be92136bf14466c6bb0f258b25e61`. Ver [GLOSSARIO_OM_CR_004.md](GLOSSARIO_OM_CR_004.md). Gerar `python mortalidade/build_glossary.py`, `python mortalidade/build_getting_started.py` e `python mortalidade/build_locales.py`. Verificar `python mortalidade/build_glossary.py --verify` e `node mortalidade/test_glossary.cjs`. A especificação publicada permanece OM-ET-001 v1.3; RF-065–067 reservados. Aguardando homologação. RD-02.04 não iniciada.

## Homologação RD-02.03 — 19/12/2026

OM-CR-004: [8e0d965](https://github.com/cbeluzo/cbeluzo.github.io/commit/8e0d965ec9d99bf2a77340a8a98d51e3dbf73fd0). O responsável homologou a prévia e autorizou integração fast-forward. OM-ET-001 v1.4 incorpora OM-RF-065–067, totalizando 98 IDs (67 RF, 20 RN, 11 RNF). Regressões de glossário, guia, exploração, jornada, nacional e territorial e auditoria repetidas com sucesso, sem ajuste de dados ou metodologia. Teste Playwright de desktop/celular permanece pendente por falta do executável Chromium local, conforme CR; verificação desktop manual já realizada na prévia. A confirmação de implantação será registrada separadamente. RD-02.04 em proposta, sem autorização de implementação.

**Confirmação de publicação RD-02.03, 19/12/2026:** [5931acf](https://github.com/cbeluzo/cbeluzo.github.io/commit/5931acf24ff4899247ada8544113e539563d8867); [GitHub Pages 50563198161](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563198161) e [Validate Portal 50563199409](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563199409) e [50563197787](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563197787), sucesso. A navegação no endereço público confirmou a busca sem acento (10 de 23 termos), troca PT→EN→ES mantendo recorte e âncora, retorno ao relatório neonatal de SP 2024 (7,52 por mil NV) e reabertura de definição de taxa por link contextual, com retorno ao mesmo perfil. Roadmap 0.15 registra a publicação. OM-ET-001 v1.4 permanece com 98 IDs, e RD-02.04 aguarda revisão do protocolo.

## RD-03.01 — Contexto e filtros integrados (homologação)

[OM-CR-005](FILTROS_OM_CR_005.md), branch `feature/mortalidade-filtros-integrados`, base `83216690e83f81ac103e60828f2500753611be26`. `integrated_context.js/css` reorganizam os mesmos seletores, com âncoras de restauração e atualização derivada do estado existente; nenhum novo motor de consulta. Gerar idiomas com `python mortalidade/build_locales.py`; executar `node mortalidade/test_integrated_context.cjs`. O roteiro Playwright `test_integrated_context_browser.cjs` está preparado para desktop/celular; sua execução completa não foi realizada. Ver evidências e limitações na CR. RF-068–070 reservados, especificação publicada v1.4 (98 IDs) inalterada; integrar somente após aprovação expressa. RD-02.04 permanece adiada.

## Homologação RD-03.01 — 20/12/2026

OM-CR-005: [7cb9f50](https://github.com/cbeluzo/cbeluzo.github.io/commit/7cb9f509eb065082fea1050bc267d824d49d84c2). Responsável aprovou integração fast-forward; OM-ET-001 v1.5 consolida OM-RF-068–070 (101 IDs: 70 RF, 20 RN, 11 RNF). Regressões de glossário, guia, exploração, jornada, nacional e territorial, testes do componente e auditoria repetidos com sucesso; nenhuma alteração de dados ou estimadores. Tentativa de `test_integrated_context_browser.cjs` bloqueada na inicialização do Chromium: /usr/lib/chromium/chromium não encontrado. Verificação desktop de prévia anterior aprovada; inspeção visual móvel e impressão pendentes. Implantação será registrada após verificação. RD-03.02 aguarda revisão específica e RD-02.04 continua adiada.

**Confirmação de publicação RD-03.01, 20/12/2026:** [59e3557](https://github.com/cbeluzo/cbeluzo.github.io/commit/59e355717beaa9a4bb8bd70202557488015c863a); [GitHub Pages 50602920725](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602920725) e [Validate Portal 50602921883](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602921883) e [50602918813](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602918813), concluídos com sucesso em 20/12/2026. Navegador público confirmou SP 2024 neonatal (7,52 por mil nascidos vivos, dados verificados), abertura pelo teclado, seleção de 2023, atualização de URL e troca PT→EN→ES preservando recorte. Especificação 1.5, roadmap 0.19. Avaliação móvel/impresso não concluída. RD-03.02 aguarda aprovação de escopo.


## Candidata RD-01.06 — 20/12/2026

[OM-CR-006](SOBRE_OM_CR_006.md), branch `feature/mortalidade-sobre-publicacoes`, base `2b649c5236ec010368a5429a3c25f92fa26282f8`. Responsável confirmou a lista de publicações e autorizou a implementação. `build_about.py` atualizado; gerar e verificar com `python mortalidade/build_about.py` e `python mortalidade/build_about.py --verify`. Testes: `cd mortalidade && python -m unittest -v test_about_static`, `node --check test_about.cjs` e asserções do contrato de navegação em Node aprovados. Playwright bloqueado pela ausência do binário Chromium; inspeção visual e retorno completo de relatórios não executados nesta candidata. Sem impacto científico, no código analítico, nos dados ou nos 101 IDs normativos. Aguardar homologação/integração; RD-01.05 e RD-04.05 continuam propostas, RD-03.02 não iniciada e V3 registrada.

## Homologação e publicação RD-01.06 — 20/12/2026

[OM-CR-006](SOBRE_OM_CR_006.md): [35df11a](https://github.com/cbeluzo/cbeluzo.github.io/commit/35df11a18cfdd5e2141bb23bbbdd7f19f6f407e0), integração fast-forward autorizada pelo responsável. Validate Portal 50617909207 e 50618093123 aprovados. Inspeção pública confirmou 11 produções e troca PT/EN/ES. Roadmap 0.22; OM-ET-001 v1.5, 101 IDs inalterados. RD-01.05 autorizada para implementação isolada; RD-04.05 e RD-03.02 não iniciadas, V3 apenas registrada.

## Candidata RD-01.05 — 20/12/2026

[OM-CR-007](MENU_OM_CR_007.md), branch `feature/mortalidade-menu-global`, base `5e9fc51fcf2c76b81c89563c4ae83d24becae6a0`. Cabeçalho único gerado por `global_navigation.py` e `global_navigation.css`, destinos e idiomas homogêneos em 21 páginas, navegação contextual mantida. `project_navigation.js` transporta os parâmetros permitidos e distingue âncoras metodológicas histórica/territorial. Testes estáticos, contrato de contexto e regressões selecionadas aprovados; roteiro Playwright não executável no ambiente (Chromium ausente). Nenhuma alteração analítica ou de dados; RF-071 reservado sem incorporá-lo à especificação v1.5. Não integrar sem homologação. RD-04.05 continua em proposta.

**Correção editorial pós-publicação — 20/12/2026:** retirada da entrada PAA 2023 por solicitação do responsável, preservado o trabalho correspondente ALAP 2022 e demais produções (10 entradas em cada idioma). Corrigida a referência ALAP 2022 para o programa oficial, página 38 do PDF, com link separado para o texto completo em anais. O portal externo pode exigir verificação de segurança; o programa foi aberto e o trabalho confirmado. Gerador, três páginas e testes editoriais atualizados; sem alteração de dados, estimadores ou requisitos.


**Complementação curricular — 20/12/2026:** incluídos o vínculo de pesquisador colaborador IFCH/Unicamp e o plano trienal de pesquisa, o Observatório de Nascidos Vivos com três frentes descritivas (engenharia de dados, consulta em linguagem natural, indicadores e modelagem preditiva), SaMI e Malária (Co-PI), entrevista IFCH de 18/04/2024, artigo IJPS (v. 5, n. 2, 2019, DOI 10.18063/ijps.v5i2.1130) e trabalho CoBICET 2026. O total passa a 12 produções bibliográficas e quatro registros de projetos/plataformas em PT/EN/ES. A entrada PAA 2023 continua removida. Os títulos formais dos demais trabalhos IFSP aguardam confirmação; não são inferidos das frentes de desenvolvimento. O endereço informado para Malária não teve funcionamento confirmado; há links institucionais alternativos. Sem alteração de dados, estimadores, requisitos ou escopo das funcionalidades.


## Homologação RD-01.05 — 20/12/2026

[OM-CR-007](MENU_OM_CR_007.md), candidata [0ca8ce7](https://github.com/cbeluzo/cbeluzo.github.io/commit/0ca8ce7e36dafdf8c94cd03b7c00f372625e2589); [Validate Portal 50634841550](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50634841550) concluída com sucesso. Responsável autorizou integração fast-forward. Regressões estáticas, seis geradores e testes Node repetidos com sucesso; navegador local continua indisponível (executável Chromium ausente). A especificação OM-ET-001 v1.6 incorpora RF-071 (102 IDs permanentes: 71 RF, 20 RN, 11 RNF); nenhuma mudança de dados, metodologia ou estimadores. Publicação a confirmar. RD-04.05 (60+) segue para diagnóstico técnico, sem publicação até nova validação e homologação; RD-03.02 não iniciada; RD-03.05 e RD-06.05 continuam backlog.


## Publicação RD-01.05 e início RD-04.05 — 20/12/2026

Integração [b72f7fa](https://github.com/cbeluzo/cbeluzo.github.io/commit/b72f7faafd085d02533aebff28ccc869f64c8b42); [Pages 50635599966](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635599966) e [Validate Portal 50635601171](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635601171) e [50635598849](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635598849), concluídos com sucesso. Navegador público desktop: Sobre → Relatório → Início, mesmos sete destinos e marca, página corrente marcada, filtros SP/2024/neonatal mantidos; relatório carregou 3.543 óbitos neonatais, taxa 7,52 por mil nascidos vivos, base territorial v1. Links de idioma preservaram o recorte; teste visual móvel, teclado real, sem JS em navegador e impressão ainda pendentes. Diagnóstico técnico e primeiro protótipo científico da agregação 60+ registrados em [OM-CR-008](PERFIL_60PLUS_OM_CR_008.md). Nenhuma alteração na base v1 ou na edição nacional 2.5; nenhum novo requisito homologado. Próximo passo: auditoria dos 528 recortes, arquitetura de suplemento versionado e integração funcional isolada. RD-03.05/Dados e RD-06.05/V3 permanecem em backlog, RD-03.02 aguarda.


## Auditoria do protótipo RD-04.05 — 20/12/2026

[Audit Mortality 60+ candidate 50636590277](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50636590277) e [Validate Portal 50636590291](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50636590291), concluídos com sucesso no commit [b8f0109](https://github.com/cbeluzo/cbeluzo.github.io/commit/b8f01095e70be96b3c4f82c9d1b8abbd2d8a7dfa). Seis testes unitários, 528 perfis (33 territórios × 16 anos) verificados contra o manifesto v1 e 96 reconciliações geográficas (Brasil e cinco regiões a partir das UFs). Medição dos 528 envelopes experimentais gzip+base64, sem gravar arquivos: 2.992.392 bytes (2,99 MB, +7,93% frente aos 37.719.848 bytes dos envelopes v1), excluídos manifesto novo, lookup complementar e código de interface; 924 valores distintos de contagem adicionais exigem IC Garwood para causas não ranqueadas (4.717 atuais; união 5.641). Branch candidata [feature/mortalidade-60plus](https://github.com/cbeluzo/cbeluzo.github.io/tree/feature/mortalidade-60plus/mortalidade); nenhuma atuação na interface ou base publicada. Resultados e métodos descritos em [OM-CR-008](PERFIL_60PLUS_OM_CR_008.md). Próximo portão: revisão e autorização da implementação do suplemento versionado e sua conexão aos módulos do portal; homologação e publicação posterior. Não se alteram 102 IDs normativos. RD-03.05, RD-06.05 e RD-03.02 não iniciadas.



## Integração candidata RD-04.05

Suplemento imutável, [commit a27d2ed](https://github.com/cbeluzo/cbeluzo.github.io/commit/a27d2ed7c8649e3827fc8def86d43b00ebd1fd6c). Ver [OM-CR-008](PERFIL_60PLUS_OM_CR_008.md) e `REPRODUCIBILITY.md`. Integração de relatório, comparação/mapa, série, navegação, exportações e citação em teste; publicação depende da homologação.

## Validação integral RD-04.05 — 20/12/2026

[Audit Mortality 60+ candidate 50646255842](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50646255842) e [Validate Portal 50646255846](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50646255846), concluídos com sucesso no commit [0f09d06](https://github.com/cbeluzo/cbeluzo.github.io/commit/0f09d069c698014949d371c715dc9d4c07925b40). Suplemento imutável com 528 envelopes, 924 limites Garwood complementares, 96 reconciliações e 308.302 estimativas causa/zero; testes científicos, regressões e verificação em Chromium (PT/EN/ES, mobile/desktop, CSV/PDF, mapa, série, padronização, citação e legado) aprovados. Navegação por teclado e sem JavaScript, citação com 1.584 referências territoriais e 416 seleções nacionais e exportações também aprovadas. Dois ajustes exclusivos dos testes corrigiram interação com seletor recolhido e espera de navegação por teclado; não alteraram os estimadores. [OM-CR-008](PERFIL_60PLUS_OM_CR_008.md), candidato validado; aguardar homologação e autorização explícita antes de integrar a master e publicar. Dados históricos preservados, OM-ET-001 v1.6 (102 IDs) inalterada. RD-03.02 é o próximo escopo; RD-03.05 e RD-06.05 seguem no backlog.

## Homologação RD-04.05 — 20/12/2026

Em 20/12/2026, o responsável homologou OM-CR-008 e autorizou expressamente a integração à master e publicação. Candidato [7b25e18](https://github.com/cbeluzo/cbeluzo.github.io/commit/7b25e180369dc940bdebea3a2421d0fbb8887bae); [Audit Mortality 60+ candidate 50646555958](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50646555958) e [Validate Portal 50646555975](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50646555975) concluídos com sucesso. A implantação e a conferência no endereço público serão registradas separadamente. OM-ET-001 v1.7 mantém os 102 IDs anteriores com contratos estendidos. RD-03.02 em proposta para revisão de escopo.

## Publicação RD-04.05 — 20/12/2026

Publicação inicial [GitHub Pages 50646981666](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50646981666) bem-sucedida; na inspeção pública, HTML atualizado carregava scripts em cache da edição anterior. Correção [9d73418](https://github.com/cbeluzo/cbeluzo.github.io/commit/9d73418cd10a4e4f6fdabbacae837597f1308351) introduziu versão fixa `?v=20261220-60plus-r1` nos scripts do relatório e páginas relacionadas, mantendo dados e cálculo intactos. [Audit Mortality 60+ candidate 50647374354](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50647374354), [Validate Portal 50647374366](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50647374366) e [50647605985](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50647605985) e [GitHub Pages 50647604535](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50647604535) concluídos com sucesso. Em navegador público desktop, [SP 2024, 60+ (URL com revisão explícita)](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&v=20261220-60plus-r1) exibiu 261.810 óbitos, 33,06 por mil e aviso de sobreposição; [Brasil 2025, 60+](https://cbeluzo.github.io/mortalidade/index.html?ano=2025&uf=0&grupo=60%2B) exibiu 1.107.721 óbitos, versão territorial-v1+60plus-r1, perfil selecionado e status preliminar. A URL SP sem a revisão permaneceu desatualizada na sessão que havia acessado a edição anterior; a consulta com revisão funciona, e a nova URL Brasil sem revisão funciona. Caches antigos podem exigir atualização/revalidação. A versão de consulta analítica é preservada pela proveniência do suplemento, não pelo parâmetro de cache.

## RD-03.02 — busca CID-10 (candidata)

Implementação autorizada em 20/12/2026, [OM-CR-009](BUSCA_CID_OM_CR_009.md). Novo filtro local dos seletores de comparação/mapa, série e padronização. Reserva RF-072, sem mudança da linha de base OM-ET-001 v1.7. Teste local 3.102 verificações e regressões em amostra aprovados; CI integral e homologação pendentes.

## Validação integral RD-03.02 — 20/12/2026

[Validate Mortality CID search candidate 50654452451](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654452451) e [Validate Portal 50654452436](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654452436), concluídos com sucesso no commit funcional [1b6ffe2](https://github.com/cbeluzo/cbeluzo.github.io/commit/1b6ffe2c5ffe07fe8640506ef2dc35901c888183). 3.102 verificações de catálogo/código/descrição/capítulo; auditoria de 528 recortes e 308.302 estimativas Garwood; testes em Chromium (PT/EN/ES; 320/390/1280 px), filtros sem solicitação de dados, seleção preservada, CSV e resultados iguais na recarga canônica, mapa, série, padronização, impressão e legado. Regressores de navegação, citação, exportações e 60+ aprovados; diff sem mudanças em dados. [OM-CR-009](BUSCA_CID_OM_CR_009.md) em homologação; nenhuma publicação ou mudança da linha de base v1.7 de 102 IDs; RF-072 reservado. Aguardar autorização explícita. RD-03.05/Dados e RD-06.05/Flask V3 seguem no backlog.

## Homologação RD-03.02 — 20/12/2026

O responsável homologou OM-CR-009 e autorizou integração e publicação. [candidato 18b6f7d](https://github.com/cbeluzo/cbeluzo.github.io/commit/18b6f7df4905c0a13e2cd0e8339c576b6a38cbc8), [Validate Mortality CID search candidate 50654812193](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654812193) e [Validate Portal 50654812236](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654812236) aprovados. Especificação OM-ET-001 v1.8 incorpora RF-072 (103 IDs permanentes), sem alterações científicas. Implantação a confirmar; RD-03.03 próxima proposta, sem implementação; RD-03.05 e RD-06.05 continuam em backlog.

## Publicação RD-03.02 — 20/12/2026

[integração 7910598](https://github.com/cbeluzo/cbeluzo.github.io/commit/7910598cb8913076c704a48f8a47ed49a51e4f8e), [GitHub Pages 50655208401](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655208401), [Validate Mortality CID search candidate 50655194336](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655194336) e [Validate Portal 50655209530](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655209530) e [50655194375](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655194375), concluídos com sucesso. Na inspeção em navegador desktop, a primeira consulta ainda trouxe scripts com revisão 60plus-r1 (possível cache ou propagação da implantação). Nova consulta confirmou `20261220-cid-search-r1`, três controles de busca, digitação sem acento `miocardio` com apenas I21 e Total no seletor, causa inicialmente preservada, seleção I21 e manutenção do recorte SP 2024 60+. [URL canônica sem revisão de cache](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&grupo=60%2B&uf=35&cmp=1&cmp_cid=I21) reproduziu o resultado da comparação: 19.225 óbitos, 7.919.357 habitantes, 7,3431% dos óbitos e taxa 2,4276 por mil habitantes, suplemento territorial-v1+60plus-r1. Os demais recortes, idiomas e tamanhos de tela foram cobertos pela suíte automatizada; não se afirma inspeção pública manual exaustiva. OM-ET-001 v1.8 permanece vigente (103 IDs). Próxima entrega RD-03.03, escopo a aprovar antes de implementação.

## RD-01.07 — navegação lateral (candidata)

Autorizada pelo responsável em 20/12/2026. [OM-CR-010](MENU_LATERAL_OM_CR_010.md), 21 páginas PT/EN/ES, menu recolhível com 12 destinos e três destaques configurados centralmente. Testes estáticos e contrato aprovados; auditoria e testes em Chromium na CI pendentes. Sem mudança de dados, estimadores ou linha de base 1.8 (103 IDs). Aguarda homologação; RD-03.03 adiada até a conclusão da rodada.

## Validação integral RD-01.07 — 20/12/2026

[candidato b52281f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b52281f45bb9fd1614db3e57f2b82db459b14f70), [Validate Mortality sidebar candidate 50668732048](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668732048) e [Validate Portal 50668731987](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668731987), concluídos com sucesso. 528 recortes e 308.302 estimativas Garwood, 3.102 verificações de catálogo CID, 61.776 combinações de exploração guiada, regressões científicas e testes Chromium em 21 páginas, 320/390/1280 px, três idiomas, navegação lateral/destaques, teclado, sem JS, PDF/CSV, links diretos, citação, Sobre e legado aprovados. Artefato visual 17382738232, capturas inspecionadas. Dois ajustes em testes preexistentes (exploração na home e seletor Lattes) e melhoria da altura móvel; nenhuma alteração de dados/estimadores. [OM-CR-010](MENU_LATERAL_OM_CR_010.md) em homologação, RF-073 reservado; aguardar integração e publicação autorizadas.

## Homologação RD-01.07 — 20/12/2026

O responsável homologou OM-CR-010 e autorizou a integração e publicação. [candidato b52281f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b52281f45bb9fd1614db3e57f2b82db459b14f70), [Validate Mortality sidebar candidate 50668732048](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668732048) e [Validate Portal 50668731987](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668731987) aprovados. OM-ET-001 v1.9 revisa RF-071 e incorpora RF-073 (104 IDs permanentes), sem alteração de dados ou critérios científicos. Implantação a confirmar; RD-03.03 próxima proposta, RD-03.05/Dados e RD-06.05/V3 em backlog.

## Publicação RD-01.07 — 20/12/2026

[integração b3a10e0](https://github.com/cbeluzo/cbeluzo.github.io/commit/b3a10e044d70ac4702d24867cd3d03ffaff42517), [GitHub Pages 50669308758](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669308758), [Validate Mortality sidebar candidate 50669293772](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669293772), [Validate Portal 50669309721](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669309721) e [50669293752](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669293752) — concluídos com sucesso.

Em navegador público desktop (1363 px), a página Início apresentou a revisão de CSS `20261220-sidebar-r1`, os 12 destinos e os três destaques. Painel inicialmente aberto com reserva de 248 px; recolhimento recuperou toda a largura, sem ocultar os destaques; reabertura e clique no atalho Mapa por UF reproduziram [São Paulo, 2024, grupo 60+](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_map=1#mapHost), com 27 UFs renderizadas e edição territorial-v1+60plus-r1. Demais idiomas, larguras e cenários cobertos pela CI; inspeção pública manual não exaustiva. Nenhuma mudança de dados ou estimadores.

OM-ET-001 v1.9 e roadmap 0.39; RD-03.03 próxima proposta, sem implantação; RD-03.05/Dados e RD-06.05/Flask V3 em backlog.

## RD-03.03 — compartilhamento de consultas (candidata)

Autorizada pelo responsável em 20/12/2026. [OM-CR-011](COMPARTILHAMENTO_OM_CR_011.md): ação nos seis pontos de consulta, link canônico com edição e hashes, alerta de incompatibilidade, preservação de parâmetros e âncoras, seleção histórica efetiva, copiar/fallback e citação. 7.584 verificações de compartilhamento e regressões locais aprovadas; auditoria integral e Chromium na CI pendentes. RF-074 reservado, OM-ET-001 v1.9 (104 IDs) vigente, sem publicação. Dados e estimadores intactos.

## Validação integral RD-03.03 — 20/12/2026

[candidato 60da22a](https://github.com/cbeluzo/cbeluzo.github.io/commit/60da22a424c54b28422b9300246e9f22209d45ee), [Validate Mortality share candidate 50671273827](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827) e [Validate Portal 50671273838](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273838), ambos concluídos com sucesso. Auditoria de 528 recortes, 96 reconciliações, 308.302 estimativas Garwood, 3.102 verificações CID-10, 61.776 combinações de exploração e regressões dos módulos, navegação, citação e Sobre aprovadas. 7.584 verificações de links (6.336 territoriais e 1.248 nacionais), PT/EN/ES; Chromium em 320/390/1280 px, cópia efetiva/fallback, grupo 60+ e legado, âncoras, recarga e resultados idênticos da comparação/mapa/série/padronização, edição e hashes, aviso de divergência, teclado e impressão. Capturas finais inspecionadas ([artefato 17384551575](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827#artifacts)). Comparação dos arquivos de dados com a linha de base c2374f8 aprovada após obtenção do commit-base na CI; diff do repositório confirma ausência de mudanças em dados e estimadores.

As duas primeiras rodadas identificaram checkout superficial na etapa Git e condição de corrida no teste preexistente Sobre. Corrigidos checkout do commit-base e espera explícita pela restauração de ano/perfil; asserções preservadas. Inspeção visual levou à seção recolhível de proveniência, sem alterações científicas. [OM-CR-011](COMPARTILHAMENTO_OM_CR_011.md) validada, aguarda homologação. RF-074 permanece reservado; OM-ET-001 v1.9 vigente, nenhum deployment.

## Homologação RD-03.03 — 20/12/2026

[candidato 60da22a](https://github.com/cbeluzo/cbeluzo.github.io/commit/60da22a424c54b28422b9300246e9f22209d45ee), [Validate Mortality share candidate 50671273827](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827) e [Validate Portal 50671273838](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273838), concluídos com sucesso. Homologação pelo responsável em 20/12/2026, com autorização expressa de integração e publicação. OM-ET-001 v1.10 incorpora RF-074 (105 IDs permanentes); sem mudança científica. RD-03.04 próxima proposta, implantação pública da RD-03.03 a confirmar. RD-03.05/Dados e RD-06.05/V3 mantidas no backlog.

## Publicação RD-03.03 — 20/12/2026

[integração e05825c](https://github.com/cbeluzo/cbeluzo.github.io/commit/e05825c0bdab030efb267d4d5ed0a93d0134b514), [GitHub Pages 50671751006](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671751006), [Validate Mortality share candidate 50671750000](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671750000), [Validate Portal 50671752207](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671752207) e [50671750066](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671750066) — concluídos com sucesso.

Em navegador público desktop, confirmou-se a revisão `20261220-share-r1`, acionamento de Compartilhar consulta no mapa, diálogo e seção recolhível, versão e cinco valores do catálogo (edição e quatro hashes), links de citação e arquivo, geração de [URL de SP 2024 60+, I21, mapa de contagens](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21&cmp_map=1&cmp_metric=count&share_edition=territorial-v1%2B60plus-r1&share_manifest=828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213&share_payload=4bbbc624abf37ccf5b2746ec1fb7a789d45903a2d264ad8b64691a305d5176a4#mapHost). Na reabertura sem parâmetro de revisão de cache, a mensagem confirmou a correspondência dos metadados; filtros, fragmento e ação de compartilhar preservados, mapa com 27 UFs e texto idêntico, 19.225 óbitos, denominador 7.919.357, taxa 2,4276 por mil habitantes em SP, valores idênticos nos dois acessos. Comparação reaberta com 29 linhas sem aviso de não verificação; na primeira carga houve linha(s) não verificada(s), portanto não se afirma igualdade literal da tabela inteira em produção. O botão exibiu “Link copiado.”; leitura pela interface remota de área de transferência não confirmou a igualdade, embora a cópia efetiva e fallback tenham sido validados em Chromium na CI (T48). Demais idiomas, larguras, módulos e cenário de incompatibilidade cobertos pela CI, sem inspeção pública manual exaustiva.

OM-ET-001 v1.10 vigente, roadmap 0.43. Nenhuma mudança de dados ou estimadores; RD-03.04 próxima proposta, RD-03.05/Dados e RD-06.05/V3 em backlog.


## RD-03.04 — relatórios personalizados (candidata validada)

RD-03.04 validada: [candidato 44e1dbf](https://github.com/cbeluzo/cbeluzo.github.io/commit/44e1dbf9e2e3c418cee23cde34566171c9da4b23), [Validate Mortality custom report candidate 50677838597](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597) e [Validate Portal 50677838483](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838483), ambos concluídos com sucesso. T51–T53 propostos: 16.384 combinações, auditoria de 528 recortes e 308.302 estimativas Garwood, Chromium PT/EN/ES em 320/390/1280 px, inclusão/omissão seletiva de perfis e módulos, fonte e proveniência, dados indisponíveis, CSV/PDF completos e legado preservados. Inspeção dos [dois PDFs A4 e capturas](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597#artifacts), 5 páginas para os perfis neonatal/60+ e 6 para os quatro módulos, tabela de comparação e padronização em páginas próprias. Dados e estimadores intactos. RF-075 reservado, OM-ET-001 v1.10 (105 IDs) vigente; aguarda homologação expressa e autorização de integração/publicação. RD-03.05/Dados e RD-06.05/V3 mantidas em backlog.

[OM-CR-012](RELATORIOS_PERSONALIZADOS_OM_CR_012.md): a personalização reutiliza renderizadores e resultados verificados, com referências e métodos obrigatórios; mapa exige tabela de referência e gráfico da série exige tabela. A exportação utiliza o diálogo nativo do navegador; a base nacional arquivada 2.5 preserva suas formas anteriores. A inspeção de PDFs é amostral; Chromium e testes automatizados aprovados, sem publicação ou verificação no endereço público.


## Homologação RD-03.04 — 20/12/2026

OM-CR-012 homologada pelo responsável em 20/12/2026; integração e publicação expressamente autorizadas. [candidato 44e1dbf](https://github.com/cbeluzo/cbeluzo.github.io/commit/44e1dbf9e2e3c418cee23cde34566171c9da4b23); [Validate Mortality custom report candidate 50677838597](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597) e [Validate Portal 50677838483](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838483), concluídos com sucesso. OM-ET-001 v1.11 incorpora RF-075 (106 IDs); roadmap 0.46. Implantação pública a confirmar. RD-03.05 e RD-06.05 permanecem em backlog; próxima proposta após publicação: RD-04.01 estudo de viabilidade, sem iniciar implementação.

## Publicação RD-03.04 — 20/12/2026

[integração 675f2ec](https://github.com/cbeluzo/cbeluzo.github.io/commit/675f2ec6aed995a26a897e5b650259c95ca3e3df); [GitHub Pages 50678606909](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678606909); [Validate Mortality custom report candidate 50678605133](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678605133) e [Validate Portal 50678608393](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678608393), concluídos com sucesso.

Na [consulta pública SP, 2024, 60+, I21, comparação e mapa](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21&cmp_map=1&cmp_metric=count), com scripts custom-report-r1, a configuração permitiu selecionar os perfis neonatal e 60+, tabelas de causas, comparação e mapa. A prévia exibiu 3.543 óbitos neonatais, 261.810 óbitos de 60+, denominador de 7.919.357 habitantes de 60+, 19.225 óbitos por I21 no recorte, 27 formas de UF, 29 linhas comparativas, metodologia, fontes e SHA-256. Retorno restaurou a consulta original, sem alterar URL ou resultados. Série e padronização não estavam carregadas e foram corretamente desabilitadas nessa consulta; demais idiomas, larguras, módulos e geração de PDFs A4 em Chromium foram verificados na CI, não repetidos exaustivamente em produção. A impressão utiliza o navegador e a paginação pode variar.

OM-ET-001 v1.11, roadmap 0.47. Somente documentação de encerramento; dados, estimadores e código funcional não alterados. RD-03.05/Dados e RD-06.05/Flask V3 mantidas no backlog. Próxima proposta: RD-04.01, estudo de viabilidade de estratificação por sexo, sujeito à aprovação de escopo antes de implementar.

## RD-04.01 — estudo de viabilidade — 20/12/2026

RD-04.01: estudo de viabilidade concluído e documentado em [RD-04.01](ESTUDO_SEXO_RD_04_01.md), com [script](estudos/rd0401_feasibility.py) e [evidência JSON](estudos/rd0401_feasibility.json). Verificação de 48 envelopes v1 e 528 suplementos 60+, 522+288 reconciliações geográficas por sexo; Brasil 2010–2025: 21.940.562 óbitos, 9.428 ignorados (0,043%); SIM precisa cruzar sexo × CID; SINASC precisa recontar nascidos vivos por sexo; extrator IBGE já contempla ambos, masculino e feminino. Estimativa sintética de compactação: ~19,9 MB apenas de mapas de contagens, não tamanho final. Parecer favorável condicionado a recuperar insumos congelados por SHA-256 e validar cruzamentos reais. Proposta de piloto 2024 e plano de ETL/validação; implementação e publicação não autorizadas/não iniciadas. OM-ET-001 v1.11 (106 IDs) inalterada; RD-03.05 e RD-06.05 mantidas em backlog. Roadmap 0.48.

## RD-04.01 — piloto real 2024 concluído — 20/12/2026

Responsável autorizou o piloto RD-04.01 de 2024. [Piloto real concluído](PILOTO_SEXO_RD_04_01_2024.md), [commit experimental 8869fa3](https://github.com/cbeluzo/cbeluzo.github.io/commit/8869fa31b4818e78b96e465995226b2ff24386a6), [CI 50700482051](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50700482051) e [Validate Portal 50700481908](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50700481908) aprovadas. SIM, SINASC e IBGE idênticos por SHA-256 à edição congelada; 33 territórios, 957 perfis, 265.475 células positivas CID reconciliadas, 1.716 taxas de perfil M/F e 558 reconciliações geográficas por sexo e causa; domínio real 1/2/0 nas duas fontes. [Aquisição](estudos/rd0401_pilot_2024_sources.json) e [auditoria agregada](estudos/rd0401_pilot_2024_audit.json) preservadas. Benchmark 1.249.453 bytes para 33 recortes, extrapolação ilustrativa de ~20 MB, não tamanho final. Próxima proposta: ampliar ETL aos demais anos e validar contrato científico integral antes do filtro e homologação. Sem alterar a plataforma/estimadores/dados vigentes; branch experimental não integrada. OM-ET-001 v1.11 (106 IDs) inalterada; RD-03.05 e RD-06.05 mantidas em backlog. Roadmap 0.49.

## RD-04.01 — ETL 2010–2025, validação parcial — 20/12/2026

RD-04.01: [ETL integral tentado](ETL_SEXO_RD_04_01_2010_2025.md), [execução inicial 50707280804](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50707280804), [diagnóstico 2014 50707827482](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50707827482) e [correção/recombinação 50708056539](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50708056539). 2010–2024 aprovados: 495 recortes, 14.355 perfis, 20.405.974 óbitos, 42.053.253 nascidos vivos, 25.740 taxas de perfil e 5.467.769 verificações Garwood; 19.010.223 bytes de envelopes. SINASC 2014 códigos M/F/I diagnosticados e corrigidos exclusivamente nessa edição. SIM e SINASC 2025 divergiram do SHA-256 congelado; nenhum dado novo de 2025 utilizado e consolidador bloqueou manifesto completo. [Resumo](estudos/rd0401_series_summary.json) e [fontes 2025](estudos/rd0401_series_2025_sources.json) preservados. Próximo passo: recuperar originais de 2025 ou autorizar estudo de revisão versionada. Sem integração/publicação do módulo; OM-ET-001 v1.11 (106 IDs), RD-03.05 e RD-06.05 em backlog. Roadmap 0.50.

## RD-04.01 — revisão 2025 e ETL experimental completo — 20/12/2026

RD-04.01: [revisão controlada 2025](REVISAO_2025_RD_04_01.md) e [workflow 50712316970](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50712316970) aprovadas no [commit experimental c43e7db](https://github.com/cbeluzo/cbeluzo.github.io/commit/c43e7db88fc71a6d284f323cebb28229f87b20d8). SIM +2.809 óbitos, SINASC +1.702 nascidos vivos, IBGE inalterado. Consolidação 2010–2025: 528 recortes, 15.312 perfis, 27.456 taxas específicas de perfil, 21.943.371 óbitos e 44.511.643 nascidos vivos; 495 envelopes históricos byte a byte idênticos; 66 envelopes revisados de base/60+ exclusivos de 2025. [Resumo](estudos/rd0401_revision_2025_summary.json), [fontes](estudos/rd0401_revision_2025_sources.json) e [comparação](estudos/rd0401_revision_2025_comparison.json) preservados. Dez testes unitários, regressão portal e verificações científicas aprovadas; candidato experimental não integrado à interface, edição publicada intacta. Próxima proposta: homologação e integração versionada do filtro e da edição revisada 2025, com portão de publicação. OM-ET-001 v1.11 (106 IDs); RD-03.05/RD-06.05 permanecem no backlog. Roadmap 0.51.

## RD-04.01 — interface experimental de estratificação por sexo — 21/12/2026

O responsável autorizou a construção do candidato da interface, não a publicação. [OM-CR-013](FILTRO_SEXO_OM_CR_013.md), [branch feature/mortalidade-sex-ui](https://github.com/cbeluzo/cbeluzo.github.io/tree/feature/mortalidade-sex-ui/mortalidade), [commit d6ae5a9](https://github.com/cbeluzo/cbeluzo.github.io/commit/d6ae5a9fdfb303033f082686fbbb7a208f2ca4ec); [CI experimental 50785429715](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50785429715) e [Validate Portal 50785429606](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50785429606) concluídas com sucesso. 528 territórios/anos × três seleções × 29 perfis (45.936 perfis), 599 arquivos verificados, denominadores por sexo, rankings, taxas e padronização. Chromium PT/EN/ES verificou filtros, comparação, série, padronização, URLs, CSV, relatório personalizado e rejeição de seleção inválida. Pacote de 49.971.564 bytes no artefato 17430926744, expiração 20/01/2027. Edição publicada, 2025 original e suplemento 60+ preservados; revisão experimental de 2025 ainda preliminar. Citação pública experimental bloqueada até arquivamento e endereço aprovados; prévia/CSV incluem proveniência. [Correção de fechamento c4c8470](https://github.com/cbeluzo/cbeluzo.github.io/commit/c4c847072a3a966ffa14db35d5d13050fc15551e) reforça a rejeição de referência original; teste local aprovado, CI complementar em execução. OM-ET-001 v1.11 (106 IDs) permanece vigente, nenhum requisito novo homologado; roadmap 0.52. Próxima etapa: concluir catálogo de proveniência e citação/compartilhamento experimental, homologar e pedir autorização expressa para integração/publicação. Backlogs Dados e Flask V3 inalterados.


## RD-04.01 — catálogo de proveniência, citações, compartilhamento e PDF — 21/12/2026

[OM-CR-013](FILTRO_SEXO_OM_CR_013.md): [arquivamento 50786340660](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50786340660), [commit imutável de dados 9f4ba2c](https://github.com/cbeluzo/cbeluzo.github.io/commit/9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36), 599 arquivos agregados verificáveis por SHA-256, sem microdados. [CI 50787241688](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50787241688) e [Validate Portal 50787241198](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50787241198) aprovadas. Catálogo e 45.936 combinações de referências/links, três idiomas, referências e exportações BibTeX/RIS/JSON, mapa, série, padronização e rejeição de links adulterados. [Revisão do PDF 4b1c72c](https://github.com/cbeluzo/cbeluzo.github.io/commit/4b1c72c00da127e6edacd4b5de7841bb918a05e8), [PDFs A4](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50787823542#artifacts), oito páginas por idioma e inspeção de 24 páginas, primeira página com perfil em vez de capa isolada, referências em página própria e rótulos analíticos explícitos. [Último candidato 87f772d](https://github.com/cbeluzo/cbeluzo.github.io/commit/87f772d482e85b226f53f71290e5576e3867ce6e) inclui commit e URL do manifesto nas exportações CSV e relatório metodológico. Referência bibliográfica identifica o arquivo experimental; link interativo reproduz o recorte na instalação, sem afirmar URL pública homologada. Roadmap 0.53; OM-ET-001 v1.11 (106 IDs) ainda vigente. Não houve alteração da aplicação pública nem da edição original. Próxima etapa: homologação do responsável, atualização da especificação após aprovação e integração/publicação versionada expressamente autorizada. RD-03.05 e RD-06.05 mantidas no backlog.

[CI final 50788076664](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50788076664) e [Validate Portal 50788076655](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50788076655) aprovadas no commit 87f772d. [Pacote final experimental e PDFs](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50788076664#artifacts): pacote 50.070.015 bytes (artefato 17433095176), PDFs 490.267 bytes (artefato 17431857619), retenção até 20/01/2027; dados arquivados independentemente da retenção. Os três PDFs finais foram baixados e inspecionados visualmente, 8 páginas A4 por idioma, sem extrapolação de texto; hashes, sexo feminino e links ao manifesto imutável confirmados. SHA-256 PDF PT: 0f9fa17385aef0edef7cef5beaa9f2d0ff0be9054fe0ddc294eeebe39b2f251e; EN: b37f2148f47d52e6016172df32b103f4576f483f2a81aa2920f42c0b70d3f05b; ES: 5749baa22ea8645785c87b25e9eb12f5db083032483a2a69c9080aab0631dec0.

## Homologação RD-04.01 — 21/12/2026

OM-CR-013 homologada pelo responsável; integração e publicação autorizadas. OM-ET-001 v1.12 incorpora RF-076. Integração preserva a edição original e incorpora os 599 arquivos agregados do arquivo imutável 9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36, sem microdados; 2025 revisado permanece preliminar. Validação da integração e implantação a registrar.

## Publicação e verificação — 21/12/2026

[22cb0cd](https://github.com/cbeluzo/cbeluzo.github.io/commit/22cb0cd50d8f0aab18485d746aa0b9dacd55216d); [Validate mortality sex edition 50790261042](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50790261042) e [Validate Portal 50790261024](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50790261024) concluídos com sucesso antes da integração; [GitHub Pages 50790624815](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50790624815) e [Validate Portal master 50790626287](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50790626287) e [CI da edição master 50790626332](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50790626332) concluídos com sucesso. Verificação direta da [consulta pública Brasil, feminino, 60+, 2025](https://cbeluzo.github.io/mortalidade/index.html?ano=2025&uf=0&grupo=60%2B&edicao=sexo-r2&sexo=female): edição sexo-r2, 552.334 óbitos, 19.776.691 habitantes, taxa 27,93 por mil e IC95% 27,85–28,00; 2025 preliminar. A transição por sexo e manutenção da edição original foram verificadas em Chromium PT/EN/ES antes da integração.

O primeiro teste de navegador na integração ([50789849400](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50789849400)) falhou por interpretar parênteses do rótulo preliminar como operadores de expressão regular; correção para comparação literal e novo teste da edição original passaram na CI antes da integração. Nenhuma alteração nos dados arquivados. Próxima proposta de prioridade intermediária: RD-04.02, agrupamentos de causas, sujeita à revisão de escopo. RD-03.05 e RD-06.05 mantidas em backlog.
