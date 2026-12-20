# OM-CR-012 — Relatórios personalizados (RD-03.04)

Data: 20/12/2026. Estado: homologada, publicada e verificada. Linha de base: `720b4798e0ac8f22c808e02ae4febc2bd18d2728`; OM-ET-001 v1.10 (105 IDs vigentes). OM-RF-075 incorporado na revisão OM-ET-001 v1.11 (106 IDs).

## Escopo e critérios de aceitação

Na base territorial (Brasil, Grandes Regiões e UFs), o botão Personalizar relatório / PDF abre uma configuração em PT/EN/ES. Permite escolher qualquer combinação dos perfis verificados, inclusive 60+, 90+ e infantil/neonatal, selecionar todos, limpar, e omitir as tabelas de causas dos perfis. Por padrão, seleciona apenas o perfil corrente. Comparação geográfica, mapa, série histórica (tabela e gráfico opcional) e padronização são opt-in e exigem resultado já carregado. Não inicia consultas adicionais ao compor o documento; não modifica filtros ou rastreabilidade. Mapa exige sua tabela de referência; gráfico da série exige a tabela correspondente. A padronização permanece referente a todas as idades, independentemente dos perfis escolhidos. Módulos parcialmente verificados preservam as linhas indisponíveis, notas e status; totalmente indisponíveis não podem ser selecionados. Suplemento 60+ não verificado não é substituído por outro grupo.

A prévia independente preserva o recorte, data de composição, título, unidades, denominadores, edição/status, notas de qualidade, fontes, métodos e referências bibliográficas/manifestos com hashes. Os denominadores da padronização são recuperados das linhas já calculadas, sem alterar o estimador. A prévia é um instantâneo; fechar retorna à consulta sem perder as seleções analíticas. A impressão usa o diálogo nativo do navegador (inclui salvar PDF onde suportado); não depende de serviço remoto, nem transfere dados. As tabelas e SVGs reutilizam os resultados originais, sem recalcular ou extrair novos indicadores; as referências SVG internas são renomeadas para evitar duplicidade de IDs. A edição nacional histórica 2.5 continua com suas exportações completas; a personalização do Brasil é disponibilizada na base territorial. CSV completo, CSV selecionado, CSV dos módulos e PDF completo mantêm seus contratos originais.

## Verificação

- T51: contrato de seleção, dependências de mapa/gráfico, idiomas, perfis indisponíveis, ausência de mutação dos dados e dos estimadores.
- T52: Chromium desktop/móvel PT/EN/ES; seleção de perfis, prévia, impressão A4/PDF, cancelamento, foco, inclusão/omissão seletiva, resultado idêntico ao original, módulos e estado de verificação, legado e exportações completas.
- T53: regressão científica integral, navegação, CID, compartilhamento, citação, Sobre e comparação dos dados versionados com a linha de base.

Homologação e autorização de integração/publicação registradas em T54; implantação pública registrada em T55.

## Evidências de validação — 20/12/2026

RD-03.04 validada: [candidato 44e1dbf](https://github.com/cbeluzo/cbeluzo.github.io/commit/44e1dbf9e2e3c418cee23cde34566171c9da4b23), [Validate Mortality custom report candidate 50677838597](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597) e [Validate Portal 50677838483](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838483), ambos concluídos com sucesso. T51–T53 propostos: 16.384 combinações, auditoria de 528 recortes e 308.302 estimativas Garwood, Chromium PT/EN/ES em 320/390/1280 px, inclusão/omissão seletiva de perfis e módulos, fonte e proveniência, dados indisponíveis, CSV/PDF completos e legado preservados. Inspeção dos [dois PDFs A4 e capturas](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597#artifacts), 5 páginas para os perfis neonatal/60+ e 6 para os quatro módulos, tabela de comparação e padronização em páginas próprias. Dados e estimadores intactos. RF-075 reservado, OM-ET-001 v1.10 (105 IDs) vigente; aguarda homologação expressa e autorização de integração/publicação. RD-03.05/Dados e RD-06.05/V3 mantidas em backlog.

Nas rodadas intermediárias, foram corrigidas a diferença editorial de nome do território, a abertura da prévia no meio da página, a ordenação dos perfis no diálogo e a apresentação dos denominadores. A asserção do cabeçalho foi ajustada para comparar o texto-fonte em vez da transformação CSS para maiúsculas. As rodadas intermediárias com a composição funcional completa obtiveram sucesso; os ajustes finais foram revalidados integralmente. A exportação é via impressão nativa do navegador; PDF A4 testado em Chromium e inspeção de exemplos, não garantia de paginação idêntica em todos os navegadores ou todas as combinações.

## Homologação — 20/12/2026

OM-CR-012 homologada pelo responsável em 20/12/2026; integração e publicação expressamente autorizadas. [candidato 44e1dbf](https://github.com/cbeluzo/cbeluzo.github.io/commit/44e1dbf9e2e3c418cee23cde34566171c9da4b23); [Validate Mortality custom report candidate 50677838597](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838597) e [Validate Portal 50677838483](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50677838483), concluídos com sucesso. OM-ET-001 v1.11 incorpora RF-075 (106 IDs); revisão do roadmap 0.46. Sem alteração de dados ou estimadores.

## Publicação e verificação pública — 20/12/2026

[integração 675f2ec](https://github.com/cbeluzo/cbeluzo.github.io/commit/675f2ec6aed995a26a897e5b650259c95ca3e3df); [GitHub Pages 50678606909](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678606909); [Validate Mortality custom report candidate 50678605133](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678605133) e [Validate Portal 50678608393](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50678608393), concluídos com sucesso.

Na [consulta pública SP, 2024, 60+, I21, comparação e mapa](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21&cmp_map=1&cmp_metric=count), com scripts custom-report-r1, a configuração permitiu selecionar os perfis neonatal e 60+, tabelas de causas, comparação e mapa. A prévia exibiu 3.543 óbitos neonatais, 261.810 óbitos de 60+, denominador de 7.919.357 habitantes de 60+, 19.225 óbitos por I21 no recorte, 27 formas de UF, 29 linhas comparativas, metodologia, fontes e SHA-256. Retorno restaurou a consulta original, sem alterar URL ou resultados. Série e padronização não estavam carregadas e foram corretamente desabilitadas nessa consulta; demais idiomas, larguras, módulos e geração de PDFs A4 em Chromium foram verificados na CI, não repetidos exaustivamente em produção. A impressão utiliza o navegador e a paginação pode variar.

RD-03.05/Dados e RD-06.05/Flask V3 mantidas no backlog. Próxima proposta: RD-04.01, estudo de viabilidade de estratificação por sexo, sujeito à aprovação de escopo antes de implementar.
