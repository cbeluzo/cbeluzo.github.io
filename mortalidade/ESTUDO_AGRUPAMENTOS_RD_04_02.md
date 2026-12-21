# RD-04.02 — Estudo de viabilidade: agrupamentos de causas de mortalidade

Data: 21/12/2026 · Estado: estudo amostral concluído, proposta pendente de aprovação. Responsável: Prof. Dr. Carlos Eduardo Beluzo.
Base técnica: OM-ET-001 v1.12 (107 IDs); OM-RD-001 rev. 0.55. Base documental: [f6c934f](https://github.com/cbeluzo/cbeluzo.github.io/commit/f6c934f4374ce3a48f934f1dadea5135159d22e0). Não altera indicadores, dados, interfaces ou produção.

## 1. Parecer de viabilidade
Favorável, condicionado à validação integral e ao fechamento de um catálogo normativo de categorias e blocos versionado, com conjunto explícito de códigos de três caracteres. Os envelopes territoriais v1 e sexo-r2 contêm mapas esparsos de contagens completas por causa básica, perfil e, na segunda edição, sexo registrado. Assim, o cálculo proposto pode ser derivado de agregados verificados, sem reextração de microdados para agrupamentos representáveis na granularidade existente. Não é possível inferir causas múltiplas ou separar subcategorias de quatro caracteres a partir desses envelopes. A busca RD-03.02 é apenas filtro do catálogo e não deve ser usada como universo dos numeradores.

A estratégia deve preservar as versões nacional 2.5, territorial v1 + 60plus e sexo-r2. Esta última contém 2025 revisado preliminar; a versão anterior continua acessível. O manifesto da edição por sexo está congelado no [arquivo imutável 9f4ba2c](https://github.com/cbeluzo/cbeluzo.github.io/tree/9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36/mortalidade/dados/territorial/sex_candidate_r2). As fontes de exposição e regras de elegibilidade mantêm-se SIM, SINASC e IBGE.

## 2. Evidência real
Seleção intencional de três pares ano/território (Acre 2010, São Paulo 2024 e Brasil 2025), cada um nas duas edições. Foram obtidos seis envelopes do GitHub; gzip+base64 descompactados e SHA-256 do conteúdo bruto conferido contra os manifestos. O script [rd0402_feasibility.py](estudos/rd0402_feasibility.py) e a [saída completa](estudos/rd0402_feasibility.json) registram:

- 177 perfis/estratos de auditoria (84 territoriais v1 e 93 por sexo, incluindo idade ignorada e infantil sem subperíodo); 456 partições de contagem (84 v1 e 372 por sexo, incluindo a soma dos três sexos).
- As somas dos capítulos por intervalo e residuais reconciliam-se com as contagens completas; nenhum código observado na amostra fica fora desses intervalos. Isto não equivale a validação de todos os códigos na Lista Tabular.
- 56 perfis de 2010 e 2024 com identidade de contagem por categoria entre original e soma dos sexos (masculino + feminino + ignorado).
- 60+ reconcilia nove estratos etários por sexo; as 19 faixas da padronização mais idade ignorada reconciliam todas as idades.
- 1.424 códigos distintos observados (incluindo residuais quando presentes), 919 categorias observadas fora do catálogo de 506 rótulos. No recorte Brasil 2025 revisado, todas as idades, 87.057 óbitos (5,66% do total de 1.537.397) têm código não residual fora do catálogo atual. Logo, filtrar somente esses 506 rótulos subestimaria o numerador de agrupamentos.
- A classificação preliminar por intervalos não confirma validade clínica, categoria oficial exata, uso em causa básica ou comparabilidade de codificação entre anos.

Exemplo calculado diretamente das contagens completas, São Paulo, 2024, sexo-r2, 60+, capítulo IX (I00–I99):

| Sexo | Óbitos do capítulo | Denominador | Taxa por mil | IC95% Garwood | Proporção dos óbitos do perfil |
|---|---:|---:|---:|---:|---:|
| Todos | 79.235 | 7.919.357 | 10,0052 | 9,9357–10,0751 | 30,2643% |
| Masculino | 39.192 | 3.392.833 | 11,5514 | 11,4373–11,6663 | 30,4681% |
| Feminino | 40.040 | 4.526.524 | 8,8456 | 8,7592–8,9327 | 30,0684% |

Três óbitos do capítulo têm sexo ignorado e permanecem em Todos. Os IC foram calculados sobre a contagem agregada com scipy.stats.chi2 (SciPy 1.17.0), não somados. Trata-se de verificação amostral de viabilidade, não de auditoria dos microdados, estimativa homologada ou validação integral dos 528 recortes. Não foram medidos desempenho, tamanho final, navegador, padronização por grupo com IC ou proteção contra pequenas células.

### Reprodução
Requer Python 3 e SciPy; a validação foi executada localmente com 1.17.0. Disponibilizar os dois commits no clone local. Na raiz do repositório, executar:

```sh
mkdir -p /tmp/rd0402
python - <<'PY'
import subprocess, json, gzip, base64, hashlib, re
from pathlib import Path
out = Path('/tmp/rd0402')
base = 'f6c934f4374ce3a48f934f1dadea5135159d22e0'
archive = '9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36'
def cat(commit, path):
    return subprocess.check_output(['git','show',f'{commit}:{path}'])
for ed,ref in [('v1',base),('sex_candidate_r2',archive)]:
    root = 'mortalidade/dados/territorial/'+ed
    manifest = json.loads(cat(ref,root+'/manifest.json'))
    for year,uf in [('2010','12'),('2024','35'),('2025','0')]:
        meta=manifest['years'][year]['files'][uf]
        env=json.loads(cat(ref,root+'/'+meta['path']))
        raw=gzip.decompress(base64.b64decode(env['data'],validate=True))
        assert hashlib.sha256(raw).hexdigest()==meta['raw_sha256']
        (out/f'{ed}_{year}_{uf}.json').write_bytes(raw)
source=cat(base,'mortalidade/territorial_cid_pt.js').decode()
codes=re.findall(r'"([A-Z][0-9]{2}|SEM|INV)":',source)
(out/'catalog.json').write_text(json.dumps(codes))
PY
python mortalidade/estudos/rd0402_feasibility.py /tmp/rd0402
```

## 3. Protocolo metodológico proposto

### Classificações
Propor dois níveis hierárquicos: (A) capítulos CID-10, mutuamente exclusivos, mais SEM/INV e um residual explícito sem categoria homologada; (B) grupos epidemiológicos, inicialmente blocos oficiais de categorias de três caracteres, por exemplo doenças isquêmicas do coração (I20–I25), cerebrovasculares (I60–I69), doenças hipertensivas (I10–I15), diabetes mellitus (E10–E14) e neoplasias malignas (C00–C97). Cada bloco deverá ter conjunto explícito de categorias validado na fonte oficial, incluindo lacunas de códigos inexistentes. Não somar um capítulo simultaneamente ao(s) bloco(s) filho(s). Para eventual família temática transversal, documentar sobreposição, não exibir total obtido pela soma de grupos sobrepostos, e calcular união deduplicada quando solicitada. Listas de evitabilidade, causas múltiplas, agrupamentos dependentes de subcategorias e classificação de COVID-19 por subdivisões não pertencem à primeira entrega. U07 no nível de três caracteres não separa U07.1 e U07.2.

A fase de piloto deverá fixar uma versão da Lista Tabular OMS/CID-10 adequada à série, com reconciliação das categorias da fonte brasileira; registrar proveniência, licença, data, SHA-256, títulos PT/EN/ES, IDs estáveis e exceções por ano quando necessárias. O intervalo de navegação do código atual não é o dicionário normativo. A divergência documental E50–E90 no quadro 1 do manual 2024 versus E00–E90 no quadro 6 da publicação VISAT e S00–T99 versus S00–T98 é um caso que exige cotejo da Lista Tabular, não inferência clínica. Para esta auditoria meramente amostral, adotaram-se E00–E90 e S00–T98; não houve código fora desses limites na amostra. R00–R99 é capítulo válido separado de SEM/INV; registros de S/T, Z, U e categorias inesperadas devem ser preservados e auditados, não recodificados silenciosamente.

Referências: [OMS CID-10, versão 2019](https://icd.who.int/browse10/2019/en), [OMS volume 2, 2019](https://icd.who.int/browse10/Content/statichtml/ICD10Volume2_en_2019.pdf), [MS, Curso de capacitação em codificação da causa básica do óbito, 2024](https://bvsms.saude.gov.br/bvs/publicacoes/curso_codificacao_obito_cid10_livro_texto_1ed.pdf), quadro 1, e [MS, Coleção VISAT v. 1](https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/saude-do-trabalhador/colecao-visat-volume-1.pdf), quadro 6. A granularidade é causa básica registrada, não todas as afecções da declaração.

### Estimadores
Para recorte ano/território/perfil/sexo, grupo de categorias G e contagem completa d_c, D_G = soma(d_c para c em G). Taxa = 1000 D_G / E, em que E é a exposição já homologada (população residente no recorte, ou NV do mesmo recorte para os componentes infantis); mortalidade proporcional = 100 D_G / D_perfil. Usar somente denominador positivo, e proporção somente se D_perfil > 0. Preservar sexo ignorado em Todos, excluindo-o dos recortes M/F sem redistribuição. Recorte 90–94/95–99/100+ permanece sem exposição específica. Zero em contagens completas verificadas não é indisponibilidade, nem ausência de risco. 

Calcular IC95% de Garwood com D_G e E, inclusive limite superior positivo se D_G=0; nunca somar limites por categoria. É condicional ao modelo Poisson e exposição fixa, não cobre erro de codificação, cobertura ou atraso. Preservar avisos 1–19, edição preliminar e falhas de integridade. O lookup atual foi construído para contagens existentes; adicionar intervalos versionados para novas contagens agregadas ou reutilizar método numérico verificável, validando contra SciPy. 

Padronização direta: somar contagens do grupo dentro de cada um dos 19 estratos disjuntos (90+ uma vez), usar E_i compatível e os pesos fixos BR2022_IBGE2024_19. Taxa R=sum_i(1000*w_i*D_Gi/E_i); variância V=sum_i((1000*w_i/E_i)^2*D_Gi). Recalcular intervalo gama Fay–Feuer e sensibilidade por idade ignorada do grupo. Ausência de E_i impede taxa padronizada; não renormalizar pesos. Nenhuma modificação dos estimadores homologados, unidades ou classificação etária. Não agregar ICs individuais.

## 4. Escopo funcional sugerido e requisitos afetados

Criar seleção explícita do nível de análise (categoria CID-10 atual / capítulo / bloco homologado), mantendo a seleção atual como padrão. No relatório, apresentar tabela/ranking opcional dos capítulos com contagem, proporção, taxa/IC, denominador, composição por categoria quando selecionado; não substituir ranking de dez categorias. Comparação/mapa compartilham causa-grupo; série e padronização têm seleções independentes. A extensão deverá contemplar sexo, 60+, 90+, componentes infantis, edições e línguas existentes. Exportação CSV/PDF, relatório personalizado, citação e link compartilhado devem incluir ID do agrupamento, versão/hash do catálogo, edição e hashes de dados, parâmetros e unidade. URLs antigas continuam funcionando; proposta de chave adicional canônica namespaceada (por exemplo chapter:IX) sem redefinir chaves CID existentes. Nenhuma mudança na entrada ou fluxo de exploração até revisão do impacto; legado nacional 2.5 preservado sem promessa de ampliação.

IDs relacionados: RF-014–018, 020–024, 027–029, 032–042, 043–047 (confirmar matriz), 072, 074–076; RN-003–010; prever requisito novo após autorização e revisão completa da matriz. Nenhum ID definitivo ou OM-CR atribuído nesta fase.

## 5. Plano e portões
1. Aprovar escopo (este estudo). Fixar catálogo normativo de categorias/agrupamentos e metodologia. 
2. Piloto de 2024 nas 33 geografias, em ambas as edições, incluindo 60+, sexo e reconhecimento de agrupamentos; auditoria exhaustiva de categorias, casos residuais, contagens, identidades regionais/nacionais e IC independente. Medir tamanho e desempenho da estratégia sob demanda. Verificar diferenças de edição em 2025 e eventuais incompatibilidades de códigos por ano. 
3. Ampliar a 528 recortes/edição, validar identidades por sexo, idade, território e causa, blocos sem duplicação, capítulos + residuais = total, nenhum agregado derivado de ranking, zeros, exposição ausente, padronização, conservação de hashes e intervalos. Gerar catálogo/lookup versionados, sem mudar insumos congelados.
4. Implementar candidato isolado (somente com escopo aprovado), nos módulos relatório, comparação/mapa, série, padronização, CSV/PDF, citação e links; preservar consultas antigas e compatibilidade PT/EN/ES. Executar CI e navegador desktop/móvel, teclado, consistência editorial, inspeção PDF.
5. Submeter evidências e candidato à homologação; somente após autorização expressa integrar a master e publicar. Atualizar OM-ET-001 e ROADMAP após o aceite pertinente.

Proposta pendente: aprovação da realização do piloto 2024 e definição de catálogo conforme níveis A/B; não houve implementação funcional, publicação, atualização normativa ou modificação de dados. RD-03.05 e RD-06.05 continuam no backlog.
