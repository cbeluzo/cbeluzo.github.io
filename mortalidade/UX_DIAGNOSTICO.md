# Diagnóstico da jornada atual — Observatório da Mortalidade

| Controle | Valor |
|---|---|
| Identificador | OM-UX-001 |
| Entrega do roadmap | [RD-01.01 — diagnóstico](ROADMAP.md) |
| Revisão | 0.1 |
| Data | 19/12/2026 |
| Estado | Diagnóstico submetido à revisão do responsável; recomendações não implementadas |
| Linha de base funcional inspecionada | [4ed6a18](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) |
| Requisitos de referência | [OM-ET-001](ESPECIFICACAO_TECNICA.md), em particular RF-001–008, RF-019–055, RN-005, RNF-004–005 e RNF-009–010 |

## 1. Procedimento e limites

Avaliação exploratória de arquitetura de informação, navegação, saliência, contexto analítico e transparência metodológica, baseada em:
- leitura da implementação HTML/JavaScript em PT e dos contratos localizados (index.html, territorial_filter.js, territorial_report.js, módulos analíticos e project_navigation.js);
- inspeção em navegador real do endereço [público](https://cbeluzo.github.io/mortalidade/) em português, janela de 1363 × 936 pixels CSS, escala e contexto observados na sessão;
- medição de elementos renderizados, posições aproximadas em relação ao topo do documento, dimensão de rolagem e controles interativos com caixa visível no viewport inicial;
- percurso efetivamente realizado: abrir sem parâmetros → entrar em Brasil territorial v1 → selecionar 2024 → São Paulo → perfil neonatal;
- leitura das evidências históricas de testes de responsividade, localização, acessibilidade parcial e exportações, mapeadas na [especificação](ESPECIFICACAO_TECNICA.md).

O diagnóstico **não é um estudo empírico de usabilidade com participantes**, não mede abandono, tempo médio de usuários, compreensão real ou satisfação. As dificuldades e prioridades são hipóteses de risco derivadas de observação e inspeção, não resultados generalizáveis. Não houve reexecução móvel nesta sessão: o Chromium local não estava disponível de forma funcional; os testes históricos em 390 px e outras larguras continuam documentados, mas a próxima avaliação visual deverá incluir celular real ou emulação funcional. Não houve execução integral dos testes de regressão, download de CSV ou impressão nesta entrega de documentação. A avaliação não é certificação de acessibilidade. Medidas de posição são específicas da janela, dos dados, do idioma e da renderização observada.

## 2. Jornada efetivamente observada

### 2.1 Abertura sem parâmetros — edição nacional 2.5

A página inicial abre o relatório nacional de 2025 (dados preliminares), com seletor de ano, seletor territorial rotulado Brasil, navegação por âncoras (Visão geral / Infantil e neonatal / Perfis etários / Metodologia / Referências), Sobre, Como citar e bandeiras PT/EN/ES. O cabeçalho apresenta quatro ações principais: Explorar perfis etários, Brasil · base territorial v1, Exportar resultados CSV, Imprimir relatório/PDF. Imediatamente abaixo estão os cartões de óbitos, nascidos vivos e taxas infantil/neonatal.

Na sessão, a primeira janela contém 17 controles interativos (11 links do topo, 2 seletores e 4 ações do cabeçalho). O ranking nacional começa após a primeira janela. Não existe entrada explícita por objetivo de investigação, guia de primeiros passos ou catálogo geral dos módulos. A edição nacional é útil e continua sendo requisito; o problema potencial é ela funcionar como entrada única sem explicar a distinção entre edições e as possibilidades da territorial.

### 2.2 Acesso à edição territorial v1

Ao clicar no botão Brasil · base territorial v1, o navegador passa para [Brasil territorial, 2025, grupo 0–4](https://cbeluzo.github.io/mortalidade/?ano=2025&uf=0&grupo=0). O seletor continua exibindo Brasil, mas a edição, a disponibilidade de módulos e a regra de denominador do perfil 0–4 mudam conforme OM-ET-001 (RN-005). O contexto identifica a edição territorial. O menu por âncoras nacional fica oculto; Sobre, Como citar e os idiomas permanecem. Há ação para retornar à versão nacional 2.5 (legado). Comparação, mapa, série histórica e padronização ficam disponíveis abaixo do gráfico etário e do perfil selecionado; os três painéis de comparação, série e padronização começam recolhidos.

| Elemento/medida | Nacional 2.5 (px) | Brasil territorial v1 (px) |
|---|---:|---:|
| Altura do viewport | 936 | 936 |
| Altura total do documento na observação | 6.927 | 4.135 |
| Controles interativos com caixa no viewport inicial (contagem) | 17 | 11 |
| Início da lista do ranking nacional | 965 | — |
| Seção infantil/neonatal nacional | 1.676 | — |
| Seletor de perfil (correspondente à edição) | 2.375 | 1.478 |
| Botão comparar territórios | — | 2.719 |
| Botão mapa por UF | — | 2.719 |
| Botão consultar série histórica | — | 2.807 |
| Botão consultar taxas padronizadas | — | 2.896 |
| Início da metodologia territorial | — | 2.984 |

Posições são coordenadas aproximadas do topo da caixa renderizada no documento, não quantidade de cliques nem tempo de acesso. A posição dos módulos varia com o grupo, idioma, conteúdo, janela e abertura dos painéis. O acesso direto por URL é possível pelos contratos atuais. Os quatro módulos territoriais estão disponíveis; a questão é a **descoberta** a partir da entrada padrão.

### 2.3 Consulta de teste — mortalidade neonatal em São Paulo, 2024

Após acessar a edição territorial, foram selecionados ano 2024, UF 35 (São Paulo) e grupo neonatal. O relatório exibiu taxa neonatal **7,52 por mil nascidos vivos**, grupo Mortalidade neonatal (0–27 dias), e URL [reproduzível](https://cbeluzo.github.io/mortalidade/?ano=2024&uf=35&grupo=neonatal). Os links de Português, English e Español continham os três parâmetros, assim como o link [Como citar](https://cbeluzo.github.io/mortalidade/citar.html?ano=2024&uf=35&grupo=neonatal). Os quatro controles de módulos ficaram disponíveis. Este é um exemplo de verificação de navegação e contexto, não recálculo independente do indicador.

### 2.4 Percursos representativos

| Tarefa pretendida | Percurso existente | Evidência desta entrega |
|---|---|---|
| Identificar as dez causas mais frequentes no Brasil em 2025 | Abrir entrada; Visão geral e ranking | Observado no navegador |
| Perfil neonatal de São Paulo em 2024 | Acesso territorial, selecionar ano/UF e grupo | Percurso executado, URL e valor conferidos |
| Comparar territórios ou abrir mapa | Acesso territorial; grupo e módulo abaixo do perfil (mapa ligado à comparação) | Controles observados; funcionamento anteriormente validado em T12/T13/T15 |
| Investigar evolução histórica | Acesso territorial; grupo e seção Série histórica abaixo do perfil | Controle observado; funcionamento anteriormente validado em T14/T15 |
| Consultar taxa padronizada | Acesso territorial; seção Mortalidade padronizada por idade | Controle observado; funcionamento anteriormente validado em T18/T15; taxa de todas as idades, não do grupo ativo |
| Citar o recorte | Menu Como citar conserva parâmetros | Link contextual observado; geração/exportação testadas na linha de base T17 |
| Exportar CSV ou PDF | Ações de exportação da edição atual e de módulos carregados | Ações principais observadas; arquivos físicos não produzidos nesta sessão |
| Retornar à edição histórica | Versão nacional 2.5 (legado) | Controle observado; comportamento documentado em RF-002/030 |

## 3. Achados e recomendações

Classificação qualitativa: **P1** — priorizar na arquitetura por risco de impedir descoberta ou interpretação adequada; **P2** — melhorar orientação/continuidade, sem evidência de indisponibilidade funcional; **P3** — avaliar com usuários ou verificações adicionais. Não foram atribuídas classificações de falhas críticas de dados; o escopo é arquitetura e usabilidade.

| ID do achado | Prioridade | Evidência/risco | Recomendação para especificar (não implementada) | Referências |
|---|---|---|---|---|
| OM-UX-A01 | P1 | Entrada padrão é a versão nacional; comparação, mapa, série e padronização não aparecem nesse modo. Um visitante pode concluir que não existem. | Entrada orientada a objetivos com acesso explícito às capacidades territoriais e nacionais. Manter caminho direto, sem tutorial compulsório. | RF-001–003, 030–047 |
| OM-UX-A02 | P1 | Dois modos exibem Brasil e versões distintas; o 0–4 tem denominadores diferentes. O rótulo “base territorial v1” pressupõe conhecimento da arquitetura. | Nomear a finalidade de cada edição em linguagem de usuário, mostrar edição/unidade junto aos resultados e preservar explicitamente o acesso ao legado. Não substituir medidas nem recalcular dados. | RF-002/008/022/030, RN-005 |
| OM-UX-A03 | P1 | Módulos territoriais começam abaixo de 2.700 px no viewport inspecionado; menu nacional por âncoras deixa de aparecer. | Criar navegação contextual coerente por tarefa/módulo e atalhos para os recursos existentes; preservar ajuda, citações e links diretos. | RF-004–005/031–047/050 |
| OM-UX-A04 | P1 | 17 controles renderizados na janela inicial nacional, quatro KPIs e início de nova seção; ações de exportação competem com escolhas iniciais. | Separar descoberta/seleção de resultados e ações de exportação. Manter indicadores e exports no relatório, e acesso direto ao relatório completo. Propor versão compacta da entrada. | RF-019–029, RNF-005 |
| OM-UX-A05 | P2 | Padronização usa todas as idades, mesmo quando perfil etário ativo é outro; comparação e série operam sobre perfil corrente com causas independentes. | Mostrar contexto compartilhado e contexto específico de forma explícita, com unidade, escopo de idade e causa junto ao módulo; não sincronizar automaticamente seleções com significados distintos. | RF-031–047, RN-005 |
| OM-UX-A06 | P2 | Há abundante metodologia técnica e de qualidade na página, mas ausência de onboarding/glossário orientado a perguntas. | Criar guia dispensável e ajuda contextual curta com expansão para método completo. Priorizar leitura de taxa, proporção, IC, dados preliminares, limitações e diferenças entre edições. | RF-023–027/055 |
| OM-UX-A07 | P2 | URLs e links preservam recorte, mas a função de copiar/compartilhar a consulta não se destaca no relatório. O código atual usa replaceState, não um passo de histórico por filtro. | Estudar ação explícita de compartilhar/reproduzir recorte e transição entre módulos; não multiplicar histórico por cada clique sem estudo. Manter política de parâmetros, idioma e citações. | RF-005/050–054 |
| OM-UX-A08 | P2 | Link de marca retorna ao site geral, não existe entrada própria orientada a objetivos. | Definir semântica clara de Início do Observatório, voltar ao site, retorno da consulta e conservação de parâmetros. | RF-005/008/050/056 |
| OM-UX-A09 | P3 | Nesta avaliação não se mediram telas móveis, toque, teclado completo ou usuários reais; existem testes históricos, mas não evidência contemporânea de uso. | Planejar verificação de 320, 390, 768 e ≥1280 px, foco, ordem de tabulação, leitor de tela, estados de erro e testes de tarefas com iniciantes/experientes. | RNF-004/005 |

Os IDs OM-UX-Axx identificam achados de diagnóstico, não defeitos confirmados por participantes, novos requisitos aprovados ou commits de implementação. As referências abreviadas correspondem aos IDs OM-ET-001.

## 4. Pontos fortes a preservar

- Seleção de 16 anos, 33 territórios, perfis etários e componentes neonatais.
- Aviso de edição/preliminaridade, unidade explícita, fontes, métodos, qualidade e sensibilidade.
- Acesso aos quatro módulos territoriais com carregamento sob demanda e controles independentes.
- URLs reproduzíveis, manutenção do contexto entre idiomas e links de autoria/citação.
- Exportações completas e específicas, impressão técnica e documentação científica.
- Acesso histórico ao nacional 2.5, incluindo seus denominadores próprios e dados imutáveis; referência territorial v1 distinta.
- Ausência de exigência de cadastro, manutenção de agregados e não publicação de microdados.

A reorganização deve reduzir carga na entrada, **não reduzir o conjunto de recursos**. Toda funcionalidade existente deve ter localização identificada no mapa de navegação da etapa RD-01.02 e critérios de regressão fundamentados em OM-ET-001.

## 5. Próximo portão de decisão — RD-01.02

Proposta para revisão do responsável: tratar a entrada como um hub de objetivos com seis caminhos (causas, infantil/neonatal, comparação territorial, evolução histórica, análises avançadas e guia), mantendo acesso direto ao relatório integral. Para tarefas de análise territorial, propor a edição territorial v1 como referência inicial, pois reúne os módulos atuais; oferecer nacional 2.5 de forma explícita como acervo histórico, sem eliminar suas rotas. Esta escolha **não está implementada** e não implica mudar o significado de URL atualmente publicado.

A etapa RD-01.02 deverá detalhar e apresentar para aprovação:
1. Mapa da plataforma, hierarquia de navegação e destino de cada recurso atual (86 requisitos), com menu consistente em PT/EN/ES.
2. Fluxos: primeiro acesso, acesso experiente, retorno, comparação, neonatal, exploração de séries e padronização, citação/exportação.
3. Contrato de entrada e compatibilidade: URL sem parâmetros, consulta antiga com ano/grupo sem UF, consulta territorial, links com âncora do relatório nacional, idiomas, referências citáveis e parâmetros inválidos.
4. Escolhas iniciais e contexto mínimo; quando exibir filtros, ajuda, fontes, qualidade, ações CSV/PDF e edição. Decidir comportamento sem JS e em falha de carga.
5. Critérios de aceite e roteiro de verificação; aqui se discutem requisitos impactados e decisões, **sem implementar HTML/JS antes da aprovação da arquitetura/protótipo**.

Sugerimos avaliar a hipótese de entrada orientada a objetivos primeiro, preservando atalhos a todos os recursos e evitando uma segunda hierarquia de navegação concorrente. A definição de rotas e a política de apresentação de edições devem ser aprovadas antes de alterar RF-001/002/005. Nenhum novo ID funcional foi criado por este diagnóstico.
