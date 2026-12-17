# Etapa 06 — Armazenamento territorial e carregamento sob demanda

A etapa disponibiliza a base territorial validada na etapa 05 na branch de desenvolvimento, sem alterar a interface nacional da versão 2.5. A ativação dos filtros e dos relatórios ocorre nos commits seguintes.

## Organização

```text
mortalidade/
  territorial_loader.js
  build_territorial_store.py
  test_territorial_loader.cjs
  dados/territorial/v1/
    manifest.json
    2010/
      0.json       # Brasil
      1.json       # Norte
      35.json      # São Paulo
      ...          # demais regiões e UFs
    ...
    2025/
      ...          # mesmos 33 territórios
```

São 16 anos × 33 territórios = 528 arquivos independentes. As chaves geográficas são os códigos oficiais já utilizados pelo IBGE (0 Brasil, 1–5 grandes regiões, códigos de UF de dois dígitos). Cada arquivo inclui os 26 perfis, as contagens completas por categoria CID-10, os rankings, os indicadores gerais e de 90+, as auditorias, os denominadores, os intervalos e os cenários de sensibilidade. Os números não são recalculados pelo navegador, arredondados ou alterados durante a compactação.

O manifesto contém os anos, a identificação dos territórios, o status das fontes, os caminhos e o SHA-256 do JSON descompactado de cada arquivo. Cada arquivo JSON é um envelope com o formato `{"encoding":"gzip+base64","data":"..."}`, contendo o produto original de forma reversível. Escolheu-se esse formato textual para permitir publicação estática em Git sem configuração especial de cabeçalhos HTTP ou adoção de bibliotecas JavaScript externas. A compactação gzip determinística (mtime zero) é seguida de codificação base64. O manifesto e os arquivos íntegros não contêm microdados.

## Desempenho e validação

| Métrica | Resultado |
| --- | ---: |
| Arquivos territoriais | 528 |
| Perfis principais | 13.728 |
| JSON original, incluindo metadados de cada arquivo | 122.368.053 bytes |
| Gzip antes de base64 | 28.274.686 bytes |
| Envelopes JSON armazenados | 37.719.848 bytes |
| Tamanho do manifesto | 100.374 bytes |
| Tamanho médio de um arquivo | 71.439 bytes |
| Menor arquivo | 30.321 bytes |
| Maior arquivo | 138.401 bytes |

A redução é de aproximadamente 69% em relação aos JSONs originais particionados, sem perda numérica. A primeira seleção solicita apenas o manifesto e o arquivo ano-território correspondente; consultas posteriores reutilizam o manifesto e solicitam apenas o arquivo ainda não disponível em cache. Os valores são tamanhos de arquivo, não uma medição de tempo de carregamento em redes móveis ou CDN.

## API JavaScript

O arquivo `territorial_loader.js` exporta `MortalidadeTerritorial.createLoader()` no navegador. Sua URL base padrão é resolvida a partir do próprio script, independentemente do idioma da página. Em Node.js, a mesma API é exportada como CommonJS.

```js
const loader = MortalidadeTerritorial.createLoader();
const catalogo = await loader.manifest();
const resultado = await loader.select(2025, '35');
console.log(resultado.territory.profiles);
```

- `manifest()`: obtém e valida o catálogo sob demanda (uma solicitação bem-sucedida por instância).
- `load(ano, codigo, {signal})`: carrega e verifica apenas o território solicitado; permite cancelamento externo.
- `select(ano, codigo)`: cancela a seleção anterior ao iniciar a nova, evitando exibição de resultados obsoletos.
- `clearCache()` e `cancel()`: controle explícito do cache e seleção atual.

O cache LRU padrão guarda até seis resultados validados em memória. O carregador rejeita ano e território inexistentes, falhas HTTP, arquivos truncados, formato inesperado, divergência de SHA-256, identidade de ano ou território incorreta e incompatibilidade de edição. Não devolve dados nacionais como substituição silenciosa de uma UF. Uma consulta malsucedida não é armazenada, permitindo nova tentativa. Os erros têm código estável para tradução na etapa 09.

O navegador precisa oferecer Fetch, DecompressionStream para gzip e Web Crypto/SHA-256 (contexto seguro, por exemplo HTTPS). Na ausência dessas APIs, o código sinaliza incompatibilidade em vez de apresentar dados não verificados. Não foi introduzido fallback que ignore a integridade. A interface de erro e carregamento será implementada nas etapas 07–09. A compressão textual é uma decisão de arquitetura desta etapa; a leitura externa pode ser feita por Python sem dependências.

## Reprodução e verificação

Requer Python 3.11+ (biblioteca padrão) e Node.js com Fetch, DecompressionStream e Web Crypto. Primeiro, reproduza os indicadores da etapa 05. Depois:

```sh
python mortalidade/build_territorial_store.py --input-dir territorial_indicadores
python mortalidade/build_territorial_store.py --input-dir territorial_indicadores --verify
node mortalidade/test_territorial_loader.cjs
node mortalidade/test_baseline.cjs
```

O produtor exige os SHA-256 exatos dos arquivos da etapa 05 e verifica, para todos os 528 produtos, que a decodificação e a descompactação recuperam exatamente o objeto original. O teste de integração serve os arquivos por HTTP local e confere a leitura e verificação dos 528 produtos pela API JavaScript, além de cache, cancelamento, recuperação de falha e rejeição de integridade/identidade divergentes.

Exemplo de extração para uso científico independente:

```python
from pathlib import Path
import base64, gzip, json, hashlib

p = Path('mortalidade/dados/territorial/v1')
m = json.loads((p / 'manifest.json').read_text(encoding='utf-8'))
meta = m['years']['2025']['files']['35']
envelope = json.loads((p / meta['path']).read_text(encoding='utf-8'))
raw = gzip.decompress(base64.b64decode(envelope['data'], validate=True))
assert hashlib.sha256(raw).hexdigest() == meta['raw_sha256']
dados = json.loads(raw)
print(dados['territory']['profiles'])
```

Os hashes do conteúdo descompactado são independentes da implementação de gzip. A reprodução byte a byte do envelope pode depender da versão de Python/zlib. O site de produção e os 16 arquivos nacionais originais permanecem intactos nesta etapa.
