# Ponto de retomada — Observ-Mortalidade

**Atualizado em 30/12/2026.** Revisão documental OM-RD-001 0.66; especificação OM-ET-001 v1.12 (107 IDs). Registro para retomada em novo chat sem depender do histórico anterior.

## Próxima ação — protocolo de microentregas (30/12/2026)

**Não retomar B2/C como uma tarefa única.** As três CIs do commit [cc27dae](https://github.com/cbeluzo/cbeluzo.github.io/commit/cc27daeaf31ed86defae1c3cffdf38239bb66176) passaram ([geração/integridade](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238852), [candidato híbrido](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238754), [portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238770)). A e B1 concluídas. A referência OPAS está staged em estudos, não ativa na interface. O plano [PLANO_MICROETAPAS_RD_04_02.md](PLANO_MICROETAPAS_RD_04_02.md) controla as microentregas: **B2.01 concluída; proposta B2.02 concluída, implementação B2.02b bloqueada até autorização explícita**. Um chat por ID; registrar resultados, encerrar, não aguardar CI em loop. A eventual correção do domínio exige decisão explícita. A master e os dados permanecem congelados. As seções históricas abaixo são evidência; não repetem tarefas já concluídas.

### B2.01 — Diagnóstico da consulta individual (30/12/2026)

**CONCLUÍDO — limitação identificada; próximo ID B2.02, condicionado à decisão explícita.** Base documental `ac6f05eef078e4ddb7068d5c5e35b8b9017cf643`; base funcional `cc27daeaf31ed86defae1c3cffdf38239bb66176`. Compare: somente quatro documentos alterados entre as bases (replanejamento). CI do commit funcional conferida uma única vez: 52411238852, 52411238754 e 52411238770, todas success.

| Código | Dicionário ativo | Dicionário candidato (inativo) | Comparação | Série | Padronização | Parâmetros individuais `cmp_cid`, `serie_cid`, `pad_cid` |
|---|---|---|---|---|---|---|
| A90 | Chave, valor A90 (sem descrição) | Chave, valor A90 | Sim | Sim | Sim | Preservam A90 |
| A91 | Chave, valor A91 (sem descrição) | Chave, valor A91 | Sim | Sim | Sim | Preservam A91 |
| B59 | Ausente das chaves (apenas metadado histórico) | Ausente das chaves | Não | Não | Não | Retornam total |
| I84 | Ausente das chaves (apenas metadado histórico) | Ausente das chaves | Não | Não | Não | Retornam total |

Evidências (linhas na base funcional, idênticas na base documental):
- `territorial_cid_pt.js` L4–511 (506 chaves; L31–32 A90/A91), L518–521 (code_only), L540–544 (metadado histórico, não opções), L860–862 (metadados não enumeráveis); candidato `estudos/rd0402_opas_candidate/territorial_cid_pt.js` L2–509 (506 chaves; L29–30 A90/A91), L516–519 (code_only), L850–852.
- `territorial_report.js` L35–41: labels copia as chaves enumeráveis e acrescenta SEM/INV; causeLabel apresenta código quando a descrição é idêntica. `cid_groups.js` L39: extend só acrescenta IDs de grupos/residual; L130–155 preserva o nível categoria.
- `territorial_comparison.js` L35–51, L177–181, L197–201, L269: parâmetros, domínio base/estendido, opções (inclusive top condicionado à presença no dicionário) e change.
- `territorial_trends.js` L18–29, L139–143, L151–154, L206: mesmos critérios para série.
- `territorial_standardized.js` L103–113, L165–169, L178–180, L220: mesmos critérios para padronização. L73–91 aceita categoria sintaticamente válida no cálculo, mas isso não gera opção nem acesso por URL.

Teste focal em memória (JavaScript/V8, sem instalação, navegador, catálogo integral ou dados): extraídas as duas declarações JSON de `data` e as três funções `readParams` originais, executadas com objetos Map que implementam o método get usado pelos parsers, flags `cmp=1`, `serie=1`, `pad=1` e respectivo parâmetro CID. Domínio reproduzido por chaves enumeráveis + SEM/INV e IDs exclusivamente agrupados (análise de labels/extend). 8 combinações código/dicionário, 24 verificações de readParams e 8 verificações de inclusão no conjunto de opções: PASS; esperado e observado A90/A91 preservados e B59/I84 retornando total. O candidato foi avaliado isoladamente, não ativado. Não se testaram navegador real, estimadores ou valores empíricos; a disponibilidade de opção é demonstrada pela lógica do código e o teste focal, não por clique real.

Causa exata: B59 e I84 não são apenas códigos sem descrição; são chaves ausentes do domínio de seleção de 506 categorias. Nenhum top, busca por categoria ou URL individual pode suprir essa ausência pela lógica acima. A presença nos dados historicamente observados não confere acesso pela interface. Próxima microentrega B2.02: propor solução mínima para incluir B59/I84 individualmente sem recodificação, avaliar impacto do domínio e solicitar aprovação específica antes de qualquer alteração das 506 chaves; não implementar automaticamente. A90/A91 devem permanecer selecionáveis. Nenhum JS, catálogo, dado ou master alterado; nenhuma etapa A/B1 refeita. CI deste registro documental não aguardada.

### B2.02 — Proposta e decisão sobre acesso individual (30/12/2026)

**Proposta CONCLUÍDA; implementação BLOQUEADA por autorização explícita. Próximo ID B2.02b (implementação autorizada).** HEAD de partida `27106588b6044990eb0cf49f41708ccecd63fd2b`; base funcional `cc27daeaf31ed86defae1c3cffdf38239bb66176`, compare confirma dois commits exclusivamente documentais. CI relevante consultada uma vez: 52411238852, 52411238754 e 52411238770, todas success. Nenhuma CI nova aguardada.

Recomendação: **não modificar os três artefatos OPAS verificados, nem o dicionário ativo de 506 chaves**. Separar o domínio operacional de consulta da nomenclatura oficial. Na camada de execução, acrescentar estritamente B59→B59 e I84→I84, apenas se ausentes, em lista explícita de códigos históricos individualmente consultáveis. Preservar A90/A91 sem descrição, as outras 504 entradas e SEM/INV. Não usar correspondências clínicas, sinônimos, recodificação ou mapeamento novo de capítulos/blocos. Os quatro códigos continuam excluídos da taxonomia reconciliada OPAS e contabilizados no residual de catálogo quando se tratar de agrupamentos; sua consulta individual usa a contagem de seu próprio código, sem alterar totais.

| Domínio | Antes | Proposto |
|---|---:|---:|
| Dicionários de nomenclatura ativo/candidato (chaves enumeráveis) | 506 | 506 |
| Categorias individuais no domínio operacional | 506 | 508 |
| Domínio base com SEM/INV (sem total) | 508 | 510 |
| Lista operacional de causas aceitas na citação (inclui total e residuais) | 509 | 511 |
| Categorias da taxonomia OPAS | 2053 | 2053 |

Evidência focal e proposta de implementação (não executada):
- `territorial_report.js` L35–49: labels é compartilhada pelos três seletores e acrescenta SEM/INV. Inserir somente as duas chaves em cópia operacional, preservando o objeto-fonte. L158 valida exatamente 506 chaves de nomenclatura; essa verificação continua válida e inalterada. causeLabel devolve o próprio código; description retorna null; labelSource será historical_code_only porque os códigos não são descritos por OPAS. A ampliação repercute também nas opções de busca por código (cid_search.js L46–59, L60–87).
- `citation.js` L19 e L55: causes deriva de M.causes, com validação independente; `citation_metadata.js` L2: lista de 509 entradas contém A90/A91, não B59/I84. Ampliar apenas o conjunto operacional de validação de citação, sem editar metadados congelados, para não produzir consultas individualmente acessíveis mas não citáveis. `query_share.js` L30–49 deriva de normalizeSelection; verificar round-trip de citação/compartilhamento. Preferir uma única lista de exceções explícitas compartilhada pela interface e citação, por exemplo constante exportada por `cid_groups.js` (já dependência comum), sem tocar em regras de grupos, somas, classificação, hash ou versão. Se a camada compartilhada exigir escopo maior, registrar antes de implementar.
- `estudos/test_rd0402_opas_candidate.cjs` L53–56: preserva igualdade e hash das 506 chaves; manter esse teste e os hashes intactos. Não alterar gerador, catálogo reconciliado, projeção, dicionário, dados ou master. Revisar somente texto de testes que distingam nomenclatura do domínio operacional quando necessário, sem enfraquecer asserções.
- Teste conceitual em V8, com dicionário sintético de 506 chaves congelado: nove asserções PASS (506 nomes intactos, 508 categorias consultáveis, 510 com SEM/INV, entradas preexistentes inalteradas, somente B59/I84 novas, quatro códigos sem descrição aceitos, 511 causas de citação, lista original preservada, código externo não aceito). Não foram executados código funcional alterado, navegador, estimadores ou dados reais; teste de proposta, não de implementação.

Critérios de B2.02b após autorização: teste focal com o código efetivamente alterado; três seletores e busca por código em PT/EN/ES; quatro parâmetros individuais nos três módulos preservados ao ler/escrever o estado; citação e link compartilhado válidos e reproduzíveis; categoria inválida não aceita; domínio original rigorosamente igual mais as duas inclusões; residual e regras de grupos intactos; sem novas descrições, sem modificar artefatos B1. Não executar B2.03 antes de concluir B2.02b. Estimadores e contagens reais serão verificados nos cenários já planejados B2.08/C; não carregar dados integrais nesta microetapa.

Decisão solicitada ao responsável: **autoriza ampliar exclusivamente o domínio operacional individual de 506 para 508 categorias (B59/I84, apenas código), mantendo inalterados os 506 nomes originais, a taxonomia OPAS, os dados e a master?** Sem resposta explícita, não implementar.

## Estado confirmado

- Repositório `cbeluzo/cbeluzo.github.io`, pasta `mortalidade/`. Produção na `master`, último HEAD verificado `f6c934f4374ce3a48f934f1dadea5135159d22e0`, revisão 0.55, RD-04.01 (sexo) publicada. 60+ (RD-04.05) também publicado.
- Branch de trabalho `feature/mortalidade-cid-groups`. Commit validado do diagnóstico: [16eef35](https://github.com/cbeluzo/cbeluzo.github.io/commit/16eef35fe558c986c92c3c9bf245492cce2a1d14). A implementação de RD-04.02 tem agrupamentos por capítulo/bloco em candidato experimental, descrições portuguesas OPAS e interface PT/EN/ES, mas ainda utiliza a estrutura híbrida histórica; **a estrutura reconciliada OPAS tem artefatos verificados inativos (B1), não está integrada à interface**.
- [Roadmap completo](ROADMAP.md); [especificação](ESPECIFICACAO_TECNICA.md); [proposta de mudança RD-04.02](AGRUPAMENTOS_CID_OM_CR_014.md); [nomenclatura](NOMENCLATURA_PT_OPAS_OM_CR_014.md); [parecer de licenciamento](REVISAO_NOMENCLATURA_LICENCA_RD_04_02.md); [diagnóstico atualizado, seção 5](DIAGNOSTICO_CATALOGO_OPAS_RD_04_02.md).
- Resultado reconciliado: 2.053 categorias, 274 conjuntos de bloco, 263 diretos; 269 conjuntos históricos equivalentes. Nove códigos históricos não encontrados na fonte; quatro observados (A90, A91, B59, I84); 17.810/21.940.562 óbitos nacionais de 2010–2025 afetados (0,081174%). Não excluir registros, recodificar ou assumir equivalência diagnóstica entre códigos.
- **Verificação em 27/12/2026:** a auditoria integral reconciliada [50878665786](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665786) concluiu com sucesso no commit [16eef35](https://github.com/cbeluzo/cbeluzo.github.io/commit/16eef35fe558c986c92c3c9bf245492cce2a1d14): 1.584 envelopes, 76.560 combinações de perfil/modo, 306.240 partições, 80 reconciliações Brasil–UFs, 64 verificações de totais e igualdade com a evidência nacional. SHA-256 da evidência integral: `8207492ec6c7ab5e271d2e2efce9cf6402074d557bd2843a8600a5066ef452f3`. Também passaram [CI científica e navegador](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665791) e [Validate Portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665910). A aprovação dos testes não constitui homologação da nova taxonomia, que ainda não foi implementada.

## Migração autorizada em 27/12/2026

O responsável autorizou explicitamente a implementação experimental da referência reconciliada, preservando a versão publicada. [Contrato e critérios de aceitação da migração](MIGRACAO_OPAS_OM_CR_014.md). Etapa A concluída: gerador OPAS-only e reprodução determinística verificados. Etapa B1: artefatos incorporados em estudos, ainda sem ativação da interface. Etapa B2 (troca coordenada do catálogo e guarda de consultas) pendente. Nenhuma homologação ou implantação autorizada.

## Retomada técnica em 28/12/2026 — etapa B1

- O chat anterior deixou o HEAD [a376309](https://github.com/cbeluzo/cbeluzo.github.io/commit/a3763099f980a90069b31c5b3e2797aa72271c73), gerador e contrato completos; a master permaneceu em `f6c934f4374ce3a48f934f1dadea5135159d22e0`. A [CI de geração 52153728994](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52153728994) concluiu com sucesso e confirmou o PDF fixado e duas gerações idênticas byte a byte. Validate Portal (52153728897) e CI do candidato histórico (52153728932) igualmente aprovadas nesse HEAD.
- Artefato 17993404052 recuperado e conferido contra a CI (ZIP SHA-256 `e143678d6085010cfb40dd2f58ad9c9414f17baa8afe24773647db294634e81f`). Os três arquivos OPAS-only estão em [estudos/rd0402_opas_candidate](estudos/rd0402_opas_candidate/), separados dos arquivos ativos. JSON canônico: `90b9ad60052b065a477b204806c19b5fa4dd7f9b364384e5351f844bdf45b35a`; projeção JS: `54f7114704eb3971818f1c746f17eabb879fadd908fa8ee39806b7fbe80564a0`; dicionário PT: `6edbed39856d4607c62157dd126900e9c4253fa3ddb1c3ca140f80f401b96822`.
- Teste local Node [test_rd0402_opas_candidate.cjs](estudos/test_rd0402_opas_candidate.cjs) aprovado: integridade dos três arquivos, igualdade das projeções, 2.053 categorias, 22 capítulos, 274 blocos/263 diretos, 269 conjuntos históricos equivalentes por faixa e composição, mesmas 506 chaves de nomenclatura do seletor e reconciliação de partições sintéticas com três residuais separados. O workflow agora confronta o artefato versionado com a nova geração e executa o teste.
- Atenção para B2: confirmar efetivamente a consultabilidade individual de A90/A91/B59/I84; as 506 chaves de nomenclatura preservadas incluem A90/A91 como códigos, mas não B59/I84. Não inferir impossibilidade de consulta a partir do dicionário apenas; verificar o seletor e o domínio real. Não ampliar o domínio silenciosamente. Guarda atual em `cid_groups.js` permite consulta agrupada sem hash; corrigir antes de ativar OPAS. Exigir versão e hash compatíveis, preservar parâmetros não agrupados, adequar citação/link, rótulos, cache e testes; usar referência histórica fixada para a regressão B1 após a troca. Não fazer merge na master.
- Este checkpoint conclui a reprodução (A) e incorpora os candidatos inativos (B1), não a migração funcional B2 nem a auditoria C. A CI integral anterior é evidência do diagnóstico, não da interface reconciliada.

## Próxima decisão e etapas pendentes

1. **Autorização e contrato registrados** em 27/12/2026; executar B2 e C do documento de migração. A fonte já foi reproduzida, verificada e incorporada de forma inativa em B1; a interface continua com a referência histórica até a troca coordenada.
2. Criar catálogo derivado da edição OPAS com fonte, licença CC BY-NC-SA 3.0 IGO, atribuição e aviso de adaptação; manter códigos originais e categorias consultáveis, com residual explícito para códigos fora da edição. Separar SEM, INV e residual de catálogo. Investigar transição A90/A91/A97 em documentos brasileiros antes de propor um indicador epidemiológico transversal. Nenhuma recodificação automática.
3. Validar integralmente partições, estimadores, rankings, comparações, mapas, séries, 60+, sexo, padronização, CSV/PDF, citações/links, cache e PT/EN/ES. Comparar com a evidência reconciliada. Não modificar dados congelados ou a versão pública.
4. Resolver avaliação de direitos da composição híbrida e dos artefatos previamente acessíveis nas branches públicas (a licença da OPAS não relicencia retroativamente o híbrido); avaliar institucionalmente condições de reutilização e eventual medida proporcional. Uso acadêmico gratuito não comercial confirmado em 21/12/2026. Não remover branches/reescrever histórico sem autorização específica.
5. Homologar mediante aprovação expressa; integrar à master e verificar publicação somente após autorização. Próxima entrega prevista no roadmap: RD-04.03 (raça/cor e desigualdades, estudo de completude/denominadores). RD-03.05 (Dados/notebooks) e RD-06.05 (Flask local V3) permanecem em backlog.

## Instrução para o novo chat

> Abra um novo chat com o prompt da seção 4 do [plano de microentregas](PLANO_MICROETAPAS_RD_04_02.md). Execute **somente B2.02b após autorização explícita**; após cada ID, registre o checkpoint e o próximo ID. Não retome B2/C integralmente.

Este registro documenta a autorização experimental de 27/12/2026; a especificação normativa e a publicação não estão autorizadas.
