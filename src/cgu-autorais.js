import eng from './cgu-autorais/eng.json' with { type: 'json' };
import arq from './cgu-autorais/arq.json' with { type: 'json' };
import dados from './cgu-autorais/dados.json' with { type: 'json' };
import entrega from './cgu-autorais/entrega.json' with { type: 'json' };

export const eixos = {
  eng: 'Engenharia de software e programação',
  arq: 'Arquitetura e integração de sistemas',
  dados: 'Persistência, integração e proteção de dados',
  entrega: 'Desenvolvimento seguro, qualidade e gestão da entrega',
};

export const autorais = [...eng, ...arq, ...dados, ...entrega].map((item) => ({
  ...item,
  source: 'autoral',
  collection: 'cgu',
  format: 'certo-errado',
  weight: 2,
  opts: ['Certo', 'Errado'],
  disc: item.eixo,
  ref: `Study · Autoral · CGU 2026 · ${eixos[item.eixo]} · ${item.item} · ${item.tema}`,
}));

export function selecionarAutorais(eixo, stats) {
  const questions = eixo === 'todos' ? autorais : autorais.filter(q => q.eixo === eixo);
  return {
    questions,
    wrong: questions.filter(q => stats[q.id]?.last === false),
    unseen: questions.filter(q => !stats[q.id]),
  };
}
