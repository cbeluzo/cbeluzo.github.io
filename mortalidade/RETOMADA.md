# Ponto de retomada — Observ-Mortalidade

**Atualizado em 27/12/2026.** Revisão documental OM-RD-001 0.63; especificação OM-ET-001 v1.12 (107 IDs). Registro para retomada em novo chat sem depender do histórico anterior.

## Estado confirmado

- Repositório `cbeluzo/cbeluzo.github.io`, pasta `mortalidade/`. Produção na `master`, último HEAD verificado `f6c934f4374ce3a48f934f1dadea5135159d22e0`, revisão 0.55, RD-04.01 (sexo) publicada. 60+ (RD-04.05) também publicado.
- Branch de trabalho `feature/mortalidade-cid-groups`. Último commit funcional/científico validado: [16eef35](https://github.com/cbeluzo/cbeluzo.github.io/commit/16eef35fe558c986c92c3c9bf245492cce2a1d14). A implementação de RD-04.02 tem agrupamentos por capítulo/bloco em candidato experimental, descrições portuguesas OPAS e interface PT/EN/ES, mas ainda utiliza a estrutura híbrida histórica; **a estrutura reconciliada OPAS é apenas diagnóstico, não implementação**.
- [Roadmap completo](ROADMAP.md); [especificação](ESPECIFICACAO_TECNICA.md); [proposta de mudança RD-04.02](AGRUPAMENTOS_CID_OM_CR_014.md); [nomenclatura](NOMENCLATURA_PT_OPAS_OM_CR_014.md); [parecer de licenciamento](REVISAO_NOMENCLATURA_LICENCA_RD_04_02.md); [diagnóstico atualizado, seção 5](DIAGNOSTICO_CATALOGO_OPAS_RD_04_02.md).
- Resultado reconciliado: 2.053 categorias, 274 conjuntos de bloco, 263 diretos; 269 conjuntos históricos equivalentes. Nove códigos históricos não encontrados na fonte; quatro observados (A90, A91, B59, I84); 17.810/21.940.562 óbitos nacionais de 2010–2025 afetados (0,081174%). Não excluir registros, recodificar ou assumir equivalência diagnóstica entre códigos.
- **Verificação em 27/12/2026:** a auditoria integral reconciliada [50878665786](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665786) concluiu com sucesso no commit [16eef35](https://github.com/cbeluzo/cbeluzo.github.io/commit/16eef35fe558c986c92c3c9bf245492cce2a1d14): 1.584 envelopes, 76.560 combinações de perfil/modo, 306.240 partições, 80 reconciliações Brasil–UFs, 64 verificações de totais e igualdade com a evidência nacional. SHA-256 da evidência integral: `8207492ec6c7ab5e271d2e2efce9cf6402074d557bd2843a8600a5066ef452f3`. Também passaram [CI científica e navegador](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665791) e [Validate Portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50878665910). A aprovação dos testes não constitui homologação da nova taxonomia, que ainda não foi implementada.

## Migração autorizada em 27/12/2026

O responsável autorizou explicitamente a implementação experimental da referência reconciliada, preservando a versão publicada. [Contrato e critérios de aceitação da migração](MIGRACAO_OPAS_OM_CR_014.md). Etapa A: gerador OPAS-only e workflow de reprodução determinística; aguardar artefatos verificados antes de substituir o catálogo em uso. Nenhuma homologação ou implantação autorizada.

## Próxima decisão e etapas pendentes

1. **Autorização e contrato registrados** em 27/12/2026; executar etapas A–C do documento de migração. A interface continua com a referência anterior até que a fonte OPAS seja reproduzida e verificada.
2. Criar catálogo derivado da edição OPAS com fonte, licença CC BY-NC-SA 3.0 IGO, atribuição e aviso de adaptação; manter códigos originais e categorias consultáveis, com residual explícito para códigos fora da edição. Separar SEM, INV e residual de catálogo. Investigar transição A90/A91/A97 em documentos brasileiros antes de propor um indicador epidemiológico transversal. Nenhuma recodificação automática.
3. Validar integralmente partições, estimadores, rankings, comparações, mapas, séries, 60+, sexo, padronização, CSV/PDF, citações/links, cache e PT/EN/ES. Comparar com a evidência reconciliada. Não modificar dados congelados ou a versão pública.
4. Resolver avaliação de direitos da composição híbrida e dos artefatos previamente acessíveis nas branches públicas (a licença da OPAS não relicencia retroativamente o híbrido); avaliar institucionalmente condições de reutilização e eventual medida proporcional. Uso acadêmico gratuito não comercial confirmado em 21/12/2026. Não remover branches/reescrever histórico sem autorização específica.
5. Homologar mediante aprovação expressa; integrar à master e verificar publicação somente após autorização. Próxima entrega prevista no roadmap: RD-04.03 (raça/cor e desigualdades, estudo de completude/denominadores). RD-03.05 (Dados/notebooks) e RD-06.05 (Flask local V3) permanecem em backlog.

## Instrução para o novo chat

> Continue o projeto Observ-Mortalidade do repositório cbeluzo/cbeluzo.github.io, pasta mortalidade. Consulte primeiro a branch feature/mortalidade-cid-groups, especialmente RETOMADA.md, ROADMAP.md e DIAGNOSTICO_CATALOGO_OPAS_RD_04_02.md (seção 5). Confirme o HEAD e as validações atuais, proponha a próxima etapa e preserve a master e os dados até minha autorização. Não reinicie etapas concluídas.

Este registro documenta a autorização experimental de 27/12/2026; a especificação normativa e a publicação não estão autorizadas.
