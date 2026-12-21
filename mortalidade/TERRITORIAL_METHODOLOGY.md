# Observatório da Mortalidade — metodologia técnico-científica e reprodução

> **Atualização candidata RD-04.02 (21/12/2026):** [nomenclatura PT/OPAS](NOMENCLATURA_PT_OPAS_OM_CR_014.md) candidata na branch experimental, sem implantação. O responsável confirmou finalidade acadêmica, gratuita e não comercial em 21/12/2026. As descrições de causa são exclusivamente em português, da edição OPAS 2019 publicada em 2026, com códigos/faixas sem descrição onde não há correspondência; os registros históricos de proveniência abaixo não são a fonte das novas descrições. A licença CC BY-NC-SA 3.0 IGO aplica-se ao conteúdo de descrições derivado, condicionada à finalidade não comercial, e não elimina a pendência sobre a composição histórica. O portal publicado e a edição histórica 2.5 não foram alterados.

**Edição de dados:** territorial-v1 · Brasil, cinco Grandes Regiões e 27 UFs · 2010–2025.  
**Estado:** candidata à publicação, revisão técnica de 17/12/2026; aprovação científica do responsável ainda necessária.  
**Natureza:** recurso independente, desenvolvido com assistência de IA, não publicação oficial do Ministério da Saúde ou do IBGE, nem artigo avaliado por pares.

Este documento consolida as etapas 01–14. Os documentos por funcionalidade (referenciados abaixo) preservam o histórico, as fontes específicas e os resultados à época de cada commit. Em caso de divergência sobre a interface atual ou os testes de aceitação, prevalece esta consolidação. Não altera os dados ou os estimadores já validados.

## 1. Desenho, população e fontes

Estudo descritivo de registros administrativos, de base territorial, com recortes transversais anuais e série de 16 anos. Unidade: óbito não fetal registrado no SIM, não pessoa acompanhada longitudinalmente. O universo observado é o de registros elegíveis nas edições utilizadas, não uma estimativa corrigida de todos os óbitos reais.

| Fonte primária | Utilização | Identificação |
|---|---|---|
| [SIM — Ministério da Saúde](https://dadosabertos.saude.gov.br/dataset/sim) | Numeradores: óbitos por residência, ano de ocorrência, idade e causa básica | 16 arquivos CSV/ZIP nacionais |
| [SINASC — Ministério da Saúde](https://dadosabertos.saude.gov.br/dataset/sistema-de-informacao-sobre-nascidos-vivos-sinasc) | Nascidos vivos por ano de nascimento e residência materna | 16 arquivos CSV/ZIP nacionais |
| [IBGE — Projeções da População, revisão 2024](https://www.ibge.gov.br/estatisticas/sociais/populacao/9109-projecao-da-populacao.html) | População residente em 1º de julho, por grupo etário, ambos os sexos | [Tabela 2, grupos quinquenais](https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/projecoes_2024_tab2_grupo_quinquenal.xlsx) |
| DATASUS CID-10 (2008), OMS (2008/2019) e catálogo secundário espanhol | Rótulos das causas, sem recodificação | Origens, commits e SHA-256 em [TERRITORIAL_LOCALES.md](TERRITORIAL_LOCALES.md) |
| [IBGE — Malha das UFs, edição 2024](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/malhas-territoriais/15774-malhas.html?edicao=42093) | Representação cartográfica ilustrativa | [TERRITORIAL_MAP.md](TERRITORIAL_MAP.md) |

2010–2024: edições publicadas, sem rótulo preliminar nos insumos usados; isso não garante que nunca sejam revisadas. **2025 é preliminar nesta edição**, sem projeção ou correção de incompletude. Não se analisam registros de 2026. As URLs oficiais podem passar a distribuir outros bytes; a identidade dos 33 insumos demográficos é definida pelo SHA-256 registrado em [territorial_release_audit.json](territorial_release_audit.json), não pelo nome da URL.

### Elegibilidade e normalização

- SIM: `TIPOBITO=2`, ano nos últimos quatro dígitos de `DTOBITO`, prefixo de `CODMUNRES` correspondente a uma UF brasileira; óbitos por ocorrência em outra UF continuam atribuídos à residência. Idade declarada (`IDADE`) em minutos, horas, dias, meses ou anos conforme codificação SIM; idade calculada pelas datas é alternativa de auditoria, não substituição na estimativa principal. Sexo ignorado permanece nos totais.
- SINASC: número de campos conforme cabeçalho, ano em `DTNASC`, prefixo de UF em `CODMUNRES` materno; não usar município do parto. Leitura Latin-1, separador identificado no cabeçalho; vírgula de 2010 a 2013 e ponto e vírgula nos demais arquivos.
- Residência: verifica-se a UF, não a existência de cada município em cadastro histórico. Códigos de UF ausentes/não reconhecidos ou exterior são excluídos após os filtros pertinentes, com contagem explícita. Os insumos congelados apresentaram zero exclusões por esse critério; não se infere inexistência de registros sem residência no sistema integral.
- Normalização: zeros à esquerda restaurados em campos pertinentes nas edições documentadas, sem imputação. A localização de CONTADOR vem do cabeçalho; não se deduplicam óbitos nesse campo, que não é chave única. Não houve vinculação individual SIM–SINASC.
- Causa básica `CAUSABAS`: categoria CID-10 de três caracteres, com rótulos residuais SEM (ausente) e INV (formato inválido). A validação estrutural não confirma a adequação clínica nem toda a validade semântica na edição da CID vigente no ano.

A classificação por residência, as regras exatas de parsing, a preservação de um único caso de divergência do validador histórico de DTNASC infantil em 2014 (sem efeito nos indicadores), a exclusão de arquivo SINASC alternativo incompleto de 2015 e os testes de extração constam em [TERRITORIAL_SIM.md](TERRITORIAL_SIM.md), [TERRITORIAL_SINASC.md](TERRITORIAL_SINASC.md), [TERRITORIAL_IBGE.md](TERRITORIAL_IBGE.md) e [README.md](README.md).

## 2. Perfis, numeradores e denominadores

28 perfis por ano-território: 21 grupos etários (0–4, 5–9, em intervalos quinquenais até 95–99 e 100+), cinco infantis e dois suplementares (todas as idades e 90+). Faixas quinquenais compatíveis com a tabela de projeções do IBGE até 85–89; 90+ é a faixa aberta dessa tabela, com três subgrupos de contagem no SIM. Não confundir todos os 28 perfis com estratos disjuntos.

| Perfil | Numerador | Exposição / unidade |
|---|---|---|
| Todas as idades | Todos os óbitos elegíveis, inclusive idade ignorada | Por mil habitantes da população total |
| 0–4 a 85–89 | Óbitos com idade declarada na faixa | Por mil habitantes da mesma faixa |
| 90+ agregado | Soma de óbitos de 90–94, 95–99 e 100+ | Por mil habitantes de 90+ |
| 90–94, 95–99 e 100+ | Óbitos da faixa | Contagem; denominador específico indisponível |
| Infantil (menores de um ano) | Óbitos de menores de um ano, inclusive subperíodo ignorado | Por mil nascidos vivos |
| Neonatal (0–27 dias completos) | Óbitos de 0–27 dias | Por mil nascidos vivos |
| Neonatal precoce | Óbitos de 0–6 dias completos | Por mil nascidos vivos |
| Neonatal tardia | Óbitos de 7–27 dias completos | Por mil nascidos vivos |
| Pós-neonatal | Óbitos de 28 dias a menos de um ano | Por mil nascidos vivos |

Exposições correspondem sempre ao mesmo território e ano. A população em 1º de julho aproxima pessoas-tempo; as razões infantis calculadas pelo método direto usam os nascidos vivos do mesmo ano, não são probabilidades de coorte estimadas por seguimento. O perfil infantil é a soma dos componentes neonatal e pós-neonatal mais subperíodo ignorado; neonatal é a soma dos componentes precoce e tardio. Os componentes infantis também se sobrepõem à faixa 0–4; **não se somam essas linhas**.

### Compatibilidade e mudança de denominador

Há duas bases independentes. Sem parâmetro `uf`, mantém-se a versão nacional 2.5; `uf=0` abre o Brasil territorial v1. **O grupo 0–4 territorial adota habitantes de 0–4 como denominador**, enquanto o legado dividia por nascidos vivos do ano. A razão legada fica registrada para transparência, não é probabilidade de morte antes dos cinco anos. Não comparar esses números como se recebessem a mesma unidade. As taxas infantis e neonatais continuam por mil nascidos vivos. Os arquivos anuais da versão 2.5 permanecem intocados. Comparar territórios ou séries sempre na mesma edição.

## 3. Estimadores e critérios de comparação

Para D óbitos e exposição E positiva, a taxa observada é R = 1.000 × D/E. Para a causa k, com n_k óbitos, a taxa específica usa a mesma exposição; a mortalidade proporcional é 100 × n_k/D, quando D > 0. Ranking: dez maiores contagens positivas por perfil, empate ordenado pelo código; nenhuma causa é inventada quando há menos de dez. SEM e INV não são diagnósticos. Rankings e taxas representam causa básica, não todas as causas associadas da declaração.

Agregados por Grande Região e Brasil: **somar numeradores de todas as categorias e exposições das UFs antes de calcular taxas e rankings**. Não tirar média aritmética de taxas estaduais. São 33 territórios que incluem agregados sobrepostos: Brasil e regiões não são observações adicionais independentes das UFs. A diferença de taxa frente ao Brasil é R_T − R_BR; a razão é R_T/R_BR apenas quando R_BR > 0. Com denominador ausente, ambas são indisponíveis; a contagem continua utilizável.

Comparações brutas exigem mesmo grupo, causa, unidade, versão e período (ou ano próprio de cada ponto em série histórica). Comparações de contagens refletem também o tamanho populacional; taxas brutas de todas as idades são influenciadas pela estrutura etária. Razões e diferenças são descritivas, não testes de hipótese. O mapa usa cinco intervalos de amplitude igual entre zero e o maior valor positivo das UFs no recorte, com escala recalculada; não comparar cores entre recortes como valores absolutos. Mapa e série bruta não exibem taxas padronizadas. Além das 506 categorias CID-10 catalogadas nos rankings, SEM/INV estão disponíveis como opções residuais nos módulos analíticos; a base esparsa completa contém 1.600 códigos de contagem (incluindo residuais observados). O catálogo dos seletores **não** é uma cobertura de todas as categorias registradas ou de toda a CID-10; para as demais categorias, consultar os agregados completos.

Veja [TERRITORIAL_COMPARISON.md](TERRITORIAL_COMPARISON.md), [TERRITORIAL_MAP.md](TERRITORIAL_MAP.md), [TERRITORIAL_TRENDS.md](TERRITORIAL_TRENDS.md).

### Mortalidade padronizada diretamente por idade

O padrão fixo (ambos os sexos) corresponde à população brasileira projetada para 1º de julho de 2022 pela revisão 2024 do IBGE: 210.862.983 habitantes. Não é a contagem enumerada pelo Censo. Os 19 estratos são 0–4 a 85–89 e 90+. Para população padrão S_i, peso w_i = S_i/ΣS_i, exposição local N_i e óbitos com idade conhecida D_i:

```text
a_i = 1000 × w_i / N_i
R_pad = Σ a_i D_i
V = Σ a_i² D_i
```

A taxa padronizada é um índice comparativo por mil habitantes, não risco observado; não se padroniza por esse método a mortalidade por nascidos vivos. Os 19 estratos são obrigatórios e não se renormalizam pesos na presença de denominador faltante. Idade ignorada permanece no bruto e não participa do índice observado. Exemplo de verificação: Brasil 2022, todas as causas, taxa padronizada = taxa bruta com idade conhecida = 7,312468875 por mil habitantes, pois a estrutura observada é a própria padrão. A taxa bruta de todas as idades é 7,323551901. Não comparar com índices que empreguem padrões mundiais ou outras estruturas. [TERRITORIAL_STANDARDIZED.md](TERRITORIAL_STANDARDIZED.md) contém pesos, fórmulas e artefatos.

## 4. Incerteza estatística, não erro amostral

Registros administrativos não constituem amostra aleatória com plano amostral conhecido. Não há margem de erro amostral que estime genericamente a diferença entre os registros e todos os eventos reais. São apresentados **intervalos de confiança condicionais de 95%**, distinguindo-os de cenários de qualidade de dados:

- **Taxa bruta/específica:** Garwood bilateral exato para média Poisson, com limites na contagem L = 0,5 χ²(2D; 0,025) (zero se D = 0) e U = 0,5 χ²(2D+2; 0,975), multiplicados por 1.000/E. Para D=0 e exposição positiva, taxa zero tem limite superior positivo. Se exposição ausente, não há taxa/IC.
- **Taxa padronizada:** método gama aproximado de Fay–Feuer. Seja a_m = max(a_i); limite inferior gama(0,025, forma R_pad²/V, escala V/R_pad) quando R_pad > 0, senão zero. Limite superior gama(0,975, forma (R_pad+a_m)²/(V+a_m²), escala (V+a_m²)/(R_pad+a_m)). Pesos e exposições fixos e contagens etárias independentes sob Poisson. Com zero, o limite superior permanece positivo.
- **Baixa frequência:** sinalização exploratória para 1–19 óbitos; zeros sinalizados separadamente. Não é padrão legal, regra de supressão nem garantia de estabilidade acima desse limiar. As contagens são divulgadas em nível agregado, não registros individuais.

Os IC não incorporam erro de cobertura, duplicidades, atrasos, certificação e codificação incorretas, dependência entre eventos, incerteza do denominador ou da população-padrão. A não sobreposição de intervalos não substitui teste formal de contraste; testes múltiplos e independência entre agregados não foram estipulados. Não se estima tendência por regressão, causalidade, associação ajustada por covariáveis ou significância; os gráficos e comparações são exploratórios.

## 5. Dados faltantes e incorretos: plano de auditoria e sensibilidade

| Problema | Tratamento principal | Exercício ou limitação |
|---|---|---|
| Idade ignorada | Mantida na mortalidade geral, fora de perfis etários | Extremos [D,D+U] para o grupo, com U registros alocáveis; não somar extremos entre grupos. |
| Subperíodo infantil ignorado | Mantido em infantil | Acrescentado ao conjunto alocável dos subcomponentes; preservar componentes observados. |
| Datas inválidas/inconsistentes | Idade declarada permanece | Alternativa por datas válidas nas faixas etárias e 90+, recuperáveis informados separadamente; sem imputação principal. |
| Sexo ignorado | Mantido no total | Frequência explícita; nenhum rateio. |
| Causa ausente ou formato inválido | SEM/INV, respectivamente | Manter no total, não substituir por diagnósticos. |
| Causas mal definidas R00–R99 | Manter códigos originais | Conjunto Q = R00–R99 + SEM + INV; não é lista completa de garbage codes. |
| UF sem prefixo elegível | Excluir após filtros de tipo/ano pertinentes | Registrar motivo; sem imputação de residência; não validar cadastro municipal histórico. |
| Exposição inexistente | Taxa/IC ausentes | Contagem permanece; não desagregar 90+ por suposição. |
| Falha de integridade, arquivo ou identidade | Observação não verificada | Mostrar indisponível/repetir; nunca usar outro território ou preencher zero. |

Para causa específica n entre D óbitos no perfil e u da mesma causa no conjunto U alocável, a participação pode variar de 100n/(D+U−u) a 100(n+u)/(D+u) quando os denominadores respectivos são positivos. Os limites de taxa usam n e n+u sobre E fixa. Para causa fora de Q, quando D > Q, redistribuição proporcional n* = nD/(D−Q) ou extremos [n,n+Q]. Essa análise pressupõe, no cenário proporcional, a distribuição observada das causas não classificadas como incertas; **não recupera a causa real**. Não se combinam extremos de idade e causa, não se trata cenário como IC e não se altera a distribuição publicada. Para padronização, com U óbitos da causa sem idade conhecida, os extremos são R_pad + U min(a_i) e R_pad + U max(a_i). Nenhum cenário corrige sub-registro, erros não detectados ou dados ausentes fora dos insumos.

No período de pandemia, B34 não identifica exclusivamente COVID-19. Particularmente em 2020–2022, avaliar as orientações brasileiras relativas a B34.2 e aos marcadores U07.1/U07.2; não inferir contagem COVID-19 a partir da categoria de três caracteres. Modificações de classificação e cobertura podem produzir rupturas em séries. Ver [TERRITORIAL_INDICATORS.md](TERRITORIAL_INDICATORS.md) e as [orientações do Ministério da Saúde](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/c/covid-19/publicacoes-tecnicas/recomendacoes/orientacoes-para-codificacao-das-causas-de-morte).

## 6. Auditoria da edição congelada e evidências

O verificador [audit_territorial_release.py](audit_territorial_release.py) relê os 528 envelopes, confere tamanhos, SHA-256 da carga descompactada, identidade, fontes e totais por UF contra os quatro manifestos originais. Valida partições de causas/idades, componentes infantis, população, ranking e unidades, não somente os dez primeiros códigos. Reconcilia contagens por causa e denominadores de cada perfil entre as UFs e os seis agregados (16 × 6 × 28). O resultado [territorial_release_audit.json](territorial_release_audit.json) contém inventário de 33 insumos, auditorias nacionais anuais, SHA-256 dos artefatos congelados e resumo sem registros individuais.

| Métrica | Valor |
|---|---:|
| Combinações ano-território | 528 |
| Perfis principais + suplementares | 14.784 |
| Perfis sem denominador específico | 1.584 |
| Linhas de ranking | 147.815 |
| Reconciliações perfil-agregado-ano | 2.688 |
| Óbitos elegíveis somados no Brasil | 21.940.562 |
| Nascidos vivos elegíveis somados no Brasil | 44.509.941 |
| Óbitos com idade ignorada | 46.234 |
| Óbitos infantis sem subperíodo | 70 |
| Óbitos com sexo ignorado | 9.428 |
| Causas R00–R99 | 1.220.629 |
| Causa ausente / formato inválido | 0 / 3 |
| Datas de nascimento ausentes/inválidas, regra de auditoria SIM | 73.377 |
| Divergências de faixa ao confrontar idade por datas | 132 |

Os totais de óbitos e nascidos vivos somam os 16 anos nacionais, sem somar regiões e UFs à contagem Brasil. Os indicadores de qualidade podem se sobrepor e não devem ser somados como registros distintos. Zero em um campo da auditoria demonstra ausência detectada pela regra no insumo, não perfeição da declaração. Não há dados individualizados divulgados. Exemplo Brasil, 2025 preliminar: 1.534.588 óbitos, 2.456.688 nascidos vivos, 29.904 óbitos infantis e 20.381 neonatais; 1.525 idades ignoradas e 69.172 causas R. A auditoria permite conferir a edição sem acessar os microdados.

## 7. Reprodução e preservação da edição

Consulte [REPRODUCIBILITY.md](REPRODUCIBILITY.md) para comandos exatos, versões, ordem do ETL, extração independente, revisão de dados e testes. A reconstrução integral requer os bytes originais dos insumos; versões públicas atuais podem divergir. Os testes executados nesta consolidação usam os agregados e os manifestos versionados, testes unitários com entradas sintéticas e os artefatos derivados; **não repetem a extração integral dos ZIPs originais**. A extração 2010–2025 foi executada nas etapas anteriores e seus resultados estão preservados nos manifestos; não confundir esse histórico com nova execução de microdados. Hashes provam identidade de bytes em relação à referência, não verdade clínica, validade externa ou autoria oficial.

A interface e PDF são PT, EN e ES; os códigos e as contagens são invariantes. Rótulos em português provêm de dois espelhos idênticos do CSV DATASUS (o ZIP oficial não foi recuperável na etapa 08); em inglês usa-se OMS 2008/2019; em espanhol usa-se fonte secundária por indisponibilidade do catálogo oficial durante a implementação. Necessária revisão humana linguística e científica antes de divulgação que exija nomenclatura oficial. A edição não garante supressão de células raras nem anonimato formal por técnicas de privacidade; não cruzar agregados pequenos com dados identificáveis.

### Citação e uso responsável

A página [Como citar](citar.html) oferece modelos ABNT NBR 6023:2025, IEEE, APA 7 e Vancouver para a edição ou para a consulta específica. Disponibiliza cópia de texto, exportações BibTeX/RIS e registro JSON de reprodução. Referências identificam a versão e ano editorial (2026), separados do ano dos dados; preservam o endereço parametrizado e a data de acesso. Consulte [TERRITORIAL_CITATION.md](TERRITORIAL_CITATION.md) para as fontes normativas e ressalvas. Nenhum DOI foi atribuído. As fontes primárias SIM, SINASC e IBGE devem ser referenciadas separadamente quando aplicáveis.

A indicação de autoria, texto de citação e eventual licença para código e dados ficam sujeitas à aprovação do responsável; não se atribui uma nova licença nesta entrega. Para artigos, preservar o CSV da consulta, filtros, hashes, unidade, edição, critério de padronização e data de acesso. A validação computacional não substitui avaliação científica independente nem peer review.

## Referências metodológicas

- Ministério da Saúde. [Manual de vigilância do óbito infantil e fetal e do comitê de prevenção do óbito infantil e fetal](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-crianca/publicacoes/manual-de-vigilancia-do-obito-infantil-e-fetal-e-do-comite-de-prevencao-do-obito-infantil-e-fetal).
- Ministério da Saúde. [Dados para Vigilância: perfis das bases de dados produzidas pela vigilância em saúde no Brasil](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/vigilancia/dados-para-vigilancia-perfis-das-bases-de-dados-produzidas-pela-vigilancia-em-saude-no-brasil).
- Garwood F. Fiducial limits for the Poisson distribution. *Biometrika*. 1936;28(3/4):437–442. [DOI: 10.1093/biomet/28.3-4.437](https://doi.org/10.1093/biomet/28.3-4.437).
- Fay MP, Feuer EJ. Confidence intervals for directly standardized rates: a method based on the gamma distribution. *Statistics in Medicine*. 1997;16:791–801. [Texto disponibilizado pelo CDC](https://wonder.cdc.gov/controller/pdf/FayFeuerConfidenceIntervals.pdf).
- França E et al. Causas mal definidas de óbito no Brasil. *Rev Saúde Pública*. 2014;48:671–681. [DOI: 10.1590/S0034-8910.2014048005146](https://doi.org/10.1590/S0034-8910.2014048005146). Contexto para o problema de redistribuição; o cenário mecânico deste observatório não reproduz investigação de óbitos.
- NCHS. [Implementation of New Data Presentation Standards for Rates and Counts for Mortality](https://ftp.cdc.gov/pub/Health_Statistics/NCHS/Dataset_Documentation/DVS/mortality/presentation-standards-mortality-2024.pdf). 2024. Referência técnica para incerteza de taxas, não adoção automática de critérios de divulgação dos EUA.

## Suplemento agregado 60+ r1 (OM-CR-008 — homologado)

O perfil `60+` utiliza a mesma edição territorial v1 e os mesmos critérios de residência, idade declarada, causa básica, qualidade e status dos registros. A agregação é suplementar e sobreposta: não se soma às 21 faixas quinquenais/abertas, ao total ou ao agregado 90+. Não constitui uma taxa padronizada nem probabilidade individual de morrer.

- Numerador: soma das contagens completas de 60–64, 65–69, 70–74, 75–79, 80–84, 85–89, 90–94, 95–99 e 100+; contagens por CID-10 recalculam o ranking e proporções, sem somar taxas ou rankings.
- Denominador: soma das seis populações de 60–64 a 85–89 e da população 90+ em 1º de julho do mesmo ano, projeção IBGE revisão 2024; 90+ é incluído uma só vez. Taxa por mil habitantes de 60+; IC95% condicional Garwood e marcações de precisão conforme a edição v1.
- Sensibilidade: reserva de idade ignorada única; soma dos totais por data e recuperáveis dos grupos disjuntos. O cenário alternativo por data não fornece causas por idade alternativa. Causas mal definidas, ausentes/inválidas, sexo e qualidade são recalculados a partir das contagens.
- A padronização direta de todas as idades mantém os 19 estratos originais e a população padrão do Brasil 2022; não utiliza o perfil 60+. Os dados de 2025 são preliminares.
- Proveniência: versão `territorial-v1+60plus-r1`, manifesto [suplementar](https://github.com/cbeluzo/cbeluzo.github.io/blob/a27d2ed7c8649e3827fc8def86d43b00ebd1fd6c/mortalidade/dados/territorial/60plus_r1/manifest.json), SHA-256 `828819a4cf6894032c9645cd56644c7d9bc92cbbe60493ba12dca98235119213`. Cada envelope identifica o hash do payload territorial v1; limites Garwood adicionais (924) não substituem os 4.717 limites originais.
- Consulta territorial `?ano=2024&uf=35&grupo=60%2B`; não se aplica à edição nacional histórica 2.5. Exportação 60+ inclui versão e hashes do suplemento e da base. A comparação e série registram o hash da tabela efetivamente usada para contagem fora do ranking; a citação detalhada identifica explicitamente o recorte, a edição, o manifesto original e o suplementar. O PDF identifica o 60+ e sua condição de sobreposição.

A auditoria de derivação de agregados cobre 528 recortes e 96 reconciliações geográficas; não é nova validação independente dos microdados originais. O responsável homologou a extensão e autorizou sua publicação em 20/12/2026.
