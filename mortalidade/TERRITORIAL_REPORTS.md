# Etapa 08 — Relatórios territoriais

> **Atualização candidata RD-04.02 (21/12/2026):** [nomenclatura PT/OPAS](NOMENCLATURA_PT_OPAS_OM_CR_014.md) candidata na branch experimental, sem implantação. O responsável confirmou finalidade acadêmica, gratuita e não comercial em 21/12/2026. As descrições de causa são exclusivamente em português, da edição OPAS 2019 publicada em 2026, com códigos/faixas sem descrição onde não há correspondência; os registros históricos de proveniência abaixo não são a fonte das novas descrições. A licença CC BY-NC-SA 3.0 IGO aplica-se ao conteúdo de descrições derivado, condicionada à finalidade não comercial, e não elimina a pendência sobre a composição histórica. O portal publicado e a edição histórica 2.5 não foram alterados.

> **Atualização da etapa 14:** os bloqueios de navegador descritos neste registro histórico foram superados; o teste real com Chromium e a verificação física de PDF nos três idiomas passaram. Ver [TERRITORIAL_METHODOLOGY.md](TERRITORIAL_METHODOLOGY.md), [REPRODUCIBILITY.md](REPRODUCIBILITY.md) e [DEVELOPMENT.md](DEVELOPMENT.md).

> Registro histórico da etapa 08. A etapa 09 internacionaliza os relatórios, a impressão e os campos textuais dos CSVs; veja [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md).

## Escopo e compatibilidade

Implementação de relatórios técnicos para 33 territórios, 2010–2025. A base de cálculo é exclusivamente o produto territorial-v1, validado nas etapas 05 e 06. Não foram alterados os arquivos anuais nacionais, a extração SIM/SINASC/IBGE nem os 528 arquivos territoriais. A interface utiliza os dados verificados do carregador e não usa a base nacional como substituta se ocorrer erro de carregamento.

- URL sem `uf`: versão nacional 2.5, preservada. O botão “Brasil · base territorial v1” abre o novo produto.
- `uf=0`: novo agregado Brasil, comparável metodologicamente com as regiões (códigos 1–5) e UFs (código IBGE). Exemplo: `?ano=2025&uf=35&grupo=neonatal`.
- Botão “Versão nacional 2.5 (legado)” remove `uf`. Ao sair de um perfil exclusivo territorial (`all` ou `90+`), o legado abre 0–4, pois não possui os perfis suplementares.
- O grupo escolhido fica na URL, nas ligações PT/EN/ES e nas exportações; a seleção persiste ao trocar ano/território. Grupo inválido é normalizado para 0–4. A ausência de dados não exibe o grupo anterior.
- Os 26 perfis principais coexistem com dois suplementares: todas as idades e 90+ agregado. Os perfis infantis não são disjuntos dos grupos quinquenais. As taxas de 90–94, 95–99 e 100+ permanecem indisponíveis.
- A taxa do grupo 0–4 na nova base usa a população residente de 0–4 anos. A razão de óbitos de 0–4 por mil nascidos vivos aparece apenas como referência legada, não como taxa específica por idade ou probabilidade de coorte.

A tabela e a análise usam números diretamente do perfil calculado, incluindo IC95% Garwood e cenários de sensibilidade. A análise textual descreve a categoria líder, concentração do ranking e qualidade; não infere causalidade nem interpreta os IC como erro amostral. Taxas específicas e IC de todas as categorias são exibidos na tabela; cenários completos para cada categoria constam no CSV. Contagens positivas inferiores a 20 recebem alerta, independentemente de existência do denominador; não há supressão. O texto em inglês e espanhol das páginas nacionais é preservado; nesta etapa os relatórios territoriais ainda são **em português**, com indicação explícita nas duas páginas. Tradução integral é a etapa 09.

## Descrições das categorias

A referência DATASUS CID-10, versão 2008, está documentada no produto nacional anterior. A tentativa de baixar novamente o ZIP oficial nesta etapa retornou erro HTTP 503 por HTTPS e timeout por HTTP. Foram localizadas e recuperadas duas cópias públicas do arquivo extraído `CID-10-CATEGORIAS.CSV`, fixadas nos commits:

1. [cleytonferrari/CidDataSus — b6eb7d0fe8be752307741d156d67eacf539a186c](https://github.com/cleytonferrari/CidDataSus/blob/b6eb7d0fe8be752307741d156d67eacf539a186c/CIDImport/Repositorio/Resources/CID-10-CATEGORIAS.CSV)
2. [msrodrigues/cid10 — 6685326bdcd946921de973c59da598dbb6aabb40](https://github.com/msrodrigues/cid10/blob/6685326bdcd946921de973c59da598dbb6aabb40/data-raw/CID-10-CATEGORIAS.CSV)

As duas cópias têm exatamente os mesmos 195.515 bytes, SHA-256 `173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9`, 2.045 categorias únicas, sem descrições vazias. Não foi possível comparar diretamente com o ZIP oficial da extração anterior (SHA-256 distinto do arquivo extraído); portanto a origem espelhada fica explícita. Utiliza-se o campo DESCRICAO da tabela, não abreviações inventadas. A97 (dengue), ausente na edição de 2008, foi confirmado na [CID-10 da OMS, edição 2019](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97). SEM e INV são rótulos operacionais residuais. Fonte do rótulo no CSV: `DATASUS_category_csv_mirror`, `WHO_ICD10_2019` ou `operational_residual`.

O script `build_territorial_cid_pt.py` extrai somente as categorias observadas no ranking nos 528 arquivos. Nenhuma contagem, código CID-10 ou ordenação foi alterada. Reproduzir com:

```sh
python mortalidade/build_territorial_cid_pt.py /caminho/CID-10-CATEGORIAS.CSV
```

A cobertura das 506 categorias distintas encontradas nos rankings é integral. A versão nacional 2.5 continua com suas descrições originais.

## Produtos

**HTML:** resumo territorial, seleção de 28 perfis, dez maiores contagens por perfil (ou menos se houver menos categorias positivas), taxas, IC95%, sexo, sensibilidade e auditoria. Fórmulas e SHA-256 das fontes constam no relatório.

**CSV:** por perfil ou completo (26 principais e 2 suplementares). UTF-8 com BOM, delimitador ponto e vírgula, decimal com ponto e valores ausentes vazios. Uma linha tipo `total` por perfil, seguida de até dez linhas tipo `ranking`; isso conserva a identidade e denominador mesmo em eventual perfil sem causas positivas. Código e nome do território, ano, edição, grupo e tipo (main/overall/supplementary), causa e descrição, contagens, taxa, unidade, IC95%, alertas, sensibilidade, sexo, causas faltantes, referência do denominador e hashes. Não somar linhas de total às linhas do ranking, nem perfis sobrepostos. Nome do arquivo: `mortalidade_territorial_ANO_ufCODIGO_GRUPO.csv`.

**Impressão/PDF:** o botão usa a impressão nativa do navegador (Salvar como PDF). Cabeçalho e fontes no início; a folha A4 tem quebra de página explícita para cada um dos 28 relatórios. A preparação gera os perfis a partir do mesmo payload do CSV e do HTML. Sem navegador executável nesta sessão, a paginação física, eventuais quebras de linha e o layout visual ainda requerem teste real; não se afirma que o PDF final foi renderizado/inspecionado. A versão nacional continua com sua impressão anterior.

## Validação em 17/12/2026

```sh
node mortalidade/test_baseline.cjs
node mortalidade/test_territorial_selection.cjs
node mortalidade/test_territorial_reports.cjs
# Pendente de navegador com Playwright + Chromium e, opcionalmente, pdftotext:
node mortalidade/test_territorial_filter.cjs
```

Todos os 528 agregados originais foram recuperados do commit 07 e verificados pelo hash SHA-256 da carga bruta; os testes de relatório confrontaram, linha a linha, os valores gerados no CSV com o agregado de origem, a apresentação dos códigos e as unidades, incluindo:

| Verificação | Resultado |
| --- | ---: |
| Combinações ano × território verificadas | 528 |
| Perfis principais | 13.728 |
| Perfis suplementares | 1.056 |
| Linhas CSV de total | 14.784 |
| Linhas CSV de ranking | 147.815 |
| Perfis principais sem denominador específico | 1.584 |
| Perfis com 0 < D < 20 (inclusive sem denominador) | 37 |
| Perfis com 0 < D < 20 e denominador disponível | 16 |
| Categorias de ranking distintas (incluindo residuais) | 506 |
| Categorias sem descrição | 0 |

Teste de DOM simulado com carregador real: URL, troca entre territórios, anos e idiomas, perfil 90+, exportação, 28 seções de impressão, falha e recuperação, requisição cancelada, retorno à versão legada. Os 416 perfis nacionais e as 1.248 combinações de idioma/perfil/ano de referência passaram novamente.

O teste Playwright inclui viewport móvel/desktop, download real e extração de PDF com pdftotext (quando disponível). Execução bloqueada: o executável de Chromium do Playwright não está instalado no ambiente. O erro foi registrado; não é evidência de defeito visual nem de validação visual bem-sucedida. Produção permanece intacta.
