# Especificação técnica e matriz de rastreabilidade — Observatório da Mortalidade

| Controle documental | Valor |
|---|---|
| Identificação | OM-ET-001 |
| Versão da especificação | 1.3 |
| Data da linha de base | 19/12/2026 |
| Responsável pelo recurso | Prof. Dr. Carlos Eduardo Beluzo |
| Produto | Observatório da Mortalidade — Brasil, 2010–2025 |
| Edições dos dados | Nacional 2.5 (legado) e territorial-v1 |
| Linha de base funcional publicada | [4ed6a18653f834eb53609b5e273a8965c79f71a4](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) |
| Referência nacional preservada | [b734c3f1acc38a5261fd01f3947ab73308bd169f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b734c3f1acc38a5261fd01f3947ab73308bd169f) |
| Ambiente público | [GitHub Pages](https://cbeluzo.github.io/mortalidade/) |
| Implantação da linha de base | [GitHub Pages — execução 50481323208](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50481323208) e [Validate Portal — execução 50481325478](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50481325478) |
| Revisão funcional RD-01.04 | [3c0776a](https://github.com/cbeluzo/cbeluzo.github.io/commit/3c0776a33627e6cb77d5f80e7b1846f94f81868b) e [534ae21](https://github.com/cbeluzo/cbeluzo.github.io/commit/534ae2183ee3d513131acc3626e1b4f9253367a6) — OM-CR-001 homologada pelo responsável em 19/12/2026 |
| Implantação RD-01.04 | [85c7307](https://github.com/cbeluzo/cbeluzo.github.io/commit/85c73078db6611a250b672c7624b4aceec213dd8); [GitHub Pages 50549565620](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549565620) e [Validate Portal 50549566616](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549566616) — sucesso. |
| Revisão funcional RD-02.01 | [c0102dd](https://github.com/cbeluzo/cbeluzo.github.io/commit/c0102ddbb34265af68ed8f061b153c455c137069) — OM-CR-002 homologada e integração autorizada em 19/12/2026. |
| Implantação RD-02.01 | [906d47a](https://github.com/cbeluzo/cbeluzo.github.io/commit/906d47a2da97fc074eaa9142c99890dbffbaa0d4); [GitHub Pages 50553333209](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553333209) e [Validate Portal 50553334363](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553334363) e [50553330553](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553330553) — sucesso; verificação do site público T26. |
| Revisão funcional RD-02.02 | [4890d62](https://github.com/cbeluzo/cbeluzo.github.io/commit/4890d6257fb56bd8f743cd18c23b97a58fdd5f37) — OM-CR-003 homologada e integração autorizada em 19/12/2026. |
| Implantação RD-02.02 | [55d6856](https://github.com/cbeluzo/cbeluzo.github.io/commit/55d6856d3698274831623eacd78ad3f3017ea7bc); [GitHub Pages 50555591076](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555591076) e [Validate Portal 50555592452](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555592452) e [50555589214](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555589214) — sucesso; verificação do site público T29. |
| Estado | Linha de base original, RD-01.04, RD-02.01 e RD-02.02 publicadas; revisão científica/editorial humana permanece recomendada. |

## 1. Finalidade, escopo e convenções

Este documento constitui o catálogo normativo **de software** do Observatório. Consolida as funcionalidades já implementadas no relatório nacional, nas 16 etapas originais de expansão territorial e na revisão de jornada; registra os comportamentos verificáveis, regras de negócio científico-metodológicas, requisitos não funcionais, dependências, artefatos e evidências. Não é proposta de funcionalidades futuras e não substitui a metodologia científica. A [revisão 1.0](https://github.com/cbeluzo/cbeluzo.github.io/blob/0b61a0f40901d0fb2a9fb43cbb69ffb73839d678/mortalidade/ESPECIFICACAO_TECNICA.md) é a documentação retrospectiva da linha de base. A revisão 1.1 incorpora OM-CR-001: 59 requisitos funcionais, 20 regras de negócio e 11 não funcionais, totalizando 90 IDs permanentes. A revisão 1.2 incorpora OM-CR-002: 61 requisitos funcionais, 20 regras de negócio e 11 não funcionais, totalizando 92 IDs permanentes. A revisão 1.3 incorpora OM-CR-003: 64 requisitos funcionais, 20 regras de negócio e 11 não funcionais, totalizando 95 IDs permanentes. Não há alteração de edição dos dados, método ou cálculo, nem certificação externa.

**Documentos complementares:** [metodologia consolidada](TERRITORIAL_METHODOLOGY.md), [guia de reprodução](REPRODUCIBILITY.md), [histórico dos commits](DEVELOPMENT.md) e [auditoria da edição](territorial_release_audit.json). Em caso de divergência histórica sobre comportamento do software, consultar a revisão publicada acima, a especificação e os respectivos testes. Para estimadores, fontes, interpretação e detalhes de ETL, consultar a metodologia e documentos especializados. Corrigir uma divergência por alteração documentada, não por sobrescrita silenciosa do requisito.

**Público e casos de uso:** pesquisadores, docentes, estudantes, profissionais e gestores que consultam dados agregados de mortalidade por causa básica, ano, território e idade; exportam resultados; inspecionam incerteza e qualidade; comparam recortes; reproduzem e citam análises. O site é um recurso independente, descritivo e não oficial; não oferece orientação clínica individual, dados nominais, autenticação, edição de registros ou inferência causal.

### 1.1 Identificadores e estados

- `OM-RF-NNN`: requisito funcional (inclui funções de processamento, relatório, visualização, documentação e exportação).
- `OM-RN-NNN`: regra de negócio científico-metodológica (invariante de cálculo, interpretação ou elegibilidade).
- `OM-RNF-NNN`: requisito não funcional (integridade, desempenho, compatibilidade, acessibilidade, reprodutibilidade e manutenção).
- `E00`: legado nacional anterior à expansão; `E01` a `E16`: etapas originais; E17–E18: entrada orientada e navegação contextual; E19: guia de primeiros passos; E20: exploração guiada, vinculadas aos SHAs na seção 9. `TNN`: evidência de teste/revisão na seção 8, não um novo requisito.

Os 86 requisitos originais permanecem implementados; os quatro novos IDs da revisão 1.1 estão **IMPLEMENTADOS E HOMOLOGADOS** em OM-CR-001; os dois novos IDs da revisão 1.2 estão **IMPLEMENTADOS E HOMOLOGADOS** em OM-CR-002; os três novos IDs da revisão 1.3 estão **IMPLEMENTADOS E HOMOLOGADOS** em OM-CR-003. O estado distingue implementação de disponibilidade verificada no ambiente público e não significa que a revisão editorial científica tenha sido aprovada individualmente ou que todos os limites de uso tenham sido superados. Critérios de aceite são observáveis e vinculados às evidências existentes; testes referenciados podem cobrir vários requisitos. A seção 10 rege futuros estados (`PROPOSTO`, `EM IMPLEMENTAÇÃO`, `EM VALIDAÇÃO`, `IMPLEMENTADO`, `DESCONTINUADO`); não reutilizar IDs nem renumerar requisitos.

## 2. Arquitetura e contratos da linha de base

O fluxo é estático e desacoplado: fontes públicas congeladas → ETL Python (SIM, SINASC, IBGE) → agregados e auditoria → envelopes JSON por território/ano → manifesto e carregador com verificação → módulos JavaScript/client-side → HTML, CSV, impressão/PDF e citações. Não há serviço de backend nem banco de dados online. Os microdados/intermediários de extração ficam fora da publicação.

| Camada | Artefatos principais |
|---|---|
| Legado nacional 2.5 | [index.html](index.html), [audit_sim.py](audit_sim.py), [neonatal_sinasc.py](neonatal_sinasc.py), [build_data.py](build_data.py), `dados/2010.js` a `dados/2025.js`, [baseline-v2.5.json](baseline-v2.5.json) |
| Extração/integração | [territorial_sim.py](territorial_sim.py), [territorial_sinasc.py](territorial_sinasc.py), [territorial_ibge.py](territorial_ibge.py), [territorial_indicators.py](territorial_indicators.py), respectivos manifestos de auditoria |
| Publicação de dados | [build_territorial_store.py](build_territorial_store.py), [manifest.json](dados/territorial/v1/manifest.json), 528 envelopes `dados/territorial/v1/{ano}/{codigo}.json`, [territorial_loader.js](territorial_loader.js) |
| Entrada e jornada | [inicio.html](inicio.html), [journey_entry.js](journey_entry.js), [journey_home.js](journey_home.js), [journey_navigation.js](journey_navigation.js), [journey.css](journey.css), [build_journey_home.py](build_journey_home.py); equivalentes EN/ES |
| Guia de primeiros passos | [guia.html](guia.html), [en/guia.html](en/guia.html), [es/guia.html](es/guia.html), [getting_started.js](getting_started.js), [getting_started.css](getting_started.css), [build_getting_started.py](build_getting_started.py) |
| Exploração guiada | [explorar.html](explorar.html), [en/explorar.html](en/explorar.html), [es/explorar.html](es/explorar.html), [guided_exploration.js](guided_exploration.js), [guided_exploration.css](guided_exploration.css), [build_guided_exploration.py](build_guided_exploration.py) |
| Relatório/controle/localização | [territorial_filter.js](territorial_filter.js), [territorial_report.js](territorial_report.js), [territorial_texts.js](territorial_texts.js), [territorial_cid_pt.js](territorial_cid_pt.js), [territorial_cid_locales.js](territorial_cid_locales.js), [build_locales.py](build_locales.py), [translations.tsv](translations.tsv), [locale_data.js](locale_data.js), [en/index.html](en/index.html), [es/index.html](es/index.html) |
| Módulos analíticos | [territorial_comparison.js](territorial_comparison.js), [territorial_map.js](territorial_map.js), [territorial_trends.js](territorial_trends.js), [territorial_standardized.js](territorial_standardized.js), [standard_population.js](standard_population.js), artefatos auxiliares em `dados/territorial/` |
| Conteúdo/editorial | [build_about.py](build_about.py), [build_citation.py](build_citation.py), [citation.js](citation.js), [citation_metadata.js](citation_metadata.js), [project_navigation.js](project_navigation.js), [project.css](project.css), páginas Sobre e Como citar em PT/EN/ES |
| Validação | [audit_territorial_release.py](audit_territorial_release.py), [territorial_release_audit.json](territorial_release_audit.json), testes Python e Node/Playwright, [REPRODUCIBILITY.md](REPRODUCIBILITY.md) |

### 2.1 Universo e cardinalidade congelada

| Dimensão/medida | Linha de base |
|---|---:|
| Anos | 16 (2010–2025, inclusive) |
| Territórios | 33 (Brasil, 5 Grandes Regiões e 27 UFs) |
| Combinações território-ano | 528 |
| Perfis por território-ano | 28 (26 principais + todas as idades + 90+ agregado) |
| Perfis territoriais | 14.784 |
| Perfis nacionais 2.5 | 416 (16 × 26, independentes da base territorial) |
| Perfis territoriais sem denominador específico | 1.584 |
| Categorias de causa nos rankings | 506 categorias CID-10 no catálogo de rótulos; mais residuais SEM/INV, quando aplicáveis |
| Códigos distintos nas contagens completas | 1.600 (inclui residuais observados; não é todo o catálogo CID-10) |
| Linhas de ranking territoriais | 147.815 |
| Insumos demográficos identificados por hash | 33 (16 SIM, 16 SINASC e 1 IBGE) |
| Óbitos elegíveis, Brasil, soma dos 16 anos | 21.940.562 |
| Nascidos vivos elegíveis, Brasil, soma dos 16 anos | 44.509.941 |
| Reconciliações perfil-agregado-ano | 2.688 |

Esses valores são evidências da edição congelada, não metas fixas para futuras edições. Não somar Brasil, regiões e UFs; nem perfis infantis aos quinquenais ou suplementares. A base de 2025 é preliminar na edição usada; 2010–2024 não tinham rótulo preliminar nos insumos selecionados. Nenhum dado de 2026 integra a linha de base. A referência exata é o [JSON de auditoria](territorial_release_audit.json).

### 2.2 Contrato dos endereços públicos

| Parâmetro | Domínio / efeito |
|---|---|
| `ano` | 2010 a 2025. A entrada de pasta sem parâmetros abre a apresentação; consultas padrão nela usam 2025. |
| `uf` | Em modo relatório, ausente: legado nacional 2.5; `0`: Brasil territorial; `1` a `5`: Norte, Nordeste, Sudeste, Sul, Centro-Oeste; código IBGE de UF: estado/DF. |
| `grupo` | `0,5,10,...,95,100` (idade inicial ou 100+); `infantil,neonatal,precoce,tardia,pos`; exclusivamente territorial: `all,90+`. Codificar o sinal + como %2B. |
| `cmp`, `cmp_uf`, `cmp_cid` | `cmp=1` ativa comparação; lista de códigos separados por vírgula; causa selecionada (total por padrão). |
| `cmp_map`, `cmp_metric` | `cmp=1&cmp_map=1` ativa mapa; `cmp_metric=count` seleciona contagem (taxa por padrão). |
| `serie`, `serie_cid`, `serie_ind` | `serie=1` ativa série; causa própria; `serie_ind=count` ou `share` (taxa por padrão). |
| `pad`, `pad_cid`, `pad_view`, `pad_scope` | `pad=1` ativa padronização; causa própria; `pad_view=series` (geográfica por padrão); `pad_scope=all` amplia a comparação às 27 UFs. |
| `view=home` | Abre a introdução com contexto quando não há fragmento. Não muda a interpretação de links históricos com âncora. |
| `cite_scope`, `cite_access` | Exclusivos à página Como citar: edição/recorte (`edition`/`selection`) e data ISO YYYY-MM-DD; propagados entre idiomas da citação, não ao relatório. |
| Fragmento de `explorar.html` | `etapa`, `objetivo`, `ano`, `uf`, `grupo`, `comparador`: estado do rascunho, separado da query string da consulta anterior; domínios validados. Consulta final usa exclusivamente o contrato de relatório acima. |

A URL de pasta vazia (/mortalidade/, /en/, /es/ relativos à pasta do produto) direciona à respectiva página inicio.html. URLs com parâmetros de consulta, hash histórico ou arquivo index.html explícito conservam o modo relatório. A apresentação tem links estáticos mesmo sem JS; usa redirecionamento JS na raiz. O contrato é preservado nas navegações de contexto; parâmetros de módulos inativos são retirados quando fechados. Exemplo funcional: [São Paulo, 2024, neonatal](https://cbeluzo.github.io/mortalidade/?ano=2024&uf=35&grupo=neonatal). Consulte [REPRODUCIBILITY.md](REPRODUCIBILITY.md) para outros exemplos.

## 3. Requisitos funcionais — consulta, navegação e dados

### 3.1 Consulta e compatibilidade

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-001 | Selecionar qualquer ano de 2010 a 2025 no relatório. A entrada sem parâmetros apresenta objetivos; consultas padrão usam 2025. | Seletor com 16 anos; mudança altera os indicadores, fontes, ano e contexto, com status de edição. | E00, E07–E09, E17 · `index.html`, `territorial_filter.js` · T01, T09, T15, T20–T22 |
| OM-RF-002 | Preservar o relatório nacional 2.5 e permitir abrir Brasil territorial v1. | Em modo relatório, sem `uf`, exibir 26 perfis nacionais e não solicitar dados territoriais; `uf=0` abre exclusivamente a nova base. Retorno ao legado remove `uf` e converte all/90+ em 0–4. | E01, E07–E08, E17 · `baseline-v2.5.json`, `territorial_filter.js` · T01, T09, T15, T20–T22 |
| OM-RF-003 | Selecionar Brasil, cinco Grandes Regiões ou uma das 27 UFs, agrupadas por tipo e nome. | Exatamente 33 códigos válidos; UF 35 resolve São Paulo, 3 resolve Sudeste; código não reconhecido produz seleção inválida, não Brasil como fallback. | E07–E08 · `territorial_filter.js` · T07, T09, T15 |
| OM-RF-004 | Selecionar perfil etário ou componente infantil, navegar por botões anterior/próximo e controles/gráficos disponíveis. | Territorial possui 28 perfis; legado 26. Seleção válida persiste ao trocar ano/território; perfil inválido normalizado ao 0–4 na interface de relatório. | E00, E07–E09 · `index.html`, `territorial_report.js` · T01, T09, T10, T15 |
| OM-RF-005 | Reproduzir consulta por URL, recarga e retomada na introdução; atualizar links de navegação quando o estado mudar. | `ano=2024&uf=35&grupo=neonatal` retorna o mesmo recorte após recarga; módulos ativos conservam seus próprios parâmetros; 90+ tem codificação %2B. Acesso por index.html ou link de consulta histórico permanece compatível. | E07–E13, E15–E18 · `territorial_filter.js`, `project_navigation.js` · T09, T15–T17, T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-006 | Alternar português, inglês e espanhol por bandeiras no topo. | As três páginas abrem a mesma consulta, com números e códigos invariantes, rótulos e formatação localizada; nomes próprios de UFs preservados. | E00, E09, E15–E16 · `build_locales.py`, `translations.tsv`, `territorial_texts.js` · T01, T11, T15–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-007 | Informar carregamento, verificação, incompatibilidade e falha; permitir nova tentativa. | Consulta em andamento limpa indicadores anteriores; resposta obsoleta não substitui a atual; falha exibe indisponibilidade e nova tentativa, sem valor nacional substituto. | E06–E09 · `territorial_loader.js`, `territorial_filter.js` · T07, T09, T15 |
| OM-RF-008 | Exibir claramente território, edição, ano e preliminaridade; menu Sobre/Como citar disponível em ambas as edições. | A edição 2025 recebe sinalização; relatório territorial não mostra controles e rankings nacionais como se fossem territoriais; links editoriais aparecem e preservam o recorte. | E07–E09, E15–E16 · `index.html`, `territorial_filter.js`, `project_navigation.js` · T09, T15–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |

### 3.2 Ingestão, integração e armazenamento

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-009 | Extrair óbitos não fetais do SIM por ano de ocorrência, residência, idade e categoria de causa básica. | Processar 16 ZIP com SHA-256 esperado; excluir tipo/ano/prefixo UF inelegíveis com auditoria; 432 UF-ano conciliadas com o Brasil. | E02 · `territorial_sim.py`, `verify_territorial_sim.py` · T02, T06 |
| OM-RF-010 | Normalizar idade, causa, sexo e campos pertinentes; agregar contagens completas e alternativas por datas. | Idade/sexo desconhecidos e SEM/INV não desaparecem dos totais; registrar divergências, formatos, linhas/contadores e subperíodos; não deduplicar por CONTADOR nem imputar. | E00, E02, E05 · `audit_sim.py`, `neonatal_sinasc.py`, `territorial_sim.py`, `territorial_indicators.py` · T01, T02, T05, T06 |
| OM-RF-011 | Classificar óbitos infantis, neonatais, precoce, tardio e pós-neonatal; conservar infantil sem subperíodo. | Para cada UF-ano e causa, neonatal = precoce + tardia; infantil = neonatal + pós-neonatal + subperíodo ignorado. | E02, E05 · `neonatal_sinasc.py`, `territorial_sim.py`, `territorial_indicators.py` · T02, T05, T06 |
| OM-RF-012 | Extrair nascidos vivos do SINASC por ano de nascimento e UF de residência materna. | 16 ZIPs e 432 UF-ano positivas reconciliadas com os totais nacionais; detecta delimitador, linhas incompletas, datas e UF inválida; não atribui por local do parto. | E03 · `territorial_sinasc.py`, `neonatal_sinasc.py` · T03, T06 |
| OM-RF-013 | Extrair projeções IBGE revisão 2024 por território, sexo e 19 grupos disponíveis, em 1º de julho. | 30.096 células incluindo ambos/homens/mulheres; somas etárias, sexo e geografia exatas. Sem interpolar denominador de 90–94, 95–99 ou 100+. | E04 · `territorial_ibge.py` · T04, T06. A extração por sexo não implica filtro de taxa por sexo na interface. |
| OM-RF-014 | Integrar SIM, SINASC e IBGE, validando chaves, hashes e identidades antes do cálculo. | 528 combinações ano-território, reconciliação de contagens/causas e denominadores por soma das UFs, 14.784 perfis; interrupção diante de insumo incompatível. | E05 · `territorial_indicators.py`, manifestos de auditoria · T05, T06 |
| OM-RF-015 | Produzir contagem esparsa completa por causa e por perfil, além dos rankings. | Uma causa ausente na tabela completa e validada corresponde a zero registrado; causa fora do ranking continua consultável quando no catálogo dos módulos. | E02, E05–E06 · `territorial_sim.py`, `territorial_indicators.py`, `build_territorial_store.py` · T02, T05–T07, T12 |
| OM-RF-016 | Publicar envelopes gzip+base64 determinísticos por ano/território e manifesto com identidade, tamanhos e hashes. | 528 arquivos independentes; decodificação preserva cada JSON e SHA-256 bruto; manifesto lista 16 × 33 recortes e metadados das fontes. | E06 · `build_territorial_store.py`, `dados/territorial/v1/manifest.json` · T06–T07 |
| OM-RF-017 | Carregar sob demanda e verificar manifesto/envelope, mantendo cache e cancelamento. | `manifest()`, `load()`, `select()`, `clearCache()`, `cancel()` disponíveis; rejeitar formato/identidade/hash/HTTP inválidos; cache LRU padrão seis resultados; falha não é cacheada. | E06 · `territorial_loader.js` · T07, T09, T15 |
| OM-RF-018 | Registrar versão e auditoria dos insumos e artefatos congelados. | Hash SHA-256 dos 33 insumos, origem/ano/status, auditorias anuais e totais disponíveis; rejeita divergência em modo de verificação. | E01–E06, E14 · `baseline-v2.5.json`, manifestos de auditoria, `audit_territorial_release.py` · T01–T07 |

## 4. Requisitos funcionais — relatórios e indicadores

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-019 | Resumir óbitos, nascidos vivos, mortalidade infantil e neonatal no cabeçalho territorial; oferecer visão geral e distribuição etária. | Quatro cartões do mesmo payload selecionado; gráfico etário abre o perfil correspondente; dados nacionais não contaminam o territorial. | E00, E07–E08 · `index.html`, `territorial_filter.js`, `territorial_report.js` · T01, T09–T10, T15 |
| OM-RF-020 | Apresentar perfil geral, faixa quinquenal, 90+ agregado e cinco componentes infantis. | Todos os 28 perfis territoriais acessíveis e coerentes com total/denominador do agregado; 26 no nacional. Grupos sobrepostos são identificados. | E00, E05, E08 · `territorial_indicators.py`, `territorial_report.js` · T01, T05–T06, T10 |
| OM-RF-021 | Calcular ranking das dez causas básicas CID-10 mais frequentes por perfil. | Ordenar por contagem decrescente e código crescente no empate; até dez positivas; descrição e código, óbitos, percentual, taxa/IC quando disponíveis. Não somar rankings estaduais. | E00, E05, E08–E09 · `territorial_indicators.py`, `territorial_report.js` · T01, T05–T06, T10–T11 |
| OM-RF-022 | Exibir taxas por exposição apropriada, mortalidade proporcional e denominador. | `1000 × óbitos/exposição` e `100 × óbitos da causa/óbitos do perfil`; unidade por mil habitantes ou NV explícita; ausências nunca equivalem a zero. | E00, E05, E08–E09 · `territorial_indicators.py`, `territorial_report.js` · T01, T05–T06, T10–T11 |
| OM-RF-023 | Apresentar IC95% Garwood e avisos de baixa contagem/zero para perfis e causas nas condições definidas. | Limites com exposição positiva, inclusive IC superior positivo para zero; sem taxa/IC quando não existe exposição; alertar 1–19 e zero. | E05, E08–E09 · `territorial_indicators.py`, `territorial_report.js` · T05–T06, T10 |
| OM-RF-024 | Associar rótulos CID-10 e procedência dos dicionários sem alterar códigos ou contagens. | 506 categorias CID-10 no catálogo de rótulos; residuais SEM/INV identificados separadamente; português/inglês/espanhol localizados, fonte e limitações declaradas. | E08–E09 · `build_territorial_cid_pt.py`, `build_territorial_cid_locales.py`, `territorial_cid_pt.js`, `territorial_cid_locales.js` · T10–T11 |
| OM-RF-025 | Apresentar descrição epidemiológica do perfil e qualidade: total, causa líder, concentração do ranking, sexo, causas mal definidas e inconsistências. | Texto deriva dos números selecionados; sexo é distribuição descritiva, não filtro de taxas; ausência e causas residuais não confundidas com diagnóstico; avisos não causais. | E00, E05, E08–E09 · `territorial_report.js`, `territorial_texts.js` · T01, T10–T11 |
| OM-RF-026 | Apresentar cenários de sensibilidade por idade ignorada, alternativa por datas e redistribuição de causas. | Exibir limites/alternativa conforme aplicabilidade, conservar valores observados; CSV inclui cenários das causas; cenários não são IC nem correção efetiva. | E00, E05, E08–E09 · `territorial_indicators.py`, `territorial_report.js` · T05–T06, T10–T11 |
| OM-RF-027 | Exibir metodologias, auditorias, fontes, denominadores e hashes do recorte; links aos documentos reprodutíveis. | Relatório identifica SIM/SINASC/IBGE, status, limitações de cobertura, regras de classificação e hashes; links de metodologia e auditoria acessíveis em território. | E00, E08–E09, E14 · `territorial_report.js`, `territorial_texts.js`, [metodologia](TERRITORIAL_METHODOLOGY.md) · T01, T10–T11, T15 |
| OM-RF-028 | Exportar relatório selecionado ou todos os perfis em CSV, sem conflitar as duas edições. | Territorial: UTF-8 BOM, ponto e vírgula, número com ponto decimal, uma linha total + até dez ranking por perfil; versão/ano/UF/grupo/unidade/IC/qualidade/hashes/lacunas. Legado mantém formato histórico. | E00, E08–E09 · `territorial_report.js`, `index.html` · T01, T10–T11, T15 |
| OM-RF-029 | Imprimir/salvar relatório técnico em PDF a partir do navegador, nos três idiomas. | Territorial: capa/resumo, metodologia, fontes e 28 páginas de perfis em A4, uma por grupo, apêndices ativos antes dos perfis; não dispara novos fetches. Legado mantém impressão anterior. | E00, E08–E14 · `territorial_report.js`, `index.html`, CSS · T01, T10–T11, T15 |
| OM-RF-030 | Manter modo nacional histórico: visão geral, gráfico, ranking nacional, componentes infantis, 26 perfis, qualidade, discussão, fontes, exportação e impressão. | Dados anuais e regressão de 416 perfis/1.248 combinações de idioma aprovados; sem reinterpretar a razão legada de 0–4 como taxa específica. | E00–E01, E08–E09 · `index.html`, `dados/{ano}.js`, `locale_data.js` · T01 |

## 5. Requisitos funcionais — módulos analíticos

### 5.1 Comparação geográfica

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-031 | Abrir/fechar comparação opcional do ano e grupo atuais; escolher territórios adicionais. | UF: própria, região e Brasil; região: própria e Brasil; Brasil: cinco regiões e Brasil. Acrescentar qualquer UF/região ou 27 UFs; deduplicar códigos. Fechamento remove parâmetros. | E10 · `territorial_comparison.js` · T09, T12, T15 |
| OM-RF-032 | Comparar total ou CID-10 do catálogo (506 rótulos CID-10 e residuais disponíveis) utilizando contagens completas. | Categoria fora do top 10 é calculada pelo numerador completo, nunca pela soma dos rankings; zero verificado é distinguido de ausência. | E10 · `territorial_comparison.js`, `build_comparison_limits.py` · T08, T12 |
| OM-RF-033 | Exibir contagem, proporção, taxa/IC95%, diferença absoluta e razão em relação ao Brasil. | Mesma versão, ano, grupo e unidade; Rterritório−Rbrasil e Rterritório/Rbrasil se taxa Brasil positiva; sem denominador, taxa e contrastes indisponíveis; limites exatos das 4.717 contagens únicas quando exigidos. | E10 · `territorial_comparison.js`, `dados/territorial/comparison_v1/poisson_counts.json` · T08, T12 |
| OM-RF-034 | Carregar apenas comparações solicitadas, sinalizar falhas parciais, permitir nova tentativa e exportação independente/integração à impressão. | Até cinco solicitações concorrentes; preservar linhas válidas, linhas indisponíveis sem indicadores, exportar contexto/valores/unidades/status/hashes; PDF inclui tabela disponível. | E10 · `territorial_comparison.js` · T09, T12, T15 |

### 5.2 Mapa por UF

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-035 | Exibir mapa coroplético das 27 UFs vinculado à comparação, com ano, grupo e causa atuais. | Abrir mapa acrescenta 27 UFs temporariamente; não classificar Brasil/regiões; fechar mapa restaura extras anteriores; fechar comparação fecha mapa. | E11 · `territorial_map.js`, `territorial_comparison.js` · T09, T13, T15 |
| OM-RF-036 | Alternar taxa observada e contagem, recalcular cinco classes de igual amplitude. | Classes definidas de zero ao máximo positivo verificado; zero branco, ausência de exposição e falha com hachuras distintas; escala e unidade explícitas, sem troca automática da métrica. | E11 · `territorial_map.js` · T13, T15 |
| OM-RF-037 | Navegar ao relatório de uma UF a partir de polígono ou lista acessível; mostrar dados e sinalizações no mapa. | Mouse/toque/teclado e lista de UFs; abrir UF mantém ano/grupo/causa/mapa; descrição exibe numerador, denominador, taxa/IC quando disponíveis. | E11 · `territorial_map.js`, `territorial_filter.js` · T09, T13, T15 |
| OM-RF-038 | Utilizar malha IBGE 2024 versionada, projetada/simplificada e verificada; incluir mapa carregado no PDF e UFs no CSV de comparação. | 27 feições e hash do artefato `uf_paths.json` conferidos antes de renderizar; mapa indisponível em falha com nova tentativa; não busca serviços externos. | E11 · `build_territorial_map.py`, `dados/territorial/map_v1/uf_paths.json`, `territorial_map.js` · T13, T15 |

### 5.3 Série histórica

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-039 | Consultar série de 16 anos para território/grupo vigente e causa total ou específica, independente da causa da comparação. | Ano-território e grupo corretos em 2010–2025; denominadores próprios de cada ano; seletor de causa preservado em URL e difere do comparador. | E12 · `territorial_trends.js` · T09, T14, T15 |
| OM-RF-040 | Selecionar taxa observada, contagem ou mortalidade proporcional; gráfico e tabela sincronizados. | Taxa e IC quando exposição disponível, contagem sem IC adicional, proporção nula se total zero; 2025 distinguido com ponto/trecho tracejado; lacuna sem interpolação; eixo y começa em zero. | E12 · `territorial_trends.js` · T14–T15 |
| OM-RF-041 | Abrir o relatório de um ano pelo gráfico, seletor ou tabela; carregar só após ativação. | Clique/teclado abre o ano mantendo território, grupo e módulo; cache do recorte ativo até 16 payloads, até cinco fetches concorrentes; falha parcial mantém anos válidos. | E12 · `territorial_trends.js`, `territorial_filter.js` · T09, T14–T15 |
| OM-RF-042 | Exportar série por CSV e incluir gráfico/tabela carregados em página própria da impressão. | 16 linhas anuais, incluindo indisponíveis com campos em branco; contexto, métrica, status, valores, denominador, IC, hashes e referência; impressão não carrega novos dados. | E12 · `territorial_trends.js` · T14–T15 |

### 5.4 Mortalidade padronizada por idade

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-043 | Calcular taxa diretamente padronizada por idade para todas as idades, total ou causa, independente do grupo ativo. | Usar 19 estratos (0–4 a 85–89 e 90+), pesos fixos do Brasil 2022, exposição IBGE; não padronizar por nascidos vivos nem imputar estratos. Brasil 2022, todas as causas: 7,312468875/mil com idade conhecida. | E13 · `territorial_standardized.js`, `build_standard_population.py`, `standard_population.js` · T08, T18 |
| OM-RF-044 | Apresentar taxa bruta, padronizada, contagem com idade conhecida/ignorada, IC95% Fay–Feuer, contraste e sensibilidade. | Somar contribuições ponderadas; exposição e pesos fixos; IC gama aproximado e extremos de idade ignorada separados; taxa bruta inclui idade ignorada, padronizada observada não. | E13 · `territorial_standardized.js` · T18, T15 |
| OM-RF-045 | Comparar padronizadas em território/região/Brasil (opção 27 UFs com referências) ou visualizar série 2010–2025. | Seletor de causa e modo independentes de mapa/série bruta; ano/UF navegáveis; série sem interpolar lacunas e distingue 2025; manter URL/idioma. | E13 · `territorial_standardized.js`, `territorial_filter.js` · T09, T18, T15 |
| OM-RF-046 | Exibir população-padrão e 19 pesos, exportar CSV de taxas, pesos e estratos e incluir apêndice carregado na impressão. | Três CSVs próprios com precisão, contribuição dos estratos, fonte e hashes; pesos somam um; linhas não verificadas sem dados estimados; PDF preserva as 28 páginas de perfis. | E13 · `territorial_standardized.js`, `standard_population.js` · T08, T18, T15 |
| OM-RF-047 | Carregar padronização sob demanda, de forma independente dos outros módulos, com controle de cache e falhas. | Somente ao abrir (ou URL ativa) carrega recortes adicionais; até cinco requisições concorrentes, cancelamento de resultado obsoleto, indisponível distinto de zero e novas tentativas. | E13 · `territorial_standardized.js`, `territorial_loader.js` · T09, T18, T15 |

## 6. Requisitos funcionais — autoria, citação e publicação

| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-048 | Página Sobre em português, inglês e espanhol, integrada ao menu e legível sem JavaScript. | Disponíveis `sobre.html`, `en/about.html`, `es/acerca.html`; perfil profissional, formação, objetivos, motivação, princípios e independência institucional. | E15 · `build_about.py`, páginas geradas, `project.css` · T16; E17–E18 · T20–T22 |
| OM-RF-049 | Apresentar trajetória científica, Lattes, ORCID, perfil acadêmico, GitHub e trabalhos selecionados. | Cinco trabalhos (dois artigos, tese, duas contribuições em anais), links públicos e tipos explícitos; textos autorais sujeitos à revisão do responsável. | E15 · `build_about.py`, [documentação Sobre](TERRITORIAL_ABOUT.md) · T16 |
| OM-RF-050 | Preservar filtros na navegação Relatório↔Sobre↔Como citar e na troca de idioma. | Propagar apenas parâmetros autorizados de relatório, caminhos relativos conhecidos; retomar recorte nacional/territorial e módulos; sem JS, links base continuam navegáveis. | E15–E16 · `project_navigation.js`, `project.css` · T16–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-051 | Página Como citar nos três idiomas, para edição ou consulta específica. | `citar.html`, `en/cite.html`, `es/citar.html`; entrada direta sem contexto oferece territorial-v1; legado sem uf distingue 2.5; escopo seleção desativado se consulta inválida/incompleta; data de acesso editável. | E16 · `build_citation.py`, `citation.js` · T17; E17–E18 · T20–T22 |
| OM-RF-052 | Gerar referências ABNT NBR 6023:2025, IEEE, APA 7 e Vancouver/NLM, com exemplo de citação no texto. | Quatro referências com autoria, edição, ano bibliográfico 2026 distinto do ano de dados, URL parametrizada e acesso; 2025 preliminar quando aplicável; sem inventar DOI ou endosso. | E16 · `citation.js`, [modelos e fontes](TERRITORIAL_CITATION.md) · T17 |
| OM-RF-053 | Copiar referência e exportar BibTeX, RIS ou JSON de reprodução. | Botão copia texto e informa sucesso/falha; BibTeX @misc/RIS ELEC incluem campos bibliográficos; JSON preserva parâmetros, data, versão, hashes, manifesto e revisão arquivada; extensão correta. | E16 · `citation.js`, `citation_metadata.js` · T17 |
| OM-RF-054 | Identificar edição e recorte pelos hashes e links imutáveis de manifesto/dados/metodologia. | SHA-256 de cada um dos 16 arquivos anuais legados e 528 cargas territoriais coincide com manifesto; hashes são metadados congelados, não novo carregamento; data/escopo persistem entre idiomas da citação. | E14, E16 · `build_citation.py`, `citation_metadata.js`, `citation.js` · T06, T17 |
| OM-RF-055 | Disponibilizar documentação e auditoria técnica reprodutível, incluindo procedimento de verificação sem microdados. | `audit_territorial_release.py --verify` confere integridade, identidades, reconciliações e relatório determinístico; documentação contém fontes, hashes, fórmulas, comandos e limitações. | E14–E16 · [metodologia](TERRITORIAL_METHODOLOGY.md), [reprodução](REPRODUCIBILITY.md), `territorial_release_audit.json` · T06, T16–T17 |
| OM-RF-056 | Publicar o recurso estático sob /mortalidade/ no GitHub Pages sem alterar as outras áreas do site. | Master incorporou as 16 etapas sem squash/force-push; ação Pages e Validate Portal concluídas para a revisão base; página inicial, recorte SP, três línguas, módulos, Sobre e Como citar conferidos em produção. | E01–E16 · revisão de publicação da seção 9 · T19 |

### 6.1 Entrada orientada, jornada, guia e exploração (OM-CR-001/002/003)
 
| ID | Comportamento implementado | Critério de aceitação observável | Implementação / rastreabilidade |
|---|---|---|---|
| OM-RF-057 | Apresentar objetivos de consulta na entrada, acesso ao relatório completo, legado e ajuda nos três idiomas. | Entrada de pasta vazia abre inicio.html sem carregar agregados; os links conduzem aos módulos e relatório real. Não há tutorial obrigatório. | E17 · `build_journey_home.py`, `journey_entry.js`, `inicio.html` · T20, T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-058 | Retornar ao início e retomar consulta pelo contexto de URL. | Parâmetros autorizados, edição, ano, UF, perfil, módulos e idioma; nova consulta explícita; contexto inválido não é rotulado como consulta válida. | E17–E18 · `journey_home.js`, `project_navigation.js` · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-059 | Acessar módulos da edição territorial por atalhos contextuais, rolagem e foco. | Causas, infantil, comparação, mapa, série, padronização e metodologia; mapa ativa a comparação; padronização continua todas as idades; histórico preserva âncoras. | E18 · `journey_navigation.js` · T21–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RF-060 | Disponibilizar guia voluntário de primeiros passos em PT/EN/ES, acionável do início e do relatório. | Cinco etapas (finalidade/fontes, objetivos/exemplos, recorte, interpretação, exportação/citação); seis exemplos com consultas reais, cores e rótulos; sem abertura automática, sem bloqueio, sem carregamento de dados; versão estática legível sem JS. | E19 · `build_getting_started.py`, `getting_started.js`, `getting_started.css`, `guia.html` · T24–T25; E20 · T27–T28 |
| OM-RF-061 | Navegar entre etapas e retomar a análise preservando contexto e idioma. | Hash `#passo-1` a `#passo-5`, parâmetros autorizados e foco no título; mudança de idioma conserva etapa e consulta; concluir abre consulta anterior quando válida, caso contrário início; exemplos explícitos não substituem a consulta no guia; voltar do navegador funciona. Interatividade depende de JS. | E19 · `getting_started.js`, `project_navigation.js` · T24–T25; E20 · T27–T28 |
| OM-RF-062 | Oferecer exploração guiada facultativa em três etapas e PT/EN/ES. | Entrada na etapa 2 do guia; seis objetivos com cores, rótulos e ícones; escolha explícita, voltar, cancelar e acesso direto; sem novos cartões na entrada, sem abertura automática. | E20 · `build_guided_exploration.py`, `guided_exploration.js`, `guided_exploration.css`, `explorar.html` · T27–T28 |
| OM-RF-063 | Filtrar parâmetros pertinentes, revisar a seleção efetiva e abrir o módulo pela URL canônica. | 16 anos, 33 territórios e grupos existentes; infantil em cinco componentes; causas por perfis etários; comparação com referências padrão e adicional facultativo; mapa das 27 UFs a partir de Brasil; série 2010–2025; padronização todas as idades. Resumo informa recorte, causa, unidade, edição e preliminaridade; perfis sem denominador indicam contagem (mapa/série com parâmetro count). Sem motor analítico duplicado. | E20 · `guided_exploration.js`, módulos originais · T27–T28 |
| OM-RF-064 | Conservar consulta anterior, rascunho, etapa e idioma. | Query string validada para consulta anterior e fragmento próprio para rascunho; recarga/histórico/troca de idioma preservam estado; cancelar/retomar não aplica rascunho; contexto ou fragmento inválido sinalizado e rejeitado; sem JS, links estáticos para guia/relatório, sem preservação interativa. | E20 · `guided_exploration.js`, `getting_started.js` · T27–T28 |

## 7. Regras científico-metodológicas e requisitos não funcionais

### 7.1 Regras de negócio científico-metodológicas

| ID | Regra/invariante | Critério de aceitação / relação com funcionalidades | Fonte e evidência |
|---|---|---|---|
| OM-RN-001 | Unidade de análise: registro elegível de óbito não fetal, com ano de ocorrência e UF de residência; não pessoa seguida longitudinalmente. | TIPOBITO=2; ano DTOBITO; prefixo CODMUNRES elegível; excluir/informar não reconhecido. Não confundir ocorrência com residência nem validar cadastro municipal histórico. RF-009, RF-010, RF-014. | E02, E05 · [SIM](TERRITORIAL_SIM.md) · T02, T05–T06 |
| OM-RN-002 | Nascidos vivos: DTNASC no ano consultado e UF de residência materna. | Denominador não usa local de nascimento; parte do universo elegível, não coorte vinculada a SIM. Preservar a exclusão do arquivo alternativo incompleto de 2015; hash da fonte oficial escolhida. RF-012, RF-022. | E03, E05 · [SINASC](TERRITORIAL_SINASC.md) · T03, T05–T06 |
| OM-RN-003 | População: projeções IBGE revisão 2024, referência 1º de julho do mesmo ano, território/faixa apropriada. | 19 categorias publicadas; somas dos sexos/grupos e UFs reconciliam; nenhuma interpolação. RF-013, RF-014, RF-022. | E04–E05 · [IBGE](TERRITORIAL_IBGE.md) · T04–T06 |
| OM-RN-004 | Classificação etária: 21 quinquenais, cinco infantis e dois suplementares territoriais; componentes sobrepostos. | Infantil <1 ano; neonatal 0–27 dias; precoce 0–6, tardia 7–27, pós 28 dias a <1 ano; infantil sem subperíodo permanece em infantil. RF-004, RF-011, RF-020. | E02, E05 · [indicadores](TERRITORIAL_INDICATORS.md) · T02, T05–T06 |
| OM-RN-005 | Denominador e escala: mortalidade geral e etária territorial por mil habitantes, componentes infantis/neonatais por mil NV. | A taxa de 0–4 da territorial usa população 0–4; legado divide óbitos 0–4 por NV apenas como razão histórica, não probabilidade antes dos cinco anos. RF-002, RF-022, RF-030. | E00, E05, E08 · [metodologia, seção 2](TERRITORIAL_METHODOLOGY.md#2-perfis-numeradores-e-denominadores) · T01, T05–T06, T10 |
| OM-RN-006 | Para 90–94, 95–99 e 100+ não existe exposição específica na tabela; 90+ agregado usa própria exposição. | Mostrar contagem e proporção aplicável, taxa/IC/razões ausentes; não dividir 90+ arbitrariamente. RF-020, RF-022, RF-033, RF-036, RF-040. | E04–E05 · [IBGE](TERRITORIAL_IBGE.md) · T04–T06, T12–T14 |
| OM-RN-007 | Somar numeradores/denominadores estaduais completos para regiões e Brasil antes de calcular taxas e rankings. | Não calcular média simples de taxas estaduais nem somar top 10; não somar Brasil/regiões/UFs, perfis sobrepostos ou total+ranking no CSV. RF-014, RF-015, RF-021, RF-028. | E05 · [indicadores](TERRITORIAL_INDICATORS.md) · T05–T06, T10 |
| OM-RN-008 | Causa básica CID-10 de três caracteres de CAUSABAS, sem substituir por causa imediata/múltipla; SEM/INV são residuais. | Manter R00–R99 e residuais no total; validar estrutura não equivalendo a validação clínica; desempate do ranking por código. B34 não identifica exclusivamente COVID-19. RF-010, RF-015, RF-021, RF-024. | E02, E05, E08–E09 · [metodologia](TERRITORIAL_METHODOLOGY.md) · T02, T05–T06, T10–T11 |
| OM-RN-009 | Taxas e proporções: r=1000D/E, p=100n/D, E positiva e D positivo para p. Zero observado não é ausência de risco. | Não produzir taxa sem E, não produzir proporção sem D; causa ausente em tabela completa verificada significa contagem zero, não falha. RF-022, RF-032, RF-033, RF-040. | E05, E10, E12 · [comparação](TERRITORIAL_COMPARISON.md) · T05–T06, T12, T14 |
| OM-RN-010 | IC95% bilateral exato de Garwood, condicionado a Poisson/exposição fixa. | L=0,5χ²(2D;0,025), zero se D=0; U=0,5χ²(2(D+1);0,975); escalar por 1000/E. Não representar IC como margem de erro amostral ou correção de cobertura. RF-023, RF-033, RF-040. | E05, E10, E12 · [indicadores](TERRITORIAL_INDICATORS.md), [limites](dados/territorial/comparison_v1/poisson_counts.json) · T05–T06, T08, T12, T14 |
| OM-RN-011 | Qualidade: idade ignorada em total geral, sexo ignorado em total, informação infantil incompleta em infantil, causa ausente/inválida residual. | Não excluir/deduplicar por CONTADOR nem imputar; idade por datas alternativa, não substituição; divergência histórica do validador em 2014 documentada sem efeito nas contagens. RF-010, RF-011, RF-025. | E02, E05 · [SIM](TERRITORIAL_SIM.md), [metodologia](TERRITORIAL_METHODOLOGY.md) · T02, T05–T06 |
| OM-RN-012 | Sensibilidade por idade ignorada: grupo [D,D+U]; causa n, u em U; participação entre 100n/(D+U−u) e 100(n+u)/(D+u), se denominadores positivos. | Incluir subperíodo infantil ignorado no conjunto alocável dos subcomponentes; D geral já inclui ignorados; taxa usa E fixa e numeradores n,n+u; não somar extremos. RF-026. | E05 · [indicadores](TERRITORIAL_INDICATORS.md) · T05–T06, T10 |
| OM-RN-013 | Sensibilidade por causa incerta Q=R00–R99+SEM+INV: para causa fora de Q, cenário nD/(D−Q) se D>Q; extremo [n,n+Q]. | Preservar ranking observado, não tratar cenário como verdade/IC e não combinar extremos de idade e causa. Q não é lista completa de garbage codes. RF-026. | E05 · [indicadores](TERRITORIAL_INDICATORS.md) · T05–T06, T10 |
| OM-RN-014 | Precisão: contagem positiva inferior a 20 é sinalizada, zero separado. | Não suprimir automaticamente célula, nem considerar 20 limiar legal ou garantia de estabilidade; valores ausentes permanecem ausentes. RF-023, RF-033, RF-036, RF-040. | E05, E08, E10–E13 · [metodologia](TERRITORIAL_METHODOLOGY.md) · T05–T06, T10, T12–T14, T18 |
| OM-RN-015 | Comparações brutas exigem mesma edição, ano do recorte, perfil, causa, unidade e referência; diferenças/razões descritivas. | R_T−R_BR e R_T/R_BR (razão se R_BR>0); agregados sobrepostos não independentes; séries usam exposição de cada ano; não realizar teste causal ou de tendência. RF-031–RF-034, RF-039–RF-042. | E10, E12 · [comparação](TERRITORIAL_COMPARISON.md), [séries](TERRITORIAL_TRENDS.md) · T12, T14 |
| OM-RN-016 | Mapa usa cinco classes iguais ((j−1)M/5,jM/5], M máximo positivo das UFs verificadas, sem Brasil/regiões. | Recalcula escala a cada recorte; cores iguais de mapas diferentes não indicam mesmo valor; contagens não representam risco; não suavizar ou inferir clusters. RF-035–RF-038. | E11 · [mapa](TERRITORIAL_MAP.md) · T13 |
| OM-RN-017 | Padronização direta: 19 pesos fixos w_i da população projetada Brasil 2022 (210.862.983 habitantes), ambos os sexos, revisão 2024. | a_i=1000w_i/N_i; R=Σa_iD_i; V=Σa_i²D_i. Exigir todos estratos denominados, idade conhecida; não renormalizar pesos ou usar NV. RF-043–RF-046. | E13 · [padronização](TERRITORIAL_STANDARDIZED.md) · T08, T18 |
| OM-RN-018 | Intervalo gama Fay–Feuer para taxa padronizada; idade ignorada avaliada separadamente. | Parâmetros inferior R²/V e V/R; superior (R+a_max)²/(V+a_max²) e (V+a_max²)/(R+a_max), quantis 0,025/0,975; condições de zero tratadas. Extremos R+U min(a_i), R+U max(a_i); não interpretar como IC. RF-044–RF-046. | E13 · [padronização](TERRITORIAL_STANDARDIZED.md) · T18 |
| OM-RN-019 | Status e comparabilidade: 2025 preliminar; anos anteriores sem etiqueta preliminar não significam ausência de revisão. | Identificar preliminaridade em relatório, gráficos, exportações e citação; não estimar 2026 nem inferir ausência de sub-registro; preservar edição original ao atualizar. RF-001, RF-008, RF-018, RF-040, RF-045, RF-052. | E02–E05, E08–E16 · [metodologia](TERRITORIAL_METHODOLOGY.md) · T01, T06, T09–T17 |
| OM-RN-020 | Proveniência, limites e caráter independente do recurso: fonte de dado, fonte de rótulo e cálculo são independentes; autoria intelectual não implica endosso. | 33 insumos hashados; fonte PT espelhada e ES secundária declaradas; nenhum DOI, vínculo individual SIM/SINASC, sub-registro corrigido, precisão clínica garantida ou licença nova presumida. RF-018, RF-024, RF-027, RF-048–RF-055. | E09, E14–E16 · [localização](TERRITORIAL_LOCALES.md), [metodologia](TERRITORIAL_METHODOLOGY.md), [citação](TERRITORIAL_CITATION.md) · T06, T11, T16–T17 |

### 7.2 Requisitos não funcionais

| ID | Requisito | Critério verificável e limitação | Evidência |
|---|---|---|---|
| OM-RNF-001 | Integridade de dados e compatibilidade retroativa. | Preservar SHA-256 dos 16 arquivos nacionais da linha de base; validar SHA-256 bruto, versão, ano/código, esquema e fontes dos 528 envelopes; falhar explicitamente em divergência. Mudança científica intencional exige nova edição. | E01, E06, E14 · T01, T06–T07 |
| OM-RNF-002 | Desempenho por particionamento e carregamento sob demanda. | Hub não carrega agregados; primeira consulta territorial carrega manifesto e shard solicitado; legado sem fetch territorial; módulos não baixam recortes adicionais até abertura; gzip+base64 sem perda, LRU/caches e controle de concorrência. Não há SLA de tempo em rede móvel ou CDN. | E06–E13 · T07, T09, T12–T15, T18; E17 · T20; E19 · T24–T25; E20 · T27–T28 |
| OM-RNF-003 | Resiliência e consistência de seleção. | Cancelamento e contador de geração impedem dados obsoletos; falha parcial mantém linhas/anos válidos; recuperação por retry sem imputação de zeros nem fallback geográfico. | E06–E13 · T07, T09, T12–T15, T18 |
| OM-RNF-004 | Internacionalização e equivalência numérica. | PT-BR/EN/ES; códigos, números, unidades, hashes, identificadores e cabeçalhos de campos técnicos invariantes; tradução de textos/formatos; 44.352 perfis localizados validados. | E09, E15–E16 · T01, T11, T15–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RNF-005 | Usabilidade, layout responsivo e navegação acessível. | Seletor, botões, bandeiras e tabelas em desktop e celular; mapa/curvas têm alternativas textuais e navegação por teclado conforme o módulo. Testes em 390 e 1280 px (editoriais também 320 px); PDFs conferidos. Não equivale a auditoria WCAG integral. | E07–E13, E15–E16 · T13–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RNF-006 | Portabilidade e compatibilidade estática. | GitHub Pages HTTPS e servidor local HTTP localhost; navegador moderno com Fetch, gzip DecompressionStream e WebCrypto; incompatibilidade sinalizada. HTML editorial sem JS permite navegação base; gerador de citação e relatório interativos exigem JS. | E06, E15–E16 · T07, T15–T17; E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RNF-007 | Proteção de dados e limites do produto. | Publicar somente agregados/metadados, não microdados ou credenciais; não vincular indivíduos; parâmetros de contexto com allowlist e destinos relativos conhecidos; a política atual sinaliza baixas contagens, sem garantia formal de anonimização ou supressão. | E02–E06, E14–E16 · T06–T07, T16–T17 |
| OM-RNF-008 | Interoperabilidade e precisão de exportações. | CSV territorial UTF-8 BOM, delimitador ;, casas não arredondadas para análise, vazio para ausente; esquemas por módulo em documentos; formatos bibliográficos e JSON válidos. Em legado, manter contrato histórico; gerenciadores externos não foram validados. | E08–E13, E16 · T01, T10–T12, T14–T15, T17–T18 |
| OM-RNF-009 | Reprodutibilidade e auditabilidade. | ETL e geradores versionados; fontes fixadas por hashes, parâmetros/versão conservados, verificação determinística sem sobrescrever arquivos; preservar edição. A auditoria agregada não reexecuta a extração integral nem prova validade externa. | E01–E06, E14–E16 · T01–T08, T16–T18 |
| OM-RNF-010 | Manutenibilidade e reversibilidade. | Código separado por módulo/editorial, documentação de dependências e um commit por funcionalidade; 16 commits preservados na publicação; regressão e diff de produção delimitado à pasta mortalidade. Sem force-push/squash para integração original. | E01–E16 · T01, T19 e [DEVELOPMENT.md](DEVELOPMENT.md); E17–E18 · T20–T22; E19 · T24–T25; E20 · T27–T28 |
| OM-RNF-011 | Diferenciar famílias de funcionalidades por cor, rótulo e ícone. | Sete paletas de navegação com contraste calculado >= 4,5:1 entre destaque e fundo suave/branco; significado não depende exclusivamente de cor; escalas e indicadores científicos inalterados. Não constitui auditoria integral WCAG. | E18 · `journey.css`, `journey_navigation.js` · T21–T22; E19 · T24–T25; E20 · T27–T28 |

## 8. Catálogo de evidências e verificação

A matriz abaixo indica evidências da linha de base existente. Comandos são executados a partir de `mortalidade/`, salvo indicação contrária. Os resultados de aceite registram os testes efetuados durante a implementação e implantação original; a criação deste catálogo não constitui reexecução de toda a suíte nem dos ZIPs originais. Para ambiente, versões de dependências e execução integral, ver [REPRODUCIBILITY.md](REPRODUCIBILITY.md). Testes Playwright exigem Chromium e Node; verificação física de PDF exige `pdftotext`; testes estatísticos exigem SciPy conforme documentação.

| ID | Teste ou evidência | Cobertura de referência |
|---|---|---|
| T01 | [test_baseline.cjs](test_baseline.cjs), [test_multiyear.cjs](test_multiyear.cjs), [test_locales.cjs](test_locales.cjs) | Hashes de 16 arquivos; 416 perfis, 1.248 combinações de idioma; dados, exportação, impressão, compatibilidade. |
| T02 | [test_territorial_sim.py](test_territorial_sim.py), [verify_territorial_sim.py](verify_territorial_sim.py), [territorial_sim_audit.json](territorial_sim_audit.json) | Parsing e elegibilidade, normalização, partições e reconciliação por UF, causa, idade, componentes infantis. Verificador histórico exige intermediários. |
| T03 | [test_territorial_sinasc.py](test_territorial_sinasc.py), [territorial_sinasc_audit.json](territorial_sinasc_audit.json) | Elegibilidade, delimitadores, residência, totais e denominadores nacionais. |
| T04 | [test_territorial_ibge.py](test_territorial_ibge.py), [territorial_ibge_audit.json](territorial_ibge_audit.json) | Denominadores, sexo, territórios, 19 estratos, reconciliação e exceções 90+. |
| T05 | [test_territorial_indicators.py](test_territorial_indicators.py), [territorial_indicators_audit.json](territorial_indicators_audit.json) | Integração, taxas, IC Poisson, cenários e controles de erro. |
| T06 | `python audit_territorial_release.py --verify` · [relatório JSON](territorial_release_audit.json) | 33 insumos identificados; 528 envelopes, 14.784 perfis, 2.688 reconciliações; referência dos arquivos nacionais, artefatos e manifestos. |
| T07 | [test_territorial_loader.cjs](test_territorial_loader.cjs) | HTTP local, 528 arquivos, integridade/identidade, cache, cancelamento, falhas e recuperação. |
| T08 | `python build_comparison_limits.py --verify`; `python build_standard_population.py --verify` | Limites Garwood para 4.717 numeradores e padrão populacional/19 pesos congelados. |
| T09 | [test_territorial_selection.cjs](test_territorial_selection.cjs) | 33 territórios, seleção, contexto, integração real do carregador, módulos, CSV, falhas, recarga, legado. |
| T10 | [test_territorial_reports.cjs](test_territorial_reports.cjs) | 14.784 perfis, 147.815 rankings, valores/taxas/IC/qualidade e exportações confrontados com dados. |
| T11 | [test_territorial_locales.cjs](test_territorial_locales.cjs) | 44.352 perfis localizados, 443.445 linhas ranking, 17.560.692 células CSV invariantes. |
| T12 | [test_territorial_comparison.cjs](test_territorial_comparison.cjs) | Comparação geográfica, zero/falha/ausência, limites, diferenças/razões e exportação. |
| T13 | [test_territorial_map.cjs](test_territorial_map.cjs) | 432 UF-ano, 12.096 perfis; malha, escala, métrica, unidade, navegação e falhas. |
| T14 | [test_territorial_trends.cjs](test_territorial_trends.cjs) | 1.848 séries e 5.544 recortes de métricas; 16 anos, lacunas, IC, edição preliminar e exportações. |
| T15 | [test_territorial_filter.cjs](test_territorial_filter.cjs) (Playwright/Chromium e Poppler) | Seleção e módulos em navegador real, três idiomas, desktop/móvel, URL, CSV, PDF físico de 28 perfis (apêndices adicionais quando ativos), falhas, legado. |
| T16 | `python build_about.py --verify`; [test_about.cjs](test_about.cjs) | Páginas geradas, 5 publicações, três idiomas, navegação contextual, sem solicitar dados, sem JS e larguras 320/390/1280. |
| T17 | `python build_citation.py --verify`; [test_citation.cjs](test_citation.cjs) | 1.584 referências territoriais (528 × 3), 416 nacionais, hashes, quatro estilos, três exportações, cópia, datas/consultas inválidas, alternância e contexto. |
| T18 | [test_territorial_standardized.cjs](test_territorial_standardized.cjs), [test_standardized_reference.py](test_standardized_reference.py) | 268.752 combinações território-ano-causa (509 por arquivo) contra referência SciPy; diferença relativa máxima 5,33 × 10⁻¹²; falhas, pesos, interfaces e CSV. |
| T19 | [Validação Portal](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50481325478), [GitHub Pages](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50481323208), [revisão publicada](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) | Integração fast-forward de 16 commits e sucesso dos workflows. Verificação em produção: início 2025; SP 2024 neonatal 7,52 por mil NV em PT/EN/ES; comparação, mapa, série (16 linhas), padronização, Sobre e Como citar; controles de exportação/PDF presentes. Download/PDF físico testados localmente na T15/T17. |
| T20 | `node test_journey_entry.cjs`; `python build_journey_home.py --verify` | Rotas e idioma, ausência de carga de datasets no hub (teste de contrato), compatibilidade, contexto, links. Passaram. |
| T21 | `node test_journey_navigation.cjs`; regressões territoriais; `python audit_territorial_release.py --verify` | Sete contrastes, navegação contextual, 528 envelopes, 14.784 perfis e 2.688 reconciliações; 16 hashes nacionais e 1.248 combinações localizadas. Passaram. |
| T22 | Verificação manual em navegador da prévia real; `test_journey_browser.cjs` (suíte preparada) | Desktop: hub, paleta, PT/EN/ES, taxas SP 2024 (neonatal 7,52 por mil NV), série, padronização, mapa, retomada do contexto, Sobre, Como citar e legado. Suíte automática 3 larguras, downloads e PDF físico novos não executados por falta do Chromium local; sem alegação de validação integral. Aceite de homologação pelo responsável. |
| T23 | [GitHub Pages 50549565620](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549565620) e [Validate Portal 50549566616](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50549566616) | Sucesso da publicação; navegador público confirmou introdução, consulta infantil Brasil 2025 (neonatal 8,30 por mil NV), atalhos e retorno. |
| T24 | `build_getting_started.py --verify`, `build_journey_home.py --verify`, `test_getting_started.cjs` e regressões `test_journey_entry.cjs`, `test_journey_navigation.cjs`, `test_baseline.cjs`, `test_territorial_selection.cjs`, `audit_territorial_release.py --verify` | Todos passaram em 19/12/2026: três idiomas, cinco etapas, seis exemplos, contexto/estado, fallback estático, 16 hashes nacionais, 528 envelopes, 14.784 perfis e 2.688 reconciliações. |
| T25 | Verificação manual desktop de OM-CR-002 em homologação | Entrada voluntária, teclado/Enter e foco, exemplo neonatal SP 2024 (7,52 por mil NV), retorno e troca PT→EN→ES com etapa/consulta preservadas, conclusão na consulta em espanhol. Teste automatizado de navegador em 320/390/1280 px preparado, não executado por falta do executável Chromium local. Não constitui avaliação formativa nem auditoria integral de acessibilidade; impressão física não reavaliada nesta entrega. |
| T26 | [GitHub Pages 50553333209](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553333209) e [Validate Portal 50553334363](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553334363) e [50553330553](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50553330553); 19/12/2026 | Implantação e validação concluídas com sucesso. Navegador no site público confirmou acesso voluntário, guia na etapa 3, exemplo SP 2024 neonatal (7,52 por mil NV), retorno ao guia com ano, UF e grupo preservados. |
| T27 | `build_guided_exploration.py --verify`, `build_getting_started.py --verify`, `build_journey_home.py --verify`, `test_guided_exploration.cjs`, `test_getting_started.cjs`, `test_journey_entry.cjs`, `test_journey_navigation.cjs`, `test_baseline.cjs`, `test_territorial_selection.cjs`, `audit_territorial_release.py --verify` | Todos passaram e foram repetidos em 19/12/2026. 59.664 combinações objetivo/ano/território/perfil, comparadores, parsers dos módulos, contextos inválidos, três idiomas, 16 hashes nacionais, 528 envelopes, 14.784 perfis, 2.688 reconciliações. |
| T28 | Verificação manual desktop da OM-CR-003 na prévia de homologação | Entrada pelo guia, teclado e foco, SP 2024 neonatal (7,52 por mil NV), troca PT→EN→ES, comparação com RJ verificada, histórico e cancelamento preservando consulta, resumo de mapa/série sem denominador, padronização todas as idades. Suite Playwright 320/390/1280 px preparada, não executada por falta do binário Chromium; não equivale à auditoria integral WCAG, impressão física ou avaliação formativa. |
| T29 | [GitHub Pages 50555591076](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555591076) e [Validate Portal 50555592452](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555592452) e [50555589214](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50555589214); 19/12/2026 | Implantação e validação concluídas com sucesso. Navegador público confirmou início → guia → exploração guiada, seleção e resumo SP 2024 neonatal, taxa 7,52 por mil NV e retorno ao assistente com consulta preservada. |

**Critérios de encerramento de uma alteração:** executar testes vinculados ao ID e respectivos dependentes; para alterações nos dados, executar obrigatoriamente T01 e T06, comparar antes/depois, registrar nova versão e reconciliar numeradores/denominadores. Para alterações de UI, testar PT/EN/ES, URL, responsividade e exportação/impressão quando afetadas; para alterações científicas, revisão explícita do responsável. Homologação em ambiente de desenvolvimento não se confunde com publicação. Registre resultados reais e testes não executados.

## 9. Matriz de rastreabilidade aos commits de implementação

O SHA individual é a referência histórica de introdução de uma etapa; requisitos aperfeiçoados em múltiplas etapas apontam a todas as etapas pertinentes nas tabelas. A linha de base funcional original é E16; E17–E18 compõem a revisão de jornada; E19 é o guia contextual; E20 é a exploração guiada. E00 identifica o produto nacional anterior (inclusive funcionalidades não introduzidas na expansão).

| Etapa | SHA / funcionalidade | Evidência e dependências |
|---|---|---|
| E00 | [b734c3f](https://github.com/cbeluzo/cbeluzo.github.io/commit/b734c3f1acc38a5261fd01f3947ab73308bd169f) — nacional 2.5 | [README.md](README.md); sem dependência da territorial |
| E01 | [da06344](https://github.com/cbeluzo/cbeluzo.github.io/commit/da0634461e01fcb171043434d8209ed281e41125) — baseline | [baseline-v2.5.json](baseline-v2.5.json); E00 |
| E02 | [a8d9b2c](https://github.com/cbeluzo/cbeluzo.github.io/commit/a8d9b2ce64ff3ed87cbc365dac3c1ac22cda9381) — SIM | [TERRITORIAL_SIM.md](TERRITORIAL_SIM.md); E01 |
| E03 | [148c999](https://github.com/cbeluzo/cbeluzo.github.io/commit/148c9991d5bf1442c2adb12e2f2e981c35d1a5c6) — SINASC | [TERRITORIAL_SINASC.md](TERRITORIAL_SINASC.md); E01 |
| E04 | [155e1d6](https://github.com/cbeluzo/cbeluzo.github.io/commit/155e1d6fb3708d4ee99b52bad5ebb587bfcaedb1) — IBGE | [TERRITORIAL_IBGE.md](TERRITORIAL_IBGE.md); E01 |
| E05 | [68ba7ef](https://github.com/cbeluzo/cbeluzo.github.io/commit/68ba7ef9ae54d678f65ee3d0628f977edc087317) — indicadores | [TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md); E02–E04 |
| E06 | [ac9e593](https://github.com/cbeluzo/cbeluzo.github.io/commit/ac9e593427dfbd22846d67793b8b5acd363de638) — envelopes e loader | [TERRITORIAL_STORAGE.md](TERRITORIAL_STORAGE.md); E05 |
| E07 | [e6985cd](https://github.com/cbeluzo/cbeluzo.github.io/commit/e6985cd6d590091f6866a81e072e915920d101ed) — seleção | [TERRITORIAL_FILTER.md](TERRITORIAL_FILTER.md); E06 |
| E08 | [879b638](https://github.com/cbeluzo/cbeluzo.github.io/commit/879b63852c393a91c4a76a39eff037266e26ba5a) — relatórios | [TERRITORIAL_REPORTS.md](TERRITORIAL_REPORTS.md); E05–E07 |
| E09 | [5f0d8d4](https://github.com/cbeluzo/cbeluzo.github.io/commit/5f0d8d4bb4ef0f188b03a1231ffa16ed84efd9df) — idiomas | [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md); E08 |
| E10 | [83d598e](https://github.com/cbeluzo/cbeluzo.github.io/commit/83d598ef4680eae9d8c72b2b728072b93e33296b) — comparação | [TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md); E06–E09 |
| E11 | [777d561](https://github.com/cbeluzo/cbeluzo.github.io/commit/777d56138ca7dce605d00aee52ca10b8e1063ea6) — mapa | [TERRITORIAL_MAP.md](TERRITORIAL_MAP.md); E10 |
| E12 | [d391aea](https://github.com/cbeluzo/cbeluzo.github.io/commit/d391aeaac7ab5a36106158566a6c32f37e5c0104) — séries | [TERRITORIAL_TRENDS.md](TERRITORIAL_TRENDS.md); E06–E10, independente da abertura do mapa |
| E13 | [12ca6cf](https://github.com/cbeluzo/cbeluzo.github.io/commit/12ca6cf88151066b9347195e8ee1df6b77f47614) — padronização | [TERRITORIAL_STANDARDIZED.md](TERRITORIAL_STANDARDIZED.md); E05–E10, módulo independente |
| E14 | [9f005fa](https://github.com/cbeluzo/cbeluzo.github.io/commit/9f005fae4d9325389a1f39eaa1a60cf81a66f18a) — auditoria e metodologia | [TERRITORIAL_METHODOLOGY.md](TERRITORIAL_METHODOLOGY.md), [REPRODUCIBILITY.md](REPRODUCIBILITY.md); E01–E13 |
| E15 | [6cd77c2](https://github.com/cbeluzo/cbeluzo.github.io/commit/6cd77c2f470df03ef62a370a5c285294d7deed33) — Sobre | [TERRITORIAL_ABOUT.md](TERRITORIAL_ABOUT.md); E07–E09, E14 |
| E16 | [4ed6a18](https://github.com/cbeluzo/cbeluzo.github.io/commit/4ed6a18653f834eb53609b5e273a8965c79f71a4) — Como citar | [TERRITORIAL_CITATION.md](TERRITORIAL_CITATION.md); E06, E07–E09, E14–E15 |
| E17 | [3c0776a](https://github.com/cbeluzo/cbeluzo.github.io/commit/3c0776a33627e6cb77d5f80e7b1846f94f81868b) — entrada orientada e rotas | [OM-CR-001](JORNADA_OM_CR_001.md); E00, E07–E09, E15–E16 |
| E18 | [534ae21](https://github.com/cbeluzo/cbeluzo.github.io/commit/534ae2183ee3d513131acc3626e1b4f9253367a6) — navegação contextual e identidade cromática | OM-CR-001; E17, E08–E16 |
| E19 | [c0102dd](https://github.com/cbeluzo/cbeluzo.github.io/commit/c0102ddbb34265af68ed8f061b153c455c137069) — guia de primeiros passos | OM-CR-002; E17–E18, E15–E16 |
| E20 | [4890d62](https://github.com/cbeluzo/cbeluzo.github.io/commit/4890d6257fb56bd8f743cd18c23b97a58fdd5f37) — exploração guiada | OM-CR-003; E19, E17–E18, E06–E13 |

### 9.1 Dependências de regressão entre subsistemas

| Alteração no subsistema | Requisitos que não podem ser esquecidos na análise de impacto |
|---|---|
| ETL SIM/SINASC/IBGE ou dados | RF-009–RF-018, RF-019–RF-030, RF-031–RF-047, RF-052–RF-055; RN-001–RN-020; RNF-001, RNF-007–RNF-009 |
| Indicador, denominador, faixa ou regra de qualidade | RF-011, RF-014–RF-015, RF-020–RF-028, RF-032–RF-047, RF-054–RF-055; RN-004–RN-019 |
| Contrato de URL, filtros ou idioma | RF-001–RF-008, RF-031, RF-035, RF-037, RF-039–RF-045, RF-050–RF-054, RF-057–RF-064; RNF-003–RNF-006, RNF-011 |
| Exportação/print | RF-028–RF-030, RF-034, RF-038, RF-042, RF-046, RF-053; RNF-005, RNF-008–RNF-009 |
| Dicionário CID-10 | RF-021, RF-024–RF-025, RF-032, RF-035, RF-039, RF-043, RF-052; RN-008, RN-020 |
| Manifestos, revisão ou citação | RF-016–RF-018, RF-027, RF-051–RF-055; RN-019–RN-020; RNF-001, RNF-009 |

Referências abreviadas RF-NNN/RN-NNN/RNF-NNN nesta seção e na seção 7 correspondem aos IDs completos com prefixo OM-. As dependências são análise mínima, não substituem revisão do código afetado.

## 10. Gestão de mudanças a partir da linha de base

A especificação passa a ser a referência de controle das próximas alterações. As regras seguintes são **procedimento proposto de manutenção**, não funcionalidades automatizadas já existentes no site.

1. **Solicitação:** abrir registro com ID `OM-CR-NNN`, data, motivação, solicitante, IDs afetados, inclusão/alteração/descontinuação, impacto científico e dependências. Numeração de CR independente da de requisitos.
2. **Especificação e aprovação:** registrar comportamento atual/proposto, critérios de aceitação verificáveis, dados/denominadores e versões aplicáveis, testes necessários, riscos e decisão do responsável. Novo requisito recebe próximo ID livre da sua classe. Alterar requisito mantém o ID e registra histórico; se comportamento for substituído com incompatibilidade, marcar descontinuado e vincular substituto, jamais apagar o registro.
3. **Implementação isolada:** criar branch a partir da produção vigente; um commit por funcionalidade ou correção lógica. Mensagem sugerida: `feat(mortalidade): <descrição> [OM-RF-NNN, OM-CR-NNN]`; para documentação/testes usar `docs:`/`test:`. Não misturar alterações metodológicas/dados com alterações cosméticas.
4. **Verificação:** testar requisitos novos, afetados e dependentes; informar versões, evidências, SHA, resultados e limitações. Para metodologias/dados, comparar valores antes/depois e versionar artefatos; nenhuma substituição silenciosa de edição.
5. **Aceite e publicação:** apresentar diff, checklist e log de alterações; integração apenas após aprovação da funcionalidade, preservando commits. Verificar produção e registrar revisão publicada e estado.
6. **Reversão:** preferir `git revert <sha>` em novo commit, com IDs e justificativa. Examinar dependências e ordem inversa quando necessário. Não reescrever o histórico; preservar hashes, dados e fontes da edição anterior. Regressão e verificação do deploy novamente.

### 10.1 Registro de solicitação de mudança (modelo)

| Campo | Preenchimento |
|---|---|
| ID | OM-CR-NNN |
| Título / motivação | A preencher |
| Requisitos afetados / novos | IDs completos |
| Estado atual / proposto | Comportamento e critérios observáveis |
| Impacto metodológico e dados | Numerador, denominador, códigos, unidade, versão, qualidade, privacidade; se nenhum, declarar |
| Dependências / risco / reversão | Módulos e requisitos; estratégia de revert |
| Testes / evidências | TNN e novos testes com resultado; quais não executados |
| Aprovação / decisão | Responsável e data |
| Branch / SHA(s) / edição | Links de commits, publicação e hashes |
| Estado | PROPOSTO / EM IMPLEMENTAÇÃO / EM VALIDAÇÃO / IMPLEMENTADO / DESCONTINUADO (ou cancelado no CR) |

### 10.2 Registro de revisões da especificação

| Versão | Data | Alteração | Referência |
|---|---|---|---|
| 1.0 | 19/12/2026 | Catálogo inicial retrospectivo: 56 requisitos funcionais + 20 regras de negócio + 10 não funcionais = 86 IDs de rastreamento. Matriz de commits, 19 classes de evidência, contratos, limites e governança. Nenhuma mudança de software ou dados. | E00–E16; linha de base funcional `4ed6a18`. Commit documental identificado no histórico Git. |
| 1.1 | 19/12/2026 | OM-CR-001 homologada: RF-057–059, RNF-011; atualização dos contratos RF-001/002/005 e dependências; 90 IDs. Sem alteração científica ou de dados. | E17–E18; T20–T23. |
| 1.2 | 19/12/2026 | OM-CR-002 homologada: RF-060–061; documentação de contratos de navegação e contexto; 92 IDs. Sem alteração científica ou de dados. | E19; T24–T26. |
| 1.3 | 19/12/2026 | OM-CR-003 homologada: RF-062–064; rascunho, seleção efetiva e navegação contextual documentados; 95 IDs. Sem alteração científica ou de dados. | E20; T27–T29. |

### 10.3 Fora do escopo da linha de base — não declarar como implementado

- Filtros cruzados de sexo, raça/cor, escolaridade ou estado civil (há distribuição de sexo descritiva e extração IBGE por sexo, não o produto analítico desses filtros).
- Catálogo de todas as categorias e agrupamentos personalizados CID-10, análise de causas múltiplas ou identificação exclusiva COVID-19 com B34.
- Evitabilidade, YLL/APVP, regressão Joinpoint/APC/AAPC, decomposição demográfica, excesso de mortalidade, previsão, análise de coorte, linkage individual.
- Municípios, geoprocessamento inferencial, suavização espacial, padronização por outra população ou sexo, mortalidade fetal, correção de cobertura/sub-registro.
- API pública dinâmica, backend, consultas SQL pelo usuário, assistente de IA, atualização automatizada dos dados, DOI ou auditoria formal de acessibilidade/anonimização.
- Aprovação científica por pares, avaliação jurídica de licença e importação validada em todos os gerenciadores bibliográficos. Os textos autorais e a adequação dos estilos de citação permanecem sujeitos a revisão humana.

As sugestões de evolução devem receber novos IDs **somente quando especificadas como requisitos e aprovadas**, não por inclusão nesta lista. Preservar a separação entre funcionalidade implementada e intenção.
