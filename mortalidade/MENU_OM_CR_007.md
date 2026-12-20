# OM-CR-007 — RD-01.05: padronização do menu superior

| Controle | Valor |
|---|---|
| Data | 20/12/2026 |
| Responsável | Prof. Dr. Carlos Eduardo Beluzo |
| Estado | Homologada pelo responsável; integração autorizada; publicação a confirmar |
| Branch | feature/mortalidade-menu-global |
| Base | 5e9fc51fcf2c76b81c89563c4ae83d24becae6a0 |
| Especificação | OM-ET-001 v1.6, 102 IDs (RF-071 consolidado) |
| Roadmap | OM-RD-001 r0.25 |

## Escopo e decisões

Em 20/12/2026, o responsável reportou as diferentes versões do menu superior e autorizou o tratamento da RD-01.05 após homologar RD-01.06. A diferença era consequência da evolução incremental das páginas, não um requisito desejado. A proposta implementa cabeçalho global idêntico (marca, ordem e estilo) em páginas PT/EN/ES: Início, Relatório, Metodologia, Guia, Glossário, Sobre e Como citar. Cada página marca o destino corrente; a exploração faz parte do Guia. As três opções de idioma apontam para o equivalente da página aberta. Destinos essenciais são âncoras HTML nativas, acessíveis sem JS. O cabeçalho permanece fixo durante a rolagem em desktop, passa ao fluxo normal em telas de até 850 px e é removido na impressão. Em telas estreitas, os rótulos PT, EN, ES substituem as bandeiras visuais.

Navegação contextual (etapas, retorno, módulos analíticos, histórico nacional) permanece independente do cabeçalho global. Os antigos IDs de ligações do relatório e hooks de idioma das páginas foram mantidos. O menu global de Relatório e Metodologia sem recorte parte da referência territorial Brasil 2025, todas as idades; consultas explícitas históricas sem UF preservam parâmetros existentes e âncora histórica #metodo; consultas com UF usam #territorialMethods. Não se altera a semântica de URLs antigas digitadas diretamente, inclusive index.html explícito e URLs de pasta. O destino Metodologia é a seção correspondente do relatório, não uma nova página. A seleção ativa do relatório é mantida através da query allowlist existente, removendo parâmetros externos e preservando os parâmetros independentes de comparação, série e padronização. A validação semântica de recortes continua no relatório. Rotas contextuais existentes preservam retorno/etapa próprios.

## Rastreabilidade

Requisitos afetados por apresentação/navegação: OM-RF-008, 048, 050, 051, 057–061, 065–067, 070; OM-RNF-004/005/010. Reservar OM-RF-071 (cabeçalho global comum) para eventual incorporação após homologação; ainda não é requisito normativo. Os 101 IDs anteriores permanecem intactos. Nenhuma alteração de estimadores, regras científicas, numeradores, denominadores, edição, dados ou hashes.

## Implementação e verificação

- `global_navigation.py`: fonte única da marca, menu, idiomas e destinos. `global_navigation.css`: apresentação responsiva e foco de teclado. `project_navigation.js`: propagação da seleção e resolução de destino com allowlist.
- Sete geradores atualizados (seis páginas editoriais/entrada e relatório localizado); saída de 21 páginas. Relatório PT: `python global_navigation.py`; EN/ES: `python build_locales.py`. Os seis outros geradores são executados individualmente e oferecem `--verify`.
- `python -m unittest -v test_global_navigation test_about_static`: aprovado; 21 páginas × 7 destinos, 3 idiomas, destinos estáticos válidos, IDs únicos, página corrente, CSS/JS e hooks legados; Sobre mantém 12 produções após complementação curricular.
- Seis geradores editoriais/entrada `--verify`: aprovados; relatórios PT/EN/ES comparados byte a byte com a base após remover exclusivamente cabeçalho e nova folha de estilo: conteúdo restante exatamente igual.
- Node: `test_global_navigation.cjs`, `test_journey_entry.cjs`, `test_journey_navigation.cjs`, `test_getting_started.cjs`, `test_guided_exploration.cjs`, `test_glossary.cjs`, `test_integrated_context.cjs`: aprovados. Regressão da exploração validou 59.664 combinações e resultado real de mortalidade neonatal. Testes de About e Citation receberam seletores semânticos em vez de posição ordinal; sintaxe verificada.
- `test_global_navigation_browser.cjs`: roteiro preparado para 21 páginas, 1280/390/320 px, teclado, destinos sem JS e contexto. Tentativa bloqueada na inicialização do navegador: /usr/lib/chromium/chromium ausente. Inspeção visual, teclado real, impressão e fluxo completo em navegador permanecem pendentes. A regressão integral de territórios não foi executada no espelho local parcial por ausência dos demais envelopes; nenhuma mudança nesses arquivos. Não se reivindica homologação visual ou auditoria completa desta candidata.

A integração fast-forward e a publicação dependem de aceite expresso. RD-04.05 (60+) permanece proposta e é a próxima correção a revisar. RD-03.02 continua não iniciada; RD-06.05/V3 registrada, sem desenvolvimento.


## Homologação — 20/12/2026

O responsável autorizou prosseguir com a homologação e integração. Candidata [0ca8ce7](https://github.com/cbeluzo/cbeluzo.github.io/commit/0ca8ce7e36dafdf8c94cd03b7c00f372625e2589); [Validate Portal 50634841550](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50634841550) concluída com sucesso. Repetidos os dois testes estáticos, seis geradores `--verify`, testes Node de navegação global, jornada, guia, exploração, glossário e contexto integrado: aprovados. A suíte `test_global_navigation_browser.cjs` continua bloqueada pelo executável `/usr/lib/chromium/chromium` ausente. O diff da candidata frente a master restringe-se aos 41 arquivos previstos de navegação, testes e documentação; não há alteração de dados. RF-071 incorporado à especificação 1.6 (102 IDs); integração fast-forward autorizada. Inspeção pública pós-implantação, responsividade real e impressão permanecem a verificar. A próxima etapa RD-04.05 segue para diagnóstico técnico sem publicar antes da validação científica.


## Publicação e verificação — 20/12/2026

Integração [b72f7fa](https://github.com/cbeluzo/cbeluzo.github.io/commit/b72f7faafd085d02533aebff28ccc869f64c8b42); [Pages 50635599966](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635599966) e [Validate Portal 50635601171](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635601171) e [50635598849](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50635598849), concluídos com sucesso. Navegador público desktop: Sobre → Relatório → Início, mesmos sete destinos e marca, página corrente marcada, filtros SP/2024/neonatal mantidos; relatório carregou 3.543 óbitos neonatais, taxa 7,52 por mil nascidos vivos, base territorial v1. Links de idioma preservaram o recorte; teste visual móvel, teclado real, sem JS em navegador e impressão ainda pendentes. Não houve alteração de dados, estimadores ou edição. RD-01.05 encerrada funcionalmente; limitações de testes de navegador mantidas explicitamente. RD-04.05 permanece em [OM-CR-008](PERFIL_60PLUS_OM_CR_008.md).
