// Um registro por texto avaliado. Cada posição em conceitos indica o nível máximo de um quesito.
export const editalP4 = 'https://cdn.cebraspe.org.br/concursos/CGU_26_AFFC/arquivos/41192B02866ED9B1554EDD62CD891996C8B532B2F5F37C8EC30B391371C7F8BF.pdf#page=34';
const fontes = {
  "ma": "https://cdn.cebraspe.org.br/concursos/TCE_MA_26/arquivos/96F1F38670B071C8519EF67FFA2175584C566309262A5B1F9DF7825815790111.pdf",
  "tcu": "https://cdn.cebraspe.org.br/concursos/TCU_25_AUFC/arquivos/9DE5A2A09DFA527B96AEDBB3838F7B448A59C7E4A2564F4A5778CA44B8613573.pdf",
  "ms": "https://cdn.cebraspe.org.br/concursos/tce_ms_25/arquivos/737DF8925BAB03880ECC1029ABB1F3CCFD17897262638E79E1D5466427410693.pdf",
  "anm": "https://cdn.cebraspe.org.br/concursos/anm_24/arquivos/CARGO_25_ESPECIALIDADE%20TECNOLOGIA%20DA%20INFORMA%C3%87%C3%83O%20GOVERNAN%C3%87A%20E%20INOVA%C3%87%C3%83O.pdf",
  "pcdb": "https://cdn.cebraspe.org.br/concursos/pc_df_24_adm/arquivos/PADR%C3%83O%20DEFNITIVO%20DE%20RESPOSTA%20%20-%20PROVA_DISCURSIVA_CARGO_1__Cargo%201_INFORM%C3%81TICA_BANCO%20DE%20DADOS.pdf",
  "stm": "https://cdn.cebraspe.org.br/concursos/stm_25/arquivos/PadraoResposta_CARGO%203.pdf",
  "rn": "https://cdn.cebraspe.org.br/concursos/TCE_RN_25/arquivos/41F4E6F2F5C71FAD25C216A73511072D11BCCE8923A1BEED88F1E1EC4339B6CD.pdf",
  "pcdev": "https://cdn.cebraspe.org.br/concursos/pc_df_24_adm/arquivos/PADR%C3%83O%20DEFINITIVO%20DE%20RESPOSTA%20-%20PROVA%20DISCURSIVA_CARGO_2_INFORM%C3%81TICA_%20DESENVOLVIMENTO%20DE%20SISTEMAS.pdf",
  "infra": "https://cdn.cebraspe.org.br/concursos/infrasa_26_analista/arquivos/7ABB1D742D6DE24A50D18D27506BF97F1A4A4D07A067193B887A5A8C8EA13BEB.pdf",
  "ban1": "https://cdn.cebraspe.org.br/concursos/banrisul_25/arquivos/BANRISUL_25_PADR%C3%83O_DE_RESPOSTA_DEFINITIVO_%C3%81REA_01.pdf",
  "ban2": "https://cdn.cebraspe.org.br/concursos/banrisul_25/arquivos/BANRISUL_25_PADR%C3%83O_DE_RESPOSTA_DEFINITIVO_%C3%81REA_02.pdf",
  "ban4": "https://cdn.cebraspe.org.br/concursos/banrisul_25/arquivos/BANRISUL_25_PADR%C3%83O_DE_RESPOSTA_DEFINITIVO_%C3%81REA_04.pdf",
  "trt": "https://cdn.cebraspe.org.br/concursos/trt10_24/arquivos/PADR%C3%83O%20DEFINITIVO%20DE%20RESPOSTA_PROVA%20DISCURSIVA_CARGO%2011.pdf"
};

export const amostra = [
  ["pcdb","PCDF · Banco de Dados","12/01/25",1,"Dados","caso","Chaves, formas normais e tabelas de clientes e telefones",[4,3,3,3]],
  ["pcdev","PCDF · Desenvolvimento","12/01/25",1,"Engenharia","tema","Objetivo e cinco dimensões do modelo CALMS",[3,3,3,3,3,3]],
  ["anm","ANM · TI, Governança e Inovação","16/02/25",1,"Operação","caso","Capacidade, incidentes e eventos diante de sobrecarga",[2,2,2]],
  ["trt","TRT-10 · TI","16/03/25",1,"Engenharia","tema","DevSecOps, maturidade, entrega e colaboração",[2,2,2,2]],
  ["stm","STM · Análise de Sistemas","01/06/25",1,"Arquitetura e IA","tema","MVC, microsserviços e segurança de serviços web",[4,2,3]],
  ["ban1","Banrisul · Área 1","15/06/25",1,"Dados","tema","DDL, gatilhos, impasse e visão",[3,2,3,2,5]],
  ["ban2","Banrisul · Área 2","15/06/25",1,"Engenharia","tema","Princípios SOLID, exemplos e efeitos na manutenção",[5,4,2]],
  ["ban4","Banrisul · Área 4","15/06/25",1,"Engenharia","tema","Técnicas de elicitação, vantagens, limites e contexto",[3,4,6,4]],
  ["ms","TCE-MS · TI · Q2","25/10/25",3,"Contratações","tema","Deveres do fiscal e fases da contratação",[2,3,3,3]],
  ["ms","TCE-MS · TI · Peça","26/10/25",6,"Contratações","peça","Contratação direta de software, proposta e aditivo",[4,3,3,3,2]],
  ["ms","TCE-MS · TI · Q1","26/10/25",1,"Arquitetura e IA","tema","Benefícios, limites e aplicações de IA no setor público",[3,3,3]],
  ["ms","TCE-MS · TI · Q3","26/10/25",5,"Operação","caso","Lentidão recorrente, acordo de serviço e configuração",[3,3,2]],
  ["tcu","TCU · TI · Q2","22/02/26",3,"Operação","caso","Falhas de segurança e correções em uma esteira de IA",[3,4]],
  ["tcu","TCU · TI · Q3","22/02/26",5,"Engenharia","caso","Inversão de papéis, desenvolvimento por testes e domínio",[4,3]],
  ["tcu","TCU · TI · Peça","22/02/26",6,"Contratações","peça","Três achados e recomendação ao gestor",[4,4,4,3]],
  ["infra","Infra S.A. · Sistemas · Q1","15/03/26",1,"Contratações","caso","Viabilidade das cláusulas e justificativa do planejamento",[3,3,3,3]],
  ["infra","Infra S.A. · Sistemas · Q2","15/03/26",3,"Dados","caso","Perda de integridade referencial após migração",[3,2,2]],
  ["rn","TCE-RN · Desenvolvimento","12/04/26",1,"Dados","tema","Modelagem conceitual, lógica e física e desempenho",[4,3,4]],
  ["ma","TCE-MA · TI · Q1","29/11/26",3,"Dados","caso","Integração de dados, fluxo de processamento e CRISP-DM",[2,4,4]],
  ["ma","TCE-MA · TI · Q2","29/11/26",4,"Operação","tema","Gestão de riscos e continuidade de negócios",[5,5]],
  ["ma","TCE-MA · TI · Peça","29/11/26",1,"Contratações","peça","Auditoria de serviços em nuvem e encaminhamento",[4,5,4,3,3]],
].map(([fonte, prova, data, pagina, tema, tipo, foco, conceitos]) => ({
  prova, data, tema, tipo, foco, conceitos, preliminar: fonte === 'ma',
  url: fontes[fonte] + '#page=' + pagina,
}));

export function resumir(itens) {
  const porTema = {};
  const porTamanho = {};
  const niveis = {};
  let quesitos = 0;
  for (const { tema, conceitos } of itens) {
    porTema[tema] = (porTema[tema] ?? 0) + 1;
    porTamanho[conceitos.length] = (porTamanho[conceitos.length] ?? 0) + 1;
    quesitos += conceitos.length;
    for (const max of conceitos) niveis[max] = (niveis[max] ?? 0) + 1;
  }
  return { textos: itens.length, quesitos, porTema, porTamanho, niveis };
}

export const aplicados = amostra.filter(x => x.tipo === 'caso');
export const gerais = resumir(amostra);
export const concretos = resumir(aplicados);
