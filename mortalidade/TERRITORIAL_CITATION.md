# Etapa 16 — Como citar o Observatório

Implementação em 19/12/2026, na branch `feature/mortalidade-territorial`, predecessora `6cd77c2f470df03ef62a370a5c285294d7deed33`. A etapa não altera dados nem indicadores. A edição continua candidata à publicação.

## Conteúdo e convenções

Páginas `citar.html`, `en/cite.html`, `es/citar.html`, acessíveis a partir dos menus Relatório e Sobre. A referência pode identificar a edição completa ou a seleção recebida pelo link do relatório. O acesso direto, sem seleção, oferece a edição territorial-v1. Um relatório legado sem `uf` identifica a edição nacional 2.5, nunca a territorial. O recorte inclui ano, território e grupo; comparação, mapa, série temporal e padronização são registrados pelo endereço parametrizado. As referências identificam o autor responsável (Carlos Eduardo Beluzo), o título do recurso com descrição do recorte quando pertinente, versão, ano da edição (2026), endereço e data de acesso editável, inicializada pelo calendário local do navegador. O ano dos dados não é o ano bibliográfico. O título é uma descrição bibliográfica do recurso interativo, não título de artigo científico. Não foi atribuído DOI, evento editorial, licença ou endosso institucional.

Modelos consultados em 19/12/2026:

- **ABNT NBR 6023:2025**, terceira edição, seção de documentos online e orientações da [Biblioteca Universitária UFRB](https://www.ufrb.edu.br/bibliotecacecult/noticias/437-referencias-sem-misterio-como-organizar-as-fontes-do-seu-trabalho-pelas-normas-da-abnt). A referência usa autor por extenso, título em itálico na tela, identificação da edição, responsabilidade editorial independente, ano, endereço e data de acesso. Local de publicação não informado.
- **IEEE**, [IEEE Reference Guide — Websites](https://journals.ieeeauthorcenter.ieee.org/wp-content/uploads/sites/7/IEEE_Reference_Guide.pdf). Autor com iniciais, título da página, nome do recurso, edição e acesso, URL.
- **APA 7**, [Webpage on a website references](https://apastyle.apa.org/style-grammar-guidelines/references/examples/webpage-website-references). Autor, ano, título, versão, natureza do recurso e data de recuperação, adequada ao caráter dinâmico da publicação.
- **Vancouver (NLM)**, [Citing Medicine, 2nd ed., chapter 25](https://www.ncbi.nlm.nih.gov/books/NBK7274/). Autor com iniciais, título, meio Internet, versão, responsabilidade editorial, ano, data de consulta e URL. Local não informado.

São modelos sugeridos, adaptados a recurso web dinâmico e independente. ABNT usa convenções em português, IEEE e Vancouver em inglês; APA localiza a fórmula de recuperação. Ajustar a forma do título, requisitos suplementares, estilo tipográfico e numeração às instruções do periódico e à língua do manuscrito. A cópia e os formatos de intercâmbio não incluem o itálico visual. BibTeX usa `@misc` com URL, versão e data de acesso; RIS usa `TY  - ELEC` e campos de título, autoria, ano, edição, endereço e consulta. A aparência depois da importação depende do gerenciador e do estilo escolhido; não são testes de renderização de terceiros.

## Identificação e reprodução

`build_citation.py` gera as três páginas e `citation_metadata.js` a partir dos manifestos já congelados. A página não carrega microdados ou agregados, nem depende de serviços de terceiros. Inclui os hashes dos 16 arquivos anuais nacionais e 528 payloads territoriais descompactados, conforme manifestos. O hash exibido é o do recorte principal; para módulos que usam múltiplos recortes, o manifesto completo identifica os demais payloads, e os CSVs exportados pelos módulos registram os resultados. A página não executa novamente a descompactação ou verificação dos dados; a auditoria da etapa 14 e o teste desta etapa verificam a coerência dos identificadores. São disponibilizados links imutáveis para os dados e metodologia do commit `9f005fae4d9325389a1f39eaa1a60cf81a66f18a`. Esta revisão não é o SHA do código final da interface; registrar o SHA efetivamente publicado na ocasião da consulta. A referência bibliográfica usa a URL pública da edição; enquanto não houver integração, a nova funcionalidade só existe na branch de desenvolvimento.

O registro JSON exportável preserva os metadados, parâmetros, URL, data de acesso, edição, idioma, hash do recorte, hash e URL do manifesto, revisão arquivada e ressalva de dados preliminares. Deve acompanhar o CSV/PDF quando necessário; não substitui os dados, a fonte primária ou a documentação metodológica. O estado da consulta (não os registros) é preservado nos links entre relatório, Sobre e Como citar. A data de acesso e a escolha de escopo são preservadas entre os idiomas da página de citação. Parâmetros de consulta inválidos, incompletos ou incoerentes desabilitam a referência específica; a referência geral continua disponível.

## Testes

```sh
cd mortalidade
python build_citation.py --verify
python build_about.py --verify
python audit_territorial_release.py --verify
node test_baseline.cjs
node test_citation.cjs
node test_about.cjs
node test_territorial_filter.cjs
```

`test_citation.cjs` verifica 528 recortes territoriais × três idiomas, 416 perfis nacionais, equivalência dos hashes com manifestos, parâmetros ativos, rejeição de consultas inválidas, quatro modelos bibliográficos, três arquivos exportáveis e datas. Os testes Playwright cobrem cópia, downloads, links entre as três páginas, alternância de idiomas, larguras de 320, 390 e 1280 px, ausência de solicitações a arquivos de mortalidade e navegação estática sem JavaScript. Não valida a importação em aplicativos externos, nem substitui a revisão editorial humana.

Após as 16 etapas, a integração e o deploy permanecem condicionados à aprovação expressa do responsável.
