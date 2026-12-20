# OM-CR-005 — RD-03.01: Contexto e filtros integrados

| Controle | Valor |
|---|---|
| Data | 19/12/2026 |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Estado | Homologada e publicada em 20/12/2026; verificação de produção aprovada |
| Branch | `feature/mortalidade-filtros-integrados` |
| Base | `83216690e83f81ac103e60828f2500753611be26` |
| Especificação | OM-ET-001 v1.5, 101 IDs vigentes |
| Roadmap | OM-RD-001 r0.19 |

## 1. Objetivo e limites

Reduzir a descontinuidade da jornada entre perfis, comparação geográfica, mapa, série histórica e padronização mediante um único controle de recorte acessível dentro do relatório territorial. Preservar a entrada orientada, o guia, a exploração guiada, o glossário, as cores por família, os idiomas e o comportamento da versão nacional legada. Não introduzir novas variáveis, pesquisa de causas, cálculo, fonte, base, coleta, recurso de exportação ou controle de histórico de navegação.

## 2. Requisitos homologados (consolidados em OM-ET-001 v1.5)

| ID | Requisito homologado | Critério de aceite | Evidência |
|---|---|---|---|
| OM-RF-068 | Consolidar seletores de ano, território (Brasil/regiões/UFs) e perfil etário/componente infantil no relatório territorial. | Uma instância de cada seletor, com rótulos e listeners originais; recuperar as posições anteriores ao sair da edição territorial; entrada sem alteração. | `integrated_context.js`, testes de identidade/ordem e prévia desktop. |
| OM-RF-069 | Apresentar recorte identificado e editável durante a análise por meio de barra recolhível, responsiva, operável por teclado e em PT/EN/ES. | Resumo fechado inicialmente; edição voluntária; estado carregando/indisponível sem exibir perfil obsoleto como verificado; preservar área de conteúdo e ocultar controles na impressão. | CSS, testes de estado/idiomas; prévia desktop/teclado; homologação móvel pendente. |
| OM-RF-070 | Manter recorte reproduzível na URL e preservar parâmetros próprios dos módulos conforme o contrato vigente. | Alternar ano, território, perfil e módulo; idiomas mantêm parâmetros suportados; série consulta 2010–2025 e padronização todas as idades; não aplicar causa de um módulo a outro. | Testes de regressão territorial e de navegação; prévia com consulta neonatal/infantil e causa P36 independente. |

Os requisitos existentes de seleção, URL, localização, exportação, falhas, acessibilidade, módulos e dados continuam em vigor sem substituição. O registro definitivo dos IDs ocorreu após o aceite, elevando o total para 101 IDs. RD-02.04 foi adiada, não concluída; RD-03.02 não iniciada.

## 3. Projeto técnico

- `integrated_context.js` deriva o resumo dos valores/rótulos dos controles existentes; não cria estado analítico próprio, requisições, cálculos ou escrita de URL. Move os elementos originais para o componente nativo `details/summary` e usa âncoras de comentário para restaurar sua posição histórica. O seletor de perfil fica desabilitado durante carregamento ou falha, mas ano e território permanecem editáveis.
- `territorial_filter.js` sincroniza o componente com o ciclo de seleção, carregamento, persistência e falha; preserva o cancelamento, validação e tratamento de URL existentes. `territorial_report.js` mantém a seleção por gráficos/perfis e navega à seção de resultados em vez de focar o seletor movido.
- `integrated_context.css` usa a altura medida do cabeçalho para posição aderente; a grade passa a uma coluna em largura reduzida; a área aberta tem altura limitada e rolagem própria. A barra não aparece nas impressões.
- `journey_entry.js` carrega o componente exclusivamente no relatório; `build_locales.py` ajusta o caminho da folha de estilos nas páginas derivadas. Não modifica a página inicial nem suas dependências.
- O controle de contexto não altera a série histórica (16 anos) nem a padronização (todas as idades), nem força a causa selecionada entre módulos. As seleções específicas seguem as regras existentes de disponibilidade. O atalho de mortalidade infantil continua escolhendo explicitamente o perfil infantil correspondente. Os idiomas preservam parâmetros de consulta, não necessariamente a âncora da seção: é o contrato anterior. A mudança de filtro continua usando replaceState; não promete um histórico independente para cada seleção.

## 4. Evidências de validação — 19/12/2026

| Teste | Resultado |
|---|---|
| `test_integrated_context.cjs` | Aprovado: PT/EN/ES, identidade, listeners, ausência de duplicação, carregamento/falha, resumo e restauração; regras CSS móvel e impressão presentes. |
| Geradores `build_glossary`, `build_getting_started`, `build_journey_home`, `build_guided_exploration` (`--verify`) | Aprovados; nenhuma mudança de conteúdo das páginas geradas. |
| `test_glossary`, `test_getting_started`, `test_guided_exploration`, `test_journey_entry`, `test_journey_navigation`, `test_baseline`, `test_territorial_selection`, `test_locales`, `test_territorial_locales` | Aprovados; 16 arquivos nacionais preservados por SHA-256; 59.664 combinações guiadas; módulos, unidades, internacionalização, URL, falhas e dados. |
| `audit_territorial_release.py --verify` | Aprovado: 528 fragmentos; 14.784 perfis; 2.688 reconciliações; 33 territórios, 16 anos. Sem alteração no conteúdo analítico. |
| Prévia em navegador desktop (1363 px) | Aprovado: SP 2024 neonatal = 7,52 por mil NV; abertura/recolhimento pelo teclado; SP 2023 e RJ 2023; perfil infantil e navegação à série preservaram P36 na comparação; troca PT→EN→ES e restauração dos controles do relatório histórico. |
| `test_integrated_context_browser.cjs` | Roteiro reproduzível preparado e sintaxe validada; suíte completa (inclui 375 px, recarga, impressão) e inspeção visual móvel não executadas neste ciclo. |

Observação: verificações automatizadas e inspeção da prévia não substituem avaliação formativa com participantes nem revisão científica humana. Não reivindicar validação móvel ou impressão visual completa. A medida neonatal é a mesma do recorte de referência, não uma nova estimativa. Não houve coleta de dados pessoais.

## 5. Controle de mudanças

Um commit funcional isolado, incluindo sua CR, testes e ajustes no roadmap/documentação; integração em master autorizada pelo responsável em 20/12/2026. A especificação 1.5 incorpora RF-068–070. Registrar a confirmação do deploy separadamente. Caso rejeitado, descartar a branch ou aplicar git revert ao commit se já integrado; não reescrever histórico. Nenhum dado/calculador alterado.

## 6. Homologação — 20/12/2026

Commit funcional [7cb9f50](https://github.com/cbeluzo/cbeluzo.github.io/commit/7cb9f509eb065082fea1050bc267d824d49d84c2), aprovado pelo responsável para integração fast-forward. Geradores e testes automatizados de componente, jornada, glossário, guia, exploração, nacional, territorial e auditoria repetidos com sucesso. A tentativa de execução do roteiro Playwright não avançou: executável /usr/lib/chromium/chromium não encontrado. A validação visual móvel e impressão segue pendente, como informado antes da autorização. RD-02.04 adiada; RD-03.02 em proposta, sem implementação. Publicação confirmada em 20/12/2026.

## 7. Publicação

[59e3557](https://github.com/cbeluzo/cbeluzo.github.io/commit/59e355717beaa9a4bb8bd70202557488015c863a); [GitHub Pages 50602920725](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602920725) e [Validate Portal 50602921883](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602921883) e [50602918813](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602918813), concluídos com sucesso em 20/12/2026. Navegador público confirmou SP 2024 neonatal (7,52 por mil nascidos vivos, dados verificados), abertura pelo teclado, seleção de 2023, atualização de URL e troca PT→EN→ES preservando recorte. Sem ajustes nos dados ou metodologia; limitações de testes móveis e impressão permanecem registradas.
