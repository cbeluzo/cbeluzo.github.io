# OM-CR-009 — Busca CID-10 nos módulos analíticos (RD-03.02)

**Data:** 20/12/2026 · **Estado:** autorizada pelo responsável; implementada em branch candidata; validação integral em andamento. Não publicada. OM-ET-001 v1.7 e seus 102 IDs permanecem vigentes até a homologação. Reserva proposta RF-072.

## Requisitos e limites

A busca é facultativa e local aos seletores existentes de causa de comparação (incluindo mapa), série histórica e padronização por idade; não afeta a página inicial, relatório de rankings, exploração guiada ou legado nacional 2.5. O catálogo congelado contém 506 categorias rotuladas e dois códigos residuais, SEM e INV. Contagens completas podem conter códigos não enumerados pelo seletor, mas a busca não cria novas categorias, não expande a cobertura e não oferece subcategorias CID-10. Total permanece selecionável, não integra o número de correspondências; residuais têm grupo próprio, são não diagnósticos.

O filtro por capítulo usa intervalos da CID-10 (OMS 2019). Somente 17 capítulos com entradas disponíveis aparecem, além da opção de residuais. Os nomes curtos dos capítulos têm traduções editoriais PT/EN/ES; não são novos rótulos diagnósticos. O capítulo apenas reduz a lista de categorias, não oferece soma, taxa, IC ou causa agregada. O trabalho de agregação científica por capítulo/conjuntos continua separado em RD-04.02.

Fontes para os intervalos: [OMS, CID-10, versão 2019](https://icd.who.int/browse10/2019/en); [capítulo II C00–D48](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=C06), [III D50–D89](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=D50), [IV E00–E90](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=E10), [XX V01–Y98](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=Y48); [Ministério da Saúde, manual de codificação da causa básica, 2024, Quadro 1](https://bvsms.saude.gov.br/bvs/publicacoes/curso_codificacao_obito_cid10_livro_texto_1ed.pdf#page=31). O capítulo IV segue o intervalo da OMS (E00–E90). Catálogos de categoria e traduções existentes não são alterados.

## Contrato de interação e aceite (RF-072 proposto)

1. Cada módulo possui busca recolhível e voluntária, rótulos e controles nativos, filtro de capítulo, contagem/status de resultados e botão de limpar. Texto aceita código completo ou parcial e descrições localizadas, sem distinguir maiúsculas/minúsculas ou acentos; palavras combinam-se por interseção. Navegação por teclado, largura de 320/390/1280 px, ocultação na impressão.
2. A lista conserva agrupamentos de categorias principais e demais categorias do seletor original; SEM/INV aparecem em grupo separado. O código efetivamente selecionado fica preservado e visível, mesmo fora do filtro; a busca não escolhe automaticamente outra causa. Sem correspondências, informar explicitamente e manter seleção e resultados. Total continua acessível e não conta como correspondência.
3. Somente alteração explícita da causa no seletor original ativa o motor analítico existente. Comparação/mapa compartilham causa; série e padronização mantêm suas causas independentes. Nenhuma solicitação adicional de dados ao digitar, filtrar ou limpar. O filtro de texto/capítulo é transitório, não integra a URL nem CSV; recarga/idioma reconstituem apenas a causa, demais recortes e parâmetros científicos vigentes. A busca é resetada no retorno ao legado.
4. Verificar equivalência do resultado e CSV para a mesma causa selecionada diretamente ou por busca; ausência de registro em dados verificados continua zero, exposição ausente permanece indisponível, erro de integridade permanece falha explícita. Ranking de dez causas, estimadores Poisson/Garwood, padronização de todas as idades, 60+, bases históricas, impressão e citação mantêm os contratos anteriores.
5. Scripts de relatório recebem revisão de cache `20261220-cid-search-r1` para impedir mistura com módulos anteriores. Nenhuma mudança de conteúdo em `dados/`.

## Implementação e verificação

`cid_search.js/css`, integração mínima no ciclo de atualização dos três seletores, `index.html` e traduções geradas, `journey_entry.js`, `test_cid_search.cjs` e `test_cid_search_browser.cjs`. O novo módulo trabalha somente sobre o dicionário e as opções nativas já disponíveis; os estimadores e exportadores são reutilizados sem alteração.

Testes locais: 3.102 verificações de código, descrição e capítulo sobre o catálogo nos três idiomas, limites de capítulos, residuais, consultas vazias e inexistentes, acentos, ausência de novas categorias. Regressores de 60+ em amostra SP/2024, exploração guiada (61.776 combinações), jornada e navegação estática aprovados. A auditoria integral e o Chromium serão registrados após CI. Não declarar conformidade integral de acessibilidade nem validação independente dos microdados.

Fora do escopo: RD-03.05 (Dados/notebooks) e RD-06.05 (Flask V3) seguem no backlog. RD-04.02 (agregação por causa) permanece independente. Publicação depende de homologação expressa.
