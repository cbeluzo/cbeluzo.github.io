# Solicitação de mudança OM-CR-001 — integração da jornada

**Estado:** implementação autorizada por revisão do protótipo OM-UX-003, em 19/12/2026. Homologação da prévia e integração em master autorizadas pelo responsável em 19/12/2026. Correspondência: [RD-01.04](ROADMAP.md), [OM-UX-002](UX_ARQUITETURA.md). Aprovada também a diferenciação visual por diferentes cores das funcionalidades. A linha de base OM-ET-001 v1.0 é preservada como referência histórica; a revisão 1.1 incorpora os IDs homologados.

| ID | Comportamento novo ou afetado | Aceite de candidato |
|---|---|---|
| OM-RF-057 (novo) | Entrada orientada a objetivos nos três idiomas, relatório completo, histórico e guia. | Raiz vazia abre introdução leve; caminhos parametrizam relatório real; nenhuma carga de agregados na introdução; sem bloquear consulta. |
| OM-RF-058 (novo) | Início e retomada do contexto de consulta por URL. | Ano, edição, UF, grupo, parâmetros dos módulos válidos e idiomas preservados; início com nova consulta explícita; contexto inválido não é silenciosamente convertido. |
| OM-RF-059 (novo) | Atalhos contextuais entre módulos disponíveis na edição territorial, com rolagem e foco nos destinos. | Módulo correto aberto e resultados reais; mapa abre comparação; padronização sempre todas as idades. Legado conserva suas âncoras. |
| OM-RNF-011 (novo) | Identidade visual por família de funcionalidades, mantendo identificação textual, ícones e foco. | Paleta distinta e rótulos permanentes; fundo e cor de destaque com contraste legível; uso de cor não substitui o significado nem muda escalas de dados. |
| OM-RF-001/002/005 (alteração) | Somente entrada de pasta sem parâmetros muda de relatório padrão para introdução, via página estática dedicada. | Consultas com ano/grupo sem UF, UF explícita, âncoras nacionais, arquivo index.html direto e URLs inválidas conservam a interpretação anterior. |
| OM-RF-006/008/048/050/051, OM-RNF-002/004/005/006/010 | Navegação localizada, contexto, desempenho e rollback. | Sem alterar referência, cálculos, formatos de exportação ou dados; regressão e commits isolados. |

**Decisão de implementação:** manter o relatório index.html e seus links analíticos intactos; introdução em inicio.html por direção de entrada no endereço de pasta vazio. O parâmetro view=home é aceito apenas como indicação explícita de apresentação com contexto; links históricos com fragmento prevalecem. Assets de relatório são inseridos apenas quando o modo é relatório; a página introdutória possui links estáticos de degradação sem JavaScript. Os identificadores novos estão incorporados à revisão 1.1 da OM-ET-001, após homologação.

**Separação de commits:** (1) entrada, rotas, conteúdo/localização e testes; (2) navegação contextual e diferenciação por módulos, testes e evidências. Alterações não envolvem dados, ETL, métodos ou inclusão de novos indicadores. A branch candidata partirá do HEAD documental em master, sem integrar o HTML ilustrativo do protótipo. Reversão por commit, com análise de dependência da segunda entrega. 

## Paleta funcional aprovada para avaliação

| Família | Cor de destaque | Fundo suave | Contraste destaque/fundo |
|---|---|---|---:|
| Causas e perfis | #08676c (verde-petróleo) | #e7f4f3 | 5,88:1 |
| Infantil e neonatal | #9b3f65 (magenta) | #f9eaf0 | 5,48:1 |
| Comparação | #245c9f (azul) | #e9f0fb | 5,90:1 |
| Mapa | #26704a (verde) | #e8f4eb | 5,31:1 |
| Séries | #905416 (âmbar) | #fff3df | 5,52:1 |
| Padronização | #6941a5 (violeta) | #f0ebfa | 6,20:1 |
| Guia/metodologia | #475569 (cinza-azulado) | #edf1f5 | 6,68:1 |

As cores identificam o destino funcional e não representam risco clínico, magnitude de taxa ou classes estatísticas. O contraste calculado das 7 cores com seus fundos e branco atende 4,5:1 para texto normal; a auditoria integral de acessibilidade é pendente. Rótulos e ícones permanecem presentes. A mudança de cor não altera cores de mapas ou indicadores.

## Evidências de homologação técnica (19/12/2026)

- NOVOS: test_journey_entry.cjs (rotas em três idiomas, hub, links, contexto, carregador sem datasets no modo hub); test_journey_navigation.cjs (sete paletas, contraste, contexto, módulos e rótulos).
- Passaram: test_baseline.cjs (16 hashes nacionais, 416 perfis, 1.248 combinações localizadas); audit_territorial_release.py --verify (528 shards, 14.784 perfis, 2.688 reconciliações); build_about.py --verify; build_citation.py --verify; build_journey_home.py --verify.
- Passaram: test_territorial_selection.cjs, test_territorial_loader.cjs, test_territorial_reports.cjs, test_territorial_locales.cjs, test_territorial_comparison.cjs, test_territorial_map.cjs, test_territorial_trends.cjs, test_territorial_standardized.cjs. O teste de seleção verifica a sequência de scripts inserida condicionalmente, em vez de procurar tags src literais, sem reduzir a cobertura da seleção e do ETL.
- **Pendente:** execução em navegador real de test_journey_browser.cjs (3 idiomas × 3 resoluções, rede, foco/nav e contexto) e suítes físicas de impressão PDF e navegação/exports editoriais. Nesta sessão o executável Chromium/Playwright não estava instalado. Não declarar resultado de teste visual ou de PDF físico novo. As evidências históricas de OM-ET-001 permanecem válidas para aquela linha de base, não substituindo a homologação desta interface.
- A prévia isolada de homologação conserva os agregados reais. A alteração deliberada da URL inicial é o direcionamento para inicio.html; o relatório index.html permanece a entrada direta de consultas, inclusive URLs antigas e fragmentos. A verificação em navegador foi efetuada conforme complemento abaixo; a integração foi autorizada pelo responsável.

## Aceite e complemento de verificação (19/12/2026)

- Prévia privada RD-01.04 publicada; responsável autorizou prosseguir após apresentação do endereço para avaliação. Registro de homologação e autorização de integração.
- Verificação manual em navegador da mesma revisão: página inicial e paleta em desktop; consulta infantil Brasil 2025; São Paulo 2024, neonatal 7,52 por mil NV; série, padronização e mapa; retomada com contexto preservado, PT/EN/ES, Sobre, Como citar e relatório nacional histórico (sem UF). Todos esses percursos foram observados. A suíte local completa permaneceu indisponível (Chromium ausente), incluindo execução em 320/390/1280 px e PDF físico. Foi ajustada apenas a sincronização do teste: aguardar valor do shard real antes de alterar perfil; durante carga, a seleção pode ser reposta pelo relatório existente. Nenhum cálculo alterado.
- Reexecução nesta sessão: test_journey_entry.cjs, test_journey_navigation.cjs, test_baseline.cjs e audit_territorial_release.py --verify passaram. Os dados permanecem congelados.
- Commits de funcionalidade [3c0776a](https://github.com/cbeluzo/cbeluzo.github.io/commit/3c0776a33627e6cb77d5f80e7b1846f94f81868b) e [534ae21](https://github.com/cbeluzo/cbeluzo.github.io/commit/534ae2183ee3d513131acc3626e1b4f9253367a6) preservados (fast-forward, sem squash/force-push); versão 1.1 da especificação. Publicação GitHub Pages confirmada: [GitHub Pages 50549565620](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549565620) e [Validate Portal 50549566616](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549566616) concluídos com sucesso para [85c7307](https://github.com/cbeluzo/cbeluzo.github.io/commit/85c73078db6611a250b672c7624b4aceec213dd8). No navegador público: raiz redirecionou à introdução, módulo infantil Brasil 2025 expôs taxa neonatal 8,30 por mil NV e atalhos, retorno à entrada; as limitações de teste automatizado descritas acima permanecem.
- Rollback funcional: reverter primeiro commits documentais de homologação e publicação, depois 534ae21 e 3c0776a, em ordem inversa; preservar dados e histórico. Nenhuma autorização para implementação automática de RD-02.01.
