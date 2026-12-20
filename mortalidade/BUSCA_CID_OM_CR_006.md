# OM-CR-006 — RD-03.02: Busca CID-10 e navegação por capítulos

| Controle | Valor |
|---|---|
| Data | 20/12/2026 |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Estado | Escopo aprovado; implementação candidata à homologação; produção inalterada |
| Branch | `feature/mortalidade-busca-cid10` |
| Base | `ba92d048a85dbcebd5859a99809620e3d602c011` |
| Especificação | OM-ET-001 v1.5, 101 IDs vigentes |
| Roadmap | OM-RD-001 r0.20 |

## 1. Objetivo e escopo

Reduzir a dificuldade de localizar categorias nos seletores extensos de comparação geográfica/mapa, série histórica e padronização por idade, oferecendo busca local facultativa, sem introduzir controles na página inicial ou substituir o seletor convencional. Mantêm-se todos os módulos, rankings, medidas, fontes, denominadores, qualidade, incerteza, CSV, PDF e versão nacional histórica. A busca não é um catálogo médico completo, nem uma análise agregada por capítulo.

## 2. Requisitos reservados (consolidar somente após aceite)

| ID | Requisito candidato | Critério de aceite | Evidência |
|---|---|---|---|
| OM-RF-071 | Oferecer busca opcional por código de três caracteres ou descrição localizada nos seletores existentes de causa. | 506 categorias + SEM e INV em PT/EN/ES; correspondência por tokens, diacríticos e caixa ignorados; código exato prioritário; paginação de 12, contagem, estado vazio, limpar, acesso por teclado; nenhuma mudança analítica enquanto se pesquisa. | `cause_search.js/css`, `test_cause_search.cjs`, navegação desktop. |
| OM-RF-072 | Permitir filtrar o catálogo por capítulo CID-10 representado e distinguir residuais operacionais. | 22 intervalos documentados, 17 capítulos com categorias neste catálogo, SEM/INV fora dos capítulos diagnósticos; somente filtragem de rótulos, sem somar ou estimar indicadores; código não mapeado futuro permanece acessível como tal. | Testes de fronteiras e partição das 506 categorias, filtro e fonte na prévia. |
| OM-RF-073 | Aplicar seleção explícita ao controle analítico pré-existente, sem alterar contratos ou calcular em paralelo. | Selecionar resultado usa valor válido e evento change nativo; causa idêntica gera mesmas medidas/URL; comparação e mapa compartilham causa, série e padronização independentes; recarregar/trocar idioma preserva seleção efetiva (não texto da pesquisa); sem dados ou cálculos novos. | Equivalência na prévia, testes de evento, regressão territorial e de localização. |

Total previsto após homologação: 104 IDs (73 RF, 20 RN e 11 RNF). Não consolidar antes do aceite. RD-02.04 continua adiada; RD-03.03 não iniciada.

## 3. Projeto técnico e limites metodológicos

- `cause_search.js` deriva o índice exclusivamente das opções habilitadas do seletor nativo, usando os rótulos já localizados; não adiciona códigos, não modifica opções, não consulta bases nem persiste estado em armazenamento/URL. Ignora seleções desabilitadas, total (acessível pelo seletor tradicional), opções duplicadas e códigos não selecionáveis. Normalização NFD sem diacríticos; pesquisa por presença de todos os tokens em código/descrição. Sem pesquisa por subcategorias de quatro caracteres ou sinônimos não presentes nos rótulos.
- A busca retorna rótulos, não registros de óbito. O catálogo de 506 categorias é um subconjunto do universo de 1.600 categorias das contagens completas auditadas; a presença ou ausência de resultado na busca não informa a existência/ausência de eventos. O cálculo de uma categoria selecionada continua inteiramente sob responsabilidade do motor analítico existente; zero registrado de categoria válida e denominador indisponível permanecem distintos. Nenhuma imputação nova.
- Intervalos dos capítulos de referência: Ministério da Saúde, Secretaria de Vigilância em Saúde e Ambiente, *Guia de análise da situação de saúde do trabalhador*, vol. 1, quadro 6, p. 46 (fonte declarada OMS 2011), [documento público](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/saude-do-trabalhador/colecao-visat-volume-1.pdf#page=47), consultado em 20/12/2026. Os títulos compactos em PT/EN/ES são rótulos de navegação próprios, não tradução oficial dos títulos. Não validar diagnóstico ou recodificar causas. Capítulos sem categoria no seletor não são oferecidos; SEM/INV têm filtro residual independente. Link à fonte no componente.
- `territorial_comparison.js`, `territorial_trends.js`, `territorial_standardized.js`: uma chamada por módulo após preenchimento das opções; inicialização idempotente por WeakMap. A seleção efetiva é atribuída somente após clique/Enter e revalidação da opção; dispara o listener original quando muda. O mapa mantém a causa da comparação. As pesquisas são locais/independentes e não modificam URL, causa ou métrica ao digitar ou filtrar.
- UI recolhível inicialmente fechada, paletas existentes azul/terra/roxo, lista limitada a 12 itens por página, rótulos e botões nativos, região de status, foco visível, quebra de texto, rolagem e regras CSS para impressão. O selecionador convencional continua acessível; o componente fecha ao confirmar. O texto de busca e capítulo são transitórios, não fazem parte da consulta reproduzível.
- `journey_entry.js` carrega o módulo apenas no relatório; `build_locales.py` gera os caminhos relativos da folha de estilos. Nenhum cartão novo, fetch adicional, dependência, cálculo, resultado, exportação ou telemetria. Agrupamentos analíticos por capítulos/conjuntos ficam para RD-04.02, após protocolo.

## 4. Evidências de validação — 20/12/2026

| Evidência | Resultado |
|---|---|
| `test_cause_search.cjs` | Aprovado: 508 opções × 3 idiomas, 22 intervalos e fronteiras, 17 capítulos presentes, residuais, pesquisa textual/código, maiúsculas/acentos, zero resultados, paginação, evento explícito, opção obsoleta rejeitada, identidade/ausência de duplicação e entrada intocada. |
| Geradores `build_glossary`, `build_getting_started`, `build_journey_home`, `build_guided_exploration` (--verify), `test_integrated_context`, `test_glossary`, `test_getting_started`, `test_guided_exploration`, `test_journey_entry`, `test_journey_navigation`, `test_baseline`, `test_territorial_selection`, `test_territorial_locales` | Aprovados: contratos anteriores, 16 arquivos nacionais preservados por SHA-256, PT/EN/ES, mapa, comparação, séries, padronização, falhas e seleção territorial; 44.352 perfis localizados. |
| `audit_territorial_release.py --verify` | Aprovado: 528 fragmentos, 14.784 perfis, 2.688 reconciliações, 33 territórios, 16 anos; dados intactos. |
| Navegador desktop (1363 px) | Busca por septicemia: três categorias; filtro XVI: P36 única; seleção por Enter produziu tabela idêntica à seleção pelo controle anterior (SP 2024, neonatal, 345 óbitos, taxa 0,7327 por mil NV). Comparação P36/mapa, série Q33 e padronização I21; PT→EN→ES preservaram os códigos/recorte; busca sem resultados, filtro SEM/INV, limpeza, referência e layout inspecionados. |
| `test_cause_search_browser.cjs` | Roteiro reproduzível com 1280/375 px, seleção, comparação, URL, idiomas, residual e impressão preparado; sintaxe verificada. Suite completa e inspeção visual móvel/impressão não realizadas (execução local de Chromium indisponível no ciclo anterior). |

Não equivalem a validação clínica, auditoria completa de acessibilidade ou avaliação com participantes. A página inicial e a edição de dados permanecem inalteradas; a busca não estende a cobertura CID-10, nem altera os estimadores.

## 5. Controle de mudanças

Um commit funcional isolado com sua CR, testes e documentação. Integrar em master somente após aprovação do responsável; consolidar RF-071–073 na versão posterior da especificação, repetir regressões e registrar deploy. Em rejeição, descartar branch ou reverter commit sem reescrever histórico.
