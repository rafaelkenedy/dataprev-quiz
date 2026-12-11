const technicalCases = [
  {
    id: 'cgu26-microsservicos',
    title: 'Microsserviços, falhas e registros duplicados',
    summary: 'Uma autarquia separou seu sistema de agendamento em serviços de vagas, reservas e notificações. Os serviços de vagas e reservas continuam escrevendo nas mesmas tabelas e precisam ser implantados juntos. Quando o serviço de vagas demora, o aplicativo repete a solicitação. Em alguns casos, o primeiro pedido foi processado e a repetição gerou outra reserva. Falhas no envio da confirmação deixam o atendimento sem saber se a vaga foi ocupada. Cada serviço registra suas operações separadamente.',
    prompts: [
      { text: 'Avalie a separação dos serviços e explique como a propriedade dos dados e os contratos de integração afetam a autonomia de implantação.', points: 15 },
      { text: 'Proponha uma forma de tratar requisições e eventos repetidos sem registrar duas reservas para a mesma operação.', points: 20 },
      { text: 'Descreva como manter a consistência entre vagas e reservas quando uma etapa falhar. Justifique quando repetir, compensar ou encaminhar para conciliação.', points: 20 },
      { text: 'Indique evidências de operação e dois testes que permitam verificar a correção da solução.', points: 15 },
    ],
    criteria: [
      'Relacionei o banco compartilhado ao acoplamento e expliquei como contratos e responsabilidade pelos dados dão autonomia aos serviços.',
      'Expliquei como identificar a mesma operação e registrar seu resultado de forma atômica, inclusive com entregas repetidas ou concorrentes.',
      'Distingui falha transitória, compensação e divergência que exige conciliação. Tratei a confirmação ao usuário sem confundi-la com a efetivação da reserva.',
      'Propus correlação entre registros, acompanhamento de duplicidades e testes de repetição e falha parcial com resultados esperados.',
    ],
    references: [
      { label: 'Discussão sobre falhas em transações distribuídas', url: 'https://www.youtube.com/watch?v=-F0OePjNF3g' },
    ],
  },
  {
    id: 'cgu26-identidade-api',
    title: 'Identidade e segregação de funções em APIs',
    summary: 'Um ministério oferece um portal de solicitações e uma API consumida por órgãos parceiros. O cidadão acompanha seus pedidos. Servidores registram análises e supervisores aprovam decisões. Após a integração com um provedor de identidade, a API passou a aceitar tokens destinados a outra aplicação. As permissões de análise e aprovação são diferentes na interface, mas o serviço aplica a mesma regra a ambas as operações. Os registros de auditoria apontam qual aplicação fez a chamada, sem identificar quando ela agiu em nome de uma pessoa.',
    prompts: [
      { text: 'Distinga os papéis do OAuth 2.0 e do OpenID Connect no cenário. Explique a finalidade do token de acesso e do token de identidade.', points: 15 },
      { text: 'Indique as verificações que a API deve realizar antes de aceitar o token e explique em que momento deve avaliar a autorização da operação.', points: 20 },
      { text: 'Proponha regras de acesso no servidor que preservem a separação entre análise e aprovação e limitem cada cidadão aos próprios pedidos.', points: 20 },
      { text: 'Defina o que deve ser registrado para auditoria e proponha testes que demonstrem o cumprimento das regras.', points: 15 },
    ],
    criteria: [
      'Distingui autorização delegada e autenticação federada e expliquei quem usa cada tipo de token.',
      'Tratei validade, emissor, público-alvo e integridade do token, além da autorização no endpoint e na operação sobre o pedido.',
      'Apliquei menor privilégio, propriedade do pedido e segregação de funções no servidor, inclusive para integrações de serviço.',
      'Propus registrar ator, operação, resultado e identificador de correlação sem gravar tokens ou dados pessoais desnecessários.',
    ],
    references: [
      { label: 'Aula de Thiago Alves sobre JWT, Keycloak e OpenID Connect', url: 'https://www.youtube.com/watch?v=oTyRHBpq7eY' },
    ],
  },
  {
    id: 'cgu26-evolucao-legado',
    title: 'Modernização de um sistema Java legado',
    summary: 'Uma fundação pública usa um sistema Java para conceder e renovar bolsas. A rotina de renovação compartilha código com o cálculo dos pagamentos, mas cada tela aplica as exceções de forma diferente. Uma mudança nas regras de elegibilidade corrigiu a renovação e alterou o resultado de pagamentos já conferidos. O histórico necessário para reconstruir a decisão está disperso. A fundação deve publicar as regras novas antes do próximo ciclo, sem interromper os pagamentos.',
    prompts: [
      { text: 'Identifique os problemas de manutenção que explicam as divergências e relacione cada um ao risco para a continuidade do serviço.', points: 15 },
      { text: 'Organize uma evolução incremental do sistema, justificando a ordem de isolamento das regras, refatoração e implantação.', points: 20 },
      { text: 'Proponha testes para preservar o comportamento válido e comprovar o atendimento às novas regras de elegibilidade.', points: 20 },
      { text: 'Defina critérios para autorizar a mudança, monitorar os resultados e voltar à versão anterior em caso de falha.', points: 15 },
    ],
    criteria: [
      'Relacionei duplicação de regras, acoplamento e falta de rastreabilidade a regressões e decisões inconsistentes.',
      'Propus isolar regras do domínio em etapas, preservar contratos com os módulos existentes e manter capacidade de reversão.',
      'Distingui testes de caracterização, regressão e aceitação. Incluí casos de borda, recálculo e vigência das regras.',
      'Defini reconciliação entre resultados, evidências de aprovação e condições objetivas para interromper a implantação.',
    ],
  },
  {
    id: 'cgu26-scrum-entrega',
    title: 'Scrum, aceite e medição das entregas',
    summary: 'Um órgão contratou a evolução de um portal de atendimento. A contratada passou a ordenar o backlog e apresenta como resultado o total de pontos de história concluídos. O relatório registra aumento da pontuação, enquanto o prazo para processar os pedidos permanece igual. Sprints terminam com histórias marcadas como prontas, embora testes de acessibilidade e homologação fiquem pendentes. O órgão precisa melhorar a validação das entregas e acompanhar os resultados do serviço.',
    prompts: [
      { text: 'Explique as responsabilidades do Product Owner, do Scrum Master e dos desenvolvedores no cenário.', points: 15 },
      { text: 'Diferencie critérios de aceitação, Definição de Pronto e revisão da sprint. Indique como cada um contribui para verificar a entrega.', points: 20 },
      { text: 'Avalie o uso de pontos de história como comprovação do resultado. Proponha evidências de aceite e dois indicadores ligados ao serviço.', points: 20 },
      { text: 'Explique como o órgão pode incorporar feedback e ordenar as próximas entregas para reduzir o tempo de atendimento.', points: 15 },
    ],
    criteria: [
      'Distingui responsabilidades pela gestão do backlog, pela efetividade do Scrum e pela produção do incremento.',
      'Expliquei critérios ligados à história, padrão de qualidade do incremento e a inspeção com partes interessadas na revisão da sprint.',
      'Tratei pontos como estimativa de trabalho e usei testes, homologação e indicadores como tempo de conclusão ou taxa de abandono para avaliar resultado.',
      'Propus obter feedback dos usuários, priorizar problemas observados e verificar se as mudanças produziram o efeito esperado.',
    ],
    references: [
      { label: 'Revisão do Gran para a CGU com Scrum e Kanban', url: 'https://www.youtube.com/watch?v=DfblUNt3cDg' },
    ],
  },
  {
    id: 'cgu26-devsecops',
    title: 'DevSecOps e segurança das dependências',
    summary: 'Uma equipe publica semanalmente novas versões de um sistema de transparência. A etapa de testes roda apenas testes unitários. Uma atualização automática de biblioteca foi incluída sem revisão, e a equipe não conseguiu localizar todas as versões do sistema que passaram a usá-la. A mesma credencial é usada em homologação e produção. As liberações dependem de etapas manuais e, quando há incidente, nem sempre se sabe qual artefato foi implantado.',
    prompts: [
      { text: 'Identifique os riscos associados às dependências, aos testes e ao uso de credenciais no fluxo atual.', points: 15 },
      { text: 'Proponha controles desde a mudança no código até a produção. Explique quais evidências ou verificações devem ser exigidas para promover uma versão.', points: 25 },
      { text: 'Descreva como rastrear as dependências e os artefatos e como responder quando uma dependência em uso apresentar um problema de segurança.', points: 15 },
      { text: 'Diferencie integração, entrega e implantação contínuas e explique como prever reversão de uma publicação problemática.', points: 15 },
    ],
    criteria: [
      'Relacionei as falhas do cenário a dependências sem controle, cobertura parcial e exposição de credenciais entre ambientes.',
      'Propus revisão, testes automatizados, validação de dependências e gestão de segredos com regras claras para liberar ou bloquear uma versão.',
      'Vinculei artefato, código, versão das dependências e histórico de implantação, e tratei a atualização e validação das versões afetadas.',
      'Distingui CI de entrega e implantação contínuas, incluindo um procedimento de reversão verificável.',
    ],
    references: [
      { label: 'OWASP Belo Horizonte sobre segurança no pipeline de integração contínua', url: 'https://www.youtube.com/watch?v=SSRuew5KbYU' },
    ],
  },
  {
    id: 'cgu26-jpa-batch',
    title: 'JPA, desempenho e reinício de lotes',
    summary: 'A cada noite, um órgão importa registros de repasse para um sistema Java. Após falhas, a equipe reinicia a importação do começo. Parte dos itens já confirmados aparece em duplicidade no relatório final. Em horário comercial, consultar cem repasses dispara mais de cem comandos SQL para carregar seus beneficiários. A equipe propõe carregar todos os relacionamentos por padrão, e o gestor exige conciliação com o arquivo recebido e evidências de cada execução.',
    prompts: [
      { text: 'Explique a causa provável do excesso de consultas na listagem e descreva como confirmar o diagnóstico.', points: 15 },
      { text: 'Proponha uma estratégia de consulta com JPA que satisfaça a tela e preserve a paginação. Justifique os efeitos sobre desempenho.', points: 15 },
      { text: 'Descreva o processamento em Spring Batch, indicando as etapas de leitura, transformação e escrita, as transações e o reinício após falha.', points: 25 },
      { text: 'Explique como evitar duplicidade no reprocessamento e que dados registrar para conciliar e auditar a execução.', points: 15 },
    ],
    criteria: [
      'Relacionei a leitura dos beneficiários por repasse ao problema de N+1 consultas e propus medir SQL e desempenho.',
      'Propus carregar apenas os dados da listagem, considerando projeção ou consulta específica e os efeitos das junções sobre a paginação.',
      'Distingui trabalho, etapa e processamento por blocos, explicando confirmação transacional e retomada com estado persistido.',
      'Propus chave de negócio e garantia de unicidade, com registro de lidos, gravados, rejeitados e divergências por execução.',
    ],
  },
];

const complementaryCases = [
  {
    id: 'cgu26-acesso-informacao',
    title: 'LAI, transparência e dados pessoais',
    summary: 'Uma associação solicita por meio do serviço de informação ao cidadão os relatórios de um programa federal e a planilha usada para conferir os pagamentos. Os relatórios trazem resultados agregados. A planilha reúne nomes, documentos pessoais e dados de contato. A unidade pretende negar o pedido inteiro devido à presença desses dados. A ouvidoria observa que relatórios semelhantes são solicitados a cada mês.',
    prompts: [
      { text: 'Diferencie transparência ativa e passiva e indique como cada uma pode ser aplicada ao caso.', points: 10 },
      { text: 'Explique como a administração deve avaliar o acesso aos relatórios e à planilha diante da presença de dados pessoais.', points: 10 },
      { text: 'Proponha como comunicar a decisão e disponibilizar a parte acessível da informação.', points: 10 },
    ],
    criteria: [
      'Distingui publicação de iniciativa do órgão e atendimento a um pedido de acesso.',
      'Examinei finalidade, necessidade, fundamento para eventual restrição e possibilidade de acesso parcial.',
      'Propus fornecer a informação acessível com proteção efetiva dos dados pessoais e motivar eventual restrição e a via de recurso.',
    ],
    references: [
      { label: 'Discussão de temas complementares da CGU, incluindo LAI e LGPD', url: 'https://www.youtube.com/watch?v=na6gM7DAuTc' },
    ],
  },
  {
    id: 'cgu26-controle-publico',
    title: 'Controle interno, externo e social',
    summary: 'Em um programa federal de capacitação, o órgão gestor identificou divergências na prestação de contas. A unidade de auditoria interna planeja examinar os controles. Ao mesmo tempo, o TCU solicita dados sobre o programa e um conselho de usuários acompanha os resultados divulgados. O gestor propõe suspender o trabalho interno enquanto houver fiscalização externa.',
    prompts: [
      { text: 'Caracterize a fiscalização prevista nos arts. 70 a 75 da Constituição, indicando o papel do Congresso Nacional com auxílio do TCU.', points: 10 },
      { text: 'Explique as finalidades do controle interno e avalie a proposta do gestor diante da atuação do controle externo.', points: 10 },
      { text: 'Explique como o conselho pode exercer controle social e indique duas informações que ajudem a acompanhar os resultados do programa.', points: 10 },
    ],
    criteria: [
      'Identifiquei a titularidade do controle externo federal e diferenciei a atuação do Congresso das competências constitucionais do TCU.',
      'Expliquei a atuação complementar do controle interno, o apoio ao externo e a responsabilidade da gestão pelos controles.',
      'Relacionei acesso à informação e participação social a dados verificáveis de execução e resultados.',
    ],
  },
  {
    id: 'cgu26-evidencia-auditoria',
    title: 'Risco, evidência e conclusão de auditoria',
    summary: 'Uma ouvidoria recebe relatos de atraso na concessão de um benefício. Em três unidades, o painel indica um tempo de análise maior que a média nacional. Uma das bases de dados tem registros incompletos e os volumes de atendimento variam entre unidades. A gestão solicita que a auditoria conclua imediatamente se houve irregularidade.',
    prompts: [
      { text: 'Explique como risco, materialidade e relevância social podem orientar a escolha do que será examinado.', points: 10 },
      { text: 'Indique quais evidências seriam necessárias e como testar sua suficiência, adequação e confiabilidade.', points: 10 },
      { text: 'Diferencie sinal de risco, evidência e conclusão. Indique o que é possível afirmar com os dados disponíveis.', points: 10 },
    ],
    criteria: [
      'Vinculei a priorização ao impacto, ao volume afetado e à relevância para os usuários.',
      'Propus verificar a qualidade dos registros e confrontar os indicadores com fontes e critérios independentes.',
      'Distingui atraso observado, hipótese de causa e conclusão sustentada. Qualifiquei a análise diante das limitações.',
    ],
  },
  {
    id: 'cgu26-ia-controle',
    title: 'Uso de IA na triagem para fiscalização',
    summary: 'Uma unidade pública pretende usar um modelo de IA para priorizar processos de fiscalização. O modelo foi ajustado com registros históricos de casos já investigados. Municípios pequenos aparecem pouco na amostra. Na fase piloto, a ferramenta indicou suspeita em alguns processos regulares e deixou casos relevantes nas últimas posições. A coordenação propõe encaminhar notificações com base na pontuação do modelo.',
    prompts: [
      { text: 'Explique como a origem dos dados históricos pode afetar a representatividade e o desempenho do modelo.', points: 10 },
      { text: 'Diferencie falsos positivos e falsos negativos no cenário e indique como avaliar seus efeitos antes do uso regular.', points: 10 },
      { text: 'Proponha salvaguardas para uso responsável da IA, considerando supervisão humana, rastreabilidade e proteção de dados pessoais.', points: 10 },
    ],
    criteria: [
      'Identifiquei viés de seleção e diferença de cobertura entre grupos, com efeito na priorização.',
      'Expliquei as consequências de investigar um caso regular e de deixar passar um caso relevante, propondo avaliação com amostra independente.',
      'Reservei decisões com efeitos para revisão humana, com trilha de auditoria, monitoramento e uso proporcional dos dados.',
    ],
  },
];

export const thematicCases = [
  ...technicalCases.map((exercise) => ({
    group: 'Temas de revisão · Situações-problema (60 linhas)',
    maxLines: 60,
    ...exercise,
  })),
  ...complementaryCases.map((exercise) => ({
    group: 'Temas de revisão · Conhecimentos complementares (30 linhas)',
    kind: 'Questão de conhecimentos complementares',
    maxLines: 30,
    ...exercise,
  })),
];
