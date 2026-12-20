# Roadmap de evolução — Observatório da Mortalidade

| Controle | Valor |
|---|---|
| Identificador | OM-RD-001 |
| Revisão | 0.19 |
| Data | 20/12/2026 |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Situação | Plano de evolução registrado para revisão incremental; não autoriza implementação automática das fases. |
| Referência | [Especificação técnica OM-ET-001, v1.5](ESPECIFICACAO_TECNICA.md) — 101 IDs (86 originais + 4 da jornada + 2 do guia + 3 da exploração + 3 do glossário + 3 de contexto) |
| Linha de base funcional | [4ed6a18](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) |
| Linha de base documental | [67af6bb](https://github.com/cbeluzo/cbeluzo.github.io/commit/67af6bb1001195e11c41611609ee3961ca8f13ae) |

## 1. Visão e princípios

Evoluir o relatório interativo para uma plataforma de exploração científica, mantendo a integridade, a reprodutibilidade e a disponibilidade de todos os recursos já implementados. A ampliação das capacidades deve ser acompanhada pela redução de barreiras de descoberta, pela clareza do contexto de cada análise e pela orientação progressiva ao usuário. Não presumir que a mera presença de mais opções ou gráficos melhora a experiência.

1. **Divulgação progressiva:** a entrada apresenta objetivos de consulta e não uma lista exaustiva de filtros, indicadores ou módulos. Informações especializadas ficam acessíveis no momento em que são pertinentes.
2. **Dois percursos equivalentes:** orientação por perguntas para iniciantes e acesso direto ao relatório completo e aos módulos para usuários experientes; nenhum tutorial bloqueia a consulta.
3. **Contexto contínuo:** explicitar ano, território, grupo/causa quando aplicável, edição, unidade, fonte e condição preliminar; conservar os parâmetros nos links, idiomas, referências e exportações.
4. **Preservação da linha de base:** os 86 requisitos da v1.0 permanecem como referência. Não excluir módulos, indicadores, idiomas, páginas, formatos de exportação, dados ou metodologia. Preservar consultas parametrizadas existentes; qualquer mudança de comportamento inicial (RF-001/002/005) exige aprovação e documentação explícitas.
5. **Rigor científico:** cada nova medida exige protocolo metodológico, fontes, numerador, denominador compatível, elegibilidade, tratamento de dados faltantes, limitações, incerteza aplicável e validação independente. Não transformar ausência de informação em zero, não inventar exposições nem inferir causalidade.
6. **Implementação incremental:** um conjunto lógico de requisitos por entrega e commit isolado, com aprovação de escopo antes de programar, evidências antes da homologação e integração após aprovação. Novos IDs definitivos OM-RF/RN/RNF somente após especificação e aprovação, conforme OM-ET-001.
7. **Inclusão e desempenho:** PT/EN/ES, navegação por teclado, interfaces responsivas, carregamento sob demanda e sinalização de falhas; sem exigir cadastro para acessar os relatórios existentes.
8. **Neutralidade e privacidade:** o recurso segue independente e científico. Não publicar microdados ou registros potencialmente identificáveis. Métricas de usabilidade, se coletadas, necessitam protocolo, consentimento e proteção apropriados; não introduzir rastreamento de usuários por padrão.

Os IDs de entregas **RD-XX.YY** abaixo identificam planejamento e não são novos requisitos funcionais nem solicitações OM-CR aprovadas. Cada entrega deverá possuir solicitação de mudança própria antes de implementação, indicando IDs existentes afetados e novos requisitos autorizados. A priorização é ordinal; não há estimativa de prazo ou compromisso com recursos ainda não especificados.

## 2. Plano incremental e portões de aprovação

### Fase 01 — Experiência e usabilidade (prioridade imediata)

| ID | Entrega | Resultado esperado para revisão | Dependência |
|---|---|---|---|
| RD-01.01 | Diagnóstico da jornada vigente — **CONCLUÍDO; AVANÇO AUTORIZADO** | [OM-UX-001](UX_DIAGNOSTICO.md): inspeção de interface e código, cenários de uso, achados priorizados e lacunas de evidência. | Linha de base |
| RD-01.02 | Arquitetura de informação — **CONCLUÍDA; PROTOTIPAÇÃO AUTORIZADA** | [OM-UX-002](UX_ARQUITETURA.md): mapa de navegação, fluxos, contratos de entrada/retorno, preservação dos 86 requisitos, decisões e critérios de aceite. | Avanço autorizado após RD-01.01 |
| RD-01.03 | Protótipo navegável — **APROVADO** | [OM-UX-003, commit 447353d](https://github.com/cbeluzo/cbeluzo.github.io/blob/447353de9b132b440b698c29c9f78989b8450c54/mortalidade/prototipo-jornada/README.md): HTML autônomo responsivo, PT/EN/ES, exemplos reais congelados e links para a plataforma vigente, na branch isolada. | Prototipação autorizada após RD-01.02 |
| RD-01.04 | Integração da nova entrada — **PUBLICADA** | [OM-CR-001](JORNADA_OM_CR_001.md): entrada orientada, navegação contextual e cores por funcionalidade; aceite pelo responsável; integração fast-forward e publicação pública confirmada. | Aceite RD-01.03 |

**Portão:** não avançar à próxima etapa sem a revisão da anterior. O contrato de entrada foi homologado em RD-01.04: pasta vazia abre a apresentação; consultas e index.html explícito preservam o modo relatório. A edição histórica nacional 2.5 permanece acessível. Oferecer o relatório histórico por acesso explícito, preservando links antigos, inclusive âncoras e consultas sem UF. Documentar alegações e estado em cada versão.

### Fase 02 — Orientação e descoberta (prioridade alta)

| ID | Entrega | Escopo e condição de aceite sugeridos |
|---|---|---|
| RD-02.01 | Guia de primeiros passos — **PUBLICADA** | Explicação breve e dispensável da plataforma, das fontes e dos objetivos; orientações reapresentáveis voluntariamente. |
| RD-02.02 | Exploração guiada — **PUBLICADA** | Percursos exemplificados: causas de morte, infantil/neonatal, comparação territorial, série histórica, padronização. Escolhas explícitas e link final ao relatório exato, sem cálculos paralelos. |
| RD-02.03 | Glossário e ajuda contextual — **PUBLICADA** | Definições claras de causa básica, taxa, proporção, exposição, IC, qualidade e padronização. Links à metodologia; não suprimir ressalvas necessárias. |
| RD-02.04 | Avaliação formativa — **ADIADA POR DECISÃO DO RESPONSÁVEL** | Testes de tarefas com usuários mediante protocolo e anuência; iterar sobre resultados observados, e não sobre suposições. |

Dependência: arquitetura e protótipo aprovados; integração progressiva somente mediante autorização.

**Escopo aprovado, implementado e publicado — RD-02.01 ([OM-CR-002](GUIA_OM_CR_002.md)).** Oferecer a opção Guia de utilização existente como ajuda voluntária, com percurso curto: (1) finalidade e fontes SIM/SINASC/IBGE; (2) escolha do objetivo mediante exemplos; (3) como definir ano, território e perfil; (4) interpretar contagem, proporção, taxa, unidade, preliminaridade e IC com links à metodologia; (5) exportar, recuperar a consulta e citar. Manter a página inicial sem tutoriais automáticos; o guia será acionado pelo usuário, dispensável, reabrível e preservará o contexto. Usar as cores da família correspondente, os três idiomas e os módulos existentes, sem adicionar cálculos, bibliotecas analíticas, telemetria, armazenamento pessoal ou filtros. O critério de aceite será localizar o primeiro resultado correto seguindo um exemplo e retornar à análise sem perda de parâmetros, com teste em desktop/celular, teclado, PT/EN/ES e regressão; a avaliação com usuários será RD-02.04. Atribuir OM-CR e novos IDs de requisito somente após aprovação do escopo.

### Fase 03 — Ambiente de exploração e reprodução (prioridade alta)

| ID | Entrega | Escopo e condição de aceite sugeridos |
|---|---|---|
| RD-03.01 | Contexto e filtros integrados — **PUBLICADA** | Componente coerente de ano, região/UF e grupo; troca entre módulos sem perder o recorte. Padronização continua explicitamente todas as idades. Respeitar o significado das causas selecionadas independentemente por módulo. |
| RD-03.02 | Busca CID-10 e agrupamentos — **EM PROPOSTA; AGUARDA REVISÃO** | Busca por código/descrição, termos localizados e agrupamentos compatíveis com a base. Não prometer cobertura total da CID-10; distinguir catálogo de rótulos, contagens completas e residuais. |
| RD-03.03 | Compartilhamento e conservação da consulta | Facilitar cópia de URL e reprodução no recorte exato; preservar parâmetros e hashes, sem confundir a funcionalidade nova com URL parametrizada já disponível. |
| RD-03.04 | Relatórios personalizados | Seleção explícita de módulos/perfis e exportações; manter CSV e PDF completos atuais. O documento deve conservar unidade, denominador, edição, fontes e limitações de cada recorte. |

### Fase 04 — Novas dimensões analíticas (prioridade intermediária)

| ID | Entrega | Escopo e condição metodológica prévia |
|---|---|---|
| RD-04.01 | Estratificação por sexo | Avaliar microdados SIM, SINASC e projeções IBGE por sexo, idade, território e ano. Tratar ignorados e assegurar compatibilidade do denominador específico. |
| RD-04.02 | Agrupamentos de causas | Definir capítulos e listas CID-10 versionados, regras de não sobreposição e documentação de códigos residuais. Distinguir análise de causa básica de causas múltiplas. |
| RD-04.03 | Raça/cor e desigualdades | Estudar completude e disponibilidade de exposições estratificadas comparáveis. Quando inadequadas, limitar-se a medidas de composição explicitamente rotuladas, sem gerar taxas inválidas. |
| RD-04.04 | Outras dimensões e cruzamentos | Avaliar escolaridade, estado civil ou outras dimensões; investigar possíveis riscos de células pequenas, critérios de publicação, dependência de denominadores e custos computacionais. |

### Fase 05 — Aprofundamento epidemiológico e demográfico

| ID | Entrega | Escopo e condição metodológica prévia |
|---|---|---|
| RD-05.01 | APVP/YLL | Definir medida, limite etário ou expectativa padrão, tratamento de idades agrupadas/ignoradas, perdas por causa e interpretação. Não tratar APVP e YLL como medidas intercambiáveis sem definição. |
| RD-05.02 | Mortalidade por causas evitáveis | Escolher lista validada e versionada, domínio etário, códigos, categorias, unidades e periodicidade. |
| RD-05.03 | Excesso de mortalidade | Estabelecer contrafactual, período de referência, sazonalidade quando aplicável e medidas de incerteza; avaliar qualidade e alterações de cobertura. |
| RD-05.04 | Tendências e mudanças | Avaliar modelos, APC/AAPC ou Joinpoint quando adequado; pressupostos, observações necessárias, critérios de ajuste/validação e distinção observação/modelo. |
| RD-05.05 | Decomposição e desigualdades | Definir método de decomposição e medidas comparativas, com tratamento dos denominadores e diferenças de composição etária. |

Nenhum método listado acima integra a linha de base. Cada nova análise terá especificação científica, literatura de suporte, simulação ou referência independente e revisão do responsável antes da implementação.

### Fase 06 — Expansão e interoperabilidade (exploratória, longo prazo)

| ID | Entrega | Condição de viabilidade |
|---|---|---|
| RD-06.01 | Municípios e análise espacial | Avaliar códigos territoriais em tempo, série de populações, malhas, cobertura, exposição, estabilidade de células pequenas, privacidade e custo de armazenamento. |
| RD-06.02 | API de indicadores | Comparar opções estáticas e backend; contratos versionados, orçamento, segurança, disponibilidade e reprodutibilidade. Não retirar o GitHub Pages estático. |
| RD-06.03 | Integração com outros sistemas de saúde | Estudar proveniência, granularidade, vinculação exclusivamente conforme protocolo aprovado e interoperabilidade. |
| RD-06.04 | Consulta científica em linguagem natural | Estabelecer consulta sobre agregados verificáveis, rastreabilidade a filtros e fontes, proteção contra resultados inventados, validação e limites explícitos. |

A ordem das fases 04–06 pode ser revista segundo interesse científico, disponibilidade, evidências de uso e capacidade de desenvolvimento. O roadmap não promete API, IA, municípios ou novos indicadores antes de estudos de viabilidade.

**Escopo homologado e publicado — RD-02.02 ([OM-CR-003](EXPLORACAO_OM_CR_003.md)).** Distinguir o guia educacional de exemplos fixos (RD-02.01) de um percurso opcional que monta uma consulta real. Três passos: (1) selecionar o objetivo de investigação; (2) informar somente os parâmetros pertinentes ao objetivo, respeitando domínios e capacidades existentes (ano, território, grupo/componente, comparador quando aplicável; série no intervalo disponível 2010–2025 e padronização para todas as idades); (3) revisar a seleção efetiva, edição, unidade e preliminaridade antes de abrir o relatório/módulo pela URL canônica. Acionar a partir do guia, sem ampliar o conjunto de opções da página inicial; permitir voltar, cancelar/ignorar e acesso direto. Conservar idioma e contexto, distinguir ausência de informação e zero, não criar novos filtros de CID, estimadores, cálculos paralelos, telemetria ou dados. Aceite: PT/EN/ES, desktop/celular, teclado, parâmetros válidos/inválidos, equivalência entre consulta guiada e direta e regressão integral. Escopo aprovado pelo responsável em 19/12/2026. Implementação isolada na branch feature/mortalidade-exploracao; responsável homologou e autorizou integração em 19/12/2026; publicação confirmada. RD-02.03 foi homologada conforme registro abaixo.

**Escopo homologado e publicado — RD-02.03 ([OM-CR-004](GLOSSARIO_OM_CR_004.md)).** Criar glossário científico trilingue em página dedicada, com pesquisa textual local por termos e sinônimos, categorias e âncoras estáveis. Definições concisas e links de aprofundamento para a metodologia, fonte e referência já empregadas no Observatório; diferenciar contagem, proporção, taxa, denominador/exposição, causa básica e CID-10, mortalidade infantil/neonatal, taxa bruta versus padronizada, IC95% condicional, dado preliminar, idade/causa ignorada, ausência de denominador, zero e contagem pequena. Não introduzir interpretações clínicas, estatísticas novas ou substituir a metodologia. Acessar pelo guia e por ajuda contextual discreta (links textuais próximos aos indicadores/controles dos relatórios e módulos, sem janelas automáticas, sem caixas sobrepostas obrigatórias). Conservar consulta, módulos e idioma; retorno ao relatório e, onde tecnicamente possível, à seção correspondente. Nenhum novo cartão na entrada; navegação estática e leitura funcionam sem JS, busca local usa JS sem carregar datasets. Critérios de aceite: termos e fontes coerentes com contratos científicos vigentes, PT/EN/ES, links/âncoras válidos, pesquisa com e sem acentos e estado sem resultados, teclado/desktop/celular, contexto preservado e regressão. Escopo autorizado em 19/12/2026. Implementação em feature/mortalidade-glossario com 23 termos, cinco categorias e dez pontos de ajuda. Responsável homologou a prévia e autorizou integração em 19/12/2026; OM-ET-001 v1.4 consolida RF-065–067 (98 IDs). Publicação confirmada em 19/12/2026; RD-02.04 adiada pelo responsável, sem implementação ou coleta.

**RD-02.04 — avaliação formativa adiada pelo responsável em 19/12/2026; não iniciada.** Proposta preservada para eventual retomada: Elaborar protocolo de avaliação voluntária orientada a tarefas para pesquisadores, docentes, estudantes e profissionais, inicialmente em pequena amostra intencional; sem pretensão de representatividade estatística. Tarefas: localizar causas por idade; consultar mortalidade neonatal e interpretar unidade/denominador; comparar UFs, usar mapa e série; distinguir taxa bruta e padronizada; localizar uma definição e retomar o recorte; exportar/citar. Fixar consultas de referência e critérios objetivos de conclusão, registrar tempo, erros, pedidos de ajuda, desistências e comentários mediante anuência. Priorizar testes manuais em desktop/celular e teclado, PT/EN/ES, complementando a pendência de execução Playwright. Propor instrumento de registro minimizado, sem telemetria automática, microdados, identificadores pessoais ou envio de respostas para terceiros; revisão prévia de ética e proteção de dados quando aplicável. Entregáveis propostos: protocolo, roteiro de tarefas, formulário/planilha de registro e matriz priorizada de achados com evidências e critérios de correção, sem criar funcionalidade na homepage. Somente após aprovação do protocolo, condições de participação e encaminhamento institucional cabível, realizar sessões com participantes. Correções resultantes serão especificadas, avaliadas e autorizadas individualmente em novas alterações.

**Escopo homologado e publicado — RD-03.01 ([OM-CR-005](FILTROS_OM_CR_005.md)).** Barra de recorte recolhível no relatório territorial, sem novos controles na entrada. Mantém ano, território e perfil e os parâmetros específicos de cada módulo; ressalvas de 2010–2025 da série e todas as idades da padronização. Legado, dados, metodologia e exportações preservados. [7cb9f50](https://github.com/cbeluzo/cbeluzo.github.io/commit/7cb9f509eb065082fea1050bc267d824d49d84c2); aprovação e autorização de integração em 20/12/2026. Regressões repetidas com sucesso; auditoria e verificação desktop confirmadas. A tentativa da suíte Playwright não iniciou (binário Chromium indisponível); inspeção visual móvel e impressão pendentes. OM-ET-001 v1.5 consolida RF-068–070 (101 IDs). Publicação confirmada em 20/12/2026: [59e3557](https://github.com/cbeluzo/cbeluzo.github.io/commit/59e355717beaa9a4bb8bd70202557488015c863a); [GitHub Pages 50602920725](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602920725) e [Validate Portal 50602921883](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602921883) e [50602918813](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602918813), concluídos com sucesso em 20/12/2026. Navegador público confirmou SP 2024 neonatal (7,52 por mil nascidos vivos, dados verificados), abertura pelo teclado, seleção de 2023, atualização de URL e troca PT→EN→ES preservando recorte.

**Proposta para revisão — RD-03.02 (busca por CID-10; não iniciada).** Melhorar os seletores existentes de causa nos módulos de comparação/mapa, série e padronização, sem acrescentar recursos à página inicial. Controle de busca local por categoria de três caracteres (ex.: P36) e descrição localizada, aceitando acentos e maiúsculas/minúsculas; resultados filtrados por código/nome e opção de navegação por capítulo CID-10 quando mapeado. Códigos residuais SEM/INV identificados separadamente como não diagnósticos. O catálogo deve representar apenas categorias disponíveis na edição de dados e nas regras de cada módulo, sem prometer toda a CID-10, sem confundir ausência de registro/denominador com zero e sem redefinir o ranking de dez principais causas. Seleção explícita de uma categoria exata reutiliza o motor e as unidades/IC atuais; comparação e mapa compartilham causa pelo contrato existente, série e padronização preservam suas causas independentes. Agrupamento por capítulo nessa etapa é somente navegação/filtragem do catálogo: somas, taxas e IC por conjuntos de causas ficam para RD-04.02, após protocolo científico próprio. Busca dispensável, acessível por teclado, com estado vazio/limpar, PT/EN/ES, sem bibliotecas adicionais ou fetch de todos os recortes. Critérios: mesmos resultados ao selecionar pelos controles antigos e pela busca, recarga/idioma/URL estáveis, catálogos e residuais corretos, regressão de dados, desktop e móvel. Delimitar comportamento de zero, denominador ausente e indisponibilidade antes de implementar. Não alterar fontes, estimadores, CSV/PDF, interpretação científica ou legado. Nova CR, requisitos, branch, commit e homologação somente após aprovação específica do responsável.

## 3. Jornada alvo (hipótese a validar na fase 01)

Entrada: breve apresentação do Observatório, idiomas e finalidade. Pergunta principal: **O que você deseja investigar?** Opções orientadas por objetivos (causas, infantil/neonatal, comparação territorial, evolução histórica, análises especializadas e guia de uso). O caminho analítico seleciona os parâmetros indispensáveis; abre o módulo pertinente com contexto e acesso aos resultados. A ajuda contextual, metodologia e "Como citar" acompanham o recorte. Um acesso direto ao relatório integral deve servir ao usuário experiente, sem etapas obrigatórias. A arquitetura final e a organização do menu serão decididas em RD-01.02, e não neste documento.

### Preservação de capacidades existentes

| Capacidade atual | IDs de referência | Garantia a testar em alterações futuras |
|---|---|---|
| Ano, território, perfis, idioma, URL e edições | RF-001–008; RF-030; RF-050 | Consultas antigas, legado, três idiomas, estados inválidos e retorno ao recorte |
| Dados e carregamento | RF-009–018; RNF-001 | 16 arquivos nacionais, 528 agregados, hashes e carga sob demanda |
| Indicadores, qualidade, sensibilidade e exportações | RF-019–029 | Resultados e metodologia inalterados, CSV completo/perfil, PDF com todos os perfis |
| Comparação e mapa | RF-031–038 | Acesso direto, territórios/códigos, contexto, CSV e PDF |
| Série temporal | RF-039–042 | 16 anos, métricas, lacunas e exportação |
| Padronização | RF-043–047 | Todas as idades, pesos, IC, estratos e exportações |
| Autoria, fontes, citação e publicação | RF-048–056 | Sobre, estilos, exports bibliográficos, hashes e GitHub Pages |

IDs abreviados nesta tabela correspondem ao prefixo OM-. Regras científico-metodológicas RN-001–020 e requisitos não funcionais RNF-001–010 também permanecem sujeitos à regressão.

## 4. Avaliação de usabilidade

Definir tarefas e critérios observáveis antes de testar o protótipo. As métricas são propostas, e não resultados já aferidos em amostra de usuários:

| Dimensão | Indicador proposto | Critério de observação |
|---|---|---|
| Aprendizagem | Taxa de conclusão independente da primeira tarefa | Conclusão correta sem assistência do avaliador |
| Eficiência | Tempo até primeiro resultado correto e ações requeridas | Mediana e distribuição por perfil/tarefa; não confundir com tempo de processamento |
| Descoberta | Êxito ao localizar comparação, mapa, séries, padronização e metodologia | Localização com e sem instrução; registrar desorientação e tentativas |
| Compreensão | Correção da interpretação de unidade, denominador, preliminaridade e IC | Perguntas de interpretação com gabarito previamente definido |
| Contexto | Taxa de sucesso ao recuperar e compartilhar consulta | Ano, território, perfil, causa, idioma e edição preservados |
| Acessibilidade | Navegação por teclado, clareza dos rótulos, foco e layout | Verificações em múltiplas larguras, sem alegar certificação WCAG |
| Satisfação | Escala de satisfação e comentários qualitativos | Registrar instrumento, amostra, condições e limitações |

Propor pelo menos três perfis para avaliação futura: iniciante sem familiaridade com SIM, estudante/docente e pesquisador experiente. A validação com participantes deve ser aprovada separadamente (protocolo, recrutamento, consentimento, proteção dos registros e forma de análise). Para um eventual artigo científico, avaliar requisitos éticos/institucionais aplicáveis antes do estudo. Não coletar telemetria automática sem aprovação.

## 5. Governança, aceite e histórico

- Etapa de diagnóstico/documentação: pode registrar evidências sem mudança de aplicação; não confundir entrega do diagnóstico com aceite dos achados.
- Antes de cada implementação: apresentar a especificação (incluindo OM-CR, requisitos afetados, novos IDs, critérios e riscos) e obter autorização expressa.
- Depois de implementar: apresentar diff, versões, evidências, regressão, limitações e SHA; aguardar homologação e autorização de integração. Atualizar OM-ET-001 de forma rastreável.
- Se a entrega for rejeitada ou repriorizada: manter registro da decisão e estado; usar commits separados e reversão por Git, sem reescrita do histórico.
- A fase 01 deve resultar em navegação que conserve os caminhos técnicos existentes e não gere cálculo científico novo.
- Estados: **PROPOSTA**, **EM DIAGNÓSTICO**, **EM REVISÃO**, **APROVADA PARA IMPLEMENTAÇÃO**, **EM IMPLEMENTAÇÃO**, **EM HOMOLOGAÇÃO**, **HOMOLOGADA**, **PUBLICADA**, **ADIADA/CANCELADA**. O diagnóstico pode ser concluído e submetido sem promover funcionalidades a implementadas.

| Revisão | Data | Registro |
|---|---|---|
| 0.1 | 19/12/2026 | Registro do roadmap geral discutido com o responsável. RD-01.01 iniciado; diagnóstico submetido à revisão em [OM-UX-001](UX_DIAGNOSTICO.md). Aguardar aprovação antes de RD-01.02; nenhuma mudança na aplicação. |
| 0.2 | 19/12/2026 | Responsável autorizou avanço à RD-01.02; [proposta OM-UX-002](UX_ARQUITETURA.md) submetida à revisão. Aguardar aprovação antes de RD-01.03. Nenhuma alteração em código ou dados. |
| 0.3 | 19/12/2026 | Responsável autorizou RD-01.03. Protótipo OM-UX-003 submetido à revisão na branch feature/mortalidade-jornada-prototipo, sem alteração em produção. Aguardar autorização antes de RD-01.04. |
| 0.4 | 19/12/2026 | Protótipo aprovado; implementação RD-01.04 autorizada, incluindo diferenciação de cores por funcionalidade. Candidato em feature/mortalidade-jornada; aguardar homologação e autorização de integração. |
| 0.5 | 19/12/2026 | OM-CR-001 homologada após apresentação da prévia; verificação manual em navegador, regressões e autorização de integração. OM-ET-001 v1.1; RD-02.01 retorna à revisão de escopo antes de implementar. |
| 0.6 | 19/12/2026 | RD-01.04 publicada: revisão [85c7307](https://github.com/cbeluzo/cbeluzo.github.io/commit/85c73078db6611a250b672c7624b4aceec213dd8), [GitHub Pages 50549565620](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549565620) e [Validate Portal 50549566616](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549566616) concluídos com sucesso; página inicial e módulo infantil conferidos no site público. RD-02.01 permanece em proposta. |
| 0.7 | 19/12/2026 | RD-02.01 autorizada; [OM-CR-002](GUIA_OM_CR_002.md) implementada e verificada em branch de homologação. Aguardar aceite e integração; RD-02.02 não iniciada. |
| 0.8 | 19/12/2026 | RD-02.01 homologada pelo responsável; integração autorizada; OM-ET-001 v1.2 (92 IDs); [c0102dd](https://github.com/cbeluzo/cbeluzo.github.io/commit/c0102ddbb34265af68ed8f061b153c455c137069); regressões repetidas. RD-02.02 em proposta para revisão, não iniciada. |
| 0.9 | 19/12/2026 | RD-02.01 publicada em [906d47a](https://github.com/cbeluzo/cbeluzo.github.io/commit/906d47a2da97fc074eaa9142c99890dbffbaa0d4); [GitHub Pages 50553333209](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553333209) e [Validate Portal 50553334363](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553334363) e [50553330553](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553330553) concluídos com sucesso. Navegador público confirmou guia, exemplo neonatal SP 2024 e retorno contextual. RD-02.02 permanece em proposta, aguardando aprovação. |
| 0.10 | 19/12/2026 | RD-02.02 autorizada; OM-CR-003 implementada e testada na branch de homologação. Reservados RF-062–064; a especificação 1.2 publicada (92 IDs) permanece inalterada até o aceite. RD-02.03 não iniciada. |
| 0.11 | 19/12/2026 | RD-02.02 homologada e integração autorizada; OM-ET-001 v1.3 (95 IDs), [4890d62](https://github.com/cbeluzo/cbeluzo.github.io/commit/4890d6257fb56bd8f743cd18c23b97a58fdd5f37); regressões repetidas. RD-02.03 em proposta, aguardando revisão. |
| 0.12 | 19/12/2026 | RD-02.02 publicada em [55d6856](https://github.com/cbeluzo/cbeluzo.github.io/commit/55d6856d3698274831623eacd78ad3f3017ea7bc); [GitHub Pages 50555591076](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555591076) e [Validate Portal 50555592452](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555592452) e [50555589214](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555589214) concluídos com sucesso. Navegador público confirmou acesso e consulta neonatal SP 2024, com retorno contextual. RD-02.03 em proposta, aguardando aprovação. |
| 0.13 | 19/12/2026 | RD-02.03 autorizada; [OM-CR-004](GLOSSARIO_OM_CR_004.md) implementada em branch de homologação. Aguardar aceite e integração; OM-ET-001 v1.3 (95 IDs) inalterada; RF-065–067 reservados. RD-02.04 não iniciada. |
| 0.14 | 19/12/2026 | RD-02.03 homologada pelo responsável e integração autorizada; [8e0d965](https://github.com/cbeluzo/cbeluzo.github.io/commit/8e0d965ec9d99bf2a77340a8a98d51e3dbf73fd0); OM-ET-001 v1.4 (98 IDs); testes repetidos. RD-02.04 aguarda aprovação do escopo; nenhuma implementação iniciada. |
| 0.15 | 19/12/2026 | RD-02.03 publicada em [5931acf](https://github.com/cbeluzo/cbeluzo.github.io/commit/5931acf24ff4899247ada8544113e539563d8867); [GitHub Pages 50563198161](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563198161) e [Validate Portal 50563199409](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563199409) e [50563197787](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563197787) concluídos com sucesso; busca, idiomas e retorno à consulta neonatal SP 2024 conferidos no site público. RD-02.04 em proposta para revisão do protocolo, sem implementação ou coleta. |
| 0.16 | 19/12/2026 | Responsável optou por pular RD-02.04 neste ciclo; etapa adiada, não concluída e sem coleta. RD-03.01 proposta para revisão, sem implementação. OM-ET-001 v1.4, 98 IDs, permanece inalterada. |
| 0.17 | 19/12/2026 | RD-03.01 autorizada e implementada em branch isolada ([OM-CR-005](FILTROS_OM_CR_005.md)); RF-068–070 reservados; aguardando homologação. RD-02.04 continua adiada. |
| 0.18 | 20/12/2026 | RD-03.01 homologada e integração autorizada ([7cb9f50](https://github.com/cbeluzo/cbeluzo.github.io/commit/7cb9f509eb065082fea1050bc267d824d49d84c2)); OM-ET-001 v1.5, 101 IDs permanentes; regressões e auditoria aprovadas, teste visual móvel pendente. RD-03.02 em proposta, sem implementação. |
| 0.19 | 20/12/2026 | RD-03.01 publicada e verificada: [59e3557](https://github.com/cbeluzo/cbeluzo.github.io/commit/59e355717beaa9a4bb8bd70202557488015c863a); [GitHub Pages 50602920725](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602920725) e [Validate Portal 50602921883](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602921883) e [50602918813](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50602918813), concluídos com sucesso em 20/12/2026. OM-ET-001 v1.5, 101 IDs. RD-03.02 em proposta, revisão pendente. |
