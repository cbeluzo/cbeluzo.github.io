# RD-04.02 — Plano de microentregas e protocolo de retomada

**30/12/2026 · Revisão de planejamento 0.66.** O responsável relatou interrupções/deadlocks em chats anteriores e solicitou etapas menores. O motivo técnico dos deadlocks não foi apurado. Este plano subdivide B2 e C de [OM-CR-014](MIGRACAO_OPAS_OM_CR_014.md); não muda requisitos aprovados nem autoriza publicação. Use [RETOMADA.md](RETOMADA.md) como índice.

## 1. Ponto de partida verificado

- Branch experimental `feature/mortalidade-cid-groups`, HEAD funcional conferido: [cc27dae](https://github.com/cbeluzo/cbeluzo.github.io/commit/cc27daeaf31ed86defae1c3cffdf38239bb66176) (28/12/2026). Produção `master` intacta em `f6c934f4374ce3a48f934f1dadea5135159d22e0`.
- A (geração determinística) e B1 (artefatos inativos e teste independente) concluídas. [CI de geração e integridade](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238852), [CI científica e navegador do candidato ainda híbrido](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238754), [Validate Portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/52411238770): todas concluídas com sucesso no commit cc27dae. Não repetir A, B1 ou a auditoria científica do diagnóstico. O candidato OPAS ainda **não está ativo na interface**; os testes anteriores não demonstram a integração funcional OPAS.
- Três artefatos verificados em `mortalidade/estudos/rd0402_opas_candidate/`; preservar hashes registrados. O JSON tem 2.053 categorias, 22 capítulos, 274 blocos (263 diretos), 269 equivalências com conjuntos históricos. A evidência reconciliada de 2010–2025 já foi aprovada (1.584 envelopes, 76.560 combinações, 306.240 partições). Não clonar ou reprocessar os dados integrais para tarefas preparatórias.
- A autorização de 27/12/2026 permite implementação experimental; não permite alteração da master, dados congelados, especificação normativa, publicação, remoção de branches ou reescrita de histórico. Os direitos da estrutura híbrida preexistente ainda precisam de avaliação institucional.

## 2. Regra operacional — um chat, uma microentrega

1. Ler primeiro somente este plano e `RETOMADA.md`, obter o HEAD da branch e conferir **uma vez** o estado da CI relevante ao último commit funcional. Se mudou por trabalho de outro chat, interromper e registrar a divergência; não sobrescrever. Usar compare/lease e nunca force-push.
2. Executar exclusivamente o ID indicado no prompt. Ler somente os trechos dos arquivos necessários; não reconstruir todo o contexto, consultar todas as conversas, clonar o site inteiro ou transferir conteúdo volumoso desnecessariamente. Meta: uma unidade verificável de trabalho, 2–5 arquivos focais (exceto a troca atômica explicitada em B2.10), um teste focal com timeout máximo de 60 s quando viável. Não abrir subetapas paralelas nem executar a próxima atividade automaticamente. Se a entrega exigir escopo maior, documentar a subdivisão antes de prosseguir.
3. Uma falha técnica pode ter no máximo uma tentativa adicional dentro do mesmo microescopo. Se não houver acesso, ambiente, autorização, teste ou evidência, registrar bloqueio, passos realizados e comando/erro conciso; devolver o controle. Não ficar aguardando ferramenta, job ou browser indefinidamente. Evitar loops de polling, logs integrais e instalações desnecessárias. Se o CI for assíncrono, registrar URL/ID ou commit e status **PENDENTE** e encerrar; próxima conversa verifica uma vez. Nunca declarar aprovação sem evidência. O prazo indicativo é 10–15 minutos, não uma promessa de execução.
4. Antes do encerramento: registrar em `RETOMADA.md` (seção de microentregas) e no quadro deste plano o ID, estado (CONCLUÍDO, PENDENTE CI, BLOQUEADO ou NÃO INICIADO), arquivos/evidência, teste ou limitação, SHA funcional/base e próximo ID. Quando viável fazer um único commit pequeno na branch, confirmar a gravação; o SHA de um commit não pode constar no próprio conteúdo, registrar referência do commit funcional em atualização posterior se necessário. Se não puder comitar, devolver texto de checkpoint pronto para registrar, sem fingir conclusão. Atualizar ROADMAP apenas ao fechar um marco, não a cada tarefa.
5. Responder com um relatório curto e o prompt do próximo chat. **Encerrar a resposta imediatamente após a microentrega**, mesmo se houver tempo ou CI pendente. A autorização de B2 não abrange mudanças de escopo/decisões científicas novas. Pedir aprovação específica quando necessário. Preservar a master e os dados.

## 3. Quadro de microentregas (ordem de execução)

| ID | Entrega e limite | Critério verificável de conclusão | Estado |
|---|---|---|---|
| A | Geração determinística do catálogo OPAS | CI 52153728994; PDF fixado, duas gerações idênticas | CONCLUÍDO |
| B1 | Candidatos inativos e verificação independente | cc27dae; CI 52411238852 aprovada | CONCLUÍDO |
| B2.01 | **Diagnóstico da consulta individual** A90/A91/B59/I84, somente leitura do código e teste focal. Não modificar JS, domínio ou catálogo. | Matriz 4×: presença no dicionário ativo/candidato, possibilidade real nos seletores de comparação/série/padronização, aceitação por parâmetro/link (se verificável), evidência arquivo/linha ou teste. Se houver limitação, indicar causa exata e decisão necessária. | NÃO INICIADO — PRÓXIMO |
| B2.02 | Se B2.01 revelar falta de acesso, propor a correção mínima e solicitar aprovação explícita se mudar as 506 chaves/domínio. Implementar em chat próprio só após decisão; se todos consultáveis, marcar dispensada. | Quatro códigos individualmente consultáveis sem recodificação; domínio original e comportamento restantes preservados ou alteração especificamente autorizada e testada. | CONDICIONAL |
| B2.03 | Fixar a referência histórica do teste B1, hoje dependente de `cid_groups_catalog.js` ativo. | Teste usa referência imutável do commit histórico (hash verificado, sem nova cópia integral no repositório público); funciona independentemente do futuro catálogo ativo. Teste focal aprovado. | NÃO INICIADO |
| B2.04 | Preparar contrato puro de validação de parâmetros agrupados e teste unitário (sem ativar catálogo OPAS). | Versão+SHA compatíveis obrigatórios; rejeição de hash/versão ausente, duplicata, incompatibilidade e ID agrupado removido; parâmetro de categoria e filtros não agrupados preservados. Casos sintéticos explícitos, nome de parâmetro documentado. | NÃO INICIADO |
| B2.05 | Integrar guarda e emissão de parâmetros em `cid_groups.js`, com teste focal de URL. | Links agrupados novos recebem versão+hash; links agrupados antigos/incompatíveis são explicitamente sinalizados e removidos sem reinterpretar; links por categoria não mudam. Se integração depender de consumidores, preparar código sem ativá-lo e registrar dependência para B2.10. | NÃO INICIADO |
| B2.06 | Adaptar somente citação e compartilhamento (JSON/BibTeX/RIS/link) ao contrato da B2.04/B2.05. | Versionamento e hash de catálogo distintos da edição de dados, consulta legada rejeitada sem reinterpretação, caso individual preservado; teste focal. Não iniciar exportações ou navegador integral. | NÃO INICIADO |
| B2.07 | Adaptar rótulos, residual e proveniência dos agrupamentos à projeção OPAS candidata em teste focal. | PT/EN/ES operacional; descrição portuguesa autorizada ou código/faixa, SEM/INV/residual separados, proveniência/atribuição preservadas. Nenhuma tradução nova; checar campos compartilhados por CSV/PDF. | NÃO INICIADO |
| B2.08 | Preparar cenários científicos de regressão para a OPAS, sem trocar catálogo ativo. Dividir em mais chats se necessário: B2.08a partições/ranking; B2.08b comparação/série/padronização/estimadores. | Testes distinguem grupos invariantes e alterados, totais reconciliados e contagens independentes pelos conjuntos OPAS; grupo inclusivo não duplica contagem. Não reusar números híbridos em grupos alterados. | NÃO INICIADO |
| B2.09 | Inventariar dependências de ativação/cache e preparar testes de exportação e UI (se necessário subdividir B2.09a CSV/PDF e B2.09b rotas/cache). | Lista exata dos arquivos e ajustes que devem entrar atomicamente na troca; teste focal de proveniência/rota, sem alterar páginas de produção. | NÃO INICIADO |
| B2.10 | Troca atômica **na branch experimental** dos três artefatos verificados e dependências previamente preparadas, atualização de cache de todas as páginas PT/EN/ES. Não alterar estimadores, dados nem master. | Smoke tests focais de carregamento/seletores/URL nas três línguas; versão/hash ativos conferidos; commit isolado. CI integral disparada e referência registrada; encerrar sem polling. Se exigir trabalho inesperado, não ativar parcialmente; subdividir preparação. | NÃO INICIADO |
| C.01 | Conferir resultado da CI científica e auditoria reconciliada no commit B2.10 (uma leitura). | Aprovação verificável ou falhas descritas; confrontar resultado 17.810 afetados/17.813 residuais e evidência integral; se falhar, abrir microchat de correção específica e revalidar. | NÃO INICIADO |
| C.02 | Conferir CI de navegador e exportações no commit aprovado (uma leitura; se necessário, um chat por grupo de falhas). | PT/EN/ES, desktop/móvel, mapa, PDF/CSV, citação/links, cache e guardas verificados. Se pendente, parar; não continuar para homologação. | NÃO INICIADO |
| C.03 | Consolidar evidências e solicitar homologação, sem merge. | Roadmap/RETOMADA e contrato atualizados com SHAs/CI, resultado científico, ressalvas, direitos híbridos pendentes e decisão explícita solicitada. Avaliação institucional de direitos é portão separado; não presumir licença. | NÃO INICIADO |

A investigação documental brasileira de A90/A91/A97, caso necessária para propor indicador transversal de dengue, constitui estudo separado e não determina recodificação no B2. A próxima RD-04.03 não é iniciada antes de concluir ou adiar formalmente RD-04.02.

## 4. Prompt para o próximo chat (apenas B2.01)

```text
OM — RD-04.02 — B2.01 — Consulta individual

No repositório cbeluzo/cbeluzo.github.io, branch feature/mortalidade-cid-groups, pasta mortalidade, leia RETOMADA.md e PLANO_MICROETAPAS_RD_04_02.md. Confira o HEAD e o último CI uma única vez; A e B1 já passaram e não devem ser refeitos.

Execute SOMENTE B2.01: verifique se A90, A91, B59 e I84 são efetivamente consultáveis individualmente nos seletores de comparação, série e padronização e por parâmetros de URL, distinguindo ausência de descrição de ausência de opção. Consulte apenas os arquivos necessários e, se viável, faça um teste focal curto, sem baixar dados completos, regenerar o catálogo ou rodar navegador/CI integral. Registre uma matriz por código com evidência (arquivo/linha ou teste) e eventual impedimento. Não altere JS, catálogo, dados, domínio de seleção ou master.

Registre o resultado e o próximo ID em RETOMADA.md e no plano, em um único commit documental na branch, se possível. Se a verificação falhar ou exigir espera longa, registre BLOQUEADO/PENDENTE e pare; não faça polling de CI nem prossiga para outra microetapa. Responda com resumo, link do commit (se gravado) e prompt do próximo chat. Encerre esta conversa após B2.01.
```

## 5. Modelo para próximos chats

```text
OM — RD-04.02 — [ID] — [título da microentrega]

Consulte somente mortalidade/RETOMADA.md e mortalidade/PLANO_MICROETAPAS_RD_04_02.md na branch feature/mortalidade-cid-groups do repositório cbeluzo/cbeluzo.github.io. Verifique HEAD e CI relevante uma vez. Execute somente [ID], conforme escopo e critério registrados. Não refaça etapas concluídas, não altere master/dados e não execute próxima etapa automaticamente. Faça teste focal, registre evidência/bloqueio, um commit pequeno e o próximo ID. Não aguarde CI em loop. Encerre com resumo, link do commit e próximo prompt.
```

**Estado inicial:** B2.01 a executar; nenhum código funcional alterado por este replanejamento.
