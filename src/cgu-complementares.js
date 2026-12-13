const casos = [
['Denúncias em queda','Após encerrar o balcão presencial, um município registrou metade das denúncias e declarou ter reduzido a corrupção.','O registro depende tanto da ocorrência quanto da disposição e da possibilidade de denunciar. O fechamento do balcão pode ter elevado a subnotificação, sobretudo entre pessoas com menor acesso digital.','Compare as séries por canal e território, controlando o volume de atendimentos. Entrevistas protegidas e auditorias amostrais podem revelar fatos ausentes dos registros.','Restabeleça atendimento assistido e acompanhe o alcance entre grupos vulneráveis. A conclusão sobre corrupção deve permanecer condicionada à convergência das evidências.'],
['Proteção da fonte','Uma manifestação sem nome descreve o único técnico presente no plantão. A chefia denunciada pede cópia integral.','A narrativa permite identificação indireta por turno e função. O envio integral pode facilitar retaliação e desestimular relatos futuros.','Separe os dados identificadores do conteúdo necessário à análise. Examine quem precisa conhecer cada elemento e registre acessos e encaminhamentos.','Encaminhe versão protegida à unidade competente, preserve o original em ambiente restrito e ofereça canal seguro para relatar represálias.'],
['Integridade de fornecedores','Uma empresa exibe certificados de treinamento, mas remunera intermediários por contratos obtidos sem examinar os serviços prestados.','Certificados demonstram participação. A remuneração por sucesso combinada à ausência de verificação cria incentivo a práticas indevidas.','Confronte contratos, entregas e pagamentos com registros de diligência. Procure exceções aprovadas sem justificativa e testes de aplicação das sanções.','Condicione pagamentos a evidências verificáveis e monitore intermediários conforme o risco. Avalie reincidência e qualidade da resposta às exceções.'],
['Conflito em colegiado','O relator de uma seleção mantém sociedade com um proponente e afirma poder agir imparcialmente.','O vínculo econômico ameaça a imparcialidade e a confiança na decisão, mesmo sem prova de favorecimento consumado.','Registre a relação e identifique a participação do relator em atos anteriores. Submeta o caso à instância competente para avaliar impedimento e efeitos.','Afaste o interessado da deliberação enquanto se trata o conflito, designe substituto e documente a revisão independente dos atos relevantes.'],
['Risco residual','O órgão instalou um bloqueio de pagamentos duplicados e retirou o risco de seu registro sem testar exceções.','O risco inerente antecede a barreira. A exposição residual depende do funcionamento concreto do bloqueio e das rotas de exceção.','Teste duplicidades com identificadores distintos, examine liberações manuais e estime impacto e frequência após o controle.','Compare o risco restante com a tolerância definida, atribua responsável e acompanhe ocorrências e falsos bloqueios.'],
['Decisão proporcional','Uma falha localizada no cadastro levou à proposta de suspender benefícios de toda a população atendida.','A suspensão geral pode atingir pessoas regulares e comprometer o serviço essencial. O objetivo de controle precisa ser relacionado ao risco efetivamente identificado.','Delimite os registros afetados e compare danos evitados e custos sociais de revisão seletiva e suspensão geral.','Priorize conferência dos casos sinalizados, com motivação, contestação e prazo de reavaliação. Monitore bloqueios indevidos.'],
['Do indício à apuração','Um relatório aponta pagamentos suspeitos a empresa ligada a agente público. A direção quer punir todos os envolvidos imediatamente.','O vínculo constitui indício a aprofundar. A atribuição de responsabilidade exige examinar condutas e pressupostos próprios de cada envolvido.','Preserve documentos, reconstitua o fluxo decisório e verifique entregas e vínculos. Separe elementos relativos à empresa daqueles referentes aos agentes.','Encaminhe os elementos às instâncias competentes para admissibilidade e apuração, preservando defesa e confidencialidade. Acompanhe também a reparação de danos.'],
['Avaliação de impacto','Municípios que aderiram voluntariamente a uma capacitação reduziram atrasos mais que os demais.','A adesão pode selecionar gestores com maior capacidade prévia. A diferença observada combina efeitos da intervenção e diferenças de origem.','Compare trajetórias anteriores e características relevantes. Um grupo comparável com tendências paralelas plausíveis permite estimar diferenças em diferenças.','Apresente pressupostos e incerteza, investigue políticas simultâneas e teste a sensibilidade da estimativa antes de recomendar expansão.'],
['Falácia ecológica','Uma análise atribui a cidadãos de renda alta maior propensão a denunciar porque regiões mais ricas registram mais relatos.','Uma correlação entre regiões não identifica o comportamento individual. A inferência proposta incorre em falácia ecológica.','Examine dados individuais protegidos de amostra representativa e controle diferenças de acesso aos canais. Compare taxas com denominadores coerentes.','Comunique a associação territorial com seus limites e direcione ações de acesso a locais pouco atendidos sem estigmatizar indivíduos.'],
['Viés de confirmação','A equipe selecionou somente contratos com aditivos para concluir que todo o programa sofreu sobrepreço.','A seleção condicionada a um sinal de risco limita a generalização. Aditivos podem decorrer de mudanças legítimas de escopo.','Inclua contratos sem aditivos em amostra adequada e compare preços e quantidades em condições equivalentes. Busque evidências que contrariem a hipótese.','Delimite a conclusão aos casos comprovados e separe estimativas representativas dos achados resultantes de seleção dirigida.'],
['Entrevistas protegidas','O gestor pretende divulgar transcrições de entrevistas de auditoria como base aberta para pesquisa.','Os entrevistados podem ser identificados por combinações de cargo e fatos. A nova finalidade demanda avaliação própria do regime de proteção.','Examine condições da coleta, necessidade de divulgação e possibilidade de associação com bases públicas. Diferencie entrevistados, participantes de pesquisa e denunciantes.','Prefira sínteses agregadas, suprima detalhes raros e restrinja os originais. Registre a decisão e reavalie o risco antes da publicação.'],
['Indicadores de ouvidoria','Uma central encerra manifestações rapidamente, mas o usuário reabre repetidamente a mesma demanda.','O prazo mede velocidade de encerramento. A recorrência sugere possível falha na resolução do problema de origem.','Vincule reaberturas por assunto e período, verifique amostras de respostas e confronte os resultados com a experiência dos usuários.','Acompanhe resolução sustentada e prazo em conjunto. Encaminhe causas recorrentes à gestão e informe as providências aos usuários.'],
['Autonomia da auditoria','Um auditor foi convidado a executar controles que avaliará no próximo semestre.','A execução cria ameaça de autorrevisão e confunde a responsabilidade da gestão com a avaliação independente.','Delimite as tarefas de aconselhamento e identifique decisões ou aprovações operacionais que precisam permanecer com o gestor.','Formalize o escopo consultivo e reserve a avaliação a equipe independente. Documente salvaguardas e eventuais limitações.'],
['Benefício de recomendação','Um órgão contabiliza toda a economia estimada após receber um plano de ação ainda sem execução.','O plano registra compromisso futuro. A implementação e o benefício efetivo são etapas distintas que exigem comprovação.','Verifique a execução, estabeleça linha de base e compare despesas equivalentes, considerando custos adicionais e fatores externos.','Registre separadamente economia potencial e realizada, confirme a contribuição da medida e evite dupla contagem de resultados.'],
['Integração das funções da CGU','Ouvidoria, auditoria e corregedoria recebem relatos sobre o mesmo contrato e trabalham isoladamente.','A fragmentação pode duplicar esforços e ocultar padrões. O relato inicial orienta a análise de risco sem antecipar responsabilidade.','A ouvidoria protege e encaminha informações. A auditoria confronta evidências e a corregedoria examina a admissibilidade dos elementos disciplinares.','Defina fluxos com acesso por finalidade e trilha de encaminhamentos. Devolva resultados protegidos à gestão para aperfeiçoar controles e prevenir recorrência.'],
['Transparência de indicadores','Um painel divulga apenas a quantidade de punições e classifica o órgão com mais sanções como o mais corrupto.','Sanções dependem de detecção, capacidade de apuração e tempo de tramitação. A contagem bruta mistura esses fatores com a ocorrência subjacente.','Compare populações expostas, períodos de referência e estoques processuais. Confronte as taxas com auditorias independentes e pesquisas de experiência.','Publique metodologia e limites junto aos dados. Diferencie ocorrência estimada, relatos, apurações e decisões para evitar classificação enganosa.']
];
const novos = [
  [
    "Suspeição na comissão",
    "Um membro da comissão federal mantém amizade íntima com o interessado. Outro tem participação financeira direta no resultado. A chefia quer tratar os dois casos como simples divergências.",
    "O interesse financeiro direto configura impedimento. A amizade íntima com o interessado fundamenta arguição de suspeição. A distinção orienta a resposta institucional e protege a imparcialidade.",
    "O impedido deve comunicar a circunstância e abster-se de atuar. A arguição de suspeição exige decisão motivada. Segundo a Lei 9.784/1999, o recurso contra seu indeferimento não tem efeito suspensivo.",
    "Registrem-se os vínculos e a tramitação dos incidentes, com substituição quando cabível e exame de eventual prejuízo aos atos já praticados. A chefia deve verificar a regularidade da composição antes da decisão final."
  ],
  [
    "Crítica ou desinformação",
    "Um coletivo considera injusta a distribuição de bolsas. Uma postagem distinta atribui ao programa uma taxa de fraude calculada com denominador inadequado. O órgão quer remover ambas.",
    "A avaliação sobre justiça distributiva é opinião sujeita ao debate democrático. A taxa divulgada contém uma afirmação verificável e exige análise do cálculo antes de qualquer resposta institucional.",
    "A equipe deve reconstruir numerador, população de referência e período. Comparar alertas com fraudes confirmadas evita classificar suspeitas como fatos provados. Uma inexatidão isolada não demonstra intenção de enganar.",
    "Publique-se a série corrigida com memória de cálculo, incertezas e histórico de versões. A resposta deve preservar o espaço de crítica e monitorar se a retificação alcançou os públicos afetados."
  ],
  [
    "Captura e acesso à agenda",
    "A mesma associação redige minutas, define os convidados das audiências e controla os dados usados em uma decisão regulatória.",
    "A defesa de interesses privados é legítima, mas o domínio da agenda e das fontes cria risco de captura. A assimetria restringe a capacidade do regulador de contrastar alternativas.",
    "Compare-se o histórico de reuniões com as versões das minutas. Verifiquem-se critérios de convite, origem dos dados e tratamento de contribuições divergentes. Coincidência de posições isolada é insuficiente para atribuir ilícito.",
    "Diversifique-se a representação e obtenham-se dados independentes. A publicação das razões de acolhimento ou rejeição das propostas deve permitir acompanhar a concentração de influência nas decisões seguintes."
  ],
  [
    "Patronagem ou clientelismo",
    "Uma denúncia associa indicações para cargos a apoio partidário e relata distribuição de atendimentos prioritários em troca de votos.",
    "A patronagem envolve distribuir posições públicas em função de apoio político. O clientelismo traduz uma troca particularista de benefícios por lealdade. As duas práticas podem coexistir, com efeitos sobre a impessoalidade.",
    "É preciso separar indicações regulares de favorecimento. Confrontem-se requisitos dos cargos, vínculos, mensagens e critérios de atendimento, protegendo fontes e dando oportunidade de manifestação quando cabível.",
    "Adotem-se critérios verificáveis de seleção e registro das exceções à fila. Os elementos de possíveis ilícitos devem seguir às autoridades competentes, com monitoramento das desigualdades de acesso."
  ],
  [
    "Denúncias e subnotificação",
    "Um órgão com 500 empregados recebeu dez relatos. Outro com dois mil recebeu vinte. No segundo, o canal exige identificação perante a chefia.",
    "O segundo órgão tem mais registros absolutos, mas a taxa é de dez por mil, ante vinte por mil no primeiro. Essas taxas descrevem relatos e não medem diretamente a frequência de irregularidades.",
    "A identificação perante a chefia cria risco de subnotificação. Devem ser examinados o conhecimento do canal, a confiança na proteção, a comparabilidade dos períodos e resultados de pesquisas confidenciais.",
    "Recomenda-se canal protegido e acessível, com segregação dos dados de identidade. O acompanhamento deve combinar alcance, prazo, retaliações e achados independentes, evitando premiar a simples redução de registros."
  ],
  [
    "Recorte interseccional",
    "Uma auditoria encontrou boa cobertura média de benefícios, mas baixa conclusão entre mulheres negras com deficiência em áreas rurais.",
    "A média esconde barreiras combinadas de raça, gênero, deficiência e território. A interseccionalidade orienta examinar como essas dimensões interagem na experiência concreta de acesso.",
    "Calculem-se taxas de ingresso e conclusão por grupo com denominadores adequados. Entrevistas acessíveis ajudam a localizar falhas de conectividade e atendimento. Grupos pequenos demandam proteção contra reidentificação.",
    "Ofereçam-se canais assistidos e formulários acessíveis. Compare-se a diferença de conclusão antes e depois das medidas, registrando mudanças na composição dos grupos e os limites da atribuição causal."
  ],
  [
    "Indicadores e incentivos",
    "Uma contratada recebe por chamado encerrado. Os encerramentos cresceram, assim como as reaberturas, e a administração só recebe os números consolidados.",
    "A relação principal-agente apresenta assimetria de informação. A contratada observa o esforço real e responde ao incentivo por volume, que pode favorecer fechamento prematuro sem resolução.",
    "Vinculem-se chamados reabertos aos registros originais e confiram-se amostras com os usuários. A análise deve controlar complexidade e identificar se houve mudança de classificação ou de perfil da demanda.",
    "Recomenda-se ajustar os indicadores à resolução sustentada e à qualidade, estabelecer acesso verificável aos registros e acompanhar prazo e reincidência em conjunto. Eventuais mudanças devem observar o contrato."
  ],
  [
    "Sustentabilidade de serviço digital",
    "Um repasse temporário custeia o lançamento de portal nacional. O orçamento não identifica recursos para manutenção, suporte ou acessibilidade no próximo exercício.",
    "O investimento inicial cria despesas recorrentes e riscos de interrupção. A sustentabilidade depende de estimar o ciclo de vida do serviço, inclusive a assistência aos usuários com barreiras digitais.",
    "Confronte-se o projeto com os objetivos do PPA, as prioridades e orientações da LDO e as dotações da LOA. Devem ser simulados custos de manutenção e cenários de encerramento do financiamento inicial.",
    "A implantação gradual deve priorizar funcionalidades essenciais e prever responsáveis pelo custeio. Acompanhem-se execução financeira, indisponibilidade e abandono por grupo, com revisão periódica do plano."
  ],
  [
    "Auditoria e três linhas",
    "A direção pretende que a auditoria aprove pagamentos de alto risco, treine o setor operacional e ateste depois a eficácia do controle.",
    "A autorização operacional pertence à gestão. Atribuí-la à auditoria cria ameaça de autorrevisão, pois a mesma equipe passaria a avaliar atos que praticou.",
    "A primeira linha executa e gerencia riscos. A segunda oferece apoio e monitoramento especializado. A terceira presta avaliação independente e pode orientar sem assumir decisões de gestão.",
    "Formalizem-se responsabilidades e limites do treinamento. A aprovação deve voltar à gestão e uma equipe independente deve examinar o controle, comunicando eventuais limitações e acompanhando recomendações."
  ],
  [
    "Da evidência ao acordo de leniência",
    "Uma empresa oferece documentos sobre pagamentos suspeitos e pede que uma equipe de auditoria prometa imunidade imediata em troca de colaboração.",
    "O oferecimento de documentos é uma oportunidade de obtenção de evidência. A equipe de auditoria não deve antecipar benefícios cuja negociação e concessão dependam de competência e requisitos próprios.",
    "Preservem-se origem, integridade e cadeia de acesso aos documentos. O cruzamento com contratos, notas fiscais e pagamentos deve distinguir fatos corroborados de declarações interessadas e separar condutas individuais das empresariais.",
    "Encaminhe-se a proposta ao canal competente, observando a confidencialidade. A apuração e a eventual negociação devem seguir seus regimes próprios. A gestão deve corrigir vulnerabilidades e acompanhar a reparação de prejuízos."
  ]
];
export const complementares=[...casos,...novos].map(([title,summary,...resposta],i)=>({
 id:'p4-ref-'+i,title,summary,resposta,maxLines:30,group:i>=casos.length?'Reforço do edital · P4 · 30 linhas':'Novos desafios · P4 complementar · 30 linhas',
 kind:'Conhecimentos complementares',
 prompts:['Analise o problema central do caso e suas consequências para a atuação pública.',
 'Indique evidências ou verificações necessárias e justifique sua escolha.',
 'Recomende providências e explique como controlar o risco identificado.'].map(text=>({text,points:10})),
 criteria:resposta
}));
