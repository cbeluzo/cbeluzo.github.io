# Séries históricas de mortalidade / Mortality time series / Series históricas de mortalidad

Commit funcional 12 — expansão territorial do Observatório da Mortalidade.
A série temporal utiliza os indicadores da edição territorial v1 (2010–2025),
sem gerar uma nova base, sem alterar registros originais e sem extrapolar para
anos fora da cobertura. Depende dos filtros territoriais (etapa 07), relatórios
(etapas 08–09) e motor de indicadores exatos da comparação (etapa 10).
Não depende da abertura da comparação ou do mapa.

## Uso e universo de análise

Na edição territorial (Brasil, Grande Região ou UF), selecionar um grupo
etário ou componente de mortalidade infantil e abrir **Consultar série
histórica**. A série utiliza o território e grupo etário vigentes e um
seletor próprio de causa (total, uma das 506 categorias CID-10 catalogadas,
ou os códigos residuais SEM/INV). A causa da comparação geográfica não é
alterada pelo seletor da série. Existem três indicadores:

- **Taxa observada:** óbitos registrados por mil unidades da exposição
  definida para o grupo, incluindo nascidos vivos para os componentes
  infantil/neonatal.
- **Contagem:** número de óbitos registrados.
- **Mortalidade proporcional:** porcentagem de óbitos registrados no grupo
  correspondente à causa escolhida. O denominador é o total de óbitos
  desse grupo e território, não a população ou os nascidos vivos.

O gráfico e a tabela incluem os 16 anos de 2010 a 2025. Pontos, seletor de ano e
botões na tabela permitem abrir o relatório do ano correspondente, preservando
território, grupo, causa e indicador da série. O ano atualmente aberto é
destacado. Os parâmetros `serie=1`, `serie_cid=I21` e `serie_ind=count`
ou `serie_ind=share` integram-se a `ano`, `uf` e `grupo` e são mantidos
ao alternar português, inglês e espanhol. A taxa é o indicador padrão e
o total de óbitos é a causa padrão. Ao fechar a série, seus parâmetros
são removidos da URL. A visualização nacional legada não é alterada.

## Identidade anual, denominadores e qualidade

O carregador existente verifica a identidade de cada arquivo anual contra
o manifesto territorial (código, ano, situação da edição, versão, data
de referência e SHA-256 das fontes e do payload descomprimido). As fontes
são SIM, SINASC e Projeções da População do IBGE (revisão 2024).
O módulo histórico verifica adicionalmente identidade do território,
grupo, tipo de território, unidade e referência populacional de 1º de julho
do respectivo ano. Não se exige igualdade dos hashes de SIM/SINASC entre
anos diferentes, pois as fontes anuais são distintas. Utilizam-se os
numeradores e denominadores verificados de cada ano, nunca o denominador
do ano selecionado para toda a série.

Para grupo g, ano t, território k e causa c:

- N(t,k,g,c) = número observado de óbitos pela causa c, ou total do grupo
  quando selecionadas todas as causas;
- D(t,k,g) = denominador apropriado ao grupo, conforme
  [TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md);
- R(t,k,g,c) = 1.000 × N(t,k,g,c) / D(t,k,g), se D estiver disponível;
- P(t,k,g,c) = 100 × N(t,k,g,c) / N(t,k,g,total), quando o total é positivo.

Não se combinam numeradores nem denominadores de anos diferentes.
Os perfis 90–94, 95–99 e 100+ não possuem denominadores específicos;
suas taxas e IC95% são indisponíveis, mas as contagens e proporções
(quando o total do grupo é positivo) permanecem calculáveis. O grupo
agregado 90+ tem denominador próprio. A ausência de uma causa na tabela
esparsa **completa e verificada** representa zero registrado, não ausência
de risco ou garantia de que a categoria estava operacional na classificação
naquele ano. A ausência de um arquivo, falha de identidade, incompatibilidade
de unidade ou indisponibilidade dos limites exigidos torna a observação do
ano não verificada, sem imputação ou substituição. A proporção é nula
quando o total do grupo é zero.

Para taxas, os IC95% condicionais de Garwood são iguais aos utilizados
na comparação geográfica: valores pré-calculados para totais e causas
ranqueadas e limites exatos por numerador para causas fora do ranking.
O IC superior para uma contagem zero é positivo quando o denominador
existe. O arquivo de limites é verificado por SHA-256 e só solicitado
quando necessário; a série compartilha o carregador de limites com a
comparação, sem gerar um segundo artefato. Contagens e proporções são
representações descritivas e não recebem IC adicional; a tabela mantém
a taxa e seu IC quando disponíveis. Contagens positivas inferiores a
20 e zeros são sinalizados. SEM/INV são categorias residuais, não
diagnósticos. Ver [TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md).

As edições de 2010–2024 são identificadas como publicadas; a edição 2025
é preliminar, sujeita a revisões. Mudanças de cobertura, classificação,
notificação e codificação CID-10 (inclusive categorias introduzidas
durante a série) afetam a comparabilidade temporal. As taxas são brutas,
não padronizadas. Os IC95% condicionais não constituem erros amostrais,
não corrigem sub-registro e não são testes de tendência ou de diferenças.
Não se calculam regressões, testes de significância, médias móveis,
taxas de crescimento, projeções ou inferências causais nesta etapa.

## Representação visual e exportação

O gráfico SVG usa eixo vertical com origem em zero, escala calculada
a partir dos valores verificados (incluindo o limite superior dos IC
quando a métrica for taxa) e anos igualmente espaçados no eixo horizontal.
As edições publicadas são ligadas apenas quando há observações em anos
consecutivos. O ponto de 2025 é vazado, tem área de fundo destacada
e o segmento 2024–2025 é tracejado somente se ambos os pontos existirem.
Um ano sem observação verificável não tem ponto nem segmento atravessando
a lacuna. Para taxas, barras verticais mostram os limites do IC95%;
para contagens e proporções não há barras. Intervalos e valores são
arredondados apenas na apresentação. Cada ponto tem descrição textual,
é navegável por teclado e abre o relatório correspondente; a tabela
também fornece os valores anuais e a situação de cada edição.

A série só carrega os arquivos anuais do território selecionado após
ativação explícita (ou URL de série), até cinco solicitações concomitantes.
Mantém no máximo 16 payloads verificados em memória para o território
atual; trocar a métrica não requer nova solicitação. Cancelamento e
número de geração evitam que resultados de seleção anterior substituam
os atuais. Falhas parciais preservam observações verificadas e oferecem
nova tentativa.

O CSV tem UTF-8 com BOM, separador ponto e vírgula, campos estáveis e
valores numéricos com precisão original. Inclui uma linha por ano,
contexto, causa, métrica visualizada, situação da edição, estado de
verificação, unidade, numerador, denominador, proporção, taxa, IC95%,
motivo de ausência de denominador, data de referência, hashes das
fontes anuais, hash dos limites quando utilizados e procedência dos
rótulos CID-10. A linha indisponível é mantida com indicadores e hashes
não verificados em branco. A tabela e o gráfico carregados são
incluídos em página exclusiva do PDF antes da metodologia; a impressão não carrega dados
novos e os perfis etários permanecem em páginas individuais.

## Testes

```sh
node test_territorial_trends.cjs
node test_territorial_selection.cjs
node test_territorial_comparison.cjs
node test_territorial_map.cjs
node test_territorial_reports.cjs
node test_territorial_locales.cjs
node test_baseline.cjs
CHROMIUM_PATH=/caminho/chromium node test_territorial_filter.cjs
```

O teste da série percorre os 528 arquivos territoriais e seus 14.784
perfis, verifica os totais e 14.784 observações para uma categoria
CID-10 (A97), incluindo 14.299 zeros registrados e os 1.584 perfis
sem denominador. Valida 1.848 séries de 16 anos (33 territórios × 28
grupos × 2 causas) e 5.544 recortes (três métricas por série),
limites dos eixos, lacunas, edições, hashes, localização e CSV.
Os testes da comparação anteriores já verificam todas as categorias
presentes nos dados. Os testes de integração cobrem requisições sob
demanda, falhas e recuperação, mudança de filtros, cancelamento,
navegação anual por teclado e equidade entre idiomas. Playwright verifica
móvel/desktop e impressão física em A4 com o relatório de série em
português, inglês e espanhol e as 28 páginas de perfil preservadas.
