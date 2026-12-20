# OM-CR-011 — Compartilhamento e conservação da consulta (RD-03.03)

**Data:** 20/12/2026. **Estado:** implementação autorizada pelo responsável; candidata validada integralmente e homologada pelo responsável; integração/publicação concluídas e verificadas em 20/12/2026. Base: master c2374f8478b21258a4117bd6148c4c9bbcc24421, OM-ET-001 v1.9 (104 IDs).

## Escopo

Disponibilizar a ação Compartilhar consulta no relatório territorial e histórico, na comparação, mapa, série e padronização. Exibir em diálogo a seleção efetiva, link completo copiável, edição e seção recolhível de proveniência técnica: SHA-256 do manifesto e do recorte de referência, mais hashes da base quando houver suplemento 60+. Links para Como citar e para dados/documentação arquivados reutilizam as referências do catálogo existente. Três idiomas; interface responsiva, fechamento pelo teclado e retorno de foco, fallback de seleção manual quando o navegador recusa a área de transferência. Sem compartilhamento automático a terceiros, conta, telemetria, serviço de encurtamento ou persistência local.

## Contrato de reprodução

- Reutilizar a seleção efetiva dos controles e a URL já normalizada pelo controlador geográfico. Para o relatório nacional 2.5, ler ano e perfil efetivos mesmo após mudanças que ainda não estejam na URL.
- Conservar o idioma no caminho, os 15 parâmetros canônicos (ano, uf, grupo e parâmetros dos módulos), a distinção legado/territorial, 60+, comparadores, causas distintas e indicadores, visualização e escopo. Não incorporar rastreamento, parâmetros arbitrários ou referências externas.
- Preservar fragmentos de seções reconhecidas e compatíveis com os módulos ativos; a ação de cada módulo aponta para a própria seção. Não ativar módulos implícitos ou alterar filtros para compartilhar.
- Acrescentar ao URL três metadados explícitos: `share_edition`, `share_manifest` e `share_payload`. O último corresponde ao recorte de referência, não a cada resultado de uma série/mapa/comparação. No perfil suplementar 60+, o manifesto suplementar referencia o manifesto base; o diálogo também mostra manifesto e recorte base.
- Na abertura de um link compartilhado, comparar os três valores, sua unicidade e a validade da seleção com o catálogo publicado da edição. Incompatibilidade é informada como alerta; não selecionar silenciosamente edição arquivada nem afirmar reprodução de resultados antigos. A verificação independente dos dados pelo carregador existente continua. Os metadados de link não são assinatura digital nem garantia de imutabilidade futura da aplicação.
- Consumir apenas os três metadados de compartilhamento na abertura, preservando parâmetros analíticos e fragmento; manter aviso da conferência no relatório, evitando que uma mudança de filtros deixe uma identificação de dados anterior na barra de endereço. Gerar novamente o link completo pela ação Compartilhar. Links antigos sem esses metadados continuam funcionando.
- Não criar novos estimadores, unidades, fontes, arquivos de dados, formatos CSV/PDF ou mudanças na edição congelada. O compartilhamento representa a consulta, não o estado transitório de carregamento ou uma imagem do resultado; a aplicação pode indicar dados indisponíveis/parciais. O botão não transmite dados sem ação do usuário.

## Aceite

Validar parâmetros/edição/hash com o catálogo original para 33 territórios, 16 anos, perfis representativos e legado; PT/EN/ES, seleção alterada, URLs incompletas/manipuladas, âncoras autorizadas, exclusão de parâmetros arbitrários. Em Chromium, conferir copy/paste efetivo, seleção manual após falha de clipboard, diálogo em 320/390/1280 px, teclado, impressão, comparação/mapa/série/padronização antes/depois da reabertura e advertência de divergência. Repetir toda a auditoria científica, exportações e navegação.

RF-074 reservado (não normativo) até homologação. Requisitos existentes relacionados: RF-008, RF-031–047, RF-048–054, RF-057–058, RF-065–073; RNF-004/005/010/011. Artefatos: `query_share.js/css`, `journey_entry.js`, `build_locales.py`, três relatórios gerados, testes de contrato e navegador. A dependência da metadata de citação é carregada somente no relatório, não nas páginas de entrada.

## Primeira validação local

7.584 links (3 idiomas × 528 território-ano × 4 perfis, mais 3 × 416 seleções nacionais), parâmetros e hashes, recortes inválidos, estado efetivo, cópia e fallback unitários aprovados. Regressões de navegação, contexto, guia, glossário, exploração (61.776 combinações), CID (3.102 verificações), geradores estáticos selecionados e sintaxe aprovados. Chromium local não disponível: o wrapper existe, porém o executável não está instalado. Auditoria integral e Chromium na CI pendentes. Nenhuma alteração da master ou dos arquivos de dados.

## Primeira rodada CI — 20/12/2026

[Commit 53df496](https://github.com/cbeluzo/cbeluzo.github.io/commit/53df4961d4a99bbe705de7b2e78d11cce92fdb93): [Validate Portal 50670560724](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50670560724) aprovado. [Validate Mortality share candidate 50670560818](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50670560818): auditoria, testes e navegador integralmente aprovados, inclusive a nova suíte; etapa final de comparação Git falhou por checkout superficial sem o objeto do commit-base (não por mudança nos dados). A comparação de commits pela API confirma ausência de alterações nos arquivos de dados. Inspeção das capturas PT/EN/ES motivou recolher os hashes em seção de proveniência e iniciar foco em Copiar link, reduzindo altura no celular. Correção da etapa Git e melhoria visual em nova rodada.

## Segunda rodada CI — 20/12/2026

[Commit acdff30](https://github.com/cbeluzo/cbeluzo.github.io/commit/acdff3082a2a74f710496c81e45778211bd573a2): [Validate Portal 50670971464](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50670971464) aprovado; [Validate Mortality share candidate 50670971401](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50670971401) aprovou auditoria, contratos, 60+, CID, menu e citação, mas o teste preexistente Sobre verificou o valor do seletor histórico antes de o relatório concluir a inicialização. Aguarda-se explicitamente a restauração de ano/perfil (mantidas as asserções). Nenhum ajuste no motor de dados. Repetição CI.

## Validação integral — 20/12/2026

[candidato 60da22a](https://github.com/cbeluzo/cbeluzo.github.io/commit/60da22a424c54b28422b9300246e9f22209d45ee), [Validate Mortality share candidate 50671273827](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827) e [Validate Portal 50671273838](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273838), ambos concluídos com sucesso. Auditoria de 528 recortes, 96 reconciliações, 308.302 estimativas Garwood, 3.102 verificações CID-10, 61.776 combinações de exploração e regressões dos módulos, navegação, citação e Sobre aprovadas. 7.584 verificações de links (6.336 territoriais e 1.248 nacionais), PT/EN/ES; Chromium em 320/390/1280 px, cópia efetiva/fallback, grupo 60+ e legado, âncoras, recarga e resultados idênticos da comparação/mapa/série/padronização, edição e hashes, aviso de divergência, teclado e impressão. Capturas finais inspecionadas ([artefato 17384551575](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827#artifacts)). Comparação dos arquivos de dados com a linha de base c2374f8 aprovada após obtenção do commit-base na CI; diff do repositório confirma ausência de mudanças em dados e estimadores.

RF-074 reservado até homologação. OM-ET-001 v1.9 (104 IDs) e master permanecem inalteradas. RD-03.04, relatórios personalizados, é a próxima proposta após integração e conferência pública. RD-03.05/Dados e RD-06.05/Flask V3 continuam no backlog.

## Homologação — 20/12/2026

[candidato 60da22a](https://github.com/cbeluzo/cbeluzo.github.io/commit/60da22a424c54b28422b9300246e9f22209d45ee), [Validate Mortality share candidate 50671273827](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273827) e [Validate Portal 50671273838](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671273838), concluídos com sucesso. Homologação pelo responsável em 20/12/2026, com autorização expressa de integração e publicação. RF-074 incorporado à OM-ET-001 v1.10 (105 IDs), sem modificação de dados, regras científicas ou estimadores. Implantação e verificação pública serão registradas separadamente.

## Publicação — 20/12/2026

[integração e05825c](https://github.com/cbeluzo/cbeluzo.github.io/commit/e05825c0bdab030efb267d4d5ed0a93d0134b514), [GitHub Pages 50671751006](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671751006), [Validate Mortality share candidate 50671750000](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671750000), [Validate Portal 50671752207](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671752207) e [50671750066](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50671750066) — concluídos com sucesso.

Em navegador público desktop, confirmou-se a revisão `20261220-share-r1`, acionamento de Compartilhar consulta no mapa, diálogo e seção recolhível, versão e cinco valores do catálogo (edição e quatro hashes), links de citação e arquivo, geração de [URL de SP 2024 60+, I21, mapa de contagens](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&uf=35&grupo=60%2B&cmp=1&cmp_cid=I21&cmp_map=1&cmp_metric=count&share_edition=territorial-v1%2B60plus-r1&share_manifest=828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213&share_payload=4bbbc624abf37ccf5b2746ec1fb7a789d45903a2d264ad8b64691a305d5176a4#mapHost). Na reabertura sem parâmetro de revisão de cache, a mensagem confirmou a correspondência dos metadados; filtros, fragmento e ação de compartilhar preservados, mapa com 27 UFs e texto idêntico, 19.225 óbitos, denominador 7.919.357, taxa 2,4276 por mil habitantes em SP, valores idênticos nos dois acessos. Comparação reaberta com 29 linhas sem aviso de não verificação; na primeira carga houve linha(s) não verificada(s), portanto não se afirma igualdade literal da tabela inteira em produção. O botão exibiu “Link copiado.”; leitura pela interface remota de área de transferência não confirmou a igualdade, embora a cópia efetiva e fallback tenham sido validados em Chromium na CI (T48). Demais idiomas, larguras, módulos e cenário de incompatibilidade cobertos pela CI, sem inspeção pública manual exaustiva.

OM-ET-001 v1.10 vigente, roadmap 0.43. RD-03.04 próxima proposta, não iniciada; Dados e V3 no backlog.
