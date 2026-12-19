# Solicitação de mudança OM-CR-002 — guia de primeiros passos

**Entrega:** RD-02.01. **Estado:** homologada pelo responsável e publicada em 19/12/2026. **Referência:** OM-ET-001 v1.2 (92 requisitos), OM-CR-001 e ROADMAP.md. O guia é um recurso de orientação, não uma segunda implementação analítica.

## Escopo e requisitos homologados

| ID | Comportamento | Critério verificável |
|---|---|---|
| OM-RF-060 (novo) | Guia voluntário em PT/EN/ES, acionado do início e do relatório, com cinco etapas. | Finalidade/fontes; objetivos e exemplos; recorte; interpretação; exportação/citação. Sem abertura automática ou bloqueio. Links reais, navegação por teclado e versão legível sem JS. |
| OM-RF-061 (novo) | Navegação e retomada contextual do guia. | Etapa identificada por hash passo-1–5; idioma conserva a etapa e os parâmetros autorizados; voltar ao início conserva contexto; retomar/concluir com contexto válido abre a consulta anterior; sem contexto conclui no início. Exemplos explícitos são consultas novas que não substituem a anterior no guia; botão Voltar do navegador retorna ao guia. |
| OM-RF-005/006/008/050/057/058/059 | Preservação dos caminhos existentes e da consulta. | Atalho adicional no relatório; cartão Guia abre a página dedicada; âncora histórica #guia e detalhes existentes permanecem; Sobre, Como citar, módulos e legado não são removidos. |
| OM-RNF-002/004/005/006/010/011 | Carregamento leve, localização, responsividade, teclado, contrato estático, reversibilidade e paleta. | Nenhum dataset carregado pelo guia; sem telemetria, armazenamento pessoal ou dependências novas; cores de navegação (não de riscos/valores); foco no título da etapa, rótulos textuais; CSS responsivo; regressão de dados e software. |

Os IDs novos OM-RF-060 e OM-RF-061 foram incorporados à especificação principal OM-ET-001 v1.2 após homologação. O guia é HTML estático gerado por build_getting_started.py, CSS e JS local. Sem JavaScript todas as etapas são legíveis, os links e exemplos estáticos funcionam, mas não há retomada contextual nem seleção interativa de etapa. Com JS preserva-se a consulta por parâmetros de URL autorizados, não histórico de rolagem da análise. A validade usa o contrato vigente e contextos não reconhecidos são sinalizados. Os links com recorte fixo não fabricam dados. O exemplo SP 2024 neonatal tem taxa 7,524098138194514, arredondada a 7,52 por mil nascidos vivos na edição territorial-v1 (verificado no envelope 2024/35.json).

## Evidências em homologação — 19/12/2026

- build_getting_started.py --verify: três páginas determinísticas. test_getting_started.cjs: três idiomas, cinco passos, seis objetivos/links, exemplos com recortes fixos, taxa real, contexto, etapas, foco/estado simulado, fallback estático e ausência de scripts de datasets. Passaram.
- test_journey_entry.cjs, test_journey_navigation.cjs, test_baseline.cjs, test_territorial_selection.cjs e audit_territorial_release.py --verify passaram (16 hashes nacionais, 528 envelopes, 14.784 perfis e 2.688 reconciliações).
- Verificação manual desktop em navegador: entrada voluntária; etapas 1 e 2, cores, seleção de etapa por Enter com foco no título, etapa 3 com exemplo SP 2024 neonatal (7,52 por mil NV), link do relatório para guia com a consulta preservada, etapa 4 e troca PT→EN→ES conservando etapa/consulta, etapa 5 e conclusão retomando a consulta em espanhol. Observados com dados reais.
- test_getting_started_browser.cjs preparado para 320/390/1280 pixels, três idiomas, teclado, carregamento, navegação e fallback sem JS. Não executado devido à ausência do executável Chromium local. A inspeção manual não cobre uma auditoria de acessibilidade, todos os dispositivos, exportações físicas ou avaliação formativa com participantes (RD-02.04).
- Não há mudança em numeradores, denominadores, ETL, fontes, método, edições, gráficos ou arquivos agregados. A explicação usa a metodologia já publicada; o guia não recalcula resultados.

## Controle de alteração

Branch feature/mortalidade-guia a partir da revisão master fe9e44702a451d68991a5f0d5dc3f55c8ebcaf1a. Um commit funcional com páginas, scripts, geradores, links, testes e este registro. Após revisão do responsável, integração fast-forward sem squash; eventual reversão por git revert do commit, preservando os dados. O responsável autorizou a integração após a prévia de homologação. Commit funcional [c0102dd](https://github.com/cbeluzo/cbeluzo.github.io/commit/c0102ddbb34265af68ed8f061b153c455c137069); documentação de homologação separada. Regressões repetidas em 19/12/2026, todas concluídas com sucesso. Para reversão após publicação, tratar commits documentais dependentes em ordem inversa antes do commit funcional. RD-02.02 permanece sem autorização.

## Verificação da implantação — 19/12/2026

Integração fast-forward em `master`: [906d47a](https://github.com/cbeluzo/cbeluzo.github.io/commit/906d47a2da97fc074eaa9142c99890dbffbaa0d4). [GitHub Pages 50553333209](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553333209) e [Validate Portal 50553334363](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553334363) e [50553330553](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553330553) concluídos com sucesso. O site público abriu o guia pelo cartão da página inicial, permitiu navegar à etapa 3 e abrir São Paulo 2024 neonatal, exibiu 7,52 por mil nascidos vivos; o link do relatório retornou ao guia com ano, UF e grupo, oferecendo retomada da consulta. Nenhuma alteração de datasets; limites de validação de navegador descritos acima permanecem.
