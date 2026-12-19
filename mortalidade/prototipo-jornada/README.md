# Protótipo navegável da jornada do usuário — RD-01.03

| Controle | Valor |
|---|---|
| ID | OM-UX-003 |
| Versão | 0.1 |
| Data | 19/12/2026 |
| Estado | EM REVISÃO — protótipo isolado, sem implantação no Observatório em produção |
| Arquitetura aprovada para prototipação | [OM-UX-002](../UX_ARQUITETURA.md); autorização de RD-01.03 na revisão de 19/12/2026 |
| Roadmap | [OM-RD-001](../ROADMAP.md) |
| Linha de base | [OM-ET-001](../ESPECIFICACAO_TECNICA.md) |
| Branch | feature/mortalidade-jornada-prototipo |

Este protótipo é um único HTML autônomo com CSS e JavaScript embutidos, sem bibliotecas externas, sem servidor de dados e sem alteração dos arquivos de produção. O objetivo é validar descoberta dos recursos, percursos de entrada, navegação contextual, as três línguas e a distinção entre edição territorial e edição histórica. Não pretende reproduzir o relatório científico integral, nem é uma versão candidata a substituir os atuais HTMLs.

## Como revisar

Abrir index.html diretamente em um navegador com JavaScript. A prévia não exige login, servidor local nem acesso à internet para os exemplos embutidos; links para resultados e páginas editoriais levam ao Observatório publicado e requerem internet. Uma prévia privada separada pode ser disponibilizada ao responsável, sem alterar o GitHub Pages de produção. O GitHub permanece a referência de rastreamento do código. O protótipo não deve ser integrado a master como implementação; após aprovação visual, especificar e autorizar as mudanças reais de RD-01.04 em uma branch própria.

Na entrada:
- quatro tarefas principais: causas de morte, infantil/neonatal, comparação territorial e evolução histórica;
- dois caminhos complementares: padronização por idade e guia breve;
- relatório territorial integral e relatório nacional histórico 2.5, ambos explícitos;
- menu principal, bandeiras PT/EN/ES e apresentação concisa das fontes, cobertura temporal e caráter preliminar.

No ambiente analítico:
- seleção de 16 anos, 33 territórios e 28 perfis territoriais, com lógica histórica de 26 perfis sem UF;
- navegação entre módulos, estados e idiomas; a seleção permanece no contexto do protótipo, com navegação por hash e opção de retomar a última consulta durante a sessão;
- padronização mantém a indicação de todas as idades e não propaga grupo a suas taxas;
- amostras exatas de perfis selecionados, comparação ilustrativa Brasil/São Paulo no mesmo ano/grupo e séries observadas selecionadas;
- links construídos a partir do contexto para o relatório real, metodologia e citação. Mapa, padronização, exportações, todos os cálculos e filtros específicos permanecem no portal publicado. Não simular mapas, IC, spreads ou resultados inexistentes.

## Dados de demonstração e limites

Foram incorporados **28 perfis reais selecionados** (Brasil e São Paulo, 2024/2025, sete perfis por combinação ano-território) e **seis séries de 16 anos** (96 pontos) de Brasil/São Paulo, todas as idades, infantil e neonatal. Os valores, denominadores, IC e rankings são lidos das estruturas territoriais congeladas; séries utilizam as taxas observadas já calculadas. Rótulos associados provêm dos dicionários PT/EN/ES do projeto. Nenhum dado novo foi estimado, nenhum microdado foi copiado e não há comunicação externa automática.

O exemplo São Paulo, 2024, neonatal mantém 7,52 óbitos por mil nascidos vivos, conforme OM-UX-001. Se o usuário muda para um recorte sem amostra incluída, a interface informa essa ausência **no protótipo** e fornece o link da consulta real, sem atribuir zero ou afirmar ausência de dados no relatório. A comparação pré-visualizada é explicitamente Brasil/São Paulo no mesmo ano/grupo, não uma comparação de todas as UFs. O mapa e a padronização apresentam escopo e acesso ao módulo real, não uma visualização quantitativa fictícia. O relatório histórico é acessível pelo caminho específico; seus indicadores permanecem somente na aplicação real. Não há novo cálculo, tratamento de dados, classificação ou algoritmo.

## Verificação e próximos passos

Executar, a partir da raiz original do repositório:

    node mortalidade/prototipo-jornada/test_prototipo.cjs

O teste executa JavaScript em ambiente Node controlado, com DOM mínimo simulado: 3 idiomas × 12 destinos; 33 territórios, 16 anos, 28 perfis; parâmetros, edição histórica, consulta neonatal de exemplo, retomada, links contextuais e fornecimento de aviso para recortes sem amostra. Confere 28 perfis e 96 pontos temporais com os agregados originais. O teste não equivale à avaliação de usabilidade com usuários ou à homologação de renderização em navegadores.

O contrato final de rota da página inicial, preservação de URL antiga, performance, acessibilidade, responsividade, navegação, downloads CSV e PDF serão objeto de homologação de RD-01.04. O protótipo não altera a raiz pública atual, não atualiza OM-ET-001 como se os novos requisitos já estivessem implementados e não remove nenhuma das 86 capacidades.

### Roteiro de revisão do responsável

1. Acessar a entrada e verificar se as tarefas principais são compreensíveis sem explicação adicional.
2. Selecionar mortalidade infantil e, nos filtros, 2024, São Paulo, neonatal. Observar o recorte, unidade, exemplo e acesso real.
3. Navegar para série histórica e padronização; avaliar a distinção entre contexto de grupo e padronização de todas as idades.
4. Voltar ao início e retomar a consulta. Alternar PT/EN/ES; observar que os filtros não se perdem.
5. Localizar o relatório completo, histórico, metodologia, autoria e Como citar.
6. Avaliar desktop/celular, clareza, carga informacional, texto, hierarquia e entendimento. Apontar ajustes antes de autorizar a especificação/implementação RD-01.04.

**Decisão pendente:** aprovação do protótipo, com ajustes solicitados pelo responsável. Nenhuma alteração em produção nesta entrega.
