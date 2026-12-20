# OM-CR-010 — Navegação lateral e destaques (RD-01.07)

**Data:** 20/12/2026. **Estado:** proposta autorizada pelo responsável; implementação validada, homologada pelo responsável em 20/12/2026, integração/publicação concluídas e verificadas. Base publicada: commit 82d8e996b3cc6e392c55b449204cfe63eebd74a6, OM-ET-001 v1.8 (103 IDs).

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

RF-071 foi revisado para refletir a arquitetura do cabeçalho único e os destinos. RF-073 incorporado à OM-ET-001 v1.9 (104 IDs) para o controle de recolher e os atalhos analíticos/destaques. Requisitos relacionados: RF-008, RF-031–047, RF-048–051, RF-057–061, RF-065–072; RNF-004/005/010/011. Nenhum novo requisito científico.

Artefatos: `global_navigation.py/css`, `project_navigation.js`, geradores HTML e 21 páginas, `journey_entry.js` (revisão de cache exclusiva da navegação), testes de contrato e Chromium. Dados, cálculos, CID e exportações não são modificados.

Testes locais estáticos e de contrato aprovados; navegador local não iniciou porque o executável Chromium não está presente no destino do wrapper. Regressão integral e inspeção em Chromium via CI aprovadas. Homologação expressa concedida em 20/12/2026. RD-03.03 fica na próxima posição, e RD-03.05/Dados e RD-06.05/Flask V3 seguem no backlog.

## Validação integral — 20/12/2026

[candidato b52281f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b52281f45bb9fd1614db3e57f2b82db459b14f70), [Validate Mortality sidebar candidate 50668732048](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668732048) e [Validate Portal 50668731987](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668731987), ambos os workflows concluídos com sucesso. Auditoria integral de 528 recortes, 96 reconciliações, 308.302 estimativas Garwood, 3.102 verificações de catálogo CID-10, 61.776 combinações da exploração guiada e regressores de 60+, impressão, CSV, contexto, citação e Sobre aprovados. Chromium validou 21 páginas, 12 destinos, três destaques, PT/EN/ES, 320/390/1280 px, controle nativo sem JS, painel lateral fixo/recuperação da largura, sobreposição móvel, teclado e foco, links contextuais e navegação efetiva nos módulos mapa/série/padronização. Capturas de tela inspecionadas (Início desktop/mobile, Sobre PT/EN/ES, Relatório desktop e menu mobile aberto); [artefato de prévias](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668732048#artifacts).

A primeira rodada identificou uma asserção antiga que proibia link de exploração no início; foi ajustada ao novo contrato (dois links exclusivamente no cabeçalho, nenhuma tarefa nova). A segunda encontrou seletor ambíguo em teste Lattes preexistente (dois links válidos), corrigido por escopo; altura do painel móvel aumentada após inspeção. A rodada final foi integralmente aprovada. Não foram alterados dados científicos ou informações curriculares. Nenhuma alegação de certificação de acessibilidade ou validação externa. Homologação expressa concedida; implantação a confirmar.

## Homologação — 20/12/2026

[candidato b52281f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b52281f45bb9fd1614db3e57f2b82db459b14f70), [Validate Mortality sidebar candidate 50668732048](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668732048) e [Validate Portal 50668731987](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50668731987), ambos os workflows concluídos com sucesso. Responsável aprovou a integração e publicação da nova navegação. OM-ET-001 v1.9 vigente após integração; implantação e conferência pública serão registradas separadamente.

## Publicação — 20/12/2026

[integração b3a10e0](https://github.com/cbeluzo/cbeluzo.github.io/commit/b3a10e044d70ac4702d24867cd3d03ffaff42517), [GitHub Pages 50669308758](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669308758), [Validate Mortality sidebar candidate 50669293772](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669293772), [Validate Portal 50669309721](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669309721) e [50669293752](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50669293752) — concluídos com sucesso.

Em navegador público desktop (1363 px), a página Início apresentou a revisão de CSS `20261220-sidebar-r1`, os 12 destinos e os três destaques. Painel inicialmente aberto com reserva de 248 px; recolhimento recuperou toda a largura, sem ocultar os destaques; reabertura e clique no atalho Mapa por UF reproduziram [São Paulo, 2024, grupo 60+](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_map=1#mapHost), com 27 UFs renderizadas e edição territorial-v1+60plus-r1. Demais idiomas, larguras e cenários cobertos pela CI; inspeção pública manual não exaustiva. Nenhuma mudança de dados ou estimadores.

OM-ET-001 v1.9 vigente, 104 IDs. RD-03.03 próxima proposta, sem implementação; RD-03.05 e RD-06.05 permanecem no backlog.
