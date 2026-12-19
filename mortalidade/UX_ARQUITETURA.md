# Arquitetura de informação proposta — Observatório da Mortalidade

| Controle | Valor |
|---|---|
| Identificador | OM-UX-002 |
| Entrega do roadmap | RD-01.02 — arquitetura de informação |
| Revisão | 0.1 |
| Data | 19/12/2026 |
| Estado | **EM REVISÃO** — proposta de arquitetura, sem implementação |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Insumos | [Roadmap OM-RD-001](ROADMAP.md), [Diagnóstico OM-UX-001](UX_DIAGNOSTICO.md) |
| Linha de base dos requisitos | [OM-ET-001 v1.0](ESPECIFICACAO_TECNICA.md) — 86 requisitos existentes |
| Linha de base documental do diagnóstico | [c2d7b78](https://github.com/cbeluzo/cbeluzo.github.io/commit/c2d7b78dd34c1d000563922c96c5f53879d26f1e) |

## 1. Objetivo e decisões submetidas à revisão

A proposta separa descoberta de recursos, realização da consulta, interpretação científica e reprodução do resultado. A entrada deve responder o que é o Observatório e o que é possível investigar, sem abrir todos os painéis ou apresentar um formulário complexo. A área de exploração usa os módulos existentes e mantém a navegação direta para pesquisadores experientes. Não há remoção de indicadores, cálculos, documentos, idiomas ou exportações; tampouco um novo método científico nesta fase.

A arquitetura recomendada foi derivada dos achados OM-UX-A01 a A09. Os identificadores ARQ-01 a ARQ-09 identificam **decisões propostas**, não novos requisitos OM-RF/RN/RNF ou solicitações de mudança já aprovadas. O responsável pode aprovar, revisar ou rejeitar cada decisão antes da etapa de protótipo.

| ID | Decisão recomendada | Racional e alternativa |
|---|---|---|
| ARQ-01 | Entrada canônica sem parâmetros torna-se página de descoberta. | Atende ao primeiro acesso. Alternativa: manter entrada atual e criar página de apresentação separada; menor impacto, mas dificulta descoberta por quem já acessa a URL pública. |
| ARQ-02 | Exibir quatro objetivos principais, com padronização/guia e acesso direto como caminhos complementares, sem exigir tutorial. | Reduz opções concorrentes e mantém os seis caminhos propostos inicialmente. |
| ARQ-03 | Edição territorial v1 é referência para **novas** consultas iniciadas pelo hub; acesso nacional 2.5 explícito e permanente. | Territorial reúne os módulos. Preservar consulta nacional sem UF e destacar denominadores distintos. |
| ARQ-04 | Uma área de relatório, com contexto visível e navegação por módulo; não criar aplicações duplicadas. | Reutiliza a implementação e os cálculos já testados e permite alternar percursos. |
| ARQ-05 | Contexto compartilhado e contexto específico separados; retomar consulta anterior via URL. | Ano/território/grupo quando pertinentes; causa própria de cada módulo; padronização de todas as idades. |
| ARQ-06 | Metodologia, qualidade, fontes e citação próximas do resultado e acessíveis pelo menu. | Ajuda resumida não substitui documentação técnica completa. |
| ARQ-07 | Preservar URLs antigas e âncoras; somente a entrada inicial sem parâmetros merece mudança explicitamente aprovada. | Evitar quebra de referências, favoritos e citações; política abaixo. |
| ARQ-08 | Carregar módulos e dados apenas quando necessários; experiência estática sem cadastro. | A entrada não deve fazer download das bases analíticas. |
| ARQ-09 | Alias de navegação, foco e estados equivalentes nos três idiomas, incluindo tela pequena e teclado; avaliação antes de integração. | Descoberta e acessibilidade não se reduzem ao layout desktop. |

A decisão mais sensível é ARQ-01/03/07: a raiz vazia atualmente abre o Brasil nacional 2025, portanto a proposta é **uma alteração explícita em RF-001/002**, não uma preservação literal desse comportamento. Os endereços parametrizados, o relatório nacional histórico e seus dados permanecem com a semântica anterior. Se o responsável preferir não mudar a raiz, adotar a alternativa de página introdutória independente e revisitar os links externos de divulgação.

## 2. Mapa lógico da plataforma

O diagrama representa hierarquia e destinos lógicos, não necessariamente documentos HTML separados. Relatório e módulos podem continuar na página já existente; o protótipo avaliará a forma de apresentação, sem criar um segundo motor de cálculo.

    Observatório da Mortalidade
    ├── Início — descoberta
    │   ├── Causas de morte e perfis etários
    │   ├── Mortalidade infantil e neonatal
    │   ├── Comparar territórios
    │   │   └── Mapa por UF (atalho direto também disponível)
    │   ├── Evolução histórica
    │   ├── Análise avançada — padronização por idade
    │   ├── Guia de uso — orientação introdutória
    │   ├── Relatório completo — territorial v1
    │   ├── Relatório nacional histórico — versão 2.5
    │   └── Retomar consulta (somente se recebido contexto válido)
    ├── Área de análise — relatório e módulos existentes
    │   ├── Visão geral
    │   ├── Perfis de idade / infantil e neonatal
    │   ├── Comparação geográfica
    │   ├── Mapa por UF
    │   ├── Série histórica
    │   ├── Padronização por idade
    │   ├── Interpretação, qualidade e sensibilidade
    │   ├── Exportação do recorte / módulo / relatório completo
    │   └── Metodologia, fontes, auditoria e reprodutibilidade
    ├── Sobre — autoria, motivação e referências acadêmicas
    ├── Como citar — edição ou consulta, formatos e exportação
    └── Idiomas — português, inglês e espanhol

**Menu principal proposto:** Início | Relatório completo | Metodologia | Sobre | Como citar; idiomas PT, EN e ES, com bandeiras e nomes acessíveis. Na entrada, o link Relatório completo pode ser apresentado como ação de acesso direto em vez de duplicar um botão equivalente. No relatório, aparece a navegação secundária por módulo, adaptada à edição e ao tamanho da tela. Metodologia abre o método do recorte corrente; se não houver consulta aberta, direciona ao método territorial com edição/ano informados, além de apontar à documentação metodológica estática. Sobre e Como citar mantêm as páginas próprias já existentes.

**Navegação secundária na territorial:** Visão geral | Perfis etários | Infantil/neonatal | Comparação | Mapa | Série histórica | Padronização. Mapa continua tecnicamente dependente da comparação; um clique nele abre o conjunto necessário. Perfis infantis são os mesmos dados do relatório territorial, não um novo cálculo. Metodologia/qualidade e exportações são acessos contextuais, e não novos módulos analíticos de primeiro nível.

**Na nacional 2.5:** navegação atual por Visão geral, Infantil/neonatal, Perfis, Metodologia e Referências, com acesso claramente identificado para mudar à territorial. Não mostrar controles territoriais desabilitados como se fossem indisponibilidade de dados. A edição tem recursos próprios e permanece íntegra.

## 3. Página inicial — arquitetura de conteúdo, ainda não visual

| Ordem | Área | Conteúdo necessário / ação |
|---|---|---|
| 1 | Cabeçalho compacto | Identidade do Observatório, idiomas e menu útil; permitir voltar ao site pessoal de forma explícita em link secundário. |
| 2 | Apresentação | Uma frase: explorar os registros de mortalidade do Brasil por causas, idade, território e tempo, 2010–2025, com dados de SIM, SINASC e IBGE. Identificar 2025 como preliminar quando oferecido como ano padrão. Evitar cabeçalho alto que empurre as opções. |
| 3 | Pergunta orientadora | “O que você deseja investigar?” + quatro opções principais: causas de morte, infantil/neonatal, comparação territorial, evolução histórica. Descrições em linguagem de tarefa, não repetição do título. |
| 4 | Caminhos complementares | Padronização por idade (análise avançada hoje disponível); guia curto de uso; atalho direto ao relatório completo. Não anunciar APVP, IA, municípios ou funcionalidades futuras como existentes. |
| 5 | Edições | Nota breve: consultas novas utilizam a edição territorial v1. Acesso explícito ao relatório nacional histórico 2.5, com explicação da diferença de escopo/unidade e link ao método. |
| 6 | Retomar consulta (condicional) | Se veio de recorte válido, apresentar ação única para retomá-lo com edição, ano, território e grupo visíveis; permitir iniciar nova consulta sem contexto. Não exigir armazenamento local ou login. |
| 7 | Rodapé | Fontes e caráter independente; links necessários de autoria, documentação ou metodologia sem repetição desnecessária. |

Não colocar ao mesmo tempo tabelas, rankings, quatro cartões de indicadores, seletores extensos, comparação, mapa e formulários de exportação na entrada. Em desktop, priorizar opções de investigação dentro da primeira janela em resolução de referência; em celular, permitir fluxo vertical com títulos e ações claros, sem esconder caminho principal em menus complexos. A hipótese de layout e o número efetivamente visível de controles serão revisados em RD-01.03.

## 4. Percursos e destinos

Caminhos abaixo representam **contratos propostos**. Os parâmetros de relatório pertencem à versão vigente; âncoras ajustadas, navegação e modo de entrada deverão ser homologados. São exemplos de 2025, sem assumir que resultados futuros já existem.

| Objetivo selecionado | Contexto inicial explícito | Destino funcional |
|---|---|---|
| Principais causas de morte | ano 2025 preliminar, Brasil territorial, todas as idades | Visão do perfil geral, ranking, seleção de idades e qualidade; não substituir as contagens completas. |
| Mortalidade infantil e neonatal | ano 2025 preliminar, Brasil territorial, infantil (menor de 1 ano) | Perfil infantil; acesso imediato a neonatal, precoce, tardio e pós-neonatal; unidade por mil nascidos vivos. |
| Comparação territorial | ano 2025 preliminar, Brasil territorial, todas as idades, todas as causas | Comparação aberta; seleção de territórios e causa; mapa a um acionamento, sem obrigar abrir outros módulos. |
| Evolução histórica | território Brasil, todas as idades e causas; ano de referência padrão 2025 | Série 2010–2025 ativa, taxa/contagem/proporção; destacar 2025 preliminar e lacunas. |
| Análise avançada | todas as idades, Brasil, todas as causas | Padronização direta aberta, população-padrão, taxas brutas/padronizadas, IC/sensibilidade e série opcional. Nenhuma promessa de método não implementado. |
| Guia | sem consulta ou preservando contexto quando originado em relatório | Orientação breve sobre recursos existentes, como escolher e diferença entre medidas. Tutorial/catálogo detalhado será escopo da fase 02, não implementação adicional antecipada. |
| Relatório completo | edição territorial v1, ano e território definidos | Área de análise com todos os caminhos e exportações atuais disponíveis; módulos adicionais permanecem recolhidos até abrirem. |
| Relatório nacional histórico | edição nacional 2.5; ano selecionado ou 2025 | Relatório nacional completo, 26 perfis, indicadores, auditoria e exportações históricos; nenhuma UF territorial implicitamente adicionada. |
| Retomar consulta | exatamente os parâmetros reconhecidos da consulta anterior | Retorno à edição e contexto preservados, inclusive estados de módulos, sem recálculo paralelo. |

Em novos acessos a partir do hub, o ano padrão é o último publicado no catálogo congelado (2025 nesta linha de base); o rótulo preliminar acompanha o contexto. O território padrão é Brasil **territorial** e o grupo geral é all. Os demais grupos continuam selecionáveis. Se o hub foi aberto com contexto, Retomar restaura exatamente o estado reconhecido. Iniciar outra tarefa preserva ano e território válidos quando compatíveis, seleciona o grupo apropriado à tarefa e não reabre indiscriminadamente outros módulos; informar alterações de contexto, especialmente se migrar de edição. Retomar e iniciar nova investigação são ações distintas.

### 4.1 Contexto dentro da análise

- Faixa de contexto compacta: edição, ano, condição preliminar, território, grupo ativo (quando pertinente), unidade e denominador junto ao indicador. No celular, organizar sem rolagem lateral e sem ocupar toda a janela.
- Ano e território são comuns aos módulos apropriados; grupo selecionado é compartilhado com comparação e série. A padronização é explicitamente de **todas as idades**, independente do grupo ativo.
- Comparação/mapa, série e padronização mantêm suas causas próprias e métricas próprias. Não propagar causas automaticamente entre módulos; caso se queira “usar esta causa em outra análise”, tratar como escolha visível a especificar futuramente.
- Mudanças de filtros atualizam resultados, fontes, link contextual de citação e idiomas. Indicar carregamento, falhas parciais e nova tentativa. Nunca mostrar resultado da edição anterior como substituto silencioso.
- Ações de CSV, PDF e citação situam-se ao lado dos resultados. A opção de CSV/PDF integral continua existindo, incluindo os perfis e os apêndices atuais segundo o contrato vigente.
- Qualidade/IC: mostrar sinais suficientes na leitura inicial do resultado, com área expansível ou link ao detalhamento, sem ocultar ressalvas essenciais de dados preliminares, denominador inexistente ou medida instável.

## 5. Contrato de navegação e retrocompatibilidade

**Princípio:** manter o endereço público, arquivos localizados atuais, significado de parâmetros e âncoras de consultas publicadas. A mudança reservada à aprovação é o endereço de pasta **sem query e sem fragmento**; não transformar a ausência de UF numa seleção territorial para links antigos.

| Forma de entrada | Comportamento proposto |
|---|---|
| /mortalidade/, /mortalidade/en/, /mortalidade/es/ sem query/fragmento | Hub inicial no respectivo idioma (única mudança intencional do acesso inicial vazio). |
| /mortalidade/index.html (e equivalentes en/es), sem query/fragmento | Acesso direto ao nacional histórico, preservando a forma explícita do arquivo hoje disponível. |
| /mortalidade/?ano=2024 ou ?ano=2024&grupo=neonatal | Nacional 2.5; ausência de UF mantém semântica anterior, não direciona à territorial. |
| /mortalidade/?ano=2024&uf=0&grupo=all | Brasil territorial com perfil geral; não converter ao legado. |
| /mortalidade/?ano=2024&uf=35&grupo=neonatal | São Paulo territorial, neonatal (consulta já verificada em OM-UX-001). |
| ?cmp=1, ?cmp_map=1, ?serie=1, ?pad=1 e demais parâmetros | Manter validação e precedência atuais, inclusive exigência de UF para módulos territoriais; não inferir contexto novo de consultas antigas. |
| /mortalidade/#visao, #infantil, #perfis, #metodo, #fontes, #discussao | Preservar âncoras nacionais, inclusive quando não há query. Não abrir hub em link legado com fragmento. |
| URL com query antiga inválida, desconhecida ou fragmento não reconhecido | Encaminhar ao relatório com tratamento de validação/fallback vigente, não ao hub silenciosamente; não inferir que UF inválida é Brasil. |
| /mortalidade/?view=home&ano=2024&uf=35&grupo=neonatal | Novo modo explícito **proposto**, exibe hub e “Retomar consulta”. view é parâmetro de interface, nunca entra em referência científica ou identificação/hash de dados. |
| sobre.html, citar.html, en/about.html, en/cite.html, es/acerca.html, es/citar.html | Manter rotas, acessibilidade editorial sem JS, contexto da consulta e formatos de citação atuais. |

Proposta técnica sem prescrever implementação final: modo de descoberta e modo de relatório no mesmo endereço estático/arquivo localizado, discriminados antes de carregar os dados/scripts analíticos. Não alterar, mover ou duplicar os arquivos de dados ou o ETL. Quando o caminho explícito index.html é solicitado, ele conserva o acesso ao histórico sem UF. O protótipo e a homologação técnica precisam validar essa distinção em GitHub Pages, inclusive /mortalidade e normalização de barra final. Se solução estática precisar de outra estrutura interna, apresentar em revisão antes da integração, mantendo contratos públicos.

Para novo parâmetro view=home, usar conjunto fechado de valores aceitos, ignorar valores incorretos segundo política definida antes de programar; preservar consulta conhecida e filtrar entradas antes de construir links. Em combinação conflitante com âncoras antigas, preferir preservar a consulta/âncora, não quebrá-la. Remover view ao abrir relatório/Como citar. Os parâmetros atuais de análise (ano, uf, grupo, cmp*, serie*, pad*) continuam válidos; cite_scope e cite_access permanecem exclusivos da página Como citar. Links e fragmentos de destino devem ser gerados a partir de caminhos internos permitidos, não de URL arbitrária fornecida na query.

### 5.1 Exemplos de links de novas tarefas

Os exemplos abaixo são endereços de consulta (sem alteração da semântica de dados), com o destino de interface a ser implementado e testado:

| Tarefa | Query no endereço localizado |
|---|---|
| Causas de morte | ?ano=2025&uf=0&grupo=all |
| Infantil | ?ano=2025&uf=0&grupo=infantil |
| Neonatal — São Paulo 2024 | ?ano=2024&uf=35&grupo=neonatal |
| Comparação | ?ano=2025&uf=0&grupo=all&cmp=1 |
| Mapa | ?ano=2025&uf=0&grupo=all&cmp=1&cmp_map=1 |
| Série | ?ano=2025&uf=0&grupo=all&serie=1 |
| Padronização | ?ano=2025&uf=0&grupo=all&pad=1 |
| Histórico | ?ano=2025 (sem UF) |
| Retomar a partir do hub | Remover view=home; manter os parâmetros reconhecidos da consulta. |

Ao abrir tarefa, orientar foco/rolagem ao cabeçalho do resultado quando carregado. Não ocultar contexto ou disparar módulo não escolhido. Implementação deverá preservar os IDs internos existentes (visao, infantil, perfis, metodo, fontes, discussao, comparisonHost, mapHost, trendHost, stdHost, territorialMethods) ou mapear aliases estáveis na interface. Nas traduções, preservar parâmetros analíticos; avaliar conservação do destino lógico quando houver navegação por módulo, não passar fragmento nacional para seção inexistente de outro modo.

## 6. Rastreabilidade integral da linha de base (86 requisitos)

A reorganização é de apresentação. A tabela é uma partição dos IDs existentes, com localização futura, elementos preservados e teste. Cada ID RF-001 a RF-056, RN-001 a RN-020 e RNF-001 a RNF-010 está atribuído a um grupo principal (86 no total). IDs abreviados pertencem a OM-ET-001; não há renumeração.

| IDs (intervalos inclusivos) | Quantidade | Local principal na arquitetura | Preservação / evidências a executar |
|---|---:|---|---|
| RF-001–008 | 8 | Hub, faixa de contexto, navegação, edição e idioma | Ano, 33 territórios, 26/28 perfis, URL, falha/retry, status e menus; T01/T07/T09/T11/T15/T19. Mudança explícita da entrada RF-001/002/005 somente após aprovação. |
| RF-009–018 | 10 | Infraestrutura/ETL e documentação, sem nova UI | Microdados fora da publicação, numeradores/denominadores, envelopes, cache, auditoria; T01–T09, hashes da base intactos. |
| RF-019–027 | 9 | Visão geral, perfis etários/infantis, qualidade e metodologia | Rankings, taxas, IC, rótulos, sensibilidade, distribuição e fontes; T01/T05/T06/T10/T11/T15. |
| RF-028–030 | 3 | Ações do relatório/perfil e nacional histórico | CSV selecionado/completo, impressão com perfis/apêndices, conteúdo e legado; T01/T09/T10/T11/T15. |
| RF-031–034 | 4 | Comparação territorial | Causas fora do ranking, territórios, referência, medidas, falhas/exportação; T08/T12/T15. |
| RF-035–038 | 4 | Mapa integrado à comparação | Geometria, escala, métrica, acesso por lista/polígono, PDF/CSV; T13/T15. |
| RF-039–042 | 4 | Evolução histórica | Série completa, métricas, lacunas, acesso por ano/exportação; T14/T15. |
| RF-043–047 | 5 | Padronização por idade | Todas as idades, população-padrão, 19 pesos, taxa/IC/sensibilidade, vistas e CSV/PDF; T08/T15/T18. |
| RF-048–050 | 3 | Sobre, navegação editorial | Três idiomas, perfil científico, fontes, contexto e links; T16/T19. |
| RF-051–054 | 4 | Como citar e ações de reprodução | Estilos, data de acesso, edição/recorte, arquivos e hashes; T17/T19. |
| RF-055–056 | 2 | Metodologia, documentação, publicação | Auditoria reprodutível, GitHub Pages e escopo isolado; T06/T19. |
| RN-001–004 | 4 | ETL, perfil e método | Universo elegível, residência, exposições e classificação etária; T02–T06/T10. |
| RN-005–010 | 6 | Unidade e interpretação de taxas/causas | Denominadores/escala, 90+, reconciliação, CID-10, taxa/proporção e IC; T01/T05/T06/T10/T12. |
| RN-011–014 | 4 | Qualidade e sensibilidade | Ignorados, residuais, cenários e baixa contagem; T05/T06/T10/T15. |
| RN-015–018 | 4 | Comparação/mapa e padronização | Compatibilidade, classes, padrão e IC; T08/T12/T13/T18. |
| RN-019–020 | 2 | Rótulos, método, fontes e citação | Preliminaridade, proveniência, limites, independência; T06/T10/T11/T17. |
| RNF-001–003 | 3 | Dados, carregador e estados de consulta | Integridade/hash, desempenho e resiliência; T01/T06/T07/T09/T15. |
| RNF-004–006 | 3 | Interface localizada, navegação e site estático | Equivalência PT/EN/ES, responsividade, teclado, portabilidade; T11/T15/T16/T17/T19. |
| RNF-007–010 | 4 | Governança, exports e documentação | Privacidade/agregação, interoperabilidade, reprodutibilidade, reversão; T06/T10/T15/T17/T19. |
| **Total** | **86** | **56 RF + 20 RN + 10 RNF** | Todos os requisitos atuais têm destino lógico e critérios de regressão. |

Classes T01–T19 são as evidências de referência já registradas, não execuções novas. No protótipo visual, testar representação de destino; na efetiva integração, executar regressão em dados, navegação, relatórios, exportações e localização. Novos requisitos das decisões aprovadas recebem IDs próprios apenas quando a solicitação OM-CR for especificada. A descrição de RF-001/002/005 será atualizada com histórico após aprovação/implementação, sem renumerar; demais ajustes de apresentação serão vinculados a RF e RNF afetados.

## 7. Critérios de aceitação propostos para as próximas entregas

| ID | Verificação objetiva | Resultado esperado |
|---|---|---|
| UX-CA-01 | Abrir endereço de pasta vazio nos três idiomas | Hub explica finalidade e caminhos; acesso direto ao relatório territorial e ao histórico, sem tutorial obrigatório. |
| UX-CA-02 | Abrir explicitamente index.html sem query, links nacionais com ano/grupo, e âncoras antigas | Nacional histórico continua acessível e sem solicitação de agregados territoriais; âncora leva à seção correta. |
| UX-CA-03 | Abrir links territoriais e módulos parametrizados | Edição, ano, UF, grupo e flags preservados; São Paulo 2024 neonatal continua 7,52 por mil NV. Sem alteração de resultados e dados. |
| UX-CA-04 | Escolher cada um dos seis percursos e o acesso integral | Cada caminho abre a consulta ou conteúdo correto, com destino explícito, contexto e caminho de retorno. Não há beco sem saída nem recurso futuro apresentado como existente. |
| UX-CA-05 | Alternar entre módulos, idiomas, Sobre, Como citar e retomada | Preservar parâmetros elegíveis; não confundir padronização de todas as idades com grupo ativo. Retomar consulta exata. |
| UX-CA-06 | Alterar ano e território; testar dados preliminares, inválidos, falha de carga | Rótulos e mensagens corretos, possibilidade de nova tentativa; nenhum fallback territorial silencioso. |
| UX-CA-07 | Verificar desktop 1280×800/1363×936 e celular 320/390/768 px; navegar com teclado | Ações principais encontráveis, sem sobreposição ou overflow horizontal da página, foco e rótulos claros; ressalvar tabelas com rolagem própria. |
| UX-CA-08 | Inspecionar rede no hub e abrir cada módulo | Sem fetch de agregados ou grandes datasets na entrada; carregamento dos recursos necessários sob demanda; método/editorial legível sem JS, navegação de fallback para consulta. |
| UX-CA-09 | Regressão T01/T06/T07/T09/T10/T11/T12–T18 e auditoria | 16 arquivos nacionais e 528 agregados preservados; resultados inalterados; CSV e PDF físicos, citações e três idiomas conferidos. Registrar testes não executados e motivo. |
| UX-CA-10 | Revisão humana dos textos e teste de tarefas | Verificar compreensão da distinção edição/unidade e capacidade de encontrar módulos; avaliação com participantes somente sob protocolo aprovado. |

Os critérios formam um roteiro, não resultados já obtidos. O protótipo RD-01.03 pode testar a arquitetura de navegação e usabilidade antes da integração real; usar dados ilustrativos ou exemplos congelados claramente rotulados se necessários. Não alterar código publicado ou dados para prototipar. O hub só será integrado após autorização de implementação e homologação.

## 8. Pendências para decisão do responsável

Aprovar ou ajustar ARQ-01 a ARQ-09 antes do protótipo. Especialmente:
- **Ponto decisório A:** raiz vazia como entrada orientada a objetivos, com edição nacional 2.5 preservada nas URLs históricas e por acesso explícito, ou manter raiz histórica e introduzir hub em página separada.
- **Ponto decisório B:** territorial v1 para novas consultas, deixando a diferença das edições e as medidas visíveis.
- **Ponto decisório C:** quatro tarefas principais, dois caminhos complementares (padronização e guia) e acesso experiente direto; sem tutorial obrigatório.
- **Ponto decisório D:** navegação contextual no mesmo relatório, não uma página de cálculo separada por recurso.

Se aprovada, preparar RD-01.03, protótipo navegável e responsivo **em ambiente/branch isolados** para revisão visual, sem deploy de funcionalidades em produção. Após homologação visual, especificar solicitações OM-CR e IDs impactados/novos, com commits separados, para autorização de RD-01.04.

| Revisão | Data | Registro |
|---|---|---|
| 0.1 | 19/12/2026 | Arquitetura proposta após autorização do responsável para avançar à RD-01.02. Nove decisões, seis caminhos, acesso direto e preservação integral dos requisitos; aguardando revisão. Nenhum código ou dado alterado. |
