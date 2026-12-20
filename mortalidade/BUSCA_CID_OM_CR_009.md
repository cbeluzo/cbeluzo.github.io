# OM-CR-009 — Busca CID-10 nos módulos analíticos (RD-03.02)

**Data:** 20/12/2026 · **Estado:** autorizada pelo responsável; implementada em branch candidata; validação integral aprovada; homologada pelo responsável em 20/12/2026, com integração/publicação autorizadas. Publicada e verificada. OM-ET-001 v1.8 incorpora RF-072 (103 IDs permanentes).

## Requisitos e limites

A busca é facultativa e local aos seletores existentes de causa de comparação (incluindo mapa), série histórica e padronização por idade; não afeta a página inicial, relatório de rankings, exploração guiada ou legado nacional 2.5. O catálogo congelado contém 506 categorias rotuladas e dois códigos residuais, SEM e INV. Contagens completas podem conter códigos não enumerados pelo seletor, mas a busca não cria novas categorias, não expande a cobertura e não oferece subcategorias CID-10. Total permanece selecionável, não integra o número de correspondências; residuais têm grupo próprio, são não diagnósticos.

O filtro por capítulo usa intervalos da CID-10 (OMS 2019). Somente 17 capítulos com entradas disponíveis aparecem, além da opção de residuais. Os nomes curtos dos capítulos têm traduções editoriais PT/EN/ES; não são novos rótulos diagnósticos. O capítulo apenas reduz a lista de categorias, não oferece soma, taxa, IC ou causa agregada. O trabalho de agregação científica por capítulo/conjuntos continua separado em RD-04.02.

Fontes para os intervalos: [OMS, CID-10, versão 2019](https://icd.who.int/browse10/2019/en); [capítulo II C00–D48](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=C06), [III D50–D89](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=D50), [IV E00–E90](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=E10), [XX V01–Y98](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=Y48); [Ministério da Saúde, manual de codificação da causa básica, 2024, Quadro 1](https://bvsms.saude.gov.br/bvs/publicacoes/curso_codificacao_obito_cid10_livro_texto_1ed.pdf#page=31). O capítulo IV segue o intervalo da OMS (E00–E90). Catálogos de categoria e traduções existentes não são alterados.

## Contrato de interação e aceite (RF-072 homologado)

1. Cada módulo possui busca recolhível e voluntária, rótulos e controles nativos, filtro de capítulo, contagem/status de resultados e botão de limpar. Texto aceita código completo ou parcial e descrições localizadas, sem distinguir maiúsculas/minúsculas ou acentos; palavras combinam-se por interseção. Navegação por teclado, largura de 320/390/1280 px, ocultação na impressão.
2. A lista conserva agrupamentos de categorias principais e demais categorias do seletor original; SEM/INV aparecem em grupo separado. O código efetivamente selecionado fica preservado e visível, mesmo fora do filtro; a busca não escolhe automaticamente outra causa. Sem correspondências, informar explicitamente e manter seleção e resultados. Total continua acessível e não conta como correspondência.
3. Somente alteração explícita da causa no seletor original ativa o motor analítico existente. Comparação/mapa compartilham causa; série e padronização mantêm suas causas independentes. Nenhuma solicitação adicional de dados ao digitar, filtrar ou limpar. O filtro de texto/capítulo é transitório, não integra a URL nem CSV; recarga/idioma reconstituem apenas a causa, demais recortes e parâmetros científicos vigentes. A busca é resetada no retorno ao legado.
4. Verificar equivalência do resultado e CSV para a mesma causa selecionada diretamente ou por busca; ausência de registro em dados verificados continua zero, exposição ausente permanece indisponível, erro de integridade permanece falha explícita. Ranking de dez causas, estimadores Poisson/Garwood, padronização de todas as idades, 60+, bases históricas, impressão e citação mantêm os contratos anteriores.
5. Scripts de relatório recebem revisão de cache `20261220-cid-search-r1` para impedir mistura com módulos anteriores. Nenhuma mudança de conteúdo em `dados/`.

## Implementação e verificação

`cid_search.js/css`, integração mínima no ciclo de atualização dos três seletores, `index.html` e traduções geradas, `journey_entry.js`, `test_cid_search.cjs` e `test_cid_search_browser.cjs`. O novo módulo trabalha somente sobre o dicionário e as opções nativas já disponíveis; os estimadores e exportadores são reutilizados sem alteração.

Testes locais: 3.102 verificações de código, descrição e capítulo sobre o catálogo nos três idiomas, limites de capítulos, residuais, consultas vazias e inexistentes, acentos, ausência de novas categorias. Regressores de 60+ em amostra SP/2024, exploração guiada (61.776 combinações), jornada e navegação estática aprovados. A auditoria integral e os testes em Chromium foram aprovados no commit funcional [1b6ffe2](https://github.com/cbeluzo/cbeluzo.github.io/commit/1b6ffe2c5ffe07fe8640506ef2dc35901c888183), conforme [Validate Mortality CID search candidate 50654452451](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654452451) e [Validate Portal 50654452436](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654452436). Não declarar conformidade integral de acessibilidade nem validação independente dos microdados.

### Evidências de aceite automatizado — 20/12/2026

- Reprodução exata do suplemento 60+, 528 envelopes integrados, 96 reconciliações geográficas, 924 limites Garwood complementares e 308.302 estimativas de causa/zero; regressão dos 28 perfis originais.
- Teste em Chromium (Playwright), PT/EN/ES e larguras de 320/390/1280 px: código e descrição, acentos, capítulo, residuais, consulta inexistente, limpeza por teclado, preservação de seleção e ausência de novas solicitações de dados ao filtrar.
- Mapa de 27 UFs, série de 16 anos, causas independentes e igualdade do resultado e CSV na recarga da URL canônica para a mesma causa; idiomas, impressão, legado, citação, navegação e regressões anteriores aprovados.
- Diff funcional de 19 arquivos, nenhum arquivo de dados modificado. Commit base `2987a10dcce26cfa20ae32c2a2ceee957dc3596c`; validação exclusivamente em branch, não em produção.

Os resultados automatizados sustentam a submissão à homologação, não a certificação formal de acessibilidade, estudo com participantes ou auditoria independente dos microdados.

Fora do escopo: RD-03.05 (Dados/notebooks) e RD-06.05 (Flask V3) seguem no backlog. RD-04.02 (agregação por causa) permanece independente. Homologação expressa concedida em 20/12/2026. Próxima entrega em proposta: RD-03.03.

## Homologação — 20/12/2026

[candidato 18b6f7d](https://github.com/cbeluzo/cbeluzo.github.io/commit/18b6f7df4905c0a13e2cd0e8339c576b6a38cbc8), [Validate Mortality CID search candidate 50654812193](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654812193) e [Validate Portal 50654812236](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50654812236), ambos os workflows concluídos com sucesso. O responsável aprovou a integração e publicação. Implantação e verificação pública registradas abaixo.

## Publicação — 20/12/2026

[integração 7910598](https://github.com/cbeluzo/cbeluzo.github.io/commit/7910598cb8913076c704a48f8a47ed49a51e4f8e), [GitHub Pages 50655208401](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655208401), [Validate Mortality CID search candidate 50655194336](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655194336) e [Validate Portal 50655209530](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655209530) e [50655194375](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50655194375), concluídos com sucesso. Na inspeção em navegador desktop, a primeira consulta ainda trouxe scripts com revisão 60plus-r1 (possível cache ou propagação da implantação). Nova consulta confirmou `20261220-cid-search-r1`, três controles de busca, digitação sem acento `miocardio` com apenas I21 e Total no seletor, causa inicialmente preservada, seleção I21 e manutenção do recorte SP 2024 60+. [URL canônica sem revisão de cache](https://cbeluzo.github.io/mortalidade/index.html?ano=2024&grupo=60%2B&uf=35&cmp=1&cmp_cid=I21) reproduziu o resultado da comparação: 19.225 óbitos, 7.919.357 habitantes, 7,3431% dos óbitos e taxa 2,4276 por mil habitantes, suplemento territorial-v1+60plus-r1. Os demais recortes, idiomas e tamanhos de tela foram cobertos pela suíte automatizada; não se afirma inspeção pública manual exaustiva.
