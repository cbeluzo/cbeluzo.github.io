# OM-CR-004 — Glossário científico e ajuda contextual

| Controle | Valor |
|---|---|
| Roadmap | OM-RD-001 / RD-02.03 |
| Data de autorização | 19/12/2026 |
| Responsável pelo aceite | Prof. Dr. Carlos Eduardo Beluzo |
| Estado | Implementada, homologada e publicada em 19/12/2026 |
| Branch | `feature/mortalidade-glossario` |
| Base | `83fb2436f61be92136bf14466c6bb0f258b25e61` |
| Commit funcional | [8e0d965](https://github.com/cbeluzo/cbeluzo.github.io/commit/8e0d965ec9d99bf2a77340a8a98d51e3dbf73fd0) |
| Implantação funcional | [5931acf](https://github.com/cbeluzo/cbeluzo.github.io/commit/5931acf24ff4899247ada8544113e539563d8867); [GitHub Pages 50563198161](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563198161) e [Validate Portal 50563199409](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563199409) e [50563197787](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563197787), sucesso |
| Especificação vigente | OM-ET-001 v1.4, 98 IDs; OM-RF-065–067 homologados |

## Mudança e rastreabilidade

| ID homologado | Requisito | Critério |
|---|---|---|
| OM-RF-065 | Glossário científico trilingue, estático e referenciado | 23 termos, cinco categorias, 69 definições localizadas, mesma identidade estável de cada termo e fontes vinculadas; leitura sem JavaScript |
| OM-RF-066 | Pesquisa local e navegação acessível | Pesquisa sem diferenciação de maiúsculas ou diacríticos, aliases e texto; filtro por categoria, contagem, estado vazio, limpeza, links de âncora, elementos nativos e estado aria-live; sem acesso a dados ou telemetria |
| OM-RF-067 | Ajuda contextual e retorno seguro | Dez grupos de links textuais no relatório legado e territorial, entrada pelo passo 4 do guia; preservação dos filtros e módulo, idioma e âncora válida; nenhum novo cartão na página inicial; sem alterações de impressão ou CSV |

## Projeto e escopo

A página `glossario.html` e as suas versões `en/` e `es/` são geradas por `build_glossary.py` a partir de `glossary_content.py`, com categorias, aliases, definições e referências. As definições não são nova metodologia, estimativa ou opinião clínica: explicitam os contratos publicados, com vínculo à versão fixada de TERRITORIAL_METHODOLOGY.md e às fontes primárias ou referências metodológicas SIM, SINASC, IBGE, Ministério da Saúde, OMS (CID-10), Garwood e Fay–Feuer. A revisão científica e linguística final cabe ao responsável. A classificação por categorias é editorial; não altera o sistema analítico.

A busca é executada inteiramente no navegador pelo `glossary.js`, usando normalização Unicode e correspondência de todos os tokens no título, sinônimos e definição. Os termos e categorias usam IDs idênticos nas três línguas para citação e navegação. Os filtros da busca são locais e reiniciados na troca de idioma; a âncora de termo/categoria e os parâmetros anteriores reconhecidos são conservados. Não há armazenamento local, rastreamento, chamadas de dados ou código de terceiros no glossário.

A ajuda usa links discretos próximos aos controles. A navegação estática funciona sem JS, inclusive no guia e dentro do glossário; a busca e a conservação dinâmica do recorte e do retorno usam JS. Quando o contexto não for reconhecido, a página sinaliza a limitação e oferece navegação segura para análise; não tenta restaurar parâmetros arbitrários. A validação de parâmetros dos módulos é de forma e domínio básico; validade substantiva das categorias e disponibilidade do recorte continuam sob responsabilidade do relatório, sem carregar o dicionário ou bases para o glossário. Sem JS, a leitura e os links fixos permanecem, mas não se garante preservação do contexto. Links externos às fontes mantêm seus idiomas e disponibilidade dependente dos responsáveis originais.

O relatório usa `project_navigation.js` para atualizar URLs de ajuda junto ao mecanismo existente de mudanças de recorte. `build_locales.py` recria os blocos de ajuda em cada idioma sem traduzir seus IDs; os módulos analíticos, arquivos anuais, armazenamento territorial e especificação publicada continuam sem mudanças. A CSS dos links não modifica resultados nem legendas analíticas; os links de ajuda não integram o PDF do relatório.

## Critérios verificados e limites

- Geração determinística: 23 termos × 3 línguas, 5 categorias, 10 blocos de ajuda em cada relatório; páginas da entrada e da exploração guiada sem modificações. Guia gerado e verificado.
- Teste Node `test_glossary.cjs`: acento, sinônimos, busca multilíngue, ausência de resultado, IDs, fontes, CSS de impressão, contexto e retorno válido/inválido, atualização de links e preservação de parâmetros dos módulos. Testes de guia, exploração, entrada e navegação da jornada também aprovados.
- Regressões nacional e territorial: `test_baseline.cjs` (16 hashes, 416 perfis legados e três idiomas) e `test_territorial_selection.cjs` (33 territórios, comparação, mapa, série, padronização, CSV/PDF, troca de idioma e fallback) aprovados. Auditoria `python audit_territorial_release.py --verify`: 528 shards, 33 territórios, 16 anos, 14.784 perfis e 2.688 reconciliações de perfis pais; 16 arquivos nacionais históricos. Nenhuma modificação deliberada das bases.
- Verificação manual em navegador desktop: pesquisa por "obito" (10 de 23), sem resultados, limpar por Enter (23), filtro infância (4), troca para EN e ES preservando âncora e contexto, consulta "95% ci" e "defuncion", retorno ES ao perfil neonatal SP 2024 (7,52 por mil nascidos vivos), abertura da definição a partir do perfil com ano, UF e grupo conservados. Inspeção visual desktop sem sobreposições.
- A suite `test_glossary_browser.cjs` foi preparada para 1280 e 375 px, teclado e fallback sem JS. Não executada localmente: o pacote Playwright do executor está instalado, porém o executável Chromium headless não está disponível. Também impede os testes automatizados de navegador de Sobre e Como citar. Não equivale a homologação em celular, leitor de tela ou teste com usuários. Verificação formal de usabilidade é RD-02.04, não iniciada.

## Integração, aceite e reversão

Um commit funcional isolado na branch de homologação ([8e0d965](https://github.com/cbeluzo/cbeluzo.github.io/commit/8e0d965ec9d99bf2a77340a8a98d51e3dbf73fd0)). Em 19/12/2026 o responsável aprovou expressamente a prévia e autorizou a integração. Regressões enumeradas abaixo, exceto a suite Playwright, repetidas e aprovadas; a especificação incorpora os três IDs. Integração fast-forward realizada após comparação da base e comprovação de diff limitado à pasta mortalidade, sem alterações de dados. Implantação confirmada. Para reversão após integração, usar revert do commit funcional, com atualização correlata dos documentos de rastreamento. Não usar reset destrutivo ou force push.

## Verificação de publicação — 19/12/2026

[GitHub Pages 50563198161](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563198161) e [Validate Portal 50563199409](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563199409) e [50563197787](https://github.com/cbeluzo/cbeluzo.github.io/actions/runs/50563197787): conclusão com sucesso. A navegação no endereço público confirmou a busca sem acento (10 de 23 termos), troca PT→EN→ES mantendo recorte e âncora, retorno ao relatório neonatal de SP 2024 (7,52 por mil NV) e reabertura de definição de taxa por link contextual, com retorno ao mesmo perfil. A pendência da suite de viewport móvel não foi removida.

## Procedimentos de reprodução

```sh
cd mortalidade
python build_glossary.py --verify
python build_getting_started.py --verify
python build_journey_home.py --verify
python build_guided_exploration.py --verify
node test_glossary.cjs
node test_getting_started.cjs
node test_guided_exploration.cjs
node test_journey_entry.cjs
node test_journey_navigation.cjs
node test_baseline.cjs
node test_territorial_selection.cjs
python audit_territorial_release.py --verify
# Com servidor HTTP local e Chromium instalado:
OM_PREVIEW_URL=http://127.0.0.1:4173/mortalidade/ node test_glossary_browser.cjs
```
