# OM-CR-010 — Navegação lateral e destaques (RD-01.07)

**Data:** 20/12/2026. **Estado:** proposta autorizada pelo responsável; implementação candidata, validação e homologação pendentes. Base publicada: commit 82d8e996b3cc6e392c55b449204cfe63eebd74a6, OM-ET-001 v1.8 (103 IDs).

## Escopo e decisão de arquitetura

O responsável aprovou concentrar a navegação principal em menu lateral recolhível e reservar a parte superior às páginas em evidência. O cabeçalho comum permanece em PT/EN/ES, nas 21 páginas. A lista de destaques inicial é Relatório, Exploração guiada e Guia, configurada no gerador comum; identidade visual e idiomas continuam no topo. Não há edição de destaques pelo usuário nem novos recursos analíticos nesta mudança.

O menu lateral reúne 12 destinos: Início; Relatório; Comparação geográfica, Mapa por UF, Série histórica e Padronização por idade; Exploração guiada; Metodologia, Guia, Glossário, Sobre e Como citar. A exploração agora recebe destino e marcação de página próprios. Os quatro atalhos existentes da análise são links à página de relatório e às âncoras correspondentes, não novas páginas; ativam somente os parâmetros necessários ao módulo, preservando os parâmetros das demais análises. Em contexto nacional legado, um atalho territorial explicita Brasil como território e conserva ano/grupo compatível. Os links de Relatório e Metodologia mantêm o contrato legado/territorial; navegação contextual secundária e âncoras analíticas anteriores permanecem.

## Critérios de aceitação

- Implementar um componente nativo HTML `details/summary` (funcional sem JavaScript), com botão de recolher adicional quando JavaScript está disponível, controle por teclado e foco restaurado ao fechamento por botão/Escape. Sem armazenamento da preferência, telemetria, bibliotecas novas, conta ou alteração de dados.
- Em desktop (a partir de 1280 px), painel fixo de 248 px aberto inicialmente quando JavaScript está disponível; recolher recupera largura integral da área de análise. Em telas menores, menu inicia recolhido e, quando aberto, apresenta painel lateral sobreposto sob o cabeçalho, com rolagem independente; fecha por seleção, botão, Escape quando o foco está no menu, ou clique externo. Sem JavaScript inicia recolhido em qualquer largura.
- Destaques idênticos nos três idiomas e nas 21 páginas; destinos anteriores e idiomas conservados. Links estáticos utilizáveis sem JS, seleção de página marcada e controles excluídos da impressão. Respeitar larguras de 320, 390 e 1280 px; painel não deve sobrepor área analítica no desktop.
- Preservar ano, território, grupo etário, causas e opções dos módulos pela lista autorizada de parâmetros. URLs e links estáticos não permitem destinos externos. A navegação não faz solicitações de dados até que o usuário acesse um relatório/módulo. Em impressão recuperar toda a largura de página.
- Reutilizar o relatório, comparação/mapa, série, padronização, busca CID-10, dados e estimadores existentes. Testar menu nos três idiomas e páginas; testar navegação por teclado, sem JS, mobile/desktop, recuperação de espaço, reprodução de consulta por link, exportação, citação e regressão 60+.

## Requisitos e rastreabilidade

RF-071 será revisado para refletir a arquitetura do cabeçalho único e os destinos. RF-073 reservado para o controle de recolher e os atalhos analíticos/destaques, sem incorporação à especificação até homologação. Requisitos relacionados: RF-008, RF-031–047, RF-048–051, RF-057–061, RF-065–072; RNF-004/005/010/011. Nenhum novo requisito científico.

Artefatos: `global_navigation.py/css`, `project_navigation.js`, geradores HTML e 21 páginas, `journey_entry.js` (revisão de cache exclusiva da navegação), testes de contrato e Chromium. Dados, cálculos, CID e exportações não são modificados.

Testes locais estáticos e de contrato aprovados; navegador local não iniciou porque o executável Chromium não está presente no destino do wrapper. Regressão integral e inspeção em Chromium via CI pendentes. A homologação do responsável antecede a publicação. RD-03.03 fica na próxima posição, e RD-03.05/Dados e RD-06.05/Flask V3 seguem no backlog.
