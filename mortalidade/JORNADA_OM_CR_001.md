# Solicitação de mudança OM-CR-001 — integração da jornada

**Estado:** implementação autorizada por revisão do protótipo OM-UX-003, em 19/12/2026. Integração em produção não autorizada nesta etapa. Correspondência: [RD-01.04](ROADMAP.md), [OM-UX-002](UX_ARQUITETURA.md). Aprovada também a diferenciação visual por diferentes cores das funcionalidades. A linha de base OM-ET-001 v1.0 permanece publicada sem alterações em master.

| ID | Comportamento novo ou afetado | Aceite de candidato |
|---|---|---|
| OM-RF-057 (novo) | Entrada orientada a objetivos nos três idiomas, relatório completo, histórico e guia. | Raiz vazia abre introdução leve; caminhos parametrizam relatório real; nenhuma carga de agregados na introdução; sem bloquear consulta. |
| OM-RF-058 (novo) | Início e retomada do contexto de consulta por URL. | Ano, edição, UF, grupo, parâmetros dos módulos válidos e idiomas preservados; início com nova consulta explícita; contexto inválido não é silenciosamente convertido. |
| OM-RF-059 (novo) | Atalhos contextuais entre módulos disponíveis na edição territorial, com rolagem e foco nos destinos. | Módulo correto aberto e resultados reais; mapa abre comparação; padronização sempre todas as idades. Legado conserva suas âncoras. |
| OM-RNF-011 (novo) | Identidade visual por família de funcionalidades, mantendo identificação textual, ícones e foco. | Paleta distinta e rótulos permanentes; fundo e cor de destaque com contraste legível; uso de cor não substitui o significado nem muda escalas de dados. |
| OM-RF-001/002/005 (alteração) | Somente entrada de pasta sem parâmetros muda de relatório padrão para introdução, via página estática dedicada. | Consultas com ano/grupo sem UF, UF explícita, âncoras nacionais, arquivo index.html direto e URLs inválidas conservam a interpretação anterior. |
| OM-RF-006/008/048/050/051, OM-RNF-002/004/005/006/010 | Navegação localizada, contexto, desempenho e rollback. | Sem alterar referência, cálculos, formatos de exportação ou dados; regressão e commits isolados. |

**Decisão de implementação:** manter o relatório index.html e seus links analíticos intactos; introdução em inicio.html por direção de entrada no endereço de pasta vazio. O parâmetro view=home é aceito apenas como indicação explícita de apresentação com contexto; links históricos com fragmento prevalecem. Assets de relatório são inseridos apenas quando o modo é relatório; a página introdutória possui links estáticos de degradação sem JavaScript. Os identificadores novos ficam neste registro candidato até homologação da integração: não são anunciados como publicados em OM-ET-001 v1.0.

**Separação de commits:** (1) entrada, rotas, conteúdo/localização e testes; (2) navegação contextual e diferenciação por módulos, testes e evidências. Alterações não envolvem dados, ETL, métodos ou inclusão de novos indicadores. A branch candidata partirá do HEAD documental em master, sem integrar o HTML ilustrativo do protótipo. Reversão por commit, com análise de dependência da segunda entrega. 
