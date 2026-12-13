# Jornada de estudos

A jornada acompanha dois resultados distintos. A sequência mostra a frequência de estudo. O percentual de acertos nas revisões mostra o desempenho na primeira resposta do dia a cada questão cujo prazo já chegou. Esse percentual depende da dificuldade dos itens e de quais revisões o aluno escolheu fazer.

## Base das decisões

| Evidência | Aplicação no Study | Limite |
| --- | --- | --- |
| [Meta-análise de prática distribuída, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12189222/). Em 22 trabalhos com mais de 3 mil participantes, a prática espaçada favoreceu a aprendizagem, com d = 0,54 e IC 95% de 0,31 a 0,77. | Reapresentar itens em dias diferentes e priorizar erros. | Os intervalos de 1, 3, 7, 14 e 30 dias são uma configuração inicial. |
| [Meta-análise de gamificação em matemática, 2026](https://link.springer.com/article/10.1007/s10648-025-10108-1). Onze estudos apontaram efeito positivo na motivação, com g = 0,383 e IC 95% de 0,11 a 0,66. | Exibir avanços e reconhecer a recuperação de erros. | A análise não isolou o efeito de cada recompensa. Faltaram medidas comparáveis para combinar os resultados de engajamento. |
| [Experimento A/B do Duolingo](https://blog.duolingo.com/improving-the-streak/). Separar a sequência da meta diária aumentou em 3,3% relativos a proporção de alunos ativos no 14º dia. | Uma atividade mantém a sequência, mesmo para quem escolhe uma meta alta. | O teste mediu retorno ao app de idiomas. O efeito em concurseiros permanece desconhecido. |

## Regras locais

- Cada questão vale 5 XP na primeira resposta do dia, mais 5 pelo acerto e 5 ao recuperar um erro anterior. Um erro na repetição antecipa a revisão. Repetir no mesmo dia não aumenta os pontos.
- O simulado entra na entrega. Itens em branco ficam de fora. A nota da prova é independente do XP.
- A revisão declarada de uma discursiva com texto vale 20 XP por exercício ao dia. A confirmação não avalia o conteúdo.
- As duas abas compartilham o progresso neste navegador. A fila usa a aba ativa, exclui o simulado em andamento e agrupa questões compatíveis. O histórico anterior orienta a seleção, sem criar pontos retroativos.
- Uma proteção cobre um dia perdido. A reposição ocorre a cada sete dias de atividade, com saldo máximo de uma. Cada 100 XP elevam o nível.

## Como avaliar

Durante quatro semanas, anote os dias ativos por semana, as revisões realizadas e os acertos nessas revisões. Para comparar semanas, use a diferença entre os totais acumulados de acertos e tentativas em cada período. Com zero tentativas, registre o resultado como indisponível. Compare também simulados inéditos de temas e dificuldade semelhantes. Um avanço restrito a questões conhecidas pode refletir memorização do gabarito.

Para estimar impacto causal, seria necessário um experimento com grupos comparáveis e distribuição aleatória, mantendo o mesmo banco e calendário de revisões. Acompanhe o retorno no 14º dia e o desempenho em itens inéditos separadamente. A implementação atual mantém os dados no navegador e não envia eventos a serviços de análise.
