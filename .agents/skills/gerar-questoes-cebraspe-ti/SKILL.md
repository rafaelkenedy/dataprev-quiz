---
name: gerar-questoes-cebraspe-ti
description: Gerar ou revisar questões autorais comentadas de TI no padrão Cebraspe para concursos de nível superior, com foco em desenvolvimento, simulados C/E e integração ao Study. Usar ao pedir novos itens, baterias, simulados ou cobertura de edital. Para questões reais, buscar o caderno original em vez de gerar.
---

# Questões de TI do Study

1. Identificar o cargo, ano, programa vigente, formato e escopo do pedido. Conferir no edital e nas retificações o conteúdo e as regras. Na CGU 2026, usar o cargo 4 e ler [o mapa de específicos](references/cgu.md). Se o pedido for só treino ou uma disciplina, restringir o lote. Não apresentar questões autorais como oficiais.
2. Planejar a distribuição por tópico. Dar prioridade ao edital, depois à incidência em provas de cargos equivalentes. Preencher lacunas sem repetir o mesmo raciocínio. Consultar [o perfil e a validação](references/perfil.md). Informar quais pesos são escolhas didáticas.
3. Redigir em português do Brasil. Criar uma afirmação verificável por item. Em C/E, variar o gabarito e tornar o erro plausível por uma mudança técnica precisa. Fixar linguagem, dados de entrada, versão e condições quando mudarem a resposta. Para múltipla escolha, usar cinco alternativas homogêneas, justificar cada distrator e conferir que haja exatamente uma correta.
4. Resolver cada item sem usar a chave sugerida. Procurar um contraexemplo. Verificar documentação primária em detalhes específicos de versão ou de normas. Testar trechos e cálculos sempre que possível. Reescrever qualquer item com duas leituras defensáveis. Explicar o fundamento e, se errado, a correção mínima. Não reproduzir enunciados oficiais.
5. No Study, manter a origem autoral separada e estável. Para a CGU, seguir o esquema do mapa e executar `node .agents/skills/gerar-questoes-cebraspe-ti/scripts/validar.mjs src/cgu-autorais/v2` a partir da raiz do app (substituir pelo diretório do lote gerado). Acrescentar o lote ao carregador se necessário. Comparar comprimentos, estilos, alternância, marcadores e cobertura com o perfil. Rever alertas antes de publicar. Preservar os IDs existentes, os arquivos oficiais e as sessões salvas. Testar treino, correção, filtros, simulado, retomada e resultado. Executar os testes e o build.
6. Entregar quantidades, recortes, limitações e forma de acesso. Quando o usuário pedir só questões no chat, separar o gabarito comentado dos enunciados e dispensar as etapas específicas do app.
