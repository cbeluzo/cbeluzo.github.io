# Etapa 07 — Seleção geográfica e persistência da consulta

> Registro histórico do commit 07. O commit 08 mantém o seletor, mas `uf=0` passa a consultar a base territorial do Brasil; a URL sem `uf` preserva a versão 2.5. Veja [TERRITORIAL_REPORTS.md](TERRITORIAL_REPORTS.md).

O filtro **Território de análise** complementa o seletor de ano existente nas versões em português, inglês e espanhol. O catálogo possui 33 opções: Brasil (código 0), cinco grandes regiões (1–5) e 27 UFs (códigos IBGE). As regiões e UFs são agrupadas e identificadas por nome; as UFs incluem sigla. Os nomes dos estados seguem a grafia oficial brasileira. O índice territorial da etapa 06 continua sendo a fonte dos dados.

## URL, idiomas e navegação

A seleção usa o parâmetro `uf` com o código territorial, inclusive para as grandes regiões. Exemplo: `?ano=2025&grupo=neonatal&uf=35` (São Paulo). O ano, grupo e território são preservados ao trocar idioma. Recarregar a página reproduz a consulta; URLs nacionais anteriores sem o parâmetro `uf` continuam funcionando. A troca de ano conserva a UF/região e a troca de território conserva o ano. Se o código da URL não existir, o seletor solicita uma nova escolha sem retornar silenciosamente ao Brasil.

O controlador usa `MortalidadeTerritorial.createLoader()` da etapa 06. Não faz requisição territorial no modo nacional padrão; busca o manifesto e apenas o arquivo do ano-território quando necessário. A cada nova consulta os indicadores anteriores são limpos e carregadores obsoletos são cancelados. Uma falha é sinalizada e permite nova tentativa. A seleção do Brasil recupera a interface nacional original.

## Escopo da entrega

O modo territorial apresenta uma **prévia validada** dos quatro indicadores principais (óbitos não fetais, nascidos vivos, taxa infantil e taxa neonatal). Todos são obtidos do agregado territorial, sem recalcular números. O cabeçalho identifica o território, o ano e se os dados são preliminares.

Os relatórios nacionais, rankings, métodos específicos, controles de exportação e impressão permanecem ocultos quando uma UF ou região é selecionada, para impedir que dados nacionais sejam interpretados como territoriais. Um controle de visibilidade antecipado evita a exibição do relatório nacional durante a inicialização de uma URL territorial direta. A etapa 08 implementará os relatórios territoriais completos, com os 26 perfis, rankings, indicadores, metodologia e exportações coerentes com a seleção.

A tradução dos controles básicos e do estado de carregamento é incluída nesta etapa para preservar a navegação existente; a internacionalização completa dos relatórios permanece no commit 09. Os 16 arquivos anuais nacionais originais não são modificados.

## Testes e reprodução

```sh
python mortalidade/build_locales.py
node mortalidade/test_territorial_selection.cjs
node mortalidade/test_baseline.cjs
```

O teste de seleção exercita os 33 códigos contra o manifesto, os três idiomas, o controlador com o carregador real e arquivos versionados, preservação de ano/território/grupo na URL e nos links, valores de 2025 para São Paulo e Sudeste, remoção de dados antigos, cancelamento, falha, nova tentativa e ausência de fallback nacional. O teste de regressão cobre os 416 perfis nacionais nas três versões.

Foi incluído também o teste de integração de navegador:

```sh
npm install --no-save playwright
npx playwright install chromium
node mortalidade/test_territorial_filter.cjs
```

Para usar um Chromium instalado, informe `CHROMIUM_PATH`. O teste serve o site por HTTP local e cobre seletores em telas de 390 e 1280 pixels, URL, recarga, troca de idiomas, estados de erro, corrida de requisições e visibilidade dos controles nacionais. **Limitação da execução atual:** os testes funcionais em Node foram aprovados; a execução visual automatizada em Chromium não pôde ser concluída porque não havia executável utilizável no ambiente e o download do navegador foi bloqueado (HTTP 403). O teste foi deixado versionado para futura execução. Não se declara, nesta etapa, aprovação da validação visual em navegador real.

A produção (`master`, GitHub Pages) permanece inalterada até a integração aprovada.
