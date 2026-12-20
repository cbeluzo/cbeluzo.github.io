# OM-CR-006 — RD-01.06: atualização da produção científica na página Sobre

| Controle | Valor |
|---|---|
| Data | 20/12/2026 |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Estado | Homologada, integrada e publicada |
| Branch | `feature/mortalidade-sobre-publicacoes` |
| Base | `2b649c5236ec010368a5429a3c25f92fa26282f8` |
| Especificação | OM-ET-001 v1.5, 101 IDs vigentes, inalterados |
| Roadmap | OM-RD-001 r0.22 |

## 1. Solicitação e aceite de escopo

O responsável solicitou a complementação da página Sobre com sua produção acadêmica de ABEP, ALAP e PAA entre 2022 e 2025. Em 20/12/2026, confirmou a lista bibliográfica levantada no roadmap e autorizou prosseguir. Escopo desta entrega: somente conteúdo editorial, gerador das páginas PT/EN/ES, testes e documentação. Não integra a padronização do menu nem a nova agregação 60+.

## 2. Requisitos existentes e evidências

| ID | Critério | Evidência |
|---|---|---|
| OM-RF-048 | Página Sobre acessível nos três idiomas, inclusive sem JavaScript. | Três HTML estáticos regenerados e teste HTML offline aprovado; teste sem JS em navegador preparado, pendente. |
| OM-RF-049 | Preservar cinco itens anteriores; inserir seis contribuições confirmadas, ordenadas cronologicamente, com tipos e fontes coerentes. | 11 entradas por idioma; URLs e metadados conferidos individualmente em `test_about_static.py`. |
| OM-RF-050 | Manter rotas, troca de idioma e retorno com os parâmetros válidos. | Navegação e CSS fora da seção de pesquisa inalterados; asserções existentes de `project_navigation.js` repetidas em Node. Teste completo de round-trip em navegador ainda pendente. |
| OM-RNF-004/005/010 | Equivalência editorial, responsividade e geração reproduzível. | `build_about.py --verify` e teste estático aprovados; responsividade visual pendente. |

Nenhum requisito novo; preservação dos 101 IDs homologados. Alteração editorial de conteúdo dentro dos requisitos existentes.

## 3. Produção incluída

- ABEP 2022, minicurso de análise exploratória da mortalidade brasileira com Python.
- ALAP 2022, dois trabalhos em anais: acesso público/privado e perfil materno/assistencial associado a causas evitáveis.
- PAA 2023, contribuição de mesmo título do trabalho ALAP 2022, explicitamente descrita como apresentação em outro evento; não se afirma que seja uma publicação independente.
- PAA 2025, resumo expandido/apresentação sobre fatores socioeconômicos e mortalidade neonatal.
- ALAP 2025, seminário virtual de pesquisa registrado no Lattes, com título de redação ajustada indicado na página e link ao currículo público, não publicação em anais.

Fontes oficiais e registro curricular estão discriminados em [ROADMAP.md](ROADMAP.md). A tese de 2024 e os demais itens já publicados foram preservados. Não se acrescentou trabalho não localizado de 2024. Títulos originalmente em inglês mantidos nos três idiomas; descrições localizadas. O XML Lattes privado não integra a entrega.

## 4. Testes — 20/12/2026

| Verificação | Resultado |
|---|---|
| `python build_about.py --verify` | Aprovada, três HTML coincidem exatamente com o gerador. |
| `python -m unittest -v test_about_static` | Aprovada, três idiomas, 11 itens com respectivas fontes e tipos, anos, links internos, títulos e ausência de carregamento de dados / XML. |
| `node --check test_about.cjs` | Aprovada; roteiro ajustado para 11 entradas e modo editorial opcional, sem remover testes de ida e retorno completos. |
| Asserções de `context` e `refresh` existentes em `test_about.cjs` | Aprovadas em Node, isoladamente. Parâmetros válidos propagados; destinos externos/inválidos não reescritos. |
| `CHROMIUM_PATH=/usr/bin/chromium ABOUT_EDITORIAL_ONLY=1 node test_about.cjs` | Bloqueado no lançamento do navegador: /usr/lib/chromium/chromium não encontrado. Inspeção responsiva e navegação por navegador não concluídas. |

Sem alteração nos módulos analíticos, estimadores, arquivos de dados, identidade da edição, numeradores, denominadores, rankings, IC ou exportações. Não se repetiu auditoria integral da base nesta entrega exclusivamente editorial. A validação automática em Chromium permaneceu bloqueada; a publicação e a inspeção pública nos três idiomas foram confirmadas posteriormente.

## 5. Controle de mudanças

Commit lógico isolado na branch candidata. Integrar a master somente após aceite expresso do responsável; reverter o commit se necessário. Após publicação, confirmar os três idiomas no site público e registrar estado. RD-01.05 (menu) e RD-04.05 (60+) permanecem em escopo de revisão e precedem RD-03.02. A V3 permanece registrada, não iniciada.

## 6. Homologação e publicação — 20/12/2026

Responsável autorizou a integração fast-forward de [35df11a](https://github.com/cbeluzo/cbeluzo.github.io/commit/35df11a18cfdd5e2141bb23bbbdd7f19f6f407e0). Validate Portal: [candidata 50617909207](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50617909207) e [master 50618093123](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50618093123), ambos aprovados. Inspeção pública confirmou 11 produções acadêmicas e a troca de idiomas PT/EN/ES em 20/12/2026. RD-01.05 autorizada para candidata isolada.

**Correção editorial pós-publicação — 20/12/2026:** retirada da entrada PAA 2023 por solicitação do responsável, preservado o trabalho correspondente ALAP 2022 e demais produções (10 entradas em cada idioma). Corrigida a referência ALAP 2022 para o programa oficial, página 38 do PDF, com link separado para o texto completo em anais. O portal externo pode exigir verificação de segurança; o programa foi aberto e o trabalho confirmado. Gerador, três páginas e testes editoriais atualizados; sem alteração de dados, estimadores ou requisitos.


**Complementação curricular — 20/12/2026:** incluídos o vínculo de pesquisador colaborador IFCH/Unicamp e o plano trienal de pesquisa, o Observatório de Nascidos Vivos com três frentes descritivas (engenharia de dados, consulta em linguagem natural, indicadores e modelagem preditiva), SaMI e Malária (Co-PI), entrevista IFCH de 18/04/2024, artigo IJPS (v. 5, n. 2, 2019, DOI 10.18063/ijps.v5i2.1130) e trabalho CoBICET 2026. O total passa a 12 produções bibliográficas e quatro registros de projetos/plataformas em PT/EN/ES. A entrada PAA 2023 continua removida. Os títulos formais dos demais trabalhos IFSP aguardam confirmação; não são inferidos das frentes de desenvolvimento. O endereço informado para Malária não teve funcionamento confirmado; há links institucionais alternativos. Sem alteração de dados, estimadores, requisitos ou escopo das funcionalidades.
