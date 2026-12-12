# Study • CGU 2026, cargo 4

[Edital atualizado](https://cdn.cebraspe.org.br/concursos/CGU_26_AFFC/arquivos/41192B02866ED9B1554EDD62CD891996C8B532B2F5F37C8EC30B391371C7F8BF.pdf), páginas 55–57. P3 de 90 itens C/E, +2 por acerto, −2 por erro e zero em branco. A divisão interna é didática.

- **eng** Engenharia de software e programação. 1 requisitos (1.1–1.5), 2 Java, coleções, correção, algoritmos, desempenho e desenho (2.1–2.8), 3 concorrência (3.1–3.4), 4 experiência, acessibilidade, JS e Vue (4.1–4.5), 5 evolução e legado (5.1–5.4).
- **arq** Arquitetura e integração. 1 arquiteturas e Spring Boot (1.1–1.7), 2 APIs, OAuth, OpenID Connect, tokens e Spring Security (2.1–2.8), 3 mensageria e consistência (3.1–3.4), 4 IA, recuperação, agentes, fontes e autorização (4.1–4.5), 5 confiabilidade e observabilidade (5.1–5.5).
- **dados** Persistência, integração e proteção de dados. 1 modelagem, transações, JPA e Spring Data (1.1–1.9), 2 SQL, índices, nulos, planos e desempenho (2.1–2.4), 3 fluxos, formatos, qualidade e Spring Batch (3.1–3.9), 4 privacidade e segurança (4.1–4.6).
- **entrega** Desenvolvimento seguro, qualidade e gestão da entrega. 1 segurança de aplicações (1.1–1.6), 2 testes e qualidade (2.1–2.5), 3 operação, integração e entrega contínua (3.1–3.6), 4 gestão, agilidade, planos e controles (4.1–4.5), 5 contratação e fiscalização (5.1–5.6).

## Arquivos

Criar um array JSON por eixo em src/cgu-autorais. Cada objeto deve ter apenas os campos a seguir.

- id estável como `cgu26-eng-001` (três algarismos, usar o código do eixo)
- eixo (eng, arq, dados ou entrega), item (string com um subitem, por exemplo "2.3"), tema (nome curto)
- estilo (direto, codigo, caso ou norma), q (asserção), ans (C ou E), exp (explicação autossuficiente, sem marcação)
- ctx opcional para texto-base. Para código, usar ctx com bloco entre três crases em linhas próprias, sem nome da linguagem após as crases. Indicar a linguagem no texto. Manter exemplos compactos.

Não inserir alternativas, origem ou links de cadernos oficiais no JSON. O adaptador do Study enriquece os itens. Em novos lotes nunca renumerar itens antigos.
