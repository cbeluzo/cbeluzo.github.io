# OM-CR-012 — Relatórios personalizados (RD-03.04)

Data: 20/12/2026. Estado: candidata em validação, sem publicação. Linha de base: `720b4798e0ac8f22c808e02ae4febc2bd18d2728`; OM-ET-001 v1.10 (105 IDs vigentes). Reserva de OM-RF-075, sem incorporação normativa até homologação.

## Escopo e critérios de aceitação

Na base territorial (Brasil, Grandes Regiões e UFs), o botão Personalizar relatório / PDF abre uma configuração em PT/EN/ES. Permite escolher qualquer combinação dos perfis verificados, inclusive 60+, 90+ e infantil/neonatal, selecionar todos, limpar, e omitir as tabelas de causas dos perfis. Por padrão, seleciona apenas o perfil corrente. Comparação geográfica, mapa, série histórica (tabela e gráfico opcional) e padronização são opt-in e exigem resultado já carregado. Não inicia consultas adicionais ao compor o documento; não modifica filtros ou rastreabilidade. Mapa exige sua tabela de referência; gráfico da série exige a tabela correspondente. A padronização permanece referente a todas as idades, independentemente dos perfis escolhidos. Módulos parcialmente verificados preservam as linhas indisponíveis, notas e status; totalmente indisponíveis não podem ser selecionados. Suplemento 60+ não verificado não é substituído por outro grupo.

A prévia independente preserva o recorte, data de composição, título, unidades, denominadores, edição/status, notas de qualidade, fontes, métodos e referências bibliográficas/manifestos com hashes. Os denominadores da padronização são recuperados das linhas já calculadas, sem alterar o estimador. A prévia é um instantâneo; fechar retorna à consulta sem perder as seleções analíticas. A impressão usa o diálogo nativo do navegador (inclui salvar PDF onde suportado); não depende de serviço remoto, nem transfere dados. As tabelas e SVGs reutilizam os resultados originais, sem recalcular ou extrair novos indicadores; as referências SVG internas são renomeadas para evitar duplicidade de IDs. A edição nacional histórica 2.5 continua com suas exportações completas; a personalização do Brasil é disponibilizada na base territorial. CSV completo, CSV selecionado, CSV dos módulos e PDF completo mantêm seus contratos originais.

## Verificação

- T51 (proposto): contrato de seleção, dependências de mapa/gráfico, idiomas, perfis indisponíveis, ausência de mutação dos dados e dos estimadores.
- T52 (proposto): Chromium desktop/móvel PT/EN/ES; seleção de perfis, prévia, impressão A4/PDF, cancelamento, foco, inclusão/omissão seletiva, resultado idêntico ao original, módulos e estado de verificação, legado e exportações completas.
- T53 (proposto): regressão científica integral, navegação, CID, compartilhamento, citação, Sobre e comparação dos dados versionados com a linha de base.

Nenhum novo requisito homologado até aprovação e publicação.
