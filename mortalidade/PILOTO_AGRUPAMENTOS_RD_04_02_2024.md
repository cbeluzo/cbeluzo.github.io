# RD-04.02 — Piloto territorial de agrupamentos CID-10, ano de 2024

**Data:** 21/12/2026. **Estado:** execução experimental autorizada pelo responsável; validações quantitativas do piloto aprovadas; catálogo ainda não homologado. Nenhuma publicação ou alteração funcional. Base técnica OM-ET-001 v1.12, 107 IDs. Ver [estudo preliminar](ESTUDO_AGRUPAMENTOS_RD_04_02.md) e [roadmap](ROADMAP.md).

## 1. Aquisição e referência fixa

Foram recuperados os 33 territórios de 2024 (Brasil, cinco regiões, 27 UFs) em territorial-v1, suplemento 60plus-r1 e sexo-r2: 99 envelopes, descompactados e validados por SHA-256 do JSON bruto, com identidade de ano/território e vínculo dos hashes de base/suplemento. Base [f6c934f](https://github.com/cbeluzo/cbeluzo.github.io/commit/f6c934f4374ce3a48f934f1dadea5135159d22e0); arquivo imutável sexo-r2 [9f4ba2c](https://github.com/cbeluzo/cbeluzo.github.io/tree/9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36/mortalidade/dados/territorial/sex_candidate_r2). Os três manifestos integrais e o artefato de população-padrão têm hashes conferidos contra a referência publicada. Nenhum microdado foi acessado.

### Catálogo de categorias e blocos experimentais

A base brasileira CID-10 versão 2008, já empregada pelo Observatório, foi recuperada a partir dos mesmos dois espelhos fixados por commit:
- [msrodrigues/cid10, 6685326](https://github.com/msrodrigues/cid10/tree/6685326bdcd946921de973c59da598dbb6aabb40/data-raw).
- [cleytonferrari/CidDataSus, b6eb7d0](https://github.com/cleytonferrari/CidDataSus/tree/b6eb7d0fe8be752307741d156d67eacf539a186c/CIDImport/Repositorio/Resources).

Os três CSVs recuperados via conector foram transcodificados de UTF-8 para ISO-8859-1 sem alteração de conteúdo lógico e comparados byte a byte entre as duas cópias. Para categorias, o SHA-256 reconstruído é exatamente o já publicado em TERRITORIAL_REPORTS.md. Os dois novos hashes referem-se às cópias coincidentes de grupos e capítulos, não ao ZIP oficial, que não foi recuperado diretamente nesta sessão.

| Arquivo (bytes ISO-8859-1) | SHA-256 |
|---|---|
| CID-10-CATEGORIAS.CSV | 173e82ac3075b88da286f5bf3ca12621ef657ec1a2423490388a259188e403c9 |
| CID-10-GRUPOS.CSV | 32a9857b3610eb9306c9aed04f78b430f4f9d844a8f8c10ead0c52eadd7f7d0a |
| CID-10-CAPITULOS.CSV | 8989adc28a080701ee4819199808bb247b12abdc18df8a90f766f4153bec02df |

A edição 2008 tem 2.045 categorias. A97 foi acrescentada com base na [Lista Tabular da OMS CID-10, versão 2019](https://icd.who.int/browse10/2019/en/GetConcept?ConceptId=A97), como categoria do capítulo I e do bloco histórico A92–A99. Dessa forma, a referência congelada do piloto contém **2.046 categorias**, 22 capítulos, 275 blocos, dos quais 264 terminais e 11 não terminais. É uma referência híbrida de trabalho, versionada, não uma cópia integral da classificação oficial atualizada; títulos multilíngues, condição de redistribuição da fonte integral, categorias novas/suprimidas, códigos autorizados como causa básica e mudanças de codificação devem ser revisados antes da homologação. Não republicamos os CSVs integrais. O catálogo experimental contém IDs e conjuntos explícitos de categorias, sem descrições do catálogo original.

A verificação de conjuntos demonstrou que cada categoria pertence a exatamente um capítulo e um bloco terminal. Os 275 blocos completos têm sobreposições somente hierárquicas, sem interseções parcialmente sobrepostas; 455 categorias pertencem a mais de um bloco (por exemplo, neoplasias malignas e seus agrupamentos por localização). Não se soma pai e filho. Cada grupo pode ser consultado de forma independente; para um total particionado, somar somente capítulos (ou blocos terminais) e residuais. A união de conjuntos deve deduplicar códigos quando futuramente oferecida.

A referência 2024 representa as categorias registradas e não certifica validade clínica nem ausência de códigos de outra revisão. O próprio piloto encontrou os códigos D96, J48 e K39, que **não constam** da referência tabular adotada e são preservados em UNMAPPED. No Brasil em 2024, todas as idades: um óbito em cada código (três no total), mais três registros INV (formato residual), SEM zero. Não se inferiu a causa clínica nem houve recodificação. O capítulo XVIII permanece diagnóstico/classificação R e não é somado a UNMAPPED. O total nacional da edição, 1.527.369 óbitos, inclui todos esses registros; 522 óbitos com sexo ignorado permanecem em Todos.

Para a série completa, estudar explicitamente categorias emergentes e mudanças de revisão (por exemplo, códigos U de finalidade especial; não inferir COVID-19 de B34 ou distinguir subcategorias a partir de três caracteres). A ausência de um código no piloto 2024 não prova ausência em outros anos. Antes de publicação, confrontar referência oficial completa e, quando não for possível, documentar a limitação e preservar residuais.

## 2. Execução e testes

[Script Python](estudos/rd0402_pilot_2024.py), [catálogo preliminar](estudos/rd0402_catalog_pilot.json) e [evidências JSON](estudos/rd0402_pilot_2024_audit.json). Catálogo experimental SHA-256 28d3d678b6a1405522cd0795f9821b04c78ea98367d8b301222e92889e826df4.

Foram utilizadas as quatro seleções analíticas: original (todos), sexo-r2 Todos, masculino e feminino. Cada uma tem os mesmos 29 perfis (incluindo 60+ e os componentes infantis). Para cada consulta, são calculados 301 valores: total, 22 capítulos, 3 residuais e 275 blocos. Os 275 blocos não constituem uma partição; os 264 terminais, sim. Cada sexo ignorado foi utilizado na reconciliação sem ser ofertado como taxa separada.

| Evidência | Quantidade |
|---|---:|
| Envelopes e vínculos de SHA-256 | 99 |
| Recortes analíticos (33 × 29 × 4) | 3.828 |
| Reconciliações por causa completa original vs. soma sexo-r2 | 957 |
| Identidades etárias/infantis específicas por sexo | 495 |
| Reconciliações geográficas de perfis e denominadores | 696 |
| Reconciliações geográficas por grupo, incluindo total e residuais | 209.496 |
| Confrontos de somas de conjuntos por cálculo direto (Brasil/SP) | 51.678 |
| Taxas e IC95% Garwood com exposição positiva | 1.033.032 |
| Células sem exposição específica, deixadas indisponíveis | 119.196 |
| Células de contagem zero e exposição positiva, IC superior positivo | 649.393 |
| Proporções calculadas | 1.152.228 |
| Taxas padronizadas e IC95% gama Fay–Feuer, todas as idades | 39.732 |
| Conferências por fórmula direta dos índices padronizados | 39.732 |

O cálculo conservou o estimador bruto e os denominadores já vigentes para cada recorte, a escala por mil habitantes ou por mil nascidos vivos, e a população-padrão BR2022_IBGE2024_19 (mesma nos quatro modos). Foi recalculada a incerteza a partir da contagem agregada do grupo; não foram somados limites das categorias. O confronto chi-quadrado/Garwood com a inversão gama apresentou diferença absoluta máxima zero na precisão computacional usada; são parametrizações equivalentes, não constituem auditoria independente de registros originais. Para a padronização, os valores da taxa foram verificados por soma direta dos 19 estratos; os intervalos gama foram comparados com inversão gama e verificou-se zero/IC superior, inclusão da estimativa no intervalo e ordenamento dos cenários de idade ignorada. Também foram testados sinteticamente total zero, categoria fora da taxonomia e residuais. Os intervalos são condicionais, não capturam erro de cobertura, de classificação ou de exposição.

### Exemplo de resultado experimental

Brasil, 2024, todas as idades, ambos os sexos, edição por sexo. Taxas em óbitos por mil residentes. Padronização direta pela referência fixa nacional.

| Agrupamento | Óbitos | Taxa bruta | Taxa padronizada | IC95% padronizado |
|---|---:|---:|---:|---:|
| Cap. IX — Circulatório | 397.555 | 1,8701 | 1,7677 | 1,7622–1,7732 |
| Cap. II — Neoplasias | 262.692 | 1,2357 | 1,1737 | 1,1692–1,1782 |
| Cap. X — Respiratório | 194.590 | 0,9154 | 0,8647 | 0,8609–0,8686 |
| I20–I25 — Isquêmicas do coração | 118.884 | 0,5592 | 0,5293 | 0,5263–0,5323 |
| I60–I69 — Cerebrovasculares | 105.155 | 0,4947 | 0,4669 | 0,4641–0,4698 |

Os dois últimos blocos pertencem ao capítulo IX, portanto **não são adicionais** ao total do primeiro. Os exemplos são resultados do piloto, não estimativas já publicadas. A idade ignorada permanece excluída do numerador padronizado, com cenários de sensibilidade por grupo.

## 3. Benchmark de armazenamento

Serialização experimental de 132 partições (33 territórios × 4 modos), incluindo todos os perfis, usando apenas vetores de contagens e metadados mínimos:
- JSON: 2.610.539 bytes; gzip: 623.891 bytes (aproximadamente 0,62 MB), catálogo gzip adicional 9.433 bytes.
- Serialização e compressão: aproximadamente 0,68 s; auditoria computacional completa (sem recuperação remota): aproximadamente 4,89 s, no executor desta sessão (NumPy 2.3.5, SciPy 1.17.0).
- Extrapolação linear ilustrativa a 16 anos: ~9,98 MB gzip para vetores de contagem (sem base64 e sem intervalos, hashes, outros campos ou infraestrutura). Não é medida de volume final, latência na rede, navegador ou custo de armazenamento. Ainda não se decidiu entre agregação em tempo de consulta e suplemento derivado; recomendar prototipar carregamento sob demanda e usar catálogo/hashes versionados.

## 4. Reprodução

Requer Python 3.11+ com NumPy e SciPy, e repos locais contendo os commits congelados. Para reproduzir a estrutura de entrada a partir dos arquivos do Git, obter `f6c934f4374ce3a48f934f1dadea5135159d22e0` e `9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36` na cópia do repositório do Observatório; obter as duas cópias dos catálogos com os commits acima. Extrair cada arquivo nos commits indicados, transcodificar os CSVs Latin-1 para UTF-8 (a versão fornecida pelo conector), manter prefixo `mirror2_` nas segundas cópias. Não é necessário baixar microdados.
 
Na raiz deste repositório, com os dois espelhos clonados em `/tmp/cid10-mirror1` e `/tmp/cid10-mirror2`:

```sh
mkdir -p /tmp/rd0402pilot
python - <<'PY'
import subprocess, pathlib, json, gzip, base64, hashlib
out=pathlib.Path('/tmp/rd0402pilot')
base='f6c934f4374ce3a48f934f1dadea5135159d22e0'
arch='9f4ba2cdcd3bd68e38d4f2b43dbbac3a08486e36'
def readgit(ref,path,repo=None):
    cmd=['git']+(['-C',repo] if repo else [])+['show',f'{ref}:{path}']
    return subprocess.check_output(cmd)
for ed,ref in [('v1',base),('60plus_r1',base),('sex_candidate_r2',arch)]:
    dest=out/ed; dest.mkdir(exist_ok=True)
    root='mortalidade/dados/territorial/'+ed
    b=readgit(ref,root+'/manifest.json')
    (dest/'manifest.json').write_bytes(b)
    for uf,meta in json.loads(b)['years']['2024']['files'].items():
        env=json.loads(readgit(ref,root+'/'+meta['path']))
        raw=gzip.decompress(base64.b64decode(env['data'],validate=True))
        assert hashlib.sha256(raw).hexdigest()==meta['raw_sha256']
        (dest/(uf+'.json')).write_bytes(raw)
(out/'standard_population.js').write_bytes(readgit(base,'mortalidade/standard_population.js'))
for fname in ['CID-10-CATEGORIAS.CSV','CID-10-GRUPOS.CSV','CID-10-CAPITULOS.CSV']:
    a=readgit('6685326bdcd946921de973c59da598dbb6aabb40','data-raw/'+fname,'/tmp/cid10-mirror1')
    b=readgit('b6eb7d0fe8be752307741d156d67eacf539a186c','CIDImport/Repositorio/Resources/'+fname,'/tmp/cid10-mirror2')
    assert a==b
    (out/fname).write_bytes(a.decode('latin-1').encode('utf-8'))
    (out/('mirror2_'+fname)).write_bytes(b.decode('latin-1').encode('utf-8'))
PY
python mortalidade/estudos/rd0402_pilot_2024.py /tmp/rd0402pilot
```

Os tempos da auditoria variam a cada execução; hashes, valores e verificações científicas devem permanecer determinísticos. O script não altera os arquivos dos dados, não publica resultados no site e não utiliza rede. 

## 5. Parecer e portão de aprovação

**Piloto analítico 2024 aprovado tecnicamente.** É viável expandir o cálculo para 2010–2025, com preservação de edições, sexo, população-padrão e contagens completas. Próxima proposta, sujeita à autorização: aplicar o catálogo experimental à série completa, levantar todas as categorias não mapeadas/novas e diferenças por ano e versão, revisar a classificação com fontes oficiais e fixar a versão normativa antes de validar integralmente a série, preparar candidato de interface, testar exportações, navegador, acessibilidade, citações e publicação. Não foi executada CI de produção nem teste de browser, pois nenhuma funcionalidade foi implementada. Não se afirma homologação científica do catálogo, de novos indicadores ou conformidade clínica. RD-03.05 e RD-06.05 permanecem no backlog. OM-ET-001 v1.12 segue vigente.
