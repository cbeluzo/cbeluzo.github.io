# Etapa 15 — Sobre o Observatório e seu responsável

Data de implementação: 19/12/2026. Branch: `feature/mortalidade-territorial`. Predecessor: `9f005fae4d9325389a1f39eaa1a60cf81a66f18a`. Esta etapa editorial não modifica os dados, indicadores, denominadores, rankings, IC ou manifestos congelados.

## Conteúdo e fontes

As páginas apresentam a formação e atuação profissional de Carlos Eduardo Beluzo, motivação do Observatório, trabalhos científicos selecionados e princípios de transparência, reprodutibilidade e uso responsável. Fontes públicas consultadas em 19/12/2026:

- [Perfil acadêmico da Unicamp](https://portal.dados.unicamp.br/perfil?docente=330089&nome_programa=&nome_unidade=&origem=&sigla_unidade=), [ORCID](https://orcid.org/0000-0003-1760-5121), [corpo docente do IFSP](https://portal.cmp.ifsp.edu.br/index.php/educacao-basica/57-cursos/2272-especializacao-em-ciencia-de-dados) e [Currículo Lattes](https://lattes.cnpq.br/0351306309236913).
- [SPNeoDeath, Data in Brief (2020)](https://doi.org/10.1016/j.dib.2020.106093).
- [Towards neonatal mortality risk classification, Informatics in Medicine Unlocked (2020)](https://doi.org/10.1016/j.imu.2020.100398).
- [Teses defendidas em 2024, NEPO/Unicamp](https://www.nepo.unicamp.br/ano/2024/).
- [XII Congresso da ALAP (2026)](https://proceedings.science/proceedings/alap-2026/paper/226626) e [XXIV Encontro Nacional da ABEP (2026)](https://proceedings.science/proceedings/abep-2026/paper/227550), identificados como trabalhos em anais e não como artigos de periódico.

Os textos em primeira pessoa, sobretudo a motivação e os interesses de estudo, são propostas de redação para revisão e aprovação pelo responsável, não transcrições de declarações do autor. Títulos traduzidos ou abreviados são identificados quando aplicável. Não se presume endosso institucional nem licença dos documentos externos. A página informa o caráter independente do Observatório e a assistência de IA.

## Implementação

- `build_about.py` gera `sobre.html`, `en/about.html` e `es/acerca.html`, a partir de conteúdo editorial versionado. As páginas são estáticas, acessíveis sem JavaScript, sem carregar arquivos de dados.
- `project.css` mantém a identidade visual e a navegação responsiva nas versões nacional e territorial.
- `project_navigation.js` propaga somente parâmetros autorizados de consulta entre páginas e idiomas, sem redirecionamento externo. Links sem JavaScript continuam navegáveis, mas não propagam parâmetros dinâmicos.
- O link Sobre permanece visível no menu nacional e territorial. Os links de retorno e as bandeiras preservam a seleção quando JavaScript está habilitado.
- Os links da documentação apontam à futura edição pública na branch master; só ficam atualizados após integração aprovada.

## Verificação

```sh
cd mortalidade
python build_about.py --verify
python audit_territorial_release.py --verify
node test_baseline.cjs
node test_territorial_selection.cjs
node test_territorial_locales.cjs
node test_about.cjs
node test_territorial_filter.cjs
```

Os testes do navegador exigem Playwright e Chromium; a execução completa do teste territorial de PDF exige Poppler. O teste da página Sobre verifica equivalência com o gerador, três idiomas, cinco referências científicas, navegação a 320, 390 e 1280 px, ausência de carregamento de dados, retorno ao relatório com seleção nacional e territorial, alternância de idioma e navegação sem JavaScript. A aceitação técnica não substitui a revisão editorial do conteúdo autoral.

A próxima etapa acrescenta Como citar. Nenhuma publicação nem merge é realizado nesta etapa.

## Revisão editorial RD-01.06 — 20/12/2026 (candidata)

Ver [OM-CR-006](SOBRE_OM_CR_006.md). Foram preservadas as cinco referências anteriores e acrescentadas seis atividades/produções confirmadas pelo responsável, com títulos originais dos trabalhos em inglês, tipos distintos e fontes. O título do seminário ALAP 2025 recebeu ajuste de redação, explicitado na página, e usa o Currículo Lattes público como fonte curricular. Não se acrescentou trabalho não confirmado de 2024; a tese de 2024 foi preservada. A lista passa a 11 entradas em ordem cronológica, sem representar toda a produção do autor.

Verificação adicional: `python -m unittest -v test_about_static` (três idiomas, geração, tipos, cronologia, URLs, destinos internos e ausência de dependência de dados); `python build_about.py --verify`; `node --check test_about.cjs`. O roteiro original `test_about.cjs` foi atualizado para 11 entradas; `ABOUT_EDITORIAL_ONLY=1` permite executar somente o contexto editorial em navegador. A execução Playwright foi tentada, mas o Chromium não iniciou por falta do binário. A validação visual/integração em navegador ainda está pendente. O teste do contrato de propagação de parâmetros em Node foi aprovado isoladamente. Sem alteração de dados, metodologia ou requisitos.

## Atualização editorial — 20/12/2026

[OM-CR-006](SOBRE_OM_CR_006.md) homologada, integrada e publicada: 11 produções acadêmicas verificadas nos três idiomas.
