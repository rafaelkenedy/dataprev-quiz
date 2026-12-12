import eng from './cgu-autorais/eng.json' with { type: 'json' };
import arq from './cgu-autorais/arq.json' with { type: 'json' };
import dados from './cgu-autorais/dados.json' with { type: 'json' };
import entrega from './cgu-autorais/entrega.json' with { type: 'json' };
import eng2 from './cgu-autorais/v2/eng.json' with { type: 'json' };
import arq2 from './cgu-autorais/v2/arq.json' with { type: 'json' };
import dados2 from './cgu-autorais/v2/dados.json' with { type: 'json' };
import entrega2 from './cgu-autorais/v2/entrega.json' with { type: 'json' };

export const eixos = {
  eng: 'Engenharia de software e programação',
  arq: 'Arquitetura e integração de sistemas',
  dados: 'Persistência, integração e proteção de dados',
  entrega: 'Desenvolvimento seguro, qualidade e gestão da entrega',
};

function bateria(lote, itens) {
  return itens.map(item => ({
    ...item,
    lote,
    source: 'autoral',
    collection: 'cgu',
    format: 'certo-errado',
    weight: 2,
    opts: ['Certo', 'Errado'],
    disc: item.eixo,
    ref: `Study · Autoral · CGU 2026 · Bateria ${lote} · ${eixos[item.eixo]} · ${item.item} · ${item.tema}`,
  }));
}

const anteriores = bateria(1, [...eng, ...arq, ...dados, ...entrega]);
export const autorais = bateria(2, [...eng2, ...arq2, ...dados2, ...entrega2]);
const subitem = q => `${q.eixo}/${q.item}`;
const vistos = new Set(anteriores.map(subitem));
export const lotes = {
  v2: autorais,
  v1: anteriores,
  revisao: autorais.filter(q => !vistos.has(subitem(q))),
};

export function selecionarAutorais(eixo, stats, lote = 'v2') {
  const itens = lotes[lote];
  const questions = eixo === 'todos' ? itens : itens.filter(q => q.eixo === eixo);
  return {
    questions,
    wrong: questions.filter(q => stats[q.id]?.last === false),
    unseen: questions.filter(q => !stats[q.id]),
  };
}
